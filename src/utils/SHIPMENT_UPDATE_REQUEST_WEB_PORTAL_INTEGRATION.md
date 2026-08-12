# Shipment Update Request — HAL Portal (Vue 3) integration guide

**This is the reply to your `docs/change destination/CHANGE_DESTINATION_API.md` §9.**
You asked us to build the API the way that fits the backend, then send back an MD
describing what we actually built. This is that file.

- **Target repo** `Hal-Portal` (Vue 3 + Vite + TS + Ant Design Vue + Pinia)
- **Backend** merged to `main`, deployed, ships **dark** behind a server flag (§0.2)
- **Suggested home in your repo** `docs/change destination/CHANGE_DESTINATION_API_BACKEND.md`
- **Complete and self-contained** — you do not need the backend repo to work from it.

> **The short version.** The API exists, but it is **not** the API your mock assumes.
> It is called **"shipment update request"**, not "change destination"; it is keyed on
> the **bill number**, not `shipment_id`; it covers **receiver name / receiver phone /
> destination branch / COD amount** (not just the branch); there is **no cancel
> endpoint**; and the request status is **not** and **will not be** added to
> `GET /v1/orders/tracking/{number}`. Read §0.4 before touching code.

---

## Table of contents

- [0. Read this first](#0-read-this-first)
- [1. The contract — your §9 answered](#1-the-contract--your-9-answered)
- [2. The lifecycle and how the portal renders it](#2-the-lifecycle-and-how-the-portal-renders-it)
- [3. What to change, file by file](#3-what-to-change-file-by-file)
- [4. Traps](#4-traps)
- [5. Answers to your §8 open questions](#5-answers-to-your-8-open-questions)
- [6. i18n](#6-i18n)
- [7. Build order](#7-build-order)
- [8. Pre-flight, testing and deploy](#8-pre-flight-testing-and-deploy)

---

## 0. Read this first

### 0.1 The feature is bigger than "change destination"

The backend feature is **sender-initiated correction of a shipment that has already
arrived at its destination branch**. The sender may correct any combination of:

| What | Your form today |
|---|---|
| receiver name | ✅ editable |
| receiver phone | ✅ editable |
| destination branch | ✅ editable — but you **require** it (trap **W5**) |
| **COD amount** | ❌ read-only display — the API accepts a change |

The destination-branch change is the *biggest* of the four, not the only one. A
misspelt receiver name and a wrong COD figure are the two cheapest and most common
corrections, and your wizard currently cannot file either.

Staff at the **destination branch** approve or reject the request. Nothing on the
shipment moves until they approve.

### 0.2 The feature ships DARK — every endpoint answers 404 until a server flag is on

`SHIPMENT_UPDATE_REQUEST_ENABLED` gates all four endpoints. While it is off they
answer **404** before touching any table.

Consequences for the portal:

- **A 404 from any of these endpoints is not an error to show the user.** It means
  "not available". Render the parcel screen exactly as if the feature did not exist.
- That flag is also the production kill-switch, so the UI must survive it flipping
  off under a live session.
- ⚠️ While dark, a caller with **no token still gets 401** and the **wrong role still
  gets 403** — those middlewares run before the flag. Do **not** read 401 as "feature
  off"; it is a dead session (your interceptor already refreshes it).

**Ask the backend owner to confirm the flag is `true` on the environment you test
against before you conclude anything is broken.** See §8.

### 0.3 What your repo currently says is FALSE

These are read by anyone (human or AI agent) who opens the feature, and they
contradict this document. **Fix them first**, before wiring:

| Where | What it says | Reality |
|---|---|---|
| `src/stores/parcel/manageOrderStore.ts:69` | `CHANGE_DESTINATION_USE_MOCK = true` — *"resolves locally without calling the backend… flip to false once the API spec/endpoint is confirmed"* | The API exists. Flip it and delete the mock branch entirely (§3.1) |
| `manageOrderStore.ts:303` | `POST /v1/auth/users/me/shipments/change-destination` | Does not exist. Real: `POST /v2/auth/users/me/shipments/{shipmentNumber}/update-request` |
| `manageOrderStore.ts:352` | `POST /v1/auth/users/me/shipments/change-destination/cancel` | **Does not exist and is not planned** — trap **W1** |
| `manageOrderStore.ts:75-97` | `localStorage` key `hal_change_destination_requests` is the source of truth for request status | Replace with `GET …/update-request` (§1.6). The localStorage copy is per-browser and per-device and will disagree with the server the moment staff decide |
| `manageOrderStore.ts:138` | branch picker uses `GET v1/listing/branches` (~960 rows) | Use `GET …/update-request/branches` — trap **W4** |
| `docs/change destination/CHANGE_DESTINATION_API.md` §2.4 | *"Free of charge. Freight is not recalculated"* | **Not guaranteed** — trap **W15** / §5 Q3 |
| `docs/change destination/CHANGE_DESTINATION_API.md` §7 | *"add `change_destination` to `GET /v1/orders/tracking/{number}`"* | **Refused, deliberately** — §0.4 point 2 |
| `openspec/changes/change-destination-branch/tasks.md` §1 | *"API spec to be provided"* | It is this file |

### 0.4 The five answers that change your UI

**1 · There is no cancel endpoint, and none is planned.**
Your cancel confirm → success flow (`TrackingView.vue:352-388`, `manageOrderStore.ts:338-368`)
has nothing to call. The backend's model is: the sender files, the branch decides. The
sender cannot withdraw. Either delete the cancel UI, or raise it as a product request —
do not ship it against a stub. See **W1**.

**2 · The status will NOT be added to `GET /v1/orders/tracking/{number}`.**
That endpoint is **public and unauthenticated** — anyone holding a bill number can call
it. Attaching the request would tell any stranger that someone asked to change this
parcel's receiver, phone or destination. Instead there is a **second, authenticated call
keyed on the same bill number**: `GET …/update-request` (§1.6). Fire it in parallel with
your existing tracking call. This is the single biggest change to your data flow.

**3 · The entry point must be gated by the server, not by `total_price > 0`.**
`GET …/update-request/eligibility` (§1.3) answers "may this bill be corrected right now"
and returns the reason when it may not. Your current gate
(`TrackingView.vue:489-496`: `allowEditDestination && hasCod && !changeRequest`) will
offer the button on parcels the server refuses. Two of your three entry points are wrong
outright — see **W6** and **W7**.

**4 · The shipment number is the key. `shipment_id` is not used at all.**
You asked (your §6) which identifier to send. Answer: **the bill number, in the URL
path**. `props.parcel?.shipment_id ?? props.parcel?.id ?? shipmentNumber` collapses to
just the bill number, which the tracking payload already gives you as `bill_number`.

**5 · Freight is not guaranteed to stay the same.**
When the approving staff member changes the destination branch, they must supply a pay
type, and a freight amount when the new leg is destination-paid. So the freight for the
new leg is re-set by a human at approval time. Your warning copy promises the change is
free (`locales/en.ts:362`, *"changing the destination is free"*). Get that confirmed with
operations before launch — see **W15**.

---

## 1. The contract — your §9 answered

### 1.1 Endpoint list (§9 item 1)

Base: `VITE_BASE_API_URL` (`https://hal.hal-logistics.la/api`) — the same `api` instance
in `src/plugins/axios.ts`. `{number}` is the bill number (`bill_number` /
`shipment_number`), URL-encoded.

| # | Method | Path (after the base URL) | Purpose |
|---|---|---|---|
| **E** | `GET` | `/v2/auth/users/me/shipments/{number}/update-request/eligibility` | May this bill be corrected? **+ the values to seed the form** |
| **B** | `GET` | `/v2/auth/users/me/shipments/{number}/update-request/branches` | The destination picker |
| **C** | `POST` | `/v2/auth/users/me/shipments/{number}/update-request` | File the correction |
| **R** | `GET` | `/v2/auth/users/me/shipments/{number}/update-request` | The sender's latest request + its status |

There is deliberately **no** `PUT`, no `DELETE`, no cancel and no history-list endpoint.

### 1.2 Auth, headers, roles

| | |
|---|---|
| Auth | The portal's normal Passport bearer — `Authorization: Bearer <token>`, already added by `src/api/interceptors/auth.interceptor.ts:33-36`. **No change needed.** |
| Roles allowed | `generalcustomer`, `vipcustomer`. **`companycustomer` is out of scope in v1 and gets a bare 403** — trap **W14**, and pre-flight check #1 in §8 |
| Locale | The `Locale` header your interceptor already sends (`auth.interceptor.ts:40-49`, values `lo` / `en` / `zh`) selects the language of every `message` field. Backend accepts `lo`, `en`, `th`, `zh`; `lo` maps to Laravel's `la`. **Already correct — no change needed.** |
| Ownership | Only the **sender** of the shipment may use these. Strict linkage: the shipment's sender customer must resolve to the calling user. |

### 1.3 E — eligibility, and the form seed

```
GET /v2/auth/users/me/shipments/VTE1234567890/update-request/eligibility
```

**200 — always**, for any bill number the caller can name (bill numbers are already
public through tracking).

Refusal:

```json
{
  "can_update": false,
  "reason": "not_arrived",
  "message": "ສາມາດຂໍແກ້ໄຂໄດ້ຫຼັງຈາກພັດສະດຸໄປຮອດສາຂາປາຍທາງແລ້ວເທົ່ານັ້ນ."
}
```

Allowed — and **only** then does the response carry `current`, which is everything you
need to seed the wizard from this one call:

```json
{
  "can_update": true,
  "reason": null,
  "message": null,
  "current": {
    "receiver_name": "ນາງ ຄຳ",
    "receiver_tel": "55553333",
    "end_branch": { "id": 412, "name": "ສາຂາ ໄຊທານີ" },
    "start_branch_id": 17,
    "cod_amount": 150000
  }
}
```

| Field | Type | Notes |
|---|---|---|
| `can_update` | boolean | |
| `reason` | string \| null | `null` exactly when `can_update` is true. Codes in §1.8 |
| `message` | string \| null | The same refusal in the caller's locale. **Display it; branch on `reason`.** `null` exactly when `reason` is null |
| `current` | object \| **absent** | ⚠️ **The key is ABSENT on every refusal** — absent, not `null`. Model it optional and never read it on `can_update: false` |
| `current.receiver_tel` | string \| null | **Bare**, no `020` prefix — see **W3** |
| `current.cod_amount` | **number** \| null | JSON number, not a formatted string — see **W8** |
| `current.start_branch_id` | number \| null | The origin branch, so you can grey it in a picker |

`current` is withheld from non-senders because this endpoint answers 200 for any bill
number a stranger can name; the receiver's name, phone and COD amount are released only
after strict sender linkage passes.

`current.receiver_*` is read exactly the way the create endpoint reads it, so **what the
form shows is what the server diffs your submission against.** Seed from here, not from
the tracking payload (**W10**).

**404** — no such bill number, or the feature is dark. Handle it identically to
`can_update: false`.

### 1.4 B — selectable destination branches

```
GET /v2/auth/users/me/shipments/VTE1234567890/update-request/branches
```

**200** — a plain JSON **array**, deliberately not paginated.

Item shape is **identical to your current `GET /v1/listing/branches`** (same repository
method: full branch row plus `province` and `district` relations), so
`fetchOriginBranch()`'s existing mapping —

```ts
label: item.name, value: item.id.toString(), code: item.code,
address: [item.province?.name, item.district?.name].filter(Boolean).join(", ")
```

— parses it unchanged. Only the URL and the caching change.

Already excluded server-side: inactive branches; hidden / special-delivery / central /
post-box branches; branches blocked for address error under **this** shipment's pay type
and shipment type; the shipment's **origin**; and its **current destination**. So
anything in this list is accepted by C, and your client-side `errSameBranch` validator
(`ChangeDestinationBranchModal.vue:250-258`) becomes redundant — keep it as a cheap
guard, but it can no longer fire from the list.

**Freshness matters and is why this exists.** `/v1/listing/branches` is served from a
10-minute cache; this endpoint reads live. A cached list would offer a branch that was
deactivated nine minutes ago and C would then refuse it.

**Guarantee and its limit.** The list and the submit-time refusal share one definition of
validity, so they do not drift systematically. But GET and POST are separate unlocked
requests: if a branch is deactivated or blocked in the gap, C can still answer
`branch_inactive`, `branch_blocked`, `branch_same_as_start` or `branch_same_as_current`.
**Keep handling those four reactively** — send the user back to step 1 and re-fetch. The
endpoint makes them rare, not impossible.

**404** — unknown bill, not the sender, or dark. Listing a shipment's valid destinations
reveals its origin and current destination by omission, so it is gated exactly like R.

### 1.5 C — create the request

```
POST /v2/auth/users/me/shipments/VTE1234567890/update-request
Content-Type: application/json
```

```json
{
  "receiver_name": "ນາງ ຄຳຫລ້າ",
  "receiver_tel": "55553333",
  "end_branch_id": 412,
  "cod_amount": 90000,
  "remark": "ໃສ່ຊື່ຜິດ"
}
```

| Field | Type | Required | Rules |
|---|---|---|---|
| `receiver_name` | string \| null | no | max 255. Trimmed only — interior spacing is preserved (fixing a double space on a printed bill is a real correction) |
| `receiver_tel` | string \| null | no | max 50; chars `+ digits space -` only; and **6–8 digits after normalisation**. See **W3** — this is the field that will bite you |
| `end_branch_id` | **number** \| null | no | integer ≥ 1. Must be active, not blocked, ≠ origin, ≠ current destination. **Send a number, not the string your picker holds** |
| `cod_amount` | **number** \| null | no | 0 … 1 000 000 000. Only allowed when the shipment's current COD > 0, else `cod_not_applicable` |
| `remark` | string \| null | no | max 1000. The sender's free-text note to the branch |

**Every field is optional, but at least one must actually differ from the current
value** — otherwise `no_change`. In particular **`end_branch_id` is NOT required**: a
receiver-name-only or COD-only request is valid (**W5**).

**Send the whole form — that is safe and intended.** The server diffs your payload
against the live shipment; a field equal to the current value is ignored entirely (it is
neither stored nor able to cause a refusal). `null` or omitted means "not requested" —
this endpoint can never *clear* a value to null.

**201 Created** (⚠️ **201, not 200** — see **W12**) → the request object, identical to
§1.6's shape.

**422** — two different shapes, see §1.8.
**404** — unknown bill number, or the feature is dark.

Concurrency is handled server-side: creation takes a per-shipment lock and the database
enforces at most one non-deleted `pending`/`approved` row per shipment. A concurrent
duplicate is impossible; you get `already_requested` (never retry) or `shipment_busy`
(the one retryable code).

### 1.6 R — the sender's latest request

```
GET /v2/auth/users/me/shipments/VTE1234567890/update-request
```

**200** — the **latest** request, **any status**. It stays readable after the decision;
that is what makes your status banner possible.

```json
{
  "id": 12,
  "shipment_id": 998877,
  "status": "pending",

  "old_receiver_name": "ນາງ ຄຳ",      "new_receiver_name": "ນາງ ຄຳຫລ້າ",
  "old_receiver_tel": "55543333",      "new_receiver_tel": null,

  "old_end_branch_id": 401,            "new_end_branch_id": null,
  "old_end_branch": { "id": 401, "name": "ສາຂາ ສີໂຄດຕະບອງ" },
  "new_end_branch": null,

  "old_cod_amount": 150000,            "new_cod_amount": null,

  "customer_remark": "ໃສ່ຊື່ຜິດ",
  "process_remark": null,

  "requested_at": "21-07-2026 09:12:00",
  "processed_at": null
}
```

Things to encode in your TS model:

- `status` ∈ `"pending" | "approved" | "rejected"`. **These are the exact strings** — not
  your mock's `pending_review` / `cancelled`.
- **A `null` `new_*` means "not requested", NOT "requested as null."** Render those rows
  as unchanged, not blank. The `old_*` side is always complete.
- `old_end_branch` / `new_end_branch` are `{id, name}` objects sitting **alongside** the
  unchanged `*_id` scalars, so your banner can print a branch name without loading the
  branch list. A branch that was not requested yields a **null object**, never
  `{"id": null}` — a plain `!= null` check is enough.
- `old_cod_amount` / `new_cod_amount` are **JSON numbers** (or null), not decimal
  strings. `150000`, not `"150000.00"`.
- ⚠️ **`requested_at` / `processed_at` are NOT ISO-8601** — see **W8**.
- `process_remark` on a `rejected` row is the branch's typed reason. It **is** in the
  payload and you may display it (the mobile app chose not to — §5 Q1). If you do:
  render it **verbatim**, never through `t()`. It is arbitrary user text, usually Lao,
  possibly empty.

**404** — unknown bill **or** not the sender **or** no request exists **or** the feature
is dark. All four are indistinguishable **on purpose**. There is exactly one client
meaning: **"nothing to show"** — render no banner, and do not surface it as an error.

### 1.7 The types you asked about explicitly (§9 item 2)

| Your question | Answer |
|---|---|
| Is `receive_branch_id` a number or a string? | The field is `end_branch_id` and it is a **number**. Your picker holds `value: item.id.toString()` (`manageOrderStore.ts:145`) — cast with `Number()` before sending |
| Is the phone stored with or without the `020` prefix? | **Without.** `customers.tel` is the bare subscriber number (of 21,251 live rows, 21,111 are exactly 8 bare digits). Send bare digits — **W3** |
| Is money an integer in LAK or a decimal? | A **JSON number** in LAK on the wire (`150000`). Stored as a DOUBLE, rendered natively — never a decimal string |
| Is there an envelope? | **No.** Every one of the four responses is a bare object or a bare array. No `{ "data": … }` |
| Date format? | `dd-MM-yyyy HH:mm:ss` in `Asia/Vientiane`, no `T`, no `Z`, no offset — **W8** |

### 1.8 Error responses (§9 item 6)

| HTTP | When |
|---|---|
| **200** | A read |
| **201** | The request was created |
| **401** | No / expired token → your interceptor refreshes. **Not** "feature off" |
| **403** | Wrong role — in practice: a `companycustomer` account (**W14**). Body carries **no** `reason` |
| **404** | Feature dark · unknown bill number · not the sender · no request exists |
| **422** | Two shapes — see below |

⚠️ **Both 422 shapes exist and you must branch on which key is present** (**W9**):

```jsonc
// A. Field validation — map onto form fields
{ "message": "…", "errors": { "receiver_tel": ["…"] } }

// B. Domain refusal — one alert; `message` is already localized on the customer endpoints
{ "message": "ນີ້ແມ່ນສາຂາປາຍທາງຂອງພັດສະດຸຢູ່ແລ້ວ.", "reason": "branch_same_as_current" }
```

Reading `reason` unconditionally gives `undefined` for every validation failure.

**Reason codes.** One vocabulary across E and C. Branch on the code, display the
`message` — the wording can change in a backend deploy without a frontend release, so
never parse or compare it. An unrecognised code degrades to a generic sentence
server-side; you will never receive a raw translation key.

Eligibility / filing (returned by **both** E and C):

| `reason` | Meaning |
|---|---|
| `not_sender` | The caller is not the shipment's sender |
| `not_arrived` | The parcel has not reached its destination branch yet, or has moved on again |
| `status_not_allowed` | Signed / cancelled / settled / blocked / disposed / lost / expired |
| `return_issue_exists` | An active customer return issue is open on the shipment |
| `already_requested` | A **pending or approved** request already exists. **Never auto-retry** |
| `not_cod` | Not a COD shipment; the feature covers COD bills only |
| `shipment_not_found` | The shipment vanished between lookups (rare) |

Filing only (C):

| `reason` | Meaning |
|---|---|
| `no_change` | The payload matched every current value |
| `branch_same_as_current` | The chosen branch is already the destination |
| `branch_same_as_start` | The chosen branch is the origin |
| `branch_inactive` | The branch is not active |
| `branch_blocked` | The branch cannot receive this shipment (address-error block) |
| `cod_not_applicable` | A COD change on a shipment carrying no COD |
| `bill_in_parcel_bag` | The parcel is already packed for transfer |
| `bill_is_delivering` | The parcel is out for delivery |
| `parcels_not_same_state` | The pieces on this bill are at different stages |
| `shipment_busy` | A concurrent sign or decision holds the lock. **The ONLY retryable code** (**W13**) |

The ~14 approve/reject codes (`drifted`, `reroute_failed`, `wallet_*`, `no_permission`,
`not_pending`, …) are answered to the **branch** app and never reach the portal.

### 1.9 Status values (§9 item 5)

| Status string | Meaning | Blocks a new request? | Customer can cancel? |
|---|---|---|---|
| `pending` | Filed, waiting for destination-branch staff | Yes | **No — no endpoint** (**W1**) |
| `approved` | Staff confirmed; the change has been applied to the shipment | **Yes, forever** — one correction per bill | No |
| `rejected` | Staff refused. `process_remark` holds their reason | No — the sender may file again *if still otherwise eligible* | n/a |

There is **no** `cancelled` and no `pending_review`. Your mock's
`ChangeDestinationStatus = "pending_review" | "approved" | "cancelled"`
(`manageOrderStore.ts:51`) is wrong on two of three values.

While a request is `pending`, **staff cannot sign the shipment** — the request actively
blocks the delivery hand-over until someone decides it. That is why an abandoned
`pending` row is expensive and why `already_requested` must never be auto-retried.

---

## 2. The lifecycle and how the portal renders it

### 2.1 Server-side rules, stated once

- A shipment has **at most ONE active request**, where **active = `pending` OR
  `approved`**. Enforced by the database, not by app logic.
- `pending` → `approved` | `rejected`. **Both are terminal.** Nothing moves a decided
  request back.
- **`approved` stays active forever**, so once a correction is approved that bill can
  never be corrected again — eligibility answers `already_requested` from then on.
  **One successful correction per bill.**
- **`rejected` is NOT active.** After a rejection the sender may file again *provided the
  shipment is still otherwise eligible*. Re-check eligibility; do not assume.

### 2.2 The four UI states, and which call tells you which

Two calls answer everything. Fire **E and R in parallel** with your existing tracking
call — neither is paginated, neither is expensive, neither may block the drawer from
rendering.

| UI state | R (`GET …/update-request`) | E (eligibility) | What to show |
|---|---|---|---|
| **Never requested** | `404` | `can_update: true` | The ແກ້ໄຂປາຍທາງ button, enabled |
| **Not allowed** | `404` | `can_update: false` + `reason` | No button. Optionally `message` as a hint |
| **Pending** | `200` `"pending"` | `can_update: false`, `already_requested` | Amber banner + orange tag. **No** button, **no** cancel |
| **Approved** | `200` `"approved"` | `can_update: false`, `already_requested` | Green banner + green tag. Never re-file |
| **Rejected** | `200` `"rejected"` | `can_update: true` *(if still eligible)* | Your product call — see §5 Q1 |

Two things follow, and both have bitten the mobile team already:

- **`already_requested` alone cannot tell pending from approved.** Same code for both. If
  you map it to "waiting for approval", an already-corrected parcel shows a permanent
  fake spinner. You need **R** for the distinction.
- **`can_update: true` alone cannot tell never-requested from rejected.** Both are true.
  If you want to show "your last request was rejected", you need **R**.

### 2.3 The whole decision as one pure function

Pure in / pure out, so it is unit-testable with Vitest without mounting a component:

```ts
// src/utils/updateRequest.ts
export type UpdateRequestUi =
  | 'hidden'    // dark, 404, not the sender, company account, or the call failed
  | 'canEdit'   // show the ແກ້ໄຂປາຍທາງ button
  | 'blocked'   // no button; optionally render eligibility.message
  | 'pending'   // amber banner + orange tag
  | 'approved'; // green banner + green tag

export function resolveUpdateRequestUi(opts: {
  eligibility: Eligibility | null;      // null = the call 404'd or failed
  request: UpdateRequest | null;        // null = R 404'd (nothing to show)
  isCompanyAccount: boolean;            // W14 — role check, there is no endpoint for it
}): UpdateRequestUi {
  // 1. Company accounts are refused by middleware with no `reason` to render.
  if (opts.isCompanyAccount) return 'hidden';

  // 2. The banner wins over the button. They cannot disagree (pending/approved always
  //    imply `already_requested`), but reading the banner first means one fewer way to
  //    render "edit" next to "waiting for approval".
  if (opts.request) {
    if (opts.request.status === 'pending') return 'pending';
    if (opts.request.status === 'approved') return 'approved';
    // 'rejected' deliberately falls through — it renders like "never requested"
    // unless you decide otherwise (§5 Q1). Do NOT add a case for it here.
  }

  // 3. No banner. The button is eligibility's call.
  if (!opts.eligibility) return 'hidden';           // 404 / dark / network failure
  return opts.eligibility.can_update ? 'canEdit' : 'blocked';
}
```

Three rules are encoded there, each worth keeping:

1. **R wins over E.** One enum value drives both the button slot and the banner slot, so
   they can never contradict each other.
2. **`rejected` is not a case.** It falls through to the eligibility branch and comes out
   `canEdit`, which is the mobile app's product decision. Change it only deliberately.
3. **Every failure degrades to `hidden`.** 404, 401, timeout, garbage body — none is an
   error the user can act on, and none may stop the parcel drawer rendering.

### 2.4 Which destination the drawer shows

Keep showing the shipment's **current** `end_branch` throughout; only the tag changes.

- `pending` → still the **old** branch. Nothing has moved yet (**W11**). Your current
  design already gets this right.
- `approved` → the shipment's `end_branch` **is** the new one now, because approval
  rerouted it, so the normal tracking payload already carries the new branch. You are not
  overriding anything.

That is why the banner needs `new_end_branch.name` only for its *sentence*, never to
correct the screen.

---

## 3. What to change, file by file

### 3.1 `src/stores/parcel/manageOrderStore.ts` — rewrite the feature slice

Delete: `CHANGE_DESTINATION_USE_MOCK` (:69), `CHANGE_DEST_STORAGE_KEY` (:75),
`readChangeDestRequests` / `writeChangeDestRequests` (:77-97), the
`changeDestinationRequests` state, `getChangeDestinationRequest` (:281),
`requestChangeDestination` (:292-336), `cancelChangeDestination` (:338-368), and the
`ChangeDestinationStatus` (:51) / `ChangeDestinationRequest` / `ChangeDestinationPayload`
types.

Consider a dedicated `src/stores/parcel/updateRequestStore.ts` instead — this slice has
its own lifecycle and does not share state with preorder management.

```ts
import { defineStore } from 'pinia';
import { api } from '@/plugins/axios';

export type UpdateRequestStatus = 'pending' | 'approved' | 'rejected';

export interface BranchRef { id: number; name: string }

export interface UpdateRequest {
  id: number;
  shipment_id: number;
  status: UpdateRequestStatus;
  old_receiver_name: string | null;  new_receiver_name: string | null;
  old_receiver_tel: string | null;   new_receiver_tel: string | null;
  old_end_branch_id: number | null;  new_end_branch_id: number | null;
  old_end_branch: BranchRef | null;  new_end_branch: BranchRef | null;
  old_cod_amount: number | null;     new_cod_amount: number | null;
  customer_remark: string | null;
  process_remark: string | null;
  requested_at: string;              // "dd-MM-yyyy HH:mm:ss", Asia/Vientiane — W8
  processed_at: string | null;
}

export interface Eligibility {
  can_update: boolean;
  reason: string | null;
  message: string | null;
  current?: {                        // ABSENT on refusal — never assume it
    receiver_name: string | null;
    receiver_tel: string | null;     // bare, no 020 prefix
    end_branch: BranchRef | null;
    start_branch_id: number | null;
    cod_amount: number | null;       // a JSON number
  };
}

export interface CreateUpdateRequestPayload {
  receiver_name?: string | null;
  receiver_tel?: string | null;
  end_branch_id?: number | null;     // NUMBER, not the picker's string
  cod_amount?: number | null;
  remark?: string | null;
}

const base = (n: string) =>
  `v2/auth/users/me/shipments/${encodeURIComponent(n)}/update-request`;

// 404 is "nothing to show", never an error to surface (§0.2, §1.6).
const nullOn404 = (error: any) => {
  if (error?.response?.status === 404) return null;
  throw error;
};

export const useUpdateRequestStore = defineStore('updateRequestStore', {
  state: () => ({
    eligibility: null as Eligibility | null,
    request: null as UpdateRequest | null,
    branches: [] as any[],
    loading: false,
    submitting: false,
  }),
  actions: {
    /** Fire both on drawer open, in parallel. Neither may block rendering. */
    async loadFor(shipmentNumber: string) {
      this.loading = true;
      this.eligibility = null;
      this.request = null;
      try {
        const [e, r] = await Promise.all([
          api.get(`${base(shipmentNumber)}/eligibility`)
             .then(res => res.data as Eligibility)
             .catch(nullOn404)
             .catch(() => null),          // network failure also degrades to hidden
          api.get(base(shipmentNumber))
             .then(res => res.data as UpdateRequest)
             .catch(nullOn404)
             .catch(() => null),
        ]);
        this.eligibility = e;
        this.request = r;
      } finally {
        this.loading = false;
      }
    },

    /** The picker. Same item shape as v1/listing/branches — mapping unchanged. */
    async fetchSelectableBranches(shipmentNumber: string) {
      this.loading = true;
      try {
        const res = await api.get(`${base(shipmentNumber)}/branches`);
        this.branches = (res.data ?? []).map((item: any) => ({
          label: item.name,
          value: item.id,                   // keep it a NUMBER here
          code: item.code || '',
          address: [item.province?.name, item.district?.name].filter(Boolean).join(', '),
        }));
      } finally {
        this.loading = false;
      }
    },

    /** 201 on success. Throws on 4xx — the caller maps `reason` / `errors`. */
    async submit(shipmentNumber: string, payload: CreateUpdateRequestPayload) {
      this.submitting = true;
      try {
        const res = await api.post(base(shipmentNumber), payload);
        this.request = res.data as UpdateRequest;
        return this.request;
      } finally {
        this.submitting = false;
      }
    },
  },
});
```

And a helper for the two 422 shapes (**W9**):

```ts
export function readApiRefusal(error: any):
  | { kind: 'fields'; errors: Record<string, string[]> }
  | { kind: 'reason'; reason: string; message: string }
  | { kind: 'other' } {
  const data = error?.response?.data;
  if (error?.response?.status === 422 && data?.errors) {
    return { kind: 'fields', errors: data.errors };
  }
  if (data?.reason) {
    return { kind: 'reason', reason: data.reason, message: data.message ?? '' };
  }
  return { kind: 'other' };
}
```

`reason === 'shipment_busy'` is the **only** code you may auto-retry (once, after ~1 s).
`already_requested` must **never** be retried — refresh R instead and re-render.

### 3.2 `src/components/modals/ChangeDestinationBranchModal.vue`

| Line(s) | Change |
|---|---|
| `247-259` | **Drop `destinationBranchId` from `required`.** The gate becomes "at least one field differs from `eligibility.current`" — the server's own rule (**W5**) |
| `216-220`, `320-325` | Seed the form from `eligibility.current`, not from `props.parcel` (**W10**). Add a `codAmount` field to `form` and make the COD input editable (or keep it read-only deliberately and never send `cod_amount`) |
| `39-55`, `226-245` | The `020`/`030` prefix selector. **Send bare digits** — do not concatenate the prefix (**W3**). A `030` selection currently produces a value the server rejects |
| `272` | `branchOptions` comes from `fetchSelectableBranches(shipmentNumber)`, not `manageOrderStore.destinationBranches` |
| `298-318` | Call `updateRequestStore.submit(shipmentNumber, payload)`. On error, use `readApiRefusal`: `fields` → inline form errors; `reason` → show `message` and, for the four branch codes, send the user back to step 1 and re-fetch the picker |
| `301-307` | Payload becomes `{receiver_name, receiver_tel, end_branch_id: Number(...) | null, cod_amount, remark}`. **Drop `shipment_id`, `shipment_number`, `branch_name`, `cod_amount`-as-echo** — the bill number is in the URL and display-only echoes are ignored |
| `330-340` | On open, `await updateRequestStore.loadFor(shipmentNumber)` and refuse to open at all if `can_update` is false |
| — | Add a `remark` textarea (max 1000). It is the sender's only channel to the branch, and staff read it before deciding |

### 3.3 `src/components/modals/TrackingView.vue`

| Line(s) | Change |
|---|---|
| `469-479` | `changeRequest` must come from `updateRequestStore.request`, never from localStorage or `parcelData.change_destination` (which will never exist — §0.4 point 2) |
| `481-483` | `isChangeApproved` → `request?.status === 'approved'` — the string is `approved`, unchanged |
| `487-496` | `canEditDestination` → `resolveUpdateRequestUi(...) === 'canEdit'`. Delete the local `hasCod` gate; `not_cod` is the server's answer |
| `68-75`, `352-388`, `503-523` | **The cancel button and both cancel modals.** No endpoint exists — delete, or gate behind a product decision (**W1**) |
| `330-347` | The "requested details" modal should render the old→new diff from R: show a row only where `new_*` is non-null, labelled *old → new*. Use `new_end_branch.name`, not a locally echoed `branch_name` |
| `48`, `149` | The banner and tag stay; only their data source changes |

### 3.4 Entry points

| File | Line | Today | Should be |
|---|---|---|---|
| `src/pages/parcel/outboundParcel/OutboundArrived.vue` | 132 | `:allow-edit-destination="true"` | ✅ correct surface — but gate on eligibility, not a constant |
| `src/pages/parcel/outboundParcel/OutboundProcessing.vue` | 120 | `:allow-edit-destination="true"` | ❌ in-transit parcels always answer `not_arrived` (**W7**) |
| `src/pages/parcel/inboundParcel/InboundArrived.vue` | 113 | `:allow-edit-destination="true"` | ❌ inbound rows are fetched with `type: "receive"` (`inboundStore.ts:35`) — on those the portal user is the **receiver**, so every call answers `not_sender` (**W6**) |

Replace the prop with the resolver's verdict; then the entry point is correct on every
surface by construction, and adding a new list page costs nothing.

### 3.5 `src/stores/useUserStore.ts` — capture the role list

`signIn` destructures `{ access_token, refresh_token, authUser, permissionRole }`
(`useUserStore.ts:104`) and drops **`roleUser`**, which the same response carries: a plain
array of role names. Capture and persist it, then `isCompanyAccount` is
`roleUser.includes('companycustomer')` — the only way to hide the entry point for
accounts that would get a bare 403 (**W14**).

---

## 4. Traps

### W1 · There is no cancel endpoint

`manageOrderStore.ts:338-368` and the two modals in `TrackingView.vue:352-388` implement
a cancel flow with a mocked 400 ms delay. Nothing on the server answers it, and the
backend's model has no room for it: a `pending` request **blocks staff from signing the
shipment**, so the decision belongs to the branch, not the sender.

Options, in order of preference:
1. **Delete the cancel UI.** The branch will reject a request the sender no longer wants.
2. Raise a product request for a customer-cancel endpoint (it would need the same
   per-shipment lock and a compare-and-swap on `pending`).

Do **not** ship the button against a stub — a "cancelled successfully" screen that
changed nothing on the server is worse than no button.

### W2 · Request status must never come from localStorage or the tracking payload

`hal_change_destination_requests` is per-browser and per-device. The moment staff approve
or reject, every other device is wrong, and the device that filed still shows "pending"
forever. `GET …/update-request` is the source of truth and costs one call.

Bump or clear that key on release so stale mock records do not linger and render a
phantom banner on a bill that has no request.

### W3 · The phone prefix concatenation breaks `030` numbers

The modal builds `prefixPhone + receiverPhone` (`ChangeDestinationBranchModal.vue:228-230`)
and sends e.g. `02055553333`.

The server normalises: strip everything except digits → strip a leading `+856`/`00856`
(**only** with an explicit `+` or `00` marker; no other country code is ever stripped) →
then, **only if more than 8 digits remain**, strip one leading `020` / `20` / `0`
(longest first, and only when ≥ 6 digits would remain) → then require **6–8 digits**.

| What the modal sends | Normalises to | Result |
|---|---|---|
| `020` + `55553333` | `55553333` (8) | ✅ accepted |
| `020` + `5555123` | `5555123` (7) | ✅ accepted |
| `030` + `55553333` | `3055553333` (10) | ❌ **422** |
| `030` + `3012345` | `303012345` (9) | ❌ **422** |
| `030` + `12345` | `03012345` (8) | ⚠️ accepted, but stored wrong |

So **every `030` number with a realistic local part is rejected**, and the one length
that slips through is stored incorrectly.

**Fix:** seed the field from `eligibility.current.receiver_tel` (already bare) and submit
the digits the user sees, without re-adding a trunk prefix. Keep the `020`/`030` selector
as a display affordance if you want, but do not concatenate it into the payload.

Also note **9+ digit numbers can never be submitted** — a `+66…` Thai number is
rejected, and `66` is not stripped. Measured on the live customer table: 21,111 of 21,251
tels are bare 8-digit, 23 are 7-digit, and 114 are 9-digit — those 114 rows cannot be
corrected through this endpoint at all.

### W4 · The branch picker must switch endpoints

`fetchOriginBranch()` (`manageOrderStore.ts:135-160`, the call at :138) pulls the full ~960-branch catalogue
from a 10-minute cache. Keeping it means offering branches that C then refuses —
`branch_blocked` in particular is per-shipment (it depends on the pay type and shipment
type) and is invisible to the generic listing. Use `GET …/update-request/branches`; the
item shape is identical, so only the URL changes.

### W5 · Your wizard requires a branch change; the API does not

```ts
const rules = { destinationBranchId: [{ required: true, … }] }
```
— `ChangeDestinationBranchModal.vue:247-249`

The API accepts a receiver-name-only, phone-only or COD-only request with
`end_branch_id: null`. Your modal title already promises the receiver section
(`receiverInfo`), and the two cheapest corrections are unreachable behind this rule.

**Change the gate to "at least one field differs from `eligibility.current`"** — exactly
the server's own rule. Then you never have to guess: when nothing changed, the server
answers `no_change` and you surface it.

### W6 · The Inbound lists make the portal user the RECEIVER, not the sender

`inboundStore.ts:35` fetches with `type: "receive"`. Only the **sender** may file a
correction, so `InboundArrived.vue:113` offers a button that answers `not_sender` on
every single row. Remove the entry point there (or leave it and let the eligibility gate
hide it — but then you are paying two API calls per drawer open for a guaranteed refusal).

### W7 · "In transit" is too early

`OutboundProcessing.vue:120` offers the button on parcels still moving. The feature only
opens **after the parcel has arrived at its destination branch** — the first parcel's
latest checkpoint must be *arrived at destination*. In-transit rows answer `not_arrived`.

This also answers your §8 Q2 (cut-off): the window is **arrived at the destination
branch, and not yet signed**. Auto-sign is deliberately **not** blocked by a pending
request, so the window can close on its own while a request is waiting.

### W8 · The timestamps are not ISO-8601

`requested_at` / `processed_at` are `dd-MM-yyyy HH:mm:ss` in `Asia/Vientiane` —
`"21-07-2026 09:12:00"`. No `T`, no `Z`, no offset.

`new Date("21-07-2026 09:12:00")` → **Invalid Date**. `dayjs("21-07-2026 09:12:00")` →
also invalid. Parse explicitly and treat the result as already local:

```ts
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
dayjs.extend(customParseFormat);

const requestedAt = dayjs(r.requested_at, 'DD-MM-YYYY HH:mm:ss'); // do NOT call .utc()
```

### W9 · Two different 422 shapes

`{message, errors}` is field validation; `{message, reason}` is a business refusal. Both
are 422. Branch on which key is present (§1.8, `readApiRefusal`).

### W10 · Seed the form from `eligibility.current`, not from the tracking payload

If the receiver customer was soft-deleted by staff, `current.receiver_name` shows the
real stored name while a differently-scoped read shows blank. Seeding from the blank is
the harmful direction: the sender retypes a name that is already stored, the server sees
a genuine change against a NULL "old" side, and a **no-op request is created**, consuming
the bill's one active-request slot and blocking staff signing until someone decides it.

Same reason the COD field must be seeded from `current.cod_amount` (a JSON number) and
never from a comma-formatted display string — `"120,000"` is not numeric and fails
validation.

### W11 · Success means "filed", not "changed"

A 201 means a request is **pending a branch decision**. The receiver, the destination and
the COD are all unchanged until staff approve. Your success screen wording already gets
this right (*"Please wait for the destination branch to confirm your request"*); make
sure the drawer does too and does not optimistically render the new values.

### W12 · 201, not 200

`api.post(...)` resolves for both, but any code doing `if (res.status === 200)` will
treat a successful creation as a failure.

### W13 · The retry rule is not "retry on 422"

Exactly one refusal is safe to auto-retry: **`shipment_busy`** (a lock held by a
concurrent sign or decision). Every other code is a decision. A blind retry turns a
`shipment_busy` blip into an infinite loop against the other codes, and retrying
`already_requested` just re-refuses forever.

### W14 · Company customers get a bare 403 with no reason

The routes are gated `role:generalcustomer|vipcustomer`. A `companycustomer` account is
refused by **middleware**, so the body carries **no `reason`** — there is nothing to
render an explanation from. Hide the entry point client-side using the `roleUser` list
from the sign-in response (§3.5).

⚠️ **This is the single biggest unknown for the portal**, because the portal's audience
is business accounts. Run pre-flight check #1 in §8 before you build anything.

### W15 · The change is not guaranteed to be free

Your copy says *"changing the destination is free"* (`locales/en.ts:362`). At approval,
when the request changes the destination branch, the staff member must supply a
`shipment_pay_type`, and a `freight` amount when the new leg is destination-paid. So the
freight for the new leg is re-set by a human. Nothing in the backend guarantees it stays
the same. Confirm the policy with operations, then either keep the promise and instruct
staff, or reword the banner.

### W16 · Eligibility is a snapshot, not a lock

`can_update: true` can go stale between the check and the submit — the parcel can be
signed, or staff can change something. C re-checks everything server-side, so the wizard
must handle a 422 **even though the gate said yes**. That is not a bug.

---

## 5. Answers to your §8 open questions

**Q1 · Does the approval flow allow rejection?**
**Yes.** `rejected` is a real terminal status, and the branch's typed reason is in
`process_remark` on the R response. The mobile app's owner decision (2026-07-23) was to
render a rejected request **exactly like "never requested"** — no red banner, and the
remark is not shown — accepting that the sender is not told why and may re-file the same
correction. **You are free to choose differently**: the data is in the payload. If you do
show a rejection banner, render `process_remark` verbatim and add a "file again" path,
because rejection reopens eligibility.

**Q2 · Up to which parcel status may a change be requested?**
From **arrived at the destination branch** until the shipment is signed (or otherwise
enters an excluded status: cancelled, settled, blocked, disposed, lost, expired). Six
conditions must all hold — sender linkage, arrived, allowed status, no active return
issue, no existing pending/approved request, and the shipment is COD. Eligibility **fails
closed** on unresolvable reference data. See **W7**.

**Q3 · Is freight recalculated?**
**Effectively yes, by a human.** See **W15**. Treat "free" as an unconfirmed product
promise, not an API guarantee.

**Q4 · Can the customer change the COD amount?**
**Yes** — `cod_amount`, 0 … 1 000 000 000, allowed whenever the shipment's current COD is
> 0 (otherwise `cod_not_applicable`). Your form shows it read-only, which is a valid
product choice but leaves a supported correction on the table. On approval the new amount
is written to the shipment and the payment recompute and wallet-adjustment chain runs, so
this is real money movement, not a label change.

**Q5 · Do receiver name/phone update immediately, or only on approval?**
**Only on approval.** Filing changes nothing on the shipment. On approval the receiver is
resolved (or created) and receiver points move, keyed on the canonical phone number —
which is why the phone normalisation in **W3** matters beyond validation.

**Q6 · Is the customer notified when the branch decides?**
**No.** The only push in the feature goes **to branch staff when a request is created**
(and it sits behind its own flag, `SHIPMENT_UPDATE_REQUEST_PUSH_ENABLED`). There is no
customer-facing notification on approve or reject. The portal must therefore surface the
outcome by polling R when the drawer opens — which is what §2.2 does.

**Q7 · Is there a history list endpoint?**
**No.** `GET …/update-request` returns the **latest** request for a bill, any status. If
you need a "my requests" screen, that is new backend work — say so and it can be scoped.

**Bonus, unasked but load-bearing:** while a request is `pending`, **staff cannot sign the
shipment**. An abandoned pending request holds up the delivery hand-over. That is the
operational reason cancel does not exist and why `already_requested` must never be
auto-retried.

---

## 6. i18n

Your existing `changeDestination.*` namespace (`src/locales/{lo,en,zh}.ts:358-403`)
mostly survives. Changes:

**Delete** (no endpoint): `cancelRequest`, `cancelConfirmTitle`, `cancelConfirmDesc`,
`keepRequest`, `cancelSuccessTitle`, `cancelSuccessDesc`, `cancelFailed` — unless the
cancel decision in **W1** goes the other way.

**Reword**: `warning` — it currently promises "changing the destination is free" (**W15**)
and "once per bill" without the rejection caveat. The precise rule is *one correction per
bill **if it is approved**; if the branch rejects it, you may submit again.* If you
render rejection as "never requested" (§5 Q1), **this sentence is the only place the
sender ever learns a refused request can be re-filed** — do not drop that clause.

**Fix**: `errRequired` ("Please select a new destination branch") no longer describes the
rule — a branch is optional (**W5**). It becomes something like *"Change at least one
field before continuing."*

**Add** — a reason → copy map is **optional**, because every customer refusal already
carries a localized `message` (§1.8). If you keep a local map, treat yours as preferred
and `message` as the fallback for a code you do not know; then a reason added later still
shows a sentence instead of a blank alert.

⚠️ **`already_requested` needs TWO strings, not one** — it is returned for both `pending`
and `approved`, which §2.2 says must look different. Distinguish using R's `status`:

| Situation | Lao suggestion |
|---|---|
| pending | ມີຄຳຂໍແກ້ໄຂລໍຖ້າສາຂາອະນຸມັດຢູ່ແລ້ວ |
| approved | ບິນນີ້ໄດ້ຮັບການແກ້ໄຂແລ້ວ (ປັບໄດ້ 1 ຄັ້ງ/ບິນ) |

Other blocking reasons, if you want your own wording:

| `reason` | Lao suggestion |
|---|---|
| `not_sender` | ສະເພາະຜູ້ສົ່ງເທົ່ານັ້ນທີ່ແກ້ໄຂໄດ້ |
| `not_arrived` | ພັດສະດຸຍັງບໍ່ທັນຮອດສາຂາປາຍທາງ |
| `status_not_allowed` | ສະຖານະຂອງບິນນີ້ແກ້ໄຂບໍ່ໄດ້ |
| `return_issue_exists` | ບິນນີ້ມີລາຍການສົ່ງຄືນຄ້າງຢູ່ |
| `not_cod` | ໃຊ້ໄດ້ສະເພາະບິນ COD |

The `Locale` header your interceptor already sends is what selects the server's language
— **no change needed there** (`auth.interceptor.ts:40-49`).

---

## 7. Build order

Each step leaves the app type-checking (`pnpm type-check`) and is independently testable.

1. **Fix the false statements in the repo** (§0.3) — the mock flag comment, the two
   placeholder endpoint paths, and the `docs/change destination/CHANGE_DESTINATION_API.md`
   header. Anyone reading them alongside this file gets a direct contradiction.
2. **Types + store** (§3.1) — `UpdateRequest`, `Eligibility`, the four calls,
   `readApiRefusal`. No UI yet; testable with Vitest against fixtures.
3. **`resolveUpdateRequestUi`** (§2.3) — a pure function, unit-tested for all five states
   including the 404-degrades-to-hidden path.
4. **Capture `roleUser` at sign-in** (§3.5) and add `isCompanyAccount`.
5. **Entry-point gating** (§3.4) — drawer opens, fires E+R in parallel, button appears
   only on `canEdit`. Remove the Inbound and In-transit entry points. **This step alone
   is shippable** and already an improvement.
6. **Banner + tag from R** (§3.3) — pending / approved. Delete the cancel UI (**W1**).
7. **Wizard rewrite** (§3.2) — seed from `current`, drop the branch-required rule, bare
   phone digits, `remark` field, the new picker endpoint, both 422 shapes.
8. **Optional: the COD field** (§5 Q4) and the rejection banner (§5 Q1) — both are
   product decisions, not blocked by the API.
9. **i18n** (§6) in `lo`, `en`, `zh`.

---

## 8. Pre-flight, testing and deploy

### Pre-flight checks — run these before writing code

**1 · Is the portal account a `companycustomer`?** (**W14** — this can invalidate the
whole feature for the portal.) Log in to the portal, then from devtools:

```js
// the role names the sign-in response already returns but the store drops
await (await fetch(`${import.meta.env.VITE_BASE_API_URL}/sign-in`, {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({ tel: '<portal tel>', password: '<password>' }),
})).json();
// look at .roleUser
```

A `403` from the eligibility call with a role list containing `companycustomer` means the
feature cannot be used from the portal until the backend widens the role gate. **Report
that back before building anything.**

**2 · Is the flag on?** Ask the backend owner to confirm
`SHIPMENT_UPDATE_REQUEST_ENABLED` on the environment you are testing against. If it is
off, all four endpoints answer 404 and everything looks broken in exactly the same way a
wrong URL does. (`php artisan tinker` → `config('shipment_update_request.enabled')` must
print `true`; after any change the backend needs `php artisan config:cache` **and**
`php artisan route:cache`.)

**3 · Get a test bill.** You need a **COD** shipment that **your test account sent** and
that has **arrived at its destination branch** and is **not yet signed**. Any one of
those four missing and eligibility refuses. Ask the backend owner for a bill number, or
watch for the first `can_update: true` on the arrived list.

### Manual test matrix

| Scenario | Expect |
|---|---|
| Flag off / dark | Every call 404 → no button, no banner, drawer renders normally |
| Not the sender (any Inbound row) | E: `can_update:false`, `not_sender`; R: 404 → no button |
| In transit | E: `not_arrived` → no button |
| Non-COD bill | E: `not_cod` → no button |
| Eligible bill | E: `can_update:true` + `current`; wizard seeds from `current` |
| Submit with nothing changed | 422 `no_change` |
| Submit name only, no branch | **201** — this must work (**W5**) |
| Submit `030` + 8 digits | 422 today; must pass after the **W3** fix |
| Submit twice | Second: 422 `already_requested` — no retry, refresh R |
| After filing | R: `pending` → amber banner, no button, no cancel |
| After staff approve | R: `approved` → green banner; tracking shows the new branch |
| After staff reject | R: `rejected` → renders like never-requested (or your chosen banner); eligibility reopens |
| Session expires mid-flow | 401 → interceptor refreshes; the feature must not read it as "off" |

### Deploy notes

- No portal env-var changes. `VITE_BASE_API_URL` already points at the right host and
  the `v2` prefix is part of the path.
- The backend flag is the kill-switch on both sides — the portal must degrade to
  "feature invisible", never to an error state.

---

## 9. Reference

Backend source of truth (this file is derived from it, and supersedes anything older):

| | |
|---|---|
| Full API contract | `docs/SHIPMENT_UPDATE_REQUEST_API.md` (backend repo) |
| Mobile customer app guide | `docs/SHIPMENT_UPDATE_REQUEST_FLUTTER_INTEGRATION.md` |
| Branch employee app guide | `docs/SHIPMENT_UPDATE_REQUEST_EMPLOYEE_FLUTTER_INTEGRATION.md` |
| Behaviour spec | `openspec/specs/shipment-update-request/spec.md` |

Portal files this document refers to:

| File | Role |
|---|---|
| `src/stores/parcel/manageOrderStore.ts` | The mock, the placeholder endpoints, the branch listing |
| `src/components/modals/ChangeDestinationBranchModal.vue` | 3-step wizard: form → review → success |
| `src/components/modals/TrackingView.vue` | Parcel drawer: banner, tag, requested-details modal, cancel modals |
| `src/pages/parcel/outboundParcel/OutboundArrived.vue` | `/parcel/outbound/arrived` — the one correct entry point |
| `src/pages/parcel/outboundParcel/OutboundProcessing.vue` | In-transit — remove the entry point (**W7**) |
| `src/pages/parcel/inboundParcel/InboundArrived.vue` | Inbound — remove the entry point (**W6**) |
| `src/api/interceptors/auth.interceptor.ts` | Bearer + `Locale` header — already correct |
| `src/stores/useUserStore.ts` | Sign-in; needs to keep `roleUser` (**W14**) |
| `src/locales/{lo,en,zh}.ts` | `changeDestination.*` |
