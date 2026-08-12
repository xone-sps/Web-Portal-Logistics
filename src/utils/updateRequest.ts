/**
 * Shipment update request — types and pure logic.
 *
 * Contract: `src/utils/SHIPMENT_UPDATE_REQUEST_WEB_PORTAL_INTEGRATION.md`
 *
 * The backend feature is "shipment update request": a sender-initiated correction of
 * receiver name / receiver phone / destination branch / COD amount on a shipment that
 * has already ARRIVED at its destination branch. Changing the destination is the
 * biggest of the four corrections, not the only one.
 */

export type UpdateRequestStatus = "pending" | "approved" | "rejected";

export interface BranchRef {
  id: number;
  name: string;
}

export interface UpdateRequest {
  id: number;
  shipment_id: number;
  status: UpdateRequestStatus;
  old_receiver_name: string | null;
  new_receiver_name: string | null;
  old_receiver_tel: string | null;
  new_receiver_tel: string | null;
  old_end_branch_id: number | null;
  new_end_branch_id: number | null;
  old_end_branch: BranchRef | null;
  new_end_branch: BranchRef | null;
  old_cod_amount: number | null;
  new_cod_amount: number | null;
  customer_remark: string | null;
  process_remark: string | null;
  /** "dd-MM-yyyy HH:mm:ss" in Asia/Vientiane — NOT ISO-8601. See parseRequestDate(). */
  requested_at: string;
  processed_at: string | null;
}

export interface EligibilityCurrent {
  receiver_name: string | null;
  /** Bare subscriber number — no `020` prefix. */
  receiver_tel: string | null;
  end_branch: BranchRef | null;
  start_branch_id: number | null;
  /** A JSON number, not a formatted string. */
  cod_amount: number | null;
}

export interface Eligibility {
  can_update: boolean;
  reason: string | null;
  message: string | null;
  /** ABSENT (not null) on every refusal — never read it when can_update is false. */
  current?: EligibilityCurrent;
}

export interface CreateUpdateRequestPayload {
  receiver_name?: string | null;
  receiver_tel?: string | null;
  /** A number, not the string the picker holds. */
  end_branch_id?: number | null;
  cod_amount?: number | null;
  remark?: string | null;
}

/** What the parcel drawer should render for this shipment. */
export type UpdateRequestUi =
  | "hidden" // dark, 404, not the sender, company account, or the call failed
  | "canEdit" // show the edit-destination button
  | "blocked" // no button; optionally render eligibility.message
  | "pending" // amber banner + orange tag
  | "approved"; // green banner + green tag

/**
 * The whole entry-point decision, as one pure function.
 *
 * Three rules are encoded here:
 *  1. R (the request) wins over E (eligibility), so the banner and the button can never
 *     contradict each other.
 *  2. `rejected` is deliberately NOT a case — it falls through and renders like
 *     "never requested", which is the mobile app's product decision.
 *  3. Every failure degrades to `hidden`; none of them may block the drawer rendering.
 */
export function resolveUpdateRequestUi(opts: {
  /** null = the call 404'd or failed. */
  eligibility: Eligibility | null;
  /** null = R 404'd, i.e. nothing to show. */
  request: UpdateRequest | null;
  /** Refused by middleware with no `reason` to render — hide the entry point. */
  isCompanyAccount: boolean;
}): UpdateRequestUi {
  if (opts.isCompanyAccount) return "hidden";

  if (opts.request) {
    if (opts.request.status === "pending") return "pending";
    if (opts.request.status === "approved") return "approved";
    // 'rejected' falls through on purpose — do NOT add a case for it.
  }

  if (!opts.eligibility) return "hidden";
  return opts.eligibility.can_update ? "canEdit" : "blocked";
}

/**
 * The API answers 422 with two different shapes and the caller must branch on which
 * key is present. Reading `reason` unconditionally yields undefined for every
 * field-validation failure.
 */
export type ApiRefusal =
  | { kind: "fields"; errors: Record<string, string[]> }
  | { kind: "reason"; reason: string; message: string }
  | { kind: "other" };

export function readApiRefusal(error: any): ApiRefusal {
  const data = error?.response?.data;
  if (error?.response?.status === 422 && data?.errors) {
    return { kind: "fields", errors: data.errors };
  }
  if (data?.reason) {
    return { kind: "reason", reason: data.reason, message: data.message ?? "" };
  }
  return { kind: "other" };
}

/**
 * The four branch codes that can still fire at submit time even though the picker only
 * offered valid branches (the list and the submit are separate unlocked requests).
 * On these, send the user back to step 1 and re-fetch the picker.
 */
const STALE_BRANCH_REASONS = [
  "branch_inactive",
  "branch_blocked",
  "branch_same_as_start",
  "branch_same_as_current",
];

export const isStaleBranchReason = (reason: string): boolean =>
  STALE_BRANCH_REASONS.includes(reason);

/** `shipment_busy` is the ONLY refusal that is safe to auto-retry. */
export const isRetryableReason = (reason: string): boolean => reason === "shipment_busy";
