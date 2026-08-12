# ⚠️ SUPERSEDED — Change Destination Branch (original frontend-side request)

> **Do not implement from this file.** It was our request to the backend, written against
> a local mock before the API existed. The backend replied with a different design, and
> **that reply is the contract**:
>
> ### → `src/utils/SHIPMENT_UPDATE_REQUEST_WEB_PORTAL_INTEGRATION.md`
>
> What this file got wrong, in short:
> - The feature is **"shipment update request"** — it corrects receiver name, receiver
>   phone, destination branch **and COD amount**, not just the branch.
> - Endpoints are `v2/auth/users/me/shipments/{billNumber}/update-request*`, keyed on the
>   **bill number in the URL path**. The paths below do not exist.
> - **There is no cancel endpoint and none is planned.**
> - Status is **deliberately not** added to `GET /v1/orders/tracking/{number}` — that
>   endpoint is public, so the status needs its own authenticated call.
> - Statuses are `pending` / `approved` / `rejected`, not `pending_review` / `cancelled`.
> - The window opens only **after the parcel arrives** at its destination branch.
>
> Kept for history: it records what the UI originally assumed and the questions we asked.

---

# Change Destination Branch — Backend API Specification (original request)

Customer-facing feature that lets a customer request a change of the **destination branch**
of a parcel that is already in transit, and lets them cancel that request while it is still
pending.

Design source: `docs/change destination/ລູກຄ້າຂໍປ່ຽນປາຍທາງ.pdf`

> **Status: the frontend is built and merged, but runs against a local mock.**
> Everything in this document is what the frontend already expects. Nothing here is
> implemented on the server yet.

## How we want to work on this

The frontend UI is **frozen as-is for now**. This document describes what it currently sends
and expects — treat it as a starting reference, **not as a fixed requirement**.

1. You build the API the way that fits the backend best.
2. **You send us back an MD file documenting the API you actually built** — see §9 for the
   template and what it must contain.
3. We adapt the frontend to your real contract afterwards.

So if something in this document is awkward on your side — different field names, different
endpoint paths, a different status flow — **change it**. Just document what you did in your
response file and we will follow. Do not block on matching this document exactly.

The only part we genuinely need is §7 (the parcel must carry its own change-destination
status), because the current mock keeps it in browser storage and it disappears across devices.

---

## 1. Summary of what is needed

| # | What | Method + path | Priority |
|---|------|---------------|----------|
| 1 | Submit a change-destination request | `POST /v1/auth/users/me/shipments/change-destination` | Required |
| 2 | Cancel a pending request | `POST /v1/auth/users/me/shipments/change-destination/cancel` | Required |
| 3 | Expose request status on the parcel | add `change_destination` object to `GET /v1/orders/tracking/{shipment_number}` | Required |
| 4 | Expose request status in the parcel list | add `change_destination` to `GET /v1/auth/users/me/shipments/orders` rows | Recommended |
| 5 | Branch approve / reject | internal staff endpoint (out of scope for the customer portal) | Required, separate |

All customer endpoints use the existing Bearer token auth
(`src/plugins/axios.ts` + auth interceptor). Base URL is `VITE_BASE_API_URL`.

---

## 2. Business rules

These rules are shown to the customer in the UI, so the server must enforce them —
the frontend checks are convenience only and must not be trusted.

1. **COD bills only.** A parcel with no COD amount cannot change destination.
   The frontend hides the button when `total_price <= 0`, but the server must reject it too.
2. **Once per bill.** A parcel may have at most one *approved* change of destination for its
   whole lifetime.
3. **One active request at a time.** While a request is `pending_review`, a second request for
   the same parcel must be rejected.
4. **Free of charge.** Changing the destination does not add any fee. Freight is **not**
   recalculated for the new branch — this is a deliberate product decision shown in the UI text
   ("ປ່ຽນປາຍທາງຟຣີ"). Please confirm this is acceptable on the finance side before launch.
5. **New branch must differ** from the current destination branch.
6. **Timing window.** The request only makes sense before the parcel is handed to the receiver.
   Please confirm the exact cut-off status with operations — the frontend currently offers the
   action on the *In transit* and *Arrived at destination* tabs.
7. **Approval is done by branch staff**, not by the customer. The customer portal only creates
   and cancels requests.
8. **Cancel is only possible while `pending_review`.** Once approved, the request is final and
   the UI hides the cancel button.

---

## 3. Data model

Suggested table `shipment_change_destination_requests`:

| Column | Type | Notes |
|--------|------|-------|
| `id` | PK | |
| `shipment_number` | string, indexed | **The key the frontend uses** — see §6 |
| `shipment_id` | FK → shipments | |
| `customer_id` | FK → users | who requested it |
| `from_branch_id` | FK → branches | destination branch before the change |
| `receive_branch_id` | FK → branches | the requested new destination branch |
| `receiver_name` | string, nullable | may be updated together with the branch |
| `receiver_phone_number` | string, nullable | full number incl. prefix, e.g. `02055902233` |
| `cod_amount` | integer | LAK, snapshot at request time |
| `status` | enum | `pending_review` \| `approved` \| `rejected` \| `cancelled` |
| `requested_at` | datetime | |
| `resolved_at` | datetime, nullable | when approved / rejected / cancelled |
| `resolved_by` | FK → users, nullable | staff who approved or rejected |
| `reject_reason` | string, nullable | |

### Status values

| Status | Meaning | UI result |
|--------|---------|-----------|
| `pending_review` | Waiting for the destination branch to confirm | Amber banner "ກຳລັງດຳເນີນການປ່ຽນປາຍທາງ" + orange tag + **Cancel** button |
| `approved` | Branch confirmed; parcel is rerouted | Green banner "ຢືນຢັນຂໍ້ມູນປ່ຽນປາຍທາງແລ້ວ" + green tag, edit + cancel hidden |
| `cancelled` | Customer withdrew the request | Treated as *no request*; parcel becomes editable again |
| `rejected` | Branch refused | **Not yet handled in the UI** — see §8 |

---

## 4. Endpoint 1 — Create request

```
POST /v1/auth/users/me/shipments/change-destination
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body** (exactly what the frontend sends today):

```json
{
  "shipment_id": "VTE1234567890",
  "shipment_number": "VTE1234567890",
  "receive_branch_id": "42",
  "receiver_name": "ໜອງໜ້ຽວ",
  "receiver_phone_number": "02055902233",
  "branch_name": "ດົງໂດກ1 (ໄຟແດງດົງໂດກ)",
  "cod_amount": 120000
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `shipment_id` | string | yes | ⚠️ **May contain the shipment number, not a numeric id** — see §6 |
| `shipment_number` | string | yes | The bill number, e.g. `VTE1234567890` |
| `receive_branch_id` | string | yes | Sent as a **string**; it is `branches.id` stringified |
| `receiver_name` | string | no | Empty string if the customer left it blank |
| `receiver_phone_number` | string | no | Full number with prefix (`020`/`030`) + 8 digits |
| `branch_name` | string | no | Display-only echo; server should ignore and resolve the real name from `receive_branch_id` |
| `cod_amount` | integer | no | Display-only echo; server should use its own COD value |

> `branch_name` and `cod_amount` exist only so the mock could render the confirmation screen.
> **Do not trust them.** Once the real API is in place they can be dropped from the payload —
> tell us and we will remove them.

**Success response** `200`:

```json
{
  "shipment_number": "VTE1234567890",
  "shipment_id": 998877,
  "receive_branch_id": 42,
  "branch_name": "ດົງໂດກ1 (ໄຟແດງດົງໂດກ)",
  "receiver_name": "ໜອງໜ້ຽວ",
  "receiver_phone_number": "02055902233",
  "cod_amount": 120000,
  "status": "pending_review",
  "requested_at": "2026-08-10T09:12:00+07:00"
}
```

The frontend reads `status` from this response and stores the whole object to render the
confirmation screen. Returning all fields above is the safest contract.

**Error responses** — return a non-2xx with a `message` the UI can surface:

| Case | Suggested status |
|------|------------------|
| Parcel has no COD | `422` |
| A request is already pending for this parcel | `409` |
| The parcel already used its one allowed change | `409` |
| New branch equals current destination | `422` |
| Parcel too far along / already delivered | `422` |
| Parcel does not belong to this customer | `403` |
| Unknown shipment or branch | `404` |

---

## 5. Endpoint 2 — Cancel request

```
POST /v1/auth/users/me/shipments/change-destination/cancel
Authorization: Bearer <token>
Content-Type: application/json
```

**Request body:**

```json
{
  "shipment_id": "VTE1234567890",
  "shipment_number": "VTE1234567890"
}
```

**Success response** `200` — body is not read by the frontend; any 2xx is treated as success.
Returning the updated request object with `"status": "cancelled"` is preferred for consistency.

**Errors:**

| Case | Suggested status |
|------|------------------|
| No pending request for this parcel | `404` |
| Request already `approved` (too late to cancel) | `409` |
| Not the owner of the parcel | `403` |

---

## 6. ⚠️ Important: which identifier the frontend sends

The change-destination dialog is opened from the **parcel detail drawer**, whose data comes from
the tracking endpoint (`GET /v1/orders/tracking/{number}`). That payload contains
`bill_number` but **no numeric shipment id**.

As a result, `shipment_id` in the request body currently falls back to the shipment/bill number:

```ts
// src/components/modals/ChangeDestinationBranchModal.vue
shipment_id: String(props.parcel?.shipment_id ?? props.parcel?.id ?? shipmentNumber.value),
```

**Please make `shipment_number` the authoritative lookup key** and treat `shipment_id` as
optional/advisory. Alternatively, add a numeric `shipment_id` to the tracking response and we
will send it properly — either option works, just tell us which you prefer.

---

## 7. Endpoint 3 — Expose status on the parcel (required)

Right now the frontend remembers submitted requests in `localStorage`, which means the status
disappears on another device or browser. This is the single most important part of the work:
**the parcel payload must carry its own change-destination state.**

Add a nullable `change_destination` object to `shipment_info` in:

```
GET /v1/orders/tracking/{shipment_number}
```

```json
{
  "shipment_info": {
    "bill_number": "VTE1234567890",
    "...": "... existing fields unchanged ...",
    "change_destination": {
      "shipment_number": "VTE1234567890",
      "receive_branch_id": 42,
      "branch_name": "ດົງໂດກ1 (ໄຟແດງດົງໂດກ)",
      "receiver_name": "ໜອງໜ້ຽວ",
      "receiver_phone_number": "02055902233",
      "cod_amount": 120000,
      "status": "pending_review",
      "requested_at": "2026-08-10T09:12:00+07:00"
    }
  },
  "tracking_events": []
}
```

Rules:

- Send `"change_destination": null` (or omit it) when there is no active request.
- **Do not send `cancelled` records** — omit them entirely, otherwise the parcel stays locked.
- `branch_name` must be the **new** destination branch name, already localised if possible.
- Once `status` is `approved`, the parcel's normal `destination_branch` fields should also
  reflect the new branch, so the bill shows the correct route.

The frontend reads it here — no code change needed on our side if the shape matches:

```ts
// src/components/modals/TrackingView.vue
const d = props.parcelData as any;
if (!d?.change_destination) return null;
```

### Recommended: same field on the list endpoint

Adding `change_destination` to each row of
`GET /v1/auth/users/me/shipments/orders` would let us show the status tag directly in the
parcel table without opening the drawer. Not required for the current UI, but cheap if the join
is already there.

---

## 8. Open questions

**You do not need to answer these before starting.** Decide whatever makes sense on your side
and simply record the decision in your response document (§9). We will adjust the UI to match.

1. **`rejected` status has no UI yet.** If the branch can reject a request, we need to know, and
   we will add a red banner + reject reason. Does the approval flow allow rejection?
2. **Cut-off point.** Up to which parcel status may a customer still request a change?
   (Currently the button is offered on *In transit* and *Arrived at destination*.)
3. **Freight recalculation.** The UI promises the change is free. Confirmed?
4. **COD amount.** The form shows COD as read-only. Can the customer ever change the COD amount
   together with the destination, or is it always fixed?
5. **Receiver name/phone.** These are editable in the form. Should they update the shipment
   record immediately, or only when the request is approved?
6. **Notification.** Should the customer be notified when the branch approves/rejects
   (push / SMS / in-app)? Nothing is wired up for this yet.
7. **History.** Do you want a list endpoint of the customer's past requests? Not needed for the
   current screens.

---

## 9. What we need back from you — response document

Please send us an MD file describing the API you actually implemented. Name it something like
`CHANGE_DESTINATION_API_BACKEND.md`. It does not need to be long — it needs to be **exact**.

The frontend cannot be wired up without items 1–4 below. Items 5–7 save us a round of questions.

### Required

**1. Endpoint list** — for every endpoint: method, full path, and what it is for.

**2. Request format** — for each endpoint, a real JSON example plus a field table:

| Field | Type | Required | Notes |
|-------|------|----------|-------|

Please be explicit about types we tend to get wrong: is `receive_branch_id` a **number or a
string**? Is the phone number stored **with or without** the `020` prefix? Is money an
**integer in LAK** or a decimal?

**3. Response format** — a real JSON example of a success response for each endpoint, copied
from an actual call rather than written by hand. Include the full envelope if there is one
(e.g. `{ "data": {...} }` vs. the bare object).

**4. The `change_destination` object on the parcel** (§7) — the exact shape you attach, which
endpoints include it, and what is sent when there is **no** active request (`null`? omitted?
empty object?).

**5. Status values** — the exact strings, since we switch UI colours and buttons on them:

| Status string | Meaning | Can the customer cancel it? |
|---------------|---------|------------------------------|

If you add a status we do not have (e.g. `rejected`), say so — we will add the UI for it.

**6. Error responses** — the HTTP status code and body shape for each failure case, and which
field holds the message we should display to the customer.

```json
{ "message": "...", "error_code": "..." }
```

If there are error codes, list them. We would rather show our own translated Lao message keyed
on a stable code than display a raw English string from the server.

**7. Decisions on §8** — one line each is enough. Especially:
- up to which parcel status a change can be requested,
- whether a request can be **rejected** by the branch,
- whether freight is recalculated for the new destination.

### Nice to have

- A `curl` example per endpoint, or a Postman collection.
- Which environment it is deployed to and when we can start testing against it.
- Whether anything is behind a feature flag or requires a specific account/permission.

### Skeleton you can copy

```markdown
# Change Destination API — Backend Implementation

Base URL: ...
Auth: Bearer token

## 1. Endpoints
| Method | Path | Purpose |
|--------|------|---------|

## 2. POST <path> — create request
### Request
```json
```
| Field | Type | Required | Notes |
|-------|------|----------|-------|

### Response 200
```json
```
### Errors
| HTTP | error_code | When | Message shown |
|------|-----------|------|---------------|

## 3. POST <path> — cancel request
(same structure)

## 4. change_destination object on the parcel
Included in: ...
When no request exists: ...
```json
```

## 5. Status values
| Status | Meaning | Customer can cancel |
|--------|---------|---------------------|

## 6. Business rules enforced by the server
- ...

## 7. Answers to open questions
- Cut-off status: ...
- Rejection supported: yes / no
- Freight recalculated: yes / no
- ...

## 8. Testing
Environment: ...
Test account / sample shipment numbers: ...
```

---

## 10. Frontend reference

Files implementing this feature, if you need to check exact behaviour:

| File | Role |
|------|------|
| `src/stores/parcel/manageOrderStore.ts` | `requestChangeDestination()`, `cancelChangeDestination()`, `getChangeDestinationRequest()`, types, mock flag |
| `src/components/modals/ChangeDestinationBranchModal.vue` | 3-step wizard: form → review → success |
| `src/components/modals/TrackingView.vue` | Parcel detail drawer: status banner, tag, requested-details dialog, cancel dialog |
| `src/pages/parcel/outboundParcel/OutboundProcessing.vue` | `/parcel/outbound` — In transit tab |
| `src/pages/parcel/outboundParcel/OutboundArrived.vue` | `/parcel/outbound/arrived` — Arrived tab |
| `src/locales/{lo,en,zh}.ts` | `changeDestination.*` translations (Lao / English / Chinese) |

Branch list for the picker uses the existing `GET /v1/listing/branches` and reads
`name`, `code`, `province.name`, `district.name` — no change needed there.

### How to remove the mock

1. Set `CHANGE_DESTINATION_USE_MOCK = false` in `manageOrderStore.ts`.
2. Delete `readChangeDestRequests` / `writeChangeDestRequests` and the
   `changeDestinationRequests` state — the server response in `change_destination` replaces it.
3. Ask users to clear the `hal_change_destination_requests` localStorage key, or bump its name,
   so stale mock records do not linger.
