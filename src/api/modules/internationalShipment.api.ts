/**
 * ແຈ້ງບິນຕ່າງປະເທດ — the customer endpoints of INTEGRATION.md.
 *
 * Handled elsewhere, deliberately not repeated here:
 *  - `Authorization` and the `Locale` header are set by the shared request
 *    interceptor. `Locale` (not `Accept-Language`) is what the backend reads; a value
 *    outside en|lo|zh is a 403, and OMITTING it yields ENGLISH labels rather than Lao
 *    (§2.4b) — `toBackendLocale` already clamps, so never set it by hand here.
 *  - `env.apiUrl` already ends in `/api`, so paths below start at the segment after it.
 *
 * Every response carries the same envelope, `{ error, message, code, data }`; the
 * helpers below unwrap it. Two shapes to keep straight:
 *  - single object / array → payload at `data`
 *  - the bill list         → paginator at `data`, ROWS at `data.data`
 *    Reading the wrong depth gives an empty array that looks exactly like
 *    "this customer has never reported a number".
 */

import { api } from "@/plugins/axios";
import type {
  BillCounts,
  BillListParams,
  BillPage,
  BillRow,
  CreateNotificationPayload,
  CreateNotificationResult,
  NotificationDetail,
  NotificationListItem,
  PickUpBranchOption,
  PickUpBranchPayload,
  ReceiverDefault,
} from "@/types/internationalShipment";

function payloadOf<T>(body: any): T | null {
  return (body?.data ?? null) as T | null;
}

const EMPTY_COUNTS: BillCounts = { all: 0, pending: 0, created_bill: 0, failed: 0 };

export const internationalShipmentApi = {
  /** §2.1 — prefill for the create screen: receiver contact + saved receive addresses. */
  async receiverDefault(): Promise<ReceiverDefault | null> {
    const response = await api.get("/international-shipment/receiver-default");
    return payloadOf<ReceiverDefault>(response.data);
  },

  /**
   * §2.2 — register the numbers.
   *
   * A 200 does NOT mean every number was accepted: `notification` holds only the
   * created ones and is `null` when all were rejected, while `failed[]` explains each
   * rejection. Callers must render both.
   */
  async createNotification(
    payload: CreateNotificationPayload
  ): Promise<CreateNotificationResult> {
    const response = await api.post("/international-shipment/notifications", payload);
    const data = payloadOf<CreateNotificationResult>(response.data);
    return {
      notification: data?.notification ?? null,
      failed: Array.isArray(data?.failed) ? data!.failed : [],
    };
  },

  /** §2.3 — submission history, newest first, with per-zone counts. */
  async notifications(): Promise<NotificationListItem[]> {
    const response = await api.get("/international-shipment/notifications");
    const data = payloadOf<NotificationListItem[]>(response.data);
    return Array.isArray(data) ? data : [];
  },

  /** §2.4 — one submission with its bills grouped by zone. 404 if not the caller's. */
  async notification(id: number | string): Promise<NotificationDetail | null> {
    const response = await api.get(`/international-shipment/notifications/${id}`);
    return payloadOf<NotificationDetail>(response.data);
  },

  /**
   * §2.4b — the flat bill list the list screen runs on. One row per reported number,
   * every field the cell needs already inlined, so there is no follow-up call per row.
   *
   * `total` follows the selected `status`; `counts` describes the whole search result.
   * Pagination is driven off `total`, the tab badges off `counts` — mixing them up
   * gives a badge that changes when you switch tabs.
   *
   * Validation is strict server-side: a `per_page` above 100 is a 422, not a clamp.
   */
  async bills(params: BillListParams = {}): Promise<BillPage> {
    const response = await api.get("/international-shipment/bills", {
      params: {
        page: params.page ?? 1,
        per_page: params.per_page ?? 20,
        ...(params.status ? { status: params.status } : {}),
        ...(params.search ? { search: params.search } : {}),
      },
    });
    const page: any = response.data?.data ?? {};
    const rows: BillRow[] = Array.isArray(page?.data) ? page.data : [];
    return {
      rows,
      current_page: page.current_page ?? 1,
      last_page: page.last_page ?? 1,
      per_page: page.per_page ?? params.per_page ?? 20,
      total: page.total ?? rows.length,
      counts: { ...EMPTY_COUNTS, ...(page.counts ?? {}) },
    };
  },

  /**
   * §2.5 — receive addresses. These are the EXISTING pickup-branch routes; the
   * feature only added the optional `name` / `tel` contact to them, so nothing new
   * is introduced here and `receiverStore` keeps working unchanged.
   *
   * `tel` is normalised server-side to the bare local number: `2055512345`,
   * `02055512345` and `+8562055512345` all persist as `55512345`. Echo back whatever
   * the API returns instead of re-adding a prefix.
   */
  async createPickUpBranch(payload: PickUpBranchPayload): Promise<PickUpBranchOption | null> {
    const response = await api.post("/customer-pick-up-branch", payload);
    return payloadOf<PickUpBranchOption>(response.data);
  },

  /**
   * Partial update: only the keys sent are written. Sending `branch_id` +
   * `is_current` without `name` / `tel` KEEPS the existing contact; send an explicit
   * `null` to clear one.
   */
  async updatePickUpBranch(
    id: number | string,
    payload: Partial<PickUpBranchPayload>
  ): Promise<PickUpBranchOption | null> {
    const response = await api.put(`/customer-pick-up-branch/${id}`, payload);
    return payloadOf<PickUpBranchOption>(response.data);
  },
};
