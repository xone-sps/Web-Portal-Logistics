import { defineStore } from "pinia";
// Every call in this store is optional: the feature ships dark behind a server flag
// and is role-gated, so 401/403/404 are all expected answers. `optionalApi` has no
// response interceptor, so those can never trigger the refresh/logout cascade and
// sign the user out of a page that was working.
import { optionalApi as api } from "@/plugins/axios";
import type {
  CreateUpdateRequestPayload,
  Eligibility,
  UpdateRequest,
  UpdateRequestHistoryPage,
  UpdateRequestHistoryRow,
} from "@/utils/updateRequest";

/**
 * Shipment update request (a.k.a. "change destination").
 *
 * Contract: backend `docs/SHIPMENT_UPDATE_REQUEST_API.md` §1.
 *
 * The per-bill endpoints are keyed on the BILL NUMBER in the URL path: eligibility,
 * branches, the latest request (R), create, and cancel. The history list spans bills.
 * The status is NOT carried on the public tracking payload — it needs R.
 */
const base = (n: string) =>
  `v2/auth/users/me/shipments/${encodeURIComponent(n)}/update-request`;

const HISTORY_URL = "v2/auth/users/me/shipments/update-requests";

/**
 * 404 means "nothing to show", never an error to surface: the feature ships dark
 * behind a server flag and answers 404 for an unknown bill, a non-sender, and a
 * shipment with no request — all four are indistinguishable on purpose.
 */
const nullOn404 = (error: any) => {
  if (error?.response?.status === 404) return null;
  throw error;
};

// Bumped per fetchList call, so an older answer (quick tab switches) never overwrites a newer one.
let listSeq = 0;

// Requests this tab just cancelled, by id. The history list may come from a replica that
// has not seen the cancel yet (backend §1.6), so for a minute a row that still reads
// `pending` is shown as the cancel's own (authoritative) answer instead.
const RECENT_CANCEL_MS = 60_000;
const recentlyCancelled = new Map<number, { row: UpdateRequest; at: number }>();
const withRecentCancels = (row: UpdateRequestHistoryRow): UpdateRequestHistoryRow => {
  const hit = recentlyCancelled.get(row.id);
  if (!hit) return row;
  if (Date.now() - hit.at > RECENT_CANCEL_MS) {
    recentlyCancelled.delete(row.id);
    return row;
  }
  return row.status === "pending" ? { ...row, ...hit.row, shipment_number: row.shipment_number } : row;
};

const pinHeader = (pin?: string) => (pin ? { headers: { pin } } : undefined);

export const useUpdateRequestStore = defineStore("updateRequestStore", {
  state: () => ({
    eligibility: null as Eligibility | null,
    request: null as UpdateRequest | null,
    branches: [] as any[],
    /** The bill number the current eligibility/request pair belongs to. */
    shipmentNumber: "" as string,
    loading: false,
    branchesLoading: false,
    submitting: false,
    /** The in-flight submit, so a duplicate call dedupes onto it instead of POSTing twice. */
    submitInFlight: null as Promise<UpdateRequest | null> | null,
    cancelling: false,
    /** The in-flight cancel, deduped like submitInFlight. */
    cancelInFlight: null as Promise<UpdateRequest> | null,

    // --- List view (the "ປ່ຽນປາຍທາງ" page) ---
    list: [] as UpdateRequestHistoryRow[],
    /** Per-tab badges from the server, narrowed by the search like the list. */
    listCounts: {} as UpdateRequestHistoryPage["counts"],
    listLoading: false,
    /** False once the list answers 404 — the feature flag is off on the server. */
    listAvailable: true,
    listPagination: {
      currentPage: 1,
      pageSize: 15,
      totalItems: 0,
    },
  }),
  actions: {
    /**
     * Fire eligibility and the latest request in parallel when the drawer opens.
     * Neither may block the drawer from rendering, so every failure degrades to null.
     */
    async loadFor(shipmentNumber: string) {
      if (!shipmentNumber) {
        this.reset();
        return;
      }
      this.loading = true;
      this.shipmentNumber = shipmentNumber;
      this.eligibility = null;
      this.request = null;
      try {
        const [e, r] = await Promise.all([
          api
            .get(`${base(shipmentNumber)}/eligibility`)
            .then((res) => res.data as Eligibility)
            .catch(nullOn404)
            .catch(() => null),
          api
            .get(base(shipmentNumber))
            .then((res) => res.data as UpdateRequest)
            .catch(nullOn404)
            .catch(() => null),
        ]);
        // Ignore a response that lost the race against a newer parcel.
        if (this.shipmentNumber !== shipmentNumber) return;
        this.eligibility = e;
        this.request = r;
      } finally {
        if (this.shipmentNumber === shipmentNumber) this.loading = false;
      }
    },

    /**
     * The destination picker. Read live (not from the 10-minute branch cache) and
     * already filtered per shipment, so anything in this list is accepted by submit().
     * Item shape matches v1/listing/branches, so the existing mapping is unchanged.
     */
    async fetchSelectableBranches(shipmentNumber: string) {
      this.branchesLoading = true;
      try {
        const res = await api.get(`${base(shipmentNumber)}/branches`);
        this.branches = (res.data ?? []).map((item: any) => ({
          label: item.name,
          value: item.id, // keep it a NUMBER — the API rejects a string
          code: item.code || "",
          address: [item.province?.name, item.district?.name]
            .filter(Boolean)
            .join(", "),
        }));
      } catch (error: any) {
        // 404 = dark / unknown bill / not the sender: an empty picker, not an error.
        if (error?.response?.status === 404) {
          this.branches = [];
        } else {
          throw error;
        }
      } finally {
        this.branchesLoading = false;
      }
    },

    /**
     * Answers 201 on success. Throws on 4xx — the caller maps `reason` / `errors`.
     *
     * `pin` goes out as a header on THIS call only. It is never kept in store state,
     * storage or a log — the caller holds it for the one request.
     */
    async submit(shipmentNumber: string, payload: CreateUpdateRequestPayload, pin?: string) {
      // Re-entrancy guard: dedupe a duplicate submit onto the in-flight request so we
      // never POST twice (defense-in-depth behind the button's :loading/:disabled).
      if (this.submitInFlight) return this.submitInFlight;
      this.submitting = true;
      this.submitInFlight = (async () => {
        try {
          const res = await api.post(base(shipmentNumber), payload, pinHeader(pin));
          this.request = res.data as UpdateRequest;
          return this.request;
        } finally {
          this.submitting = false;
          this.submitInFlight = null;
        }
      })();
      return this.submitInFlight;
    },

    /**
     * Which PIN step the cancel dialog needs, read fresh from eligibility (`has_pin`
     * is about the CALLER and rides on every eligibility answer, allowed or refused).
     * Never guessed: with no answer the dialog cannot know whether to ask for a PIN.
     * Throws on failure, including 404.
     */
    async fetchHasPin(shipmentNumber: string): Promise<boolean | null> {
      const res = await api.get(`${base(shipmentNumber)}/eligibility`);
      return (res.data as Eligibility)?.has_pin ?? null;
    },

    /**
     * Withdraw the bill's latest pending request. 200 = the request, now `cancelled`
     * (authoritative: the server acts on its freshest row). Throws on 4xx — the caller
     * maps `reason`. Same `pin` header rule as submit().
     */
    async cancel(shipmentNumber: string, pin?: string) {
      if (this.cancelInFlight) return this.cancelInFlight;
      this.cancelling = true;
      this.cancelInFlight = (async () => {
        try {
          const res = await api.post(`${base(shipmentNumber)}/cancel`, {}, pinHeader(pin));
          const cancelled = res.data as UpdateRequest;
          if (this.shipmentNumber === shipmentNumber) this.request = cancelled;
          if (cancelled?.id != null) {
            recentlyCancelled.set(cancelled.id, { row: cancelled, at: Date.now() });
          }
          // Show it at once on the list too, before any re-read.
          this.list = this.list.map((row) => Object.freeze(withRecentCancels(row)));
          return cancelled;
        } finally {
          this.cancelling = false;
          this.cancelInFlight = null;
        }
      })();
      return this.cancelInFlight;
    },

    /**
     * Create the customer's PIN (the same PIN as HAL Point pay). 200 on success,
     * 400 if one already exists, 422 `{message, errors}` on a bad body. Throws on
     * failure — the caller maps it. Neither value is kept.
     */
    async createPin(pin: string, pinConfirmation: string) {
      await api.post("create/pin", { pin, pin_confirmation: pinConfirmation });
      this.setHasPin(true);
    },

    /**
     * Keep the cached eligibility in step with what the server just told us (a created
     * PIN, or a `pin_required` refusal — both mean the PIN step is on).
     */
    setHasPin(value: boolean) {
      if (this.eligibility) this.eligibility.has_pin = value;
    },

    /** Re-read the latest request only — used after a refusal that may have gone stale. */
    async refreshRequest(shipmentNumber: string) {
      const r = await api
        .get(base(shipmentNumber))
        .then((res) => res.data as UpdateRequest)
        .catch(nullOn404)
        .catch(() => null);
      // Ignore an answer for a bill the drawer has already left.
      if (this.shipmentNumber === shipmentNumber) this.request = r;
      return r;
    },

    /**
     * Re-read eligibility only — after a cancel, which frees the bill to be filed
     * again. The latest request is NOT re-read: it may come from a replica that has
     * not seen the cancel yet, and the cancel's own answer is authoritative.
     */
    async refreshEligibility(shipmentNumber: string) {
      const e = await api
        .get(`${base(shipmentNumber)}/eligibility`)
        .then((res) => res.data as Eligibility)
        .catch(nullOn404)
        .catch(() => null);
      if (this.shipmentNumber === shipmentNumber) this.eligibility = e;
    },

    /**
     * The customer's update requests across bills, for the list page.
     *
     *   GET v2/auth/users/me/shipments/update-requests
     *     ?status=pending|approved|rejected|cancelled  (omit for all)
     *     &q=<part of a bill number>&page&per_page
     *
     * Without `status` the server returns each bill's LATEST request only.
     */
    async fetchList({ status = "", query = "", page = 1 } = {}) {
      const seq = ++listSeq;
      this.listLoading = true;
      const q = query.trim();
      try {
        const res = await api.get(HISTORY_URL, {
          params: {
            ...(status ? { status } : {}),
            ...(q ? { q } : {}),
            page,
            per_page: this.listPagination.pageSize,
          },
        });
        if (seq !== listSeq) return;
        const data = (res.data ?? {}) as Partial<UpdateRequestHistoryPage>;
        const lastPage = data.meta?.last_page ?? 1;
        // The page emptied under us (e.g. its only row was cancelled): go to the last
        // page that still has rows instead of showing an empty table.
        if (!data.data?.length && page > 1 && lastPage < page) {
          return this.fetchList({ status, query, page: Math.max(1, lastPage) });
        }
        this.listAvailable = true;
        this.list = (data.data ?? []).map((item) => Object.freeze(withRecentCancels(item)));
        this.listCounts = data.counts ?? {};
        this.listPagination.currentPage = data.meta?.current_page ?? page;
        this.listPagination.totalItems = data.meta?.total ?? this.list.length;
      } catch (error: any) {
        if (seq !== listSeq) return;
        if (error?.response?.status === 404) {
          // The feature flag is off — not an error to show.
          this.listAvailable = false;
          this.list = [];
          this.listCounts = {};
          this.listPagination.totalItems = 0;
          return;
        }
        throw error;
      } finally {
        if (seq === listSeq) this.listLoading = false;
      }
    },

    reset() {
      this.eligibility = null;
      this.request = null;
      this.branches = [];
      this.shipmentNumber = "";
      this.loading = false;
      this.submitting = false;
    },
  },
});
