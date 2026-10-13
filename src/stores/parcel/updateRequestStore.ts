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
} from "@/utils/updateRequest";

/**
 * Shipment update request (a.k.a. "change destination").
 *
 * Contract: `src/utils/SHIPMENT_UPDATE_REQUEST_WEB_PORTAL_INTEGRATION.md`
 *
 * Four endpoints, all keyed on the BILL NUMBER in the URL path. There is deliberately
 * no cancel endpoint, no history list, and the status is NOT carried on the public
 * tracking payload — it needs its own authenticated call (R below).
 */
const base = (n: string) =>
  `v2/auth/users/me/shipments/${encodeURIComponent(n)}/update-request`;

/**
 * 404 means "nothing to show", never an error to surface: the feature ships dark
 * behind a server flag and answers 404 for an unknown bill, a non-sender, and a
 * shipment with no request — all four are indistinguishable on purpose.
 */
const nullOn404 = (error: any) => {
  if (error?.response?.status === 404) return null;
  throw error;
};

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

    // --- List view (the "ປ່ຽນປາຍທາງ" page) ---
    list: [] as any[],
    listCount: 0,
    listLoading: false,
    /**
     * False once the list endpoint answers 404. The backend spec (§5 Q7) says no
     * history-list endpoint exists yet and that it is new backend work, so the page
     * renders an explanatory empty state instead of an error until it ships.
     */
    listAvailable: true,
    listPagination: {
      nextPageUrl: null as string | null,
      prevPageUrl: null as string | null,
      cursor: "",
      currentPage: 1,
      pageSize: 50,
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
          const res = await api.post(
            base(shipmentNumber),
            payload,
            pin ? { headers: { pin } } : undefined
          );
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
      this.request = await api
        .get(base(shipmentNumber))
        .then((res) => res.data as UpdateRequest)
        .catch(nullOn404)
        .catch(() => null);
      return this.request;
    },

    /**
     * All of the customer's update requests, for the list page.
     *
     * ⚠️ This endpoint DOES NOT EXIST YET. The backend integration doc states there is
     * no history-list endpoint and that building one is new backend work. The call is
     * written against the shape we requested so the page works unchanged once it
     * ships; until then a 404 flips `listAvailable` and the page explains itself.
     *
     *   GET v2/auth/users/me/shipments/update-requests
     *     ?status=pending|approved|rejected  (omit for all)
     *     &start_date&end_date&q&use_cursor&cursor&limit
     */
    async fetchList({
      status = "",
      query = "",
      startDate = "",
      endDate = "",
      cursor = "",
    } = {}) {
      this.listLoading = true;
      try {
        const res = await api.get("v2/auth/users/me/shipments/update-requests", {
          params: {
            ...(status ? { status } : {}),
            q: query,
            start_date: startDate,
            end_date: endDate,
            use_cursor: true,
            cursor,
            limit: this.listPagination.pageSize,
          },
        });
        const data = res.data ?? {};
        this.listAvailable = true;
        this.list = (data.data ?? []).map((item: any) => Object.freeze(item));
        this.listCount = data.count ?? data.total_qty ?? this.list.length;
        this.listPagination.nextPageUrl = data.next_page_url || null;
        this.listPagination.prevPageUrl = data.prev_page_url || null;
        this.listPagination.cursor = data.next_cursor || "";
        this.listPagination.totalItems = this.listCount;
      } catch (error: any) {
        if (error?.response?.status === 404) {
          // Not built yet (or the feature flag is off) — not an error to show.
          this.listAvailable = false;
          this.list = [];
          this.listCount = 0;
          return;
        }
        throw error;
      } finally {
        this.listLoading = false;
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
