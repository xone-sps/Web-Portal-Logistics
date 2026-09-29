/**
 * Helpers for the claim feature (ແຈ້ງບັນຫາ).
 *
 * Contract: CLAIM-CUSTOMER-WEB-API.md
 */

/**
 * Pulls a displayable message out of an error body.
 *
 * The API localises `message` server-side, so it can be shown to the user as-is —
 * EXCEPT on VALIDATION_FAILED, where `message` arrives as an array. Rendering that
 * straight into the DOM gives the user "[object Object]" (§1.3).
 */
export function messageOf(body: any): string | null {
  const raw = body?.message ?? body?.error;
  if (Array.isArray(raw)) return raw.filter(Boolean).join(" · ");
  return typeof raw === "string" && raw ? raw : null;
}

/**
 * Field-level validation errors from a 422, flattened to `{ field: "msg" }`.
 * `body.errors` values may be a string or an array of strings.
 */
export function fieldErrorsOf(body: any): Record<string, string> {
  const errors = body?.errors;
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) return {};
  return Object.fromEntries(
    Object.entries(errors).map(([field, value]) => [
      field,
      Array.isArray(value) ? value.filter(Boolean).join(" · ") : String(value),
    ])
  );
}

/**
 * The message to show for a failed request.
 *
 * 413 is special: nginx rejects the upload before Laravel sees it and answers with an
 * HTML error page, so there is no `message` to read — the caller supplies its own
 * copy for that case (§1.4).
 */
export function errorMessageOf(error: any, tooLargeText: string): string | null {
  if (error?.response?.status === 413) return tooLargeText;
  return messageOf(error?.response?.data);
}

/**
 * Formats a money value for display.
 *
 * Every amount in this API is a decimal STRING and must stay one: parsing to float to
 * compare amounts is what previously kept fully-paid claims from closing. This only
 * trims a trailing `.00` — a real fractional part is kept ("450000.50").
 */
export function formatClaimAmount(value: string | number | null | undefined): string {
  if (value == null || value === "") return "-";
  const text = String(value);
  const trimmed = text.replace(/\.00$/, "");
  const [whole, fraction] = trimmed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction ? `${grouped}.${fraction}` : grouped;
}

/**
 * Whether a picked file carries one of the extensions the server accepts.
 *
 * Checking the EXTENSION, not `file.type`, is deliberate. `type.startsWith("image/")`
 * lets webp, gif and heic through — all of them are images to the browser, none of
 * them pass the backend's `mimes:jpg,jpeg,png` rule. A file small enough to skip
 * compression then reaches the server untouched and comes back as
 * "must be a file of type: jpg, jpeg, png".
 */
export function hasAcceptedExtension(file: File, acceptedTypes: string[]): boolean {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return acceptedTypes.map((type) => type.toLowerCase()).includes(extension);
}

/** The `accept` attribute for a file input, built from the config's type list. */
export function acceptAttribute(acceptedTypes: string[]): string {
  return acceptedTypes.map((extension) => `.${extension}`).join(",");
}

/** What the claimed-amount field accepts: positive, at most two decimals (§4.5). */
export function isValidClaimedAmount(value: string): boolean {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) return false;
  // The server allows min:0, but a 0-kip claim is not actionable by anyone.
  return Number(value) > 0;
}

/**
 * Adds decimal-string amounts for DISPLAY (a multi-bill total), without floats.
 *
 * Works in integer cents via BigInt so "0.10" + "0.20" is exactly "0.30". Never use
 * the result to decide anything — the server's own totals are authoritative (§3.8).
 */
export function sumClaimAmounts(values: (string | null | undefined)[]): string {
  let cents = 0n;
  for (const value of values) {
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value ?? "").trim());
    if (!match) continue;
    cents += BigInt(match[1]) * 100n + BigInt((match[2] ?? "").padEnd(2, "0") || "0");
  }
  const whole = cents / 100n;
  const fraction = (cents % 100n).toString().padStart(2, "0");
  return `${whole}.${fraction}`;
}

/**
 * The bill column for a claim: its first bill, plus how many more it holds.
 * `shipment_number` on a list row is the FIRST bill only (§3.7).
 */
export function claimBillsText(
  claim: { shipment_number?: string | null; parcels?: { total: number } | null },
  moreText: (count: number) => string
): string {
  const first = claim.shipment_number || "-";
  const extra = (claim.parcels?.total ?? 1) - 1;
  return extra > 0 ? `${first} ${moreText(extra)}` : first;
}
