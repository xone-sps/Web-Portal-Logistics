# Request: a list endpoint for update requests

**To:** backend team
**Re:** `src/utils/SHIPMENT_UPDATE_REQUEST_WEB_PORTAL_INTEGRATION.md` §5 Q7

You wrote:

> **Q7 · Is there a history list endpoint?** **No.** `GET …/update-request` returns the
> **latest** request for a bill, any status. If you need a "my requests" screen, that is
> new backend work — **say so and it can be scoped.**

**We need it.** Saying so here.

---

## Why the existing endpoints cannot do this

`GET …/{billNumber}/update-request` answers *"does this bill have a request?"* — it needs
the bill number up front. The screen we are building asks the opposite question:
*"which of my bills have requests?"*. There is no way to derive one from the other; we
would have to call the per-bill endpoint for every shipment the customer has ever sent.

## What the screen looks like

A list page (`/parcel/change-destination` in the portal, already built) showing every
update request the logged-in customer has filed, with:

- a total count badge,
- a status filter: **all / pending / approved / rejected**,
- a date range and a free-text search on the bill number,
- one row per request showing: bill number, status, **old → new destination**, receiver
  name + phone, COD amount, and the requested-at timestamp.

The UI is finished and merged. It calls the endpoint below, treats **404 as "not built
yet"** and renders an explanatory empty state, so shipping this endpoint turns the page on
with no frontend release.

## Proposed contract

```
GET /v2/auth/users/me/shipments/update-requests
Authorization: Bearer <token>
```

| Param | Type | Required | Notes |
|---|---|---|---|
| `status` | string | no | `pending` \| `approved` \| `rejected`. **Omit for all** |
| `start_date` | string | no | same format as the orders endpoint |
| `end_date` | string | no | |
| `q` | string | no | search by bill number |
| `use_cursor` | bool | no | `true` |
| `cursor` | string | no | |
| `limit` | int | no | page size, default 50 |

**200** — same envelope as `GET v1/auth/users/me/shipments/orders`, so it drops into our
existing `Pagination` component unchanged:

```json
{
  "count": 10,
  "data": [
    {
      "id": 12,
      "shipment_id": 998877,
      "shipment_number": "VTE1234567890",
      "status": "pending",
      "old_receiver_name": "ນາງ ຄຳ",   "new_receiver_name": "ນາງ ຄຳຫລ້າ",
      "old_receiver_tel": "55543333",   "new_receiver_tel": null,
      "old_end_branch_id": 401,         "new_end_branch_id": null,
      "old_end_branch": { "id": 401, "name": "ສາຂາ ສີໂຄດຕະບອງ" },
      "new_end_branch": null,
      "old_cod_amount": 150000,         "new_cod_amount": null,
      "customer_remark": "ໃສ່ຊື່ຜິດ",
      "process_remark": null,
      "requested_at": "21-07-2026 09:12:00",
      "processed_at": null
    }
  ],
  "next_cursor": "…",
  "next_page_url": null,
  "prev_page_url": null
}
```

**The row shape is exactly your existing `GET …/update-request` response**, plus
`shipment_number` so we can render and link a row without a second call. We are not asking
for a new serializer — just the same object in a paginated list.

Notes:
- Scope to the calling customer as **sender**, same rule as the per-bill endpoints.
- Same role gate and same `SHIPMENT_UPDATE_REQUEST_ENABLED` flag; **404 while dark** is
  correct and already handled.
- `count` should respect the `status` filter, since it drives the badge.
- Unlike `GET …/{bill}/update-request`, this should return **all** of a bill's requests or
  just the latest — either is fine, but please state which. Latest-per-bill is what the
  screen expects.

## Also blocked on you (smaller)

The return list now has a status filter with **ທັງໝົດ / ກຳລັງດຳເນີນການຕີກັບ / ຕີກັບສຳເລັດ**.
`GET v1/auth/users/me/shipments/orders` takes a single `status`, and there is no value
meaning "any return", so **ທັງໝົດ** currently fires two calls (`returned_processing` and
`returned_success`) and merges them client-side. That works, but cursor pagination cannot
span two cursors, so the pager is hidden in that mode and we show only the first page of
each.

**Ask:** either accept a comma-separated `status`, or add a bucket value meaning "all
returns". Either one lets us drop the merge and restore paging. Low priority next to the
list endpoint above.

## Questions back to us?

The portal side is already written against the contract above. If any of it is awkward,
change it and tell us what you changed — we will follow, same as last time.
