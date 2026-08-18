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
    async addAttachments(id: number | string, kind: string, images: File[]) {
      this.uploadingAttachment = true;
      try {
        await claimApi.addAttachments(id, kind, images);
        await this.fetchDetail(id);
        return true;
      } finally {
        this.uploadingAttachment = false;
      }
    },

    async fetchShipments({ page = 1, query = "" } = {}) {
      this.shipmentsLoading = true;
      try {
        const { rows, page: meta } = await claimApi.shipments({
          page,
          limit: this.shipmentsPerPage,
          query,
        });
        this.shipments = rows;
        this.shipmentsPage = meta.current_page ?? page;
        this.shipmentsLastPage = meta.last_page ?? 1;
        // `total_qty` is what this older endpoint calls it; fall back to the page
        // count so the pager still has something to size itself with.
        this.shipmentsTotal =
          meta.total ?? meta.total_qty ?? this.shipmentsLastPage * this.shipmentsPerPage;
      } finally {
        this.shipmentsLoading = false;
      }
    },

    resetCreate() {
      this.eligibility = null;
    },
  },
});
