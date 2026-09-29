/**
 * Claim (ແຈ້ງບັນຫາ) types — shaped from the real backend contract.
 *
 * Source: CLAIM-CUSTOMER-WEB-API.md (verified against the Laravel Resource classes).
 *
 * Two rules run through all of this:
 *  - Money is a decimal STRING and stays one. Parsing to float to compare amounts is
 *    what previously stopped fully-paid claims from closing (§3.8).
 *  - Enums, labels and limits are NOT declared here. They come from `/claims/config`
 *    at runtime, because four front-ends render the same claim and a hardcoded copy
 *    drifts (§3.1).
 */

/** A `{ value, label }` option as published by /claims/config. */
export interface ClaimOption {
  value: string;
  label: string;
}

/** The customer-facing status vocabulary — 6 terms behind 12 mapped internal statuses. */
export type CustomerTerm =
  | "received"
  | "action_required"
  | "under_review"
  | "approved"
  | "paid"
  | "declined";

/**
 * The claim's overall answer, customer-side. A multi-bill claim can pay one bill and
 * reject another, so a single status tag cannot say it (§4.2). `null` = nothing
 * decided yet.
 */
export type ClaimOutcome =
  | "settled"
  | "partly_settled"
  | "partly_rejected"
  | "rejected"
  | "cancelled";

/** Per-claim tally of its bills — "paid 1 of 3" without walking `items[]`. */
export interface ClaimParcelTally {
  total: number;
  open: number;
  settled: number;
  rejected: number;
  cancelled: number;
}

export interface ClaimConfig {
  claim_kind: ClaimOption[];
  /** Replaced `fault_location` in v2 — internal, the customer web does not render it. */
  liable_party?: ClaimOption[];
  liable_party_kind?: ClaimOption[];
  valuation_basis?: ClaimOption[];
  claimant_role?: ClaimOption[];
  intake_channel?: ClaimOption[];
  payment_method?: ClaimOption[];
  /** Labels for `Claim.outcome`. */
  outcomes?: ClaimOption[];
  statuses: {
    customer: ClaimOption[];
    /** internal status → customer term. The only legal way to display a status. */
    mapping: Record<string, string>;
    /** Internal statuses the claimant may still cancel. Empty ⇒ hide the button. */
    claimant_cancellable: string[];
    action_required_when?: { status: string; and_field_present: string };
  };
  /** Labels for timeline rows, keyed by event action. */
  actions: ClaimOption[];
  intake: {
    required: string[];
    required_per_parcel?: string[];
    accepts_single_parcel_body?: boolean;
    accepted_image_types: string[];
    /** nginx's real body limit. Unknown ⇒ refuse to upload rather than hit a 413. */
    max_file_bytes: number;
    /**
     * The rule in words, for explanatory copy only. Deciding whether a given bill is
     * inside its window uses the lookup's `filing_window` — never these numbers.
     */
    filing_window?: {
      lost_min_days: number;
      damaged_min_days: number;
      max_days: number;
      measured_from: string;
      staff_exempt: boolean;
    };
    documents_via_attachments_endpoint?: boolean;
  };
}

/** Per-bill filing window, from the eligibility lookup (§3.3). */
export interface FilingWindow {
  measured_from: string;
  closes_on: string;
  /** Keyed by claim_kind value. */
  kinds: Record<string, { open: boolean; opens_on: string }>;
  any_open: boolean;
}

/** A shipment row from the picker list (`/v1/auth/users/me/shipments/orders`). */
export interface ShipmentRow {
  id: number;
  shipment_number: string;
  created_at?: string;
  sender_customer?: { name?: string; surname?: string; tel?: string };
  parcel?: { parcel_category?: { name?: string }; name?: string };
  latest_tracking?: { message?: string; created_at?: string };
  /** `status` here is one of 6 row values — not the filter vocabulary. */
  label_status?: { status?: string; value?: string };
}

/** The eligibility check's payload — the only source of a usable `shipment_id`. */
export interface ClaimableShipment {
  id: number;
  shipment_number: string;
  start_branch_id?: number;
  end_branch_id?: number;
  pieces?: number;
  shipment_status_id?: number;
  cod_amount?: string;
  insurance_price?: string;
  sender?: { name?: string; tel?: string };
  receiver?: { name?: string; tel?: string };
  /**
   * A live claim already covers this bill. `state` is already a CUSTOMER term. It
   * informs, it does not block — the create call is what refuses (§4.7).
   */
  claim?: { state: string; filed_at: string } | null;
  filing_window?: FilingWindow | null;
  created_at?: string;
}

export interface PayoutAccount {
  /** `null` for the COD-derived account — it is not a row in the claim tables. */
  id: number | null;
  /** "cod" is read-only; editing it would redirect the customer's COD payouts. */
  source: "cod" | "saved" | string;
  bank_name: string;
  account_name: string;
  account_number: string;
  passbook_image: string | null;
  is_default: boolean;
}

export interface ClaimAttachment {
  id: number;
  kind: string;
  name: string;
  erp_uploaded_at?: string | null;
  created_at: string;
}

export interface ClaimEvent {
  id: number;
  action: string;
  from_status: string | null;
  to_status: string | null;
  actor_type?: string;
  actor_id?: number;
  actor_name?: string | null;
  /** Free text the staff member typed — the line customers read most closely. */
  reason?: string | null;
  /** Set when the event concerns one bill of a multi-bill claim. */
  claim_item_id?: number | null;
  shipment_number?: string | null;
  created_at: string;
}

/** One bill inside a claim — the source of truth for the claim's content (§3.8). */
export interface ClaimItem {
  id: number;
  claim_id: number;
  /** Internal status. Map through config like the claim's own status. */
  status: string;
  shipment: { id: number; shipment_number: string; cod_amount?: string } | null;
  claim_kind: string;
  description: string | null;
  claimed_amount: string;
  amount: string | null;
  rejected_by?: string | null;
  rejection_reason?: string | null;
  claimant_settled_at?: string | null;
  resolved_at?: string | null;
  attachments?: ClaimAttachment[];
  created_at: string;
}

/** A row of `GET /claims` — deliberately lighter than the detail payload. */
export interface ClaimListItem {
  id: number;
  claim_no: string;
  /** Internal status of the LEAST-progressed bill. Never render raw: map via config. */
  status: string;
  outcome?: ClaimOutcome | null;
  parcels?: ClaimParcelTally | null;
  /** `null` when the claim holds several bills — each can be a different kind. */
  claim_kind: string | null;
  /** The FIRST bill only — see `parcels.total` for how many there are. */
  shipment_number: string;
  /** Sum over all bills. */
  claimed_amount: string;
  amount: string | null;
  branch_id?: number | null;
  liable_party_kind?: string | null;
  contact_number?: string;
  claimant_role?: string | null;
  intake_channel?: string | null;
  /** Present ⇒ the claim is waiting on the customer, not on us (§4.2). */
  info_request?: string | null;
  claimant_settled_at?: string | null;
  created_at: string;
}

export interface Claim extends ClaimListItem {
  conversation_status?: string | null;
  /** Every bill finished — nothing left to wait for. */
  is_closed?: boolean;
  /** Per-bill content. The top-level mirrors below are only set for single-bill claims. */
  items?: ClaimItem[];
  valuation_basis?: string | null;
  insured_amount?: string | null;
  description?: string;
  fault_basis?: string | null;
  remark?: string | null;
  contact_name?: string | null;
  payee?: { name?: string; bank?: string; account_no?: string } | null;
  rejected_by?: string | null;
  rejection_reason?: string | null;
  shipment?: { id: number; shipment_number: string; cod_amount?: string } | null;
  resolved_at?: string | null;
  attachments?: ClaimAttachment[];
  events?: ClaimEvent[];
  /** A hint for rendering only — a 403 can still happen if the state moved (§3.8). */
  permissions?: Record<string, boolean>;
  updated_at?: string;
}

/** Page-based paginator, as returned inside the response envelope's `data`. */
export interface ClaimPage {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  data: ClaimListItem[];
}

/** One bill of a claim submission. */
export interface CreateClaimParcel {
  /** From that bill's eligibility lookup — never from the picker row. */
  shipment_id: number;
  claim_kind: string;
  /** String, exactly as typed. Never round-tripped through a float. */
  claimed_amount: string;
  description: string;
  images: File[];
}

export interface CreateClaimPayload {
  contact_number: string;
  contact_name?: string;
  /** One or more bills. Contact and payee are asked once for the whole claim. */
  parcels: CreateClaimParcel[];
  payee_name: string;
  payee_bank: string;
  /** String — a leading zero in an account number is meaningful. */
  payee_account_no: string;
}

export interface CreatePayoutAccountPayload {
  bank_name: string;
  account_name: string;
  account_number: string;
  /** Optional server-side, required by our UI: staff verify the name against it. */
  passbook_image?: File | null;
}

export interface ClaimListParams {
  page?: number;
  per_page?: number;
  search?: string;
  from?: string;
  to?: string;
}
