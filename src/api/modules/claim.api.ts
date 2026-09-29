/**
 * Claim API — the customer-facing endpoints of the claim feature (ແຈ້ງບັນຫາ).
 *
 * Contract: CLAIM-CUSTOMER-WEB-API.md. Every path below is one the Flutter customer
 * app calls, so behaviour must stay identical between app and web.
 *
 * Things handled elsewhere, deliberately not repeated here:
 *  - `Authorization` and the `Locale` header are set by the shared request
 *    interceptor. `Locale` (not `Accept-Language`) is the one the backend reads, and
 *    a value outside en|lo|zh 403s every request — `toBackendLocale` already clamps.
 *  - Every multipart call MUST pass `MULTIPART` as its headers. The shared axios
 *    instance defaults to `Content-Type: application/json`, and axios reacts to that
 *    by running `JSON.stringify(formDataToJSON(data))` over the body
 *    (axios/lib/defaults/index.js) — the File collapses to `{}` and the server
 *    reports "the passbook image must be an image" for a field it did receive.
 *    Declaring multipart only exists to keep that branch from firing: the browser
 *    still writes the real header, because `resolveConfig` clears it for FormData so
 *    the boundary can be generated.
 *
 * Two response shapes to keep straight (§1.3):
 *  - single object  → payload at `data`
 *  - list           → paginator at `data`, ROWS at `data.data`
 *    Reading the wrong depth returns an empty array that looks exactly like
 *    "this customer has never claimed".
 */

import { api } from "@/plugins/axios";
import type {
  Claim,
  ClaimConfig,
  ClaimListParams,
  ClaimPage,
  ClaimableShipment,
  CreateClaimPayload,
  CreatePayoutAccountPayload,
  PayoutAccount,
  ShipmentRow,
} from "@/types/claim";

/**
 * Required on every FormData request — see the header note above. Without it axios
 * silently turns the upload into JSON and the files never arrive as files.
 */
const MULTIPART = { "Content-Type": "multipart/form-data" };

/** Unwraps the response envelope for a single object. */
function payloadOf<T>(body: any): T | null {
  return (body?.data ?? null) as T | null;
}

/**
 * Finds the paginator regardless of which level the rows sit at.
 *
 * The contract says the rows are at `data.data`, but the shipment-orders endpoint in
 * this app serialises its paginator at the top level (see `inboundStore`). Probing
 * for the array instead of assuming a depth keeps a silent empty list from being
 * mistaken for "no records".
 */
function paginatorOf<T>(body: any): { rows: T[]; page: any } {
  if (Array.isArray(body?.data?.data)) return { rows: body.data.data, page: body.data };
  if (Array.isArray(body?.data)) return { rows: body.data, page: body };
  return { rows: [], page: {} };
}

export const claimApi = {
  /**
   * §3.1 — enums, labels and limits. Load before rendering anything; the backend
   * caches it per locale for 30 minutes and the client caches it for the session.
   */
  async config(): Promise<ClaimConfig | null> {
    const response = await api.get("/claims/config");
    return payloadOf<ClaimConfig>(response.data);
  },

  /**
   * §3.2 — the customer's shipments, for the bill picker.
   *
   * `status=all_status` is REQUIRED: without it the backend skips the filter block
   * entirely and returns a different set of bills than the tracking screen shows.
   * The search param is `q`, not `search` — the wrong name fails silently.
   *
   * `type` picks ONE side: `send` (bills I sent) or `receive` (bills sent to me).
   * There is no "both" value and the default is `send`, so a receiver who only gets
   * the default sees an empty list — the store fires both and merges.
   *
   * This list is a convenience, not an authorisation. Whether a bill can actually be
   * claimed is decided by `shipmentEligibility` alone.
   */
  async shipments({
    type = "send" as "send" | "receive",
    page = 1,
    limit = 20,
    query = "",
  } = {}): Promise<{
    rows: ShipmentRow[];
    page: any;
  }> {
    const response = await api.get("/v1/auth/users/me/shipments/orders", {
      params: {
        status: "all_status",
        type,
        page,
        limit,
        sort_order: "desc",
        ...(query ? { q: query } : {}),
      },
    });
    return paginatorOf<ShipmentRow>(response.data);
  },

  /**
   * §3.3 — the eligibility gate. Throws on 403 (caller is not the sender or receiver)
   * and 404 (no such bill); both carry a localised `message` meant for the user.
   *
   * Its `id` is the ONLY source of the `shipment_id` the create call needs — the form
   * holds a tracking number, which cannot be posted directly.
   */
  async shipmentEligibility(shipmentNumber: string): Promise<ClaimableShipment | null> {
    const response = await api.get(
      `/claims/shipments/${encodeURIComponent(shipmentNumber)}`
    );
    return payloadOf<ClaimableShipment>(response.data);
  },

  /** §3.4 — payout accounts, a plain array with the default first. */
  async payoutAccounts(): Promise<PayoutAccount[]> {
    const response = await api.get("/claims/payout-accounts");
    const data = payloadOf<PayoutAccount[]>(response.data);
    return Array.isArray(data) ? data : [];
  },

  /** §3.5 — add a payout account. The new one becomes the default server-side. */
  async createPayoutAccount(payload: CreatePayoutAccountPayload): Promise<PayoutAccount | null> {
    const form = new FormData();
    form.append("bank_name", payload.bank_name);
    form.append("account_name", payload.account_name);
    // Sent as a string: converting to a number would eat a leading zero.
    form.append("account_number", payload.account_number);
    if (payload.passbook_image) form.append("passbook_image", payload.passbook_image);

    const response = await api.post("/claims/payout-accounts", form, {
      headers: MULTIPART,
    });
    return payloadOf<PayoutAccount>(response.data);
  },

  /**
   * §3.6 — file a claim for one or more bills. Answers 200 OR 201; axios treats both
   * as success, which matters because showing an error on 201 leads the user to
   * submit again and get refused with "this bill already has an open claim".
   *
   * Always sent in the multi-bill shape (`parcels[i][...]`), even for one bill: the
   * server accepts it for any count, and one shape keeps 422 keys uniform
   * (`parcels.0.images`) so errors land on the right bill card. Top-level
   * `shipment_id` / `claim_kind` / ... must NOT be sent alongside — they are
   * `prohibited` next to `parcels` and answer 422.
   *
   * The request is all-or-nothing: one failing bill means no claim is created.
   *
   * Images must already be compressed under `config.intake.max_file_bytes` — going
   * over gets a 413 from nginx as HTML, with no message to show.
   */
  async create(payload: CreateClaimPayload): Promise<Claim | null> {
    const form = new FormData();
    form.append("contact_number", payload.contact_number);
    if (payload.contact_name) form.append("contact_name", payload.contact_name);
    form.append("payee_name", payload.payee_name);
    form.append("payee_bank", payload.payee_bank);
    form.append("payee_account_no", payload.payee_account_no);

    payload.parcels.forEach((parcel, i) => {
      form.append(`parcels[${i}][shipment_id]`, String(parcel.shipment_id));
      form.append(`parcels[${i}][claim_kind]`, parcel.claim_kind);
      form.append(`parcels[${i}][claimed_amount]`, parcel.claimed_amount);
      form.append(`parcels[${i}][description]`, parcel.description);
      // Indexed per bill: a photo of a broken box is evidence for that bill only.
      parcel.images.forEach((image) => form.append(`parcels[${i}][images][]`, image));
    });

    const response = await api.post("/claims", form, { headers: MULTIPART });
    return payloadOf<Claim>(response.data);
  },

  /** §3.7 — the customer's own claims. Backend scopes by user id / phone. */
  async list(params: ClaimListParams = {}): Promise<ClaimPage> {
    const response = await api.get("/claims", {
      params: {
        page: params.page ?? 1,
        per_page: params.per_page ?? 20,
        ...(params.search ? { search: params.search } : {}),
        ...(params.from ? { from: params.from } : {}),
        ...(params.to ? { to: params.to } : {}),
      },
    });
    const { rows, page } = paginatorOf<ClaimPage["data"][number]>(response.data);
    return {
      current_page: page.current_page ?? 1,
      last_page: page.last_page ?? 1,
      per_page: page.per_page ?? params.per_page ?? 20,
      total: page.total ?? rows.length,
      data: rows,
    };
  },

  /** §3.8 — full claim, including `events`, `attachments` and `permissions`. */
  async get(id: number | string): Promise<Claim | null> {
    const response = await api.get(`/claims/${id}`);
    return payloadOf<Claim>(response.data);
  },

  /**
   * §3.9 — one attachment's bytes.
   *
   * There is no public or signed URL by design: the evidence is photos of damaged
   * property and receipts with names and prices, so the file needs the bearer token.
   * That also means it cannot go in an `<img src>` — the caller turns this blob into
   * an object URL and revokes it afterwards.
   */
  async attachment(claimId: number | string, attachmentId: number | string): Promise<Blob> {
    const response = await api.get(`/claims/${claimId}/attachments/${attachmentId}`, {
      responseType: "blob",
    });
    return response.data as Blob;
  },

  /**
   * §3.10 — send extra documents.
   *
   * Side effect worth knowing: on a `pending` claim carrying an `info_request`, a
   * customer upload clears that request server-side, flipping the claim from
   * "waiting on you" back to "waiting on us". Callers must refetch afterwards.
   *
   * `claimItemId` pins the files to one bill of a multi-bill claim; without it they
   * are filed at case level.
   */
  async addAttachments(
    claimId: number | string,
    kind: string,
    images: File[],
    claimItemId?: number | null
  ): Promise<boolean> {
    const form = new FormData();
    form.append("kind", kind);
    if (claimItemId != null) form.append("claim_item_id", String(claimItemId));
    images.forEach((image) => form.append("images[]", image));

    await api.post(`/claims/${claimId}/attachments`, form, { headers: MULTIPART });
    return true;
  },

  /**
   * §3.11 — withdraw one's own claim.
   *
   * `reason` is free text on purpose. A 400 here is not a bug: it means the window
   * closed (assessment already started), and the server's message says so.
   */
  async cancel(claimId: number | string, reason: string): Promise<Claim | null> {
    const response = await api.post(`/claims/${claimId}/cancel`, { reason });
    return payloadOf<Claim>(response.data);
  },
};
