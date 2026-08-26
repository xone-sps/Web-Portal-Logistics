# International Bill-Number Notification — Frontend Integration

Feature: **ແຈ້ງເລກບິນຕ່າງປะເທດ** (report overseas bill numbers).

A customer pre-registers the vendor tracking numbers of parcels they bought overseas
(China / Thailand / Vietnam e-commerce) together with the destination HAL pickup branch.
Each number becomes a native **pre-order** shipment. When the physical parcel reaches the
origin warehouse, branch staff scan it and it converts to a normal **"created bill"**.

There are **two audiences**:
- **Customer super-app** — create notifications, list them, view detail.
- **Branch back-office (origin warehouse)** — list pending international bills routed to the
  branch, scan/receive them.

---

## 1. Conventions

- **Base path:** all routes are under `/api/…` (no `/v1/` segment).
- **Auth:** Passport bearer token — `Authorization: Bearer <token>`, plus `Accept: application/json`.
  - Customer endpoints: any authenticated customer (`auth:api`).
  - Branch endpoints: `auth:api` **+ role** `branchmanager | franchise-manager | branchuser | distributioncentermanager | distributioncenteruser`. The branch is resolved server-side from the logged-in user (`user_branches`) — the client never sends a branch id.
- **Response envelope** (every response, success or error):

```json
{ "error": false, "message": "…", "code": 200, "data": <payload> }
```

On error, `error: true`, `code` is the HTTP status, and `data` may carry extra context.

### Enums / constants the UI needs

| Concept | Values |
|---|---|
| `zone_code` | `ch` (China), `th` (Thailand), `vn` (Vietnam) |
| bill `status` (display) | `pending` (ລໍຖ້າຫວດສອບ, orange) · `created_bill` (ສ້າງບິນແລ້ວ, green) |
| `failed[].reason` | `already_exists` · `no_branch_for_zone` · `create_failed` |
| branch receive `status` | `received` · `already_received` · `not_found` · `wrong_branch` · `no_shipment` · `error` |

> **Vietnam note:** `vn` has no origin branch configured yet, so vn numbers are always returned in
> `failed` with `no_branch_for_zone`. Keep the vn tab, but surface that message. China and Thailand work.

---

## 2. Customer endpoints

### 2.1 GET `/api/international-shipment/receiver-default`
Prefill for the create page. Call it when the create screen opens.

**Response `data`:**
```json
{
  "receiver_name": "Somchai",
  "receiver_tel": "55512345",
  "customer_name": "Jina",
  "customer_tel": "99829102",
  "default_pick_up_branch": {
    "id": 45, "branch_id": 123, "branch_name": "…", "address_detail": null,
    "receiver_name": "Somchai", "receiver_tel": "55512345", "is_current": true
  },
  "pick_up_branches": [
    { "id": 45, "branch_id": 123, "branch_name": "…", "address_detail": null,
      "receiver_name": "Somchai", "receiver_tel": "55512345", "is_current": true },
    { "id": 46, "branch_id": 130, "branch_name": "…", "address_detail": "…",
      "receiver_name": null, "receiver_tel": null, "is_current": false }
  ]
}
```
- A **receive address** = a saved pickup branch that now also carries an optional receiver
  `name` / `tel`. Each `pick_up_branches[]` entry exposes its own `receiver_name` / `receiver_tel`
  (both `null` until the customer fills them in).
- Top-level `receiver_name` / `receiver_tel` = the **default receiver** for the form = the current
  address's contact if it has one, otherwise the customer's own contact.
- `customer_name` / `customer_tel` = the **customer's own** contact, always returned so the UI can
  offer a "same as me" shortcut.
- Preselect `default_pick_up_branch`. When the user switches to another `pick_up_branches` entry,
  prefill the receiver fields from that entry's `receiver_name` / `receiver_tel` (fall back to
  `customer_name` / `customer_tel` when they're `null`).
- To **add a new receive address** or edit one, use the existing pickup-branch API
  (`customer-pick-up-branch`) — it now accepts `name` + `tel` (see § 2.5).

### 2.2 POST `/api/international-shipment/notifications`
Create a notification (register the scanned numbers).

**Request:**
```json
{
  "destination_branch_id": 123,
  "customer_pick_up_branch_id": 45,
  "groups": [
    { "zone_code": "ch", "tracking_numbers": ["YT218473843903", "8932904304921"] },
    { "zone_code": "vn", "tracking_numbers": ["4394302043120"] }
  ]
}
```

| Field | Rules |
|---|---|
| `destination_branch_id` | **required**, must be an existing branch |
| `customer_pick_up_branch_id` | optional; if sent, must be a pickup record **owned by the caller** |
| `groups` | **required**, 1–3 items |
| `groups[].zone_code` | **required**, one of `ch` / `th` / `vn` |
| `groups[].tracking_numbers` | **required**, 1–100 strings, each ≤ 100 chars |

> Do **not** send `receiver_name` / `receiver_tel` — they're ignored. The receiver is taken from
> the selected `customer_pick_up_branch_id` (its `name` / `tel`), falling back to the customer's own
> contact when the address has none. To change the receiver, set the address's contact via § 2.5
> first, then pass that `customer_pick_up_branch_id`.

**Response `data`:**
```json
{
  "notification": {
    "id": 12,
    "reference_number": "Re3432015",
    "receiver_name": "Jina",
    "receiver_tel": "99829102",
    "destination_branch_id": 123,
    "created_at": "2026-07-23T14:20:00+00:00",
    "total_bills": 2,
    "total_countries": 1,
    "groups": [
      {
        "zone_code": "ch",
        "count": 2,
        "bills": [
          { "id": 1, "vendor_tracking_number": "YT218473843903", "zone_code": "ch",
            "status": "pending", "shipment_number": "…", "start_branch_id": 453, "end_branch_id": 123 }
        ]
      }
    ]
  },
  "failed": [
    { "vendor_tracking_number": "4394302043120", "zone_code": "vn", "reason": "no_branch_for_zone" }
  ]
}
```
- `notification` contains only the **successfully created** bills. It is `null` if nothing was created (e.g. every number was a duplicate).
- **Always render `failed`** so the user sees which numbers were rejected and why. Map `reason` to a message:
  - `already_exists` → this number is already registered.
  - `no_branch_for_zone` → this country isn't available yet.
  - `create_failed` → couldn't create; try again.
- A number repeated within the same request counts the first and rejects the rest as `already_exists`.

### 2.3 GET `/api/international-shipment/notifications`
The customer's notification history (PDF "ລາຍการบิน" list). Newest first.

**Response `data`** (array):
```json
[
  {
    "id": 12, "reference_number": "Re3432015",
    "receiver_name": "Jina", "receiver_tel": "99829102", "destination_branch_id": 123,
    "created_at": "2026-07-23T14:20:00+00:00",
    "zone_counts": { "ch": 20, "th": 10, "vn": 2 },
    "total_bills": 32, "total_countries": 3
  }
]
```
Render the per-zone counts (`zone_counts`) + `total_bills · total_countries` per card.

### 2.4 GET `/api/international-shipment/notifications/{id}`
Notification detail (PDF "ລາຍລະອຽດ"). Same `groups` shape as the create response.
`404` if the notification isn't owned by the caller.
Each bill's `status` is `pending` (orange) or `created_bill` (green).

### 2.4b GET `/api/international-shipment/bills` — flat bill list (list screen)

**The endpoint the customer list screen should use.** One row per reported bill number — not the
notification tree of § 2.3, which nests bills inside a "Re…" grouping record. Newest first,
paginated. Every row already carries everything the list cell renders: the HAL bill number, the
receiver, and the destination branch. **No follow-up call per row.**

#### Request

```
GET /api/international-shipment/bills
Authorization: Bearer <customer token>
Locale: lo
```

| Header | Required | Notes |
|---|---|---|
| `Authorization` | yes | customer Passport token (`auth:api`). Missing/expired → `401`. |
| `Locale` | **effectively yes** | `lo` \| `en` \| `zh`. **Omitting it gives you ENGLISH**, not Lao — the middleware defaults to `en`. Any other value (`th`, `la`, `fr`, …) is a **`403`**, not a fallback. Send `lo` for the Lao app. |

**Query params** — all optional.

| Param | Values | Default | Meaning |
|---|---|---|---|
| `status` | `pending` \| `created_bill` \| `failed` | *(all)* | the two tabs — `pending` = ລໍຖ້າກວດສອບ, `created_bill` = ສົ່ງບິນແລ້ວ. Omit for "all". |
| `search` | string, ≤ 60 chars | — | see **Search** below |
| `per_page` | 1–100 | 20 | page size |
| `page` | ≥ 1 | 1 | page number |

`failed` is filterable only so that every number in `counts` is reachable; **the app does not need
a third tab** — see the note under `counts`.

#### Response

`200`, with the usual envelope (`error`, `message`, `code`, `data`). `data` is a standard Laravel
paginator plus two extra keys, `counts` and `filters`.

The example below is an **unfiltered** call (`status` omitted), so `total` equals `counts.all`:

```json
{
  "error": false,
  "message": "…",
  "code": 200,
  "data": {
    "current_page": 1,
    "per_page": 20,
    "total": 32,
    "last_page": 2,
    "from": 1,
    "to": 20,
    "path": "https://api.example/api/international-shipment/bills",
    "next_page_url": "https://api.example/api/international-shipment/bills?per_page=20&page=2",
    "prev_page_url": null,
    "counts": { "all": 32, "pending": 12, "created_bill": 20, "failed": 0 },
    "filters": { "status": null, "search": "" },
    "data": [
      {
        "id": 481,
        "notification_id": 12,
        "reference_number": "Re3432015",
        "vendor_tracking_number": "YT7634237359042",
        "shipment_number": "VTE18959938271",
        "zone_code": "ch",
        "status": "pending",
        "status_label": "ລໍຖ້າກວດສອບ",
        "receiver_name": "Jina",
        "receiver_tel": "99829102",
        "destination": {
          "branch_id": 8,
          "branch_name": "ດົງໂດກ1(ໄຟແດງດົງໂດກ)",
          "branch_code": "HL01-06-0129",
          "branch_prefix": "HL01-06-0129"
        },
        "created_at": "2026-08-01T19:28:06+07:00"
      }
    ]
  }
}
```

#### Row fields

| Field | Type | Render as |
|---|---|---|
| `id` | int | the bill row id — use as the list key |
| `notification_id` | int | the "Re…" group it belongs to; deep-link to § 2.4 with this |
| `reference_number` | string | the `Re…` code of that group |
| `vendor_tracking_number` | string | **the number the customer typed** (China/Thai/Vietnam vendor number) |
| `shipment_number` | string \| null | **the HAL bill number.** `null` only in the `failed` case |
| `zone_code` | `ch` \| `th` \| `vn` | origin country chip |
| `status` | `pending` \| `created_bill` \| `failed` | machine value — switch on this, colour on this |
| `status_label` | string | **already localised — print it as-is.** Do not map the enum in the app |
| `receiver_name` | string \| null | receiver name |
| `receiver_tel` | string \| null | **bare local number, no `020`/`20`/`+856` prefix** (see § 2.5) |
| `destination.branch_id` | int \| null | pickup branch id |
| `destination.branch_name` | string \| null | pickup branch name (Lao) |
| `destination.branch_code` | string \| null | e.g. `HL01-06-0129`. **`null` when the branch has no real code** — a few branches store the literal `"-"` placeholder and we map that to `null` for you, so never print a bare dash |
| `destination.branch_prefix` | string \| null | same format and same `null` rule. Equal to `branch_code` on 853 of the 854 active branches, so **show `branch_code` and treat `branch_prefix` as the fallback** — they are separate columns and can diverge |
| `created_at` | ISO 8601 | when the customer reported the number |

#### Tabs and badges

| Tab | Request | Badge |
|---|---|---|
| ລໍຖ້າກວດສອບ | `?status=pending` | `counts.pending` |
| ສົ່ງບິນແລ້ວ | `?status=created_bill` | `counts.created_bill` |
| (optional "all") | no `status` | `counts.all` |

- **`total` follows the selected `status`; `counts` does not.** With `?status=pending` and the
  numbers above, the response is `total: 12, last_page: 1`. `total` is the size of the set you are
  paging through; `counts` always describes the whole search result. **Drive pagination off
  `total` and the badges off `counts`** — never assume `total` is the grand total.
- **`counts` is computed with `search` applied but without `status`**, so both badges keep a live
  number while the customer types in the search box.
- `all == pending + created_bill + failed`. `failed` is always `0` today — a rejected number is
  never persisted — but it is exposed so that identity always holds.

#### Status

`status` is **derived from the linked HAL shipment at read time**, never from a stored flag. A
parcel accepted through *any* path — our branch scan endpoint (§ 3.2) or the generic
preorder-accept flow — flips to `created_bill` here immediately, with no extra sync step.

#### Search

One `search` box covers four things, matched as "contains":

1. HAL `shipment_number`
2. `vendor_tracking_number` (whichever number the customer has to hand)
3. destination `branch_name` (Lao)
4. `receiver_tel`

Phone rules:

- **Prefix-tolerant.** `02055512345`, `2055512345`, `+8562055512345` and `55512345` all find the
  same customer — we normalise the term before matching (§ 2.5).
- **Only a phone-shaped term is treated as a phone** (digits and `+ - ( ) . space`, ≥ 6 digits). A
  bill number is always searched as a bill number, even when its digits happen to contain a stored
  phone number.

A miss returns `total: 0`, `data: []` and **zeroed `counts`** — not the unfiltered list. Render the
empty state off `total === 0`.

#### Pagination

`next_page_url` / `prev_page_url` **already carry `status`, `search` and `per_page`.** Follow them
as-is; rebuilding the query string by hand is how you end up paging through a different set and
both skipping and repeating rows. A `page` past the end returns `data: []` with the real `total`
(not a 404).

#### Errors

| Code | When | Body |
|---|---|---|
| `401` | missing/expired token | standard unauthenticated |
| `403` | `Locale` header is not `en`/`lo`/`zh` | `fail.language_not_supported` |
| `422` | `status` not one of the three, `per_page > 100` or `< 1`, `page < 1`, `search > 60` chars | standard Laravel validation errors, keyed by field |

Validation is strict on purpose: a bad `per_page` is a `422`, not a silent clamp, so a client bug
surfaces instead of quietly changing the page size.

#### Curl

```bash
# tab: ລໍຖ້າກວດສອບ, 20 per page
curl -H 'Authorization: Bearer <token>' -H 'Locale: lo' \
  'https://api.example/api/international-shipment/bills?status=pending&per_page=20'

# search by the HAL bill number
curl -H 'Authorization: Bearer <token>' -H 'Locale: lo' \
  'https://api.example/api/international-shipment/bills?search=VTE18959938271'

# search by phone, however the customer types it
curl -H 'Authorization: Bearer <token>' -H 'Locale: lo' \
  'https://api.example/api/international-shipment/bills?search=02055512345'
```

#### Notes for whoever builds this

- Scoped to the caller. There is no `user_id` parameter and no way to read another customer's
  bills; a stranger simply sees `total: 0`.
- `zh` is an accepted `Locale`, but `status_label` has **no Chinese translation yet** and falls
  back to English. Ask backend if the Chinese app needs it.
- Backwards-compatible: § 2.3 `/notifications` and § 2.4 `/notifications/{id}` are unchanged in
  shape and still work. The one behavioural change is that their `receiver_tel` is now normalised
  to the bare local number on read, exactly like this endpoint — so the same phone no longer
  renders two different ways across two screens.

### 2.5 Receive addresses (existing pickup-branch API, now with a contact)
A receive address is a **customer pickup branch** row. It already existed; it now carries two
**optional, nullable** fields — `name` and `tel` — the receiver contact at that address. Use the
existing endpoints (no new routes); they're additive and backward-compatible.

| Verb | Path | Body |
|---|---|---|
| GET | `/api/customer-pick-up-branch` | — (list the customer's addresses, cursor-paginated) |
| POST | `/api/customer-pick-up-branch` | `{ "branch_id": 123, "name": "Somchai", "tel": "2055512345" }` |
| PUT | `/api/customer-pick-up-branch/{id}` | `{ "branch_id": 123, "is_current": 1, "name": "…", "tel": "…" }` |
| DELETE | `/api/customer-pick-up-branch/{id}` | — |

- `name` / `tel` are **optional** (`name` ≤ 255, `tel` ≤ 50). Omit them and the address behaves
  exactly as before (contact stays `null` / unchanged).
- **Partial update:** on PUT, only the keys you send are written. Sending `branch_id` + `is_current`
  without `name` / `tel` **keeps** the existing contact; send `"name": null` to clear it.
- **One address per branch per customer** (existing unique rule) — to store a different receiver at
  the same branch, edit that address's contact rather than adding a second row.
- **`tel` is normalised server-side to the bare local number.** The customer can type it however
  they like — `2055512345`, `02055512345`, `+8562055512345`, `020 55 512 345` all persist (and come
  back) as `55512345`. This is required: the receiver phone is copied onto `customers.tel`, which
  stores no prefix. A number the normaliser can't classify (e.g. a foreign line) is kept as typed,
  minus separators. `receiver-default` (§ 2.1) normalises on read too, so addresses saved before
  this rule shipped still prefill the bare form — **echo back what the API returns, don't re-add
  the prefix.**
- **"Create it if new" flow:** if the customer has no suitable receive address, `POST` one here
  (with `name` / `tel`), then pass the returned `id` as `customer_pick_up_branch_id` to
  `POST /notifications` (§ 2.2).

> **Rollout note:** the `name` / `tel` columns are added by a migration. The API tolerates the
> pre-migration schema — before the migration runs, `name` / `tel` are simply ignored on write and
> returned as `null`. Nothing 500s. After the migration they persist normally.

---

## 3. Branch endpoints (origin warehouse)

### 3.1 GET `/api/international-shipment/branch/pending`
Pending bills whose origin is the logged-in branch user's branch.

**Query:** `per_page` (1–100, default 20), `search` (vendor-number prefix, optional), `page`.
The branch is server-resolved; any `start_branch_id` sent by the client is ignored.

**Response `data`** = a Laravel paginator; `data.data[]` items:
```json
{
  "id": 1, "vendor_tracking_number": "YT218473843903", "zone_code": "ch",
  "status": "pending", "shipment_number": "…",
  "start_branch_id": 453, "end_branch_id": 123,
  "reference_number": "Re3432015", "receiver_name": "Jina", "receiver_tel": "99829102"
}
```

### 3.2 POST `/api/international-shipment/branch/receive`
Scan a physical parcel by its vendor number → accept the pre-order (becomes a normal bill).

**Request:** `{ "vendor_tracking_number": "YT218473843903" }`

**Response `data`:** `{ "status": "received", "bill": { …, "status": "created_bill" } }`

| `status` | HTTP | Meaning |
|---|---|---|
| `received` | 200 | Accepted; bill is now `created_bill` |
| `already_received` | 200 | Was already received (idempotent re-scan) |
| `not_found` | 404 | No international bill with that vendor number |
| `wrong_branch` | 403 | The bill's origin isn't this branch |
| `no_shipment` / `error` | 422 | Couldn't accept; show `message` |

### 3.3 GET `/api/international-shipment/branch/pending/export`
Download the branch's pending bills as an **.xlsx**, with a **QR code on each row** (the QR encodes the HAL **shipment number**, so staff can scan to receive). Same scope/filters as § 3.1.

**Query:** `search` (vendor-number prefix, optional), `limit` (max **500**, default 500 — the QR images are generated synchronously, so the export is capped; narrow with `search` if a branch has more pending bills than that).

**Response:** a binary xlsx file (`Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, `Content-Disposition: attachment; filename="international-pending-<branch>-<timestamp>.xlsx"`). **Not** the JSON envelope — treat it as a file download.

Columns (row 1 is the header; the frontend can request more later):
`No · Reference · Vendor No · Shipment No · Country · Status · Receiver · Tel · Created · QR`

**Frontend:** call with `responseType: 'blob'` and save the file; do not JSON-parse. Example:
```js
const res = await api.get('/api/international-shipment/branch/pending/export',
  { params: { search }, responseType: 'blob' });
const url = URL.createObjectURL(res.data);
const a = Object.assign(document.createElement('a'), { href: url, download: 'international-pending.xlsx' });
a.click(); URL.revokeObjectURL(url);
```

---

### 3.4 GET `/api/international-shipment/branch/summary`
Bill counts for the branch page header: **total / pending / created**, plus a per-zone split.
Scoped to the logged-in branch user's own origin branch — any `start_branch_id` sent is ignored.

**Query (all optional):** `from`, `to` (`Y-m-d`, on the bill's created date; `to` must be ≥ `from`).
Omit both for lifetime totals.

**Response `data`:**
```json
{
  "from": null, "to": null,
  "branch_id": 453, "branch_name": "YUNNAN",
  "total": 196, "pending": 8, "created_bill": 188, "failed": 0,
  "zones": [
    { "zone_code": "ch", "total": 180, "pending": 6, "created_bill": 174, "failed": 0 },
    { "zone_code": "th", "total": 16,  "pending": 2, "created_bill": 14,  "failed": 0 },
    { "zone_code": "vn", "total": 0,   "pending": 0, "created_bill": 0,   "failed": 0 }
  ]
}
```
- `total == pending + created_bill + failed`, and also equals the sum of `zones[].total`.
- **All three zones are always present**, at zero if unused — safe to render as fixed columns.
- `failed` is always `0` today: a rejected number is returned in the create response's `failed`
  array and no bill row is written. The field exists so the totals identity always holds.
- Counts are derived from the linked shipment, **not** a stored status column — a parcel accepted
  through the generic preorder-accept flow still counts as `created_bill`.

---

## 3b. Admin endpoint (web back-office)

### 3b.1 GET `/api/admin/report/international-shipment/summary`
Same payload as § 3.4 but **across every origin warehouse**. Role: `SuperAdmin | service`.

**Query (all optional):** `from`, `to` (as above) and `start_branch_id` to narrow to one warehouse.
With no `start_branch_id`, `branch_id` and `branch_name` come back `null`.

---

## 4. Suggested UI flow (matches the PDF)

1. Open create page → `GET receiver-default` → prefill receiver + receive address list.
2. User picks a receive address, or adds/edits one via `customer-pick-up-branch` (§ 2.5) — the
   address's `name` / `tel` prefill the receiver fields (fall back to `customer_name` / `customer_tel`).
3. User adds bill numbers under each country tab (ch / th / vn); show a running total.
4. Confirm → `POST notifications`. On success show the reference number + created bills; list any `failed` with reasons.
5. History screen → `GET notifications` (per-zone counts) → tap a card → `GET notifications/{id}` (bills grouped by zone with green/orange status).
6. **Branch app:** `GET branch/pending` list → scan → `POST branch/receive` → refresh; the customer's detail view then shows that bill flip to `created_bill`.

---

## 5. Notes / gotchas

- The receiver comes from the **selected receive address** (`customer_pick_up_branch`) — its `name` / `tel`, falling back to the customer's own contact when the address has none. The multi-"receiver" picker in the mockup maps to the customer's saved **receive addresses** (pickup branches), each of which can now name its own receiver contact.
- **Sender is derived server-side** — the client never sends it. Each pre-order's **sender name defaults to `HAL`**, and the **sender tel = the origin (overseas warehouse) branch's primary tel** (`branches.tel`), normalised to the bare local number. This is what shows as the sender on the created bill / print. (Internally it's a reusable pre-type customer keyed by the branch phone, created once per branch. If a branch has no primary tel, the sender falls back to the customer.)
- `reference_number` (e.g. `Re3432015`) is the human-facing id for a submission.
- Vendor numbers are **globally unique** — a number already known to HAL (any channel) returns `already_exists`.
- `created_at` is ISO-8601 UTC; format client-side.
