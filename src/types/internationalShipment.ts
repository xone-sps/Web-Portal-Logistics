/**
 * ແຈ້ງບິນຕ່າງປະເທດ — types for the international bill-number notification feature.
 *
 * Contract: src/utils/INTEGRATION.md. The customer pre-registers vendor tracking
 * numbers bought overseas (China / Thailand / Vietnam) against a HAL pickup branch;
 * each number becomes a pre-order shipment that flips to a real bill when the origin
 * warehouse scans the parcel.
 */

/** §1 — origin country of the vendor number. `vn` has no origin branch yet. */
export type ZoneCode = "ch" | "th" | "vn";

/**
 * §2.4b — derived from the linked shipment at read time, never a stored flag.
 * `failed` is always 0 today (a rejected number is never persisted) but the API
 * exposes it so `all == pending + created_bill + failed` always holds.
 */
export type InternationalBillStatus = "pending" | "created_bill" | "failed";

/** §2.2 — why a number was rejected. Rejected numbers are NOT written as rows. */
export type FailedReason = "already_exists" | "no_branch_for_zone" | "create_failed";

/**
 * A "receive address" = a customer pickup branch that now also carries an optional
 * receiver contact (§2.5). `receiver_name` / `receiver_tel` are `null` until filled.
 */
export interface PickUpBranchOption {
  id: number;
  branch_id: number;
  branch_name: string | null;
  address_detail: string | null;
  receiver_name: string | null;
  receiver_tel: string | null;
  is_current: boolean;
}

/** §2.1 — prefill for the create screen. */
export interface ReceiverDefault {
  receiver_name: string | null;
  receiver_tel: string | null;
  customer_name: string | null;
  customer_tel: string | null;
  default_pick_up_branch: PickUpBranchOption | null;
  pick_up_branches: PickUpBranchOption[];
}

export interface NotificationGroupPayload {
  zone_code: ZoneCode;
  tracking_numbers: string[];
}

/**
 * §2.2 — `receiver_name` / `receiver_tel` are deliberately absent: the backend
 * ignores them and takes the receiver from the selected pickup branch instead.
 */
export interface CreateNotificationPayload {
  destination_branch_id: number;
  customer_pick_up_branch_id?: number;
  groups: NotificationGroupPayload[];
}

export interface NotificationBill {
  id: number;
  vendor_tracking_number: string;
  zone_code: ZoneCode;
  status: InternationalBillStatus;
  shipment_number: string | null;
  start_branch_id: number | null;
  end_branch_id: number | null;
}

export interface NotificationGroup {
  zone_code: ZoneCode;
  count: number;
  bills: NotificationBill[];
}

/** §2.2 / §2.4 — one submission ("Re…"), with its bills grouped by zone. */
export interface NotificationDetail {
  id: number;
  reference_number: string;
  receiver_name: string | null;
  receiver_tel: string | null;
  destination_branch_id: number | null;
  created_at: string;
  total_bills: number;
  total_countries: number;
  groups: NotificationGroup[];
}

export interface FailedTrackingNumber {
  vendor_tracking_number: string;
  zone_code: ZoneCode;
  reason: FailedReason;
}

/**
 * §2.2 — `notification` holds only the numbers that were CREATED and is `null` when
 * every number was rejected. `failed` must always be rendered.
 */
export interface CreateNotificationResult {
  notification: NotificationDetail | null;
  failed: FailedTrackingNumber[];
}

/** §2.3 — one row of the submission history. */
export interface NotificationListItem {
  id: number;
  reference_number: string;
  receiver_name: string | null;
  receiver_tel: string | null;
  destination_branch_id: number | null;
  created_at: string;
  zone_counts: Partial<Record<ZoneCode, number>>;
  total_bills: number;
  total_countries: number;
}

export interface BillDestination {
  branch_id: number | null;
  branch_name: string | null;
  /** `null` when the branch has no real code — never print a bare dash. */
  branch_code: string | null;
  branch_prefix: string | null;
}

/** §2.4b — one reported bill number. Everything the list cell needs is here. */
export interface BillRow {
  id: number;
  notification_id: number;
  reference_number: string;
  /** The number the customer typed. */
  vendor_tracking_number: string;
  /** The HAL bill number. `null` only in the `failed` case. */
  shipment_number: string | null;
  zone_code: ZoneCode;
  status: InternationalBillStatus;
  /** Already localised by the backend — print as-is, do not re-map the enum. */
  status_label: string;
  receiver_name: string | null;
  /** Bare local number, no `020` / `+856` prefix (§2.5). */
  receiver_tel: string | null;
  destination: BillDestination | null;
  created_at: string;
}

/**
 * §2.4b — computed with `search` applied but WITHOUT `status`, so the tab badges
 * stay live while the customer types. Never drive pagination off these.
 */
export interface BillCounts {
  all: number;
  pending: number;
  created_bill: number;
  failed: number;
}

export interface BillListParams {
  status?: InternationalBillStatus;
  search?: string;
  per_page?: number;
  page?: number;
}

export interface BillPage {
  rows: BillRow[];
  current_page: number;
  last_page: number;
  per_page: number;
  /** Size of the set the CURRENT `status` filter is paging through — not the grand total. */
  total: number;
  counts: BillCounts;
}

/** §2.5 — the pickup-branch (receive address) write payload. */
export interface PickUpBranchPayload {
  branch_id: number;
  name?: string | null;
  tel?: string | null;
  is_current?: number;
}
