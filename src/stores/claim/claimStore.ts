import { defineStore } from "pinia";
import { claimApi } from "@/api/modules/claim.api";
import { TAB_TERMS, type ClaimTabKey } from "@/constants/claim";
import { useClaimConfigStore } from "./claimConfigStore";
import type {
  Claim,
  ClaimListItem,
  ClaimableShipment,
  CreateClaimPayload,
  ShipmentRow,
} from "@/types/claim";

/** Newest activity first: the last tracking event, else the bill's own date. */
function activityTime(row: ShipmentRow): number {
  const stamp = row.latest_tracking?.created_at ?? row.created_at;
  const time = stamp ? new Date(stamp).getTime() : 0;
  return Number.isNaN(time) ? 0 : time;
}

/**
 * Dedupes on `shipment_number` — a bill someone sent to themselves arrives from both
 * sides — then sorts newest first.
 */
function mergeShipmentRows(rows: ShipmentRow[]): ShipmentRow[] {
  const byNumber = new Map<string, ShipmentRow>();
  for (const row of rows) {
    const key = row.shipment_number || String(row.id);
    if (!byNumber.has(key)) byNumber.set(key, row);
  }
  return [...byNumber.values()].sort((a, b) => activityTime(b) - activityTime(a));
}

/**
 * Claims list / detail / submission.
 *
 * On the list: the API pages by page number and filters by INTERNAL status, while the
 * tabs group the SIX customer terms — one tab covers several internal statuses. Rather
 * than guess whether the endpoint accepts a status list, pages are fetched in order
 * and accumulated, and the tab filters what has been loaded. That keeps the counts
 * honest ("N of T loaded") instead of showing a page of 20 that renders 3 rows.
 */
export const useClaimStore = defineStore("claimStore", {
  state: () => ({
    // --- list ---
    /** Every row fetched so far, unfiltered. */
    loaded: [] as ClaimListItem[],
    listLoading: false,
    loadingMore: false,
    currentPage: 0,
    lastPage: 1,
    total: 0,
    perPage: 20,
    tab: "processing" as ClaimTabKey,
    search: "",

    // --- detail ---
    detail: null as Claim | null,
    detailLoading: false,

    // --- create ---
    submitting: false,
    /** Result of the eligibility gate — the only source of a usable shipment_id. */
    eligibility: null as ClaimableShipment | null,
    checkingEligibility: false,

    // --- bill picker ---
    shipments: [] as ShipmentRow[],
    shipmentsLoading: false,
    shipmentsPage: 1,
    shipmentsLastPage: 1,
    shipmentsTotal: 0,
    shipmentsPerPage: 20,

    cancelling: false,
    uploadingAttachment: false,
  }),

  getters: {
    /** Rows for the active tab. `all` shows everything loaded. */
    visibleList(state): ClaimListItem[] {
      const config = useClaimConfigStore();
      if (state.tab === "all") return state.loaded;
      const terms = TAB_TERMS[state.tab];
      return state.loaded.filter((row) => {
        const term = config.customerTerm(row);
        // A term we do not recognise is kept out of every named tab but stays
        // reachable under "all" — better than filing it under a wrong heading.
        return term ? terms.includes(term as any) : false;
      });
    },

    hasMore(state): boolean {
      return state.currentPage < state.lastPage;
    },
  },

  actions: {
    /** Restarts the list from page 1, dropping anything accumulated. */
    async reloadList() {
      this.loaded = [];
      this.currentPage = 0;
      this.lastPage = 1;
      this.listLoading = true;
      try {
        await this.loadNextPage();
      } finally {
        this.listLoading = false;
      }
    },

    async loadNextPage() {
      if (this.currentPage >= this.lastPage && this.currentPage !== 0) return;
      const next = this.currentPage + 1;
      this.loadingMore = next > 1;
      try {
        const page = await claimApi.list({
          page: next,
          per_page: this.perPage,
          search: this.search || undefined,
        });
        // Guard against a duplicate page arriving from a double click.
        const seen = new Set(this.loaded.map((row) => row.id));
        this.loaded = [...this.loaded, ...page.data.filter((row) => !seen.has(row.id))];
        this.currentPage = page.current_page;
        this.lastPage = page.last_page;
        this.total = page.total;
      } finally {
        this.loadingMore = false;
      }
    },

    setTab(tab: ClaimTabKey) {
      this.tab = tab;
    },

    async fetchDetail(id: number | string) {
      this.detailLoading = true;
      this.detail = null;
      try {
        this.detail = await claimApi.get(id);
      } finally {
        this.detailLoading = false;
      }
    },

    /**
     * The eligibility gate. Runs before the form opens so the user is not asked to
     * fill five fields only to be told the bill is not theirs. Throws — the caller
     * shows the server's localised message.
     */
    async checkEligibility(shipmentNumber: string) {
      this.checkingEligibility = true;
      this.eligibility = null;
      try {
        this.eligibility = await claimApi.shipmentEligibility(shipmentNumber);
        return this.eligibility;
      } finally {
        this.checkingEligibility = false;
      }
    },

    async create(payload: CreateClaimPayload) {
      this.submitting = true;
      try {
        return await claimApi.create(payload);
      } finally {
        this.submitting = false;
      }
    },

    /** Throws on 400 (the cancel window closed) — the message explains why. */
    async cancel(id: number | string, reason: string) {
      this.cancelling = true;
      try {
        const updated = await claimApi.cancel(id, reason);
        if (updated) this.detail = updated;
        return updated;
      } finally {
        this.cancelling = false;
      }
    },

    /**
     * Uploading as the customer clears a pending `info_request` server-side, so the
     * claim is refetched rather than patched locally.
     */
    async addAttachments(
      id: number | string,
      kind: string,
      images: File[],
      claimItemId?: number | null
    ) {
      this.uploadingAttachment = true;
      try {
        await claimApi.addAttachments(id, kind, images, claimItemId);
        await this.fetchDetail(id);
        return true;
      } finally {
        this.uploadingAttachment = false;
      }
    },

    /**
     * The bill picker's rows: the customer's OUTGOING and INCOMING bills merged.
     *
     * The orders endpoint answers one side per call (`type=send` / `type=receive`)
     * with no "both", and a receiver has every right to claim a parcel sent to them.
     * Asking only for `send` shows a receiver an empty list that reads as "you can't
     * claim" — the bug the app had to fix (§3.2).
     *
     * Rules ported from the app's `_mergeParcels`:
     *  - one side failing still shows the other side;
     *  - a 401 on either side is a 401 for the page;
     *  - both failing is an error.
     */
    async fetchShipments({ page = 1, query = "" } = {}) {
      this.shipmentsLoading = true;
      try {
        const [sent, received] = await Promise.allSettled([
          claimApi.shipments({ type: "send", page, limit: this.shipmentsPerPage, query }),
          claimApi.shipments({ type: "receive", page, limit: this.shipmentsPerPage, query }),
        ]);

        const failures = [sent, received].filter(
          (result): result is PromiseRejectedResult => result.status === "rejected"
        );
        const unauthorised = failures.find(
          (failure) => (failure.reason as any)?.response?.status === 401
        );
        if (unauthorised) throw unauthorised.reason;
        if (failures.length === 2) throw failures[0].reason;

        const sides = [sent, received]
          .filter((result): result is PromiseFulfilledResult<{ rows: ShipmentRow[]; page: any }> =>
            result.status === "fulfilled"
          )
          .map((result) => result.value);

        this.shipments = mergeShipmentRows(sides.flatMap((side) => side.rows));
        this.shipmentsPage = page;
        // Paged side by side: there is more while EITHER side has more.
        this.shipmentsLastPage = Math.max(1, ...sides.map((side) => side.page.last_page ?? 1));
        this.shipmentsTotal = this.shipmentsLastPage * this.shipmentsPerPage;
      } finally {
        this.shipmentsLoading = false;
      }
    },

    resetCreate() {
      this.eligibility = null;
    },
  },
});
