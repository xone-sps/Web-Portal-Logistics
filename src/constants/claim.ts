/**
 * The few claim rules that are legitimately client-side.
 *
 * Everything else — status labels, claim kinds, the cancellable window, the upload
 * ceiling — comes from `GET /claims/config` at runtime and must NOT be duplicated
 * here (CLAIM-CUSTOMER-WEB-API.md §3.1, §7).
 *
 * What lives here is presentation shaping the API does not publish: which raw events
 * become a visible timeline row, and how the six customer terms group into tabs.
 * Both are ports of the Flutter app so web and app tell the same story.
 */

import type { CustomerTerm } from "@/types/claim";

// --- Timeline (§4.3) ---------------------------------------------------------
// 15 internal actions collapse into 7 steps the customer can act on. An action that
// is not in this map is NOT shown: `dispute` is us arguing with a branch, `sync` is
// the ERP poller talking to itself, and `cancel` has no row in the app's map.

export type TimelineStep =
  | "awaiting"
  | "accepted"
  | "checking"
  | "evaluating"
  | "processing"
  | "compensated"
  | "rejected";

export const ACTION_TO_STEP: Record<string, TimelineStep> = {
  create: "awaiting",
  accept: "accepted",
  contact: "checking",
  request_info: "checking",
  info_provided: "checking",
  assess: "evaluating",
  submit: "processing",
  sign_off: "processing",
  release: "processing",
  pay: "compensated",
  resolve: "compensated",
  reject: "rejected",
};

/** Tailwind classes for the timeline dot, per step. */
export const STEP_DOT_CLASS: Record<TimelineStep, string> = {
  awaiting: "bg-gray-100 text-gray-500",
  accepted: "bg-green-50 text-green-600",
  checking: "bg-green-50 text-green-600",
  evaluating: "bg-green-50 text-green-600",
  processing: "bg-green-50 text-green-600",
  compensated: "bg-green-100 text-green-700",
  rejected: "bg-red-50 text-red-600",
};

// --- List tabs (§4.4) --------------------------------------------------------

export type ClaimTabKey = "processing" | "completed" | "declined" | "all";

/**
 * `approved` sits under "in progress", NOT "done": the claim is approved but the
 * money has not reached the customer yet, and filing it under "finished" invites
 * "so where is my money?".
 */
export const TAB_TERMS: Record<ClaimTabKey, CustomerTerm[]> = {
  processing: ["received", "action_required", "under_review", "approved"],
  completed: ["paid"],
  declined: ["declined"],
  all: [],
};

export const CLAIM_TABS: { key: ClaimTabKey; labelKey: string }[] = [
  { key: "processing", labelKey: "issue.tab.processing" },
  { key: "declined", labelKey: "issue.tab.rejected" },
  { key: "completed", labelKey: "issue.tab.completed" },
  { key: "all", labelKey: "issue.tab.all" },
];

/** ant-design-vue tag colour per customer term. */
export const TERM_COLOR: Record<string, string> = {
  received: "default",
  action_required: "warning",
  under_review: "processing",
  approved: "green",
  paid: "success",
  declined: "error",
};

// --- Cancel reasons (§3.11) --------------------------------------------------
// The endpoint takes FREE TEXT, on purpose: the wording belongs to the client. The
// app offers three presets plus a typed reason, and sends the TEXT, never a code.

export const CANCEL_REASON_KEYS = [
  "issue.cancelReason.wrongBill",
  "issue.cancelReason.wrongDetails",
  "issue.cancelReason.other",
] as const;

/** Attachment kinds a customer is allowed to send (§3.10). */
export const CUSTOMER_ATTACHMENT_KINDS = [
  "damage_photo",
  "receipt",
  "payee_bank",
  "payment_evidence",
  "contact_evidence",
  "other",
] as const;

/** UI-side description cap. The server allows 1000; the form is the control (§3.6). */
export const MAX_DESCRIPTION = 300;
/** Cancel reason cap, matching the server's `max:500`. */
export const MAX_CANCEL_REASON = 500;
