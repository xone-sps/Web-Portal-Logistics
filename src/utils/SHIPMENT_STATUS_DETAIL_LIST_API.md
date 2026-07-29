# Shipment Status Detail List API

## Overview

Detail list for a `shipping_fee_details` status bucket, opened from the shipping-summary report. Returns a `summary` header (the bucket's `quantity`/`freight`/`price`) plus the paginated shipment cards for that status.

The list **delegates to the same query** as `GET /api/v1/auth/users/me/shipments/orders?status=<...>` (`ShipmentParcelQueries::customerOrdersSearches`), and the `summary` reuses the report's per-status bucket — so both reconcile with `shipping_fee_details.<status>` for the same customer and date range.

Authentication: `auth:api` → `Authorization: Bearer <token>`. Scoped to the authenticated customer (tel-based, like the v1 orders list). Amounts in **LAK**.

---

## Endpoint

```
GET /api/v2/auth/users/me/reports/shipments
```

### Query Parameters

| Parameter    | Type                | Required | Description                                                                                   |
|--------------|---------------------|----------|-----------------------------------------------------------------------------------------------|
| `status`     | string (enum)       | Yes      | One of `processing`, `arrived_status`, `success`, `returned_processing`, `returned_success`, `all_status`. |
| `start_date` | string `YYYY-MM-DD` | Yes      | Range start.                                                                                  |
| `end_date`   | string `YYYY-MM-DD` | Yes      | Range end (≥ `start_date`).                                                                    |
| `per_page`   | integer             | No       | Page size (1–100, default 10). Cursor pagination.                                             |

Scope is the customer's outgoing (sender) shipments — matching the buckets.

### Example

```bash
GET /api/v2/auth/users/me/reports/shipments?status=processing&start_date=2026-06-01&end_date=2026-06-30
Authorization: Bearer <token>
```

---

## Response (HTTP 200)

```json
{
  "summary": { "quantity": 12, "freight": 120000, "price": 0 },
  "data": [ /* shipment cards — same shape as GET /api/v1/.../shipments/orders */ ],
  "pagination": {
    "per_page": 10,
    "next_cursor": "eyJ...",
    "prev_cursor": null,
    "next_page_url": "...",
    "prev_page_url": null
  }
}
```

- **`summary`** — equals `shipping_fee_details.<status>` from the report: `quantity` (bill count), `freight` (shipping-fee total — the "total_amount" shown on the screen), `price` (parcel/COD value).
- **`data`** — the v1 orders shipment cards for the status (reused transform).

---

## Export (two-step: preview → download)

Mirrors the COD-bill export (`docs/report-cod/COD_BILL_LIST_API.md` §Export). The app first renders a print **preview** from JSON, then downloads the **PDF** only when the user taps `Export`. Both use the **same** `status`/date filters as the list, return **all** rows (not paginated), and reconcile with the list `summary`.

> **Supersedes** the old async orders-export job (`POST …/v1/…/shipments/exports/orders` + `…/progress/{id}` polling). The report detail now uses a **synchronous two-step** flow instead, identical in shape to the COD export — so both report exports behave the same way client-side.

### 1. Preview (JSON)

```
GET /api/v2/auth/users/me/reports/shipments/export?status=<bucket>&start_date=&end_date=
```

| Parameter           | Type                | Required | Description                                                                                                                                        |
|---------------------|---------------------|----------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `status`            | string (enum)       | Yes      | Same six buckets as the list: `processing`, `arrived_status`, `success`, `returned_processing`, `returned_success`, `all_status`.                  |
| `start_date`        | string `YYYY-MM-DD` | Yes      | Range start.                                                                                                                                      |
| `end_date`          | string `YYYY-MM-DD` | Yes      | Range end (≥ `start_date`).                                                                                                                        |
| `shipment_pay_type` | string (enum)       | No       | Optional pay-type filter (the parent report's 4 pay-type tabs), mirroring `GET /reports/shipping-summary`: `origin_freight_fees`, `destination_freight_fees`, `origin_freight_fees_cod`, `destination_freight_fees_cod`. |

```json
{
  "header": {
    "company": { "name": "HAL LOGISTIC SOLE CO.,Ltd", "address": "...", "tel": "...", "email": "...", "logo": "https://..." },
    "title": "ລາຍລະອຽດພັດສະດຸ",
    "date_range": { "start": "2026-06-01", "end": "2026-06-30" },
    "print_date": "09/06/2026, 13:08",
    "quantity": 320,
    "total_cod_amount": 23000000
  },
  "summary": { "status": "all_status", "quantity": 320, "freight": 700000, "price": 2930000, "total_cod_amount": 23000000 },
  "data": [
    {
      "index": 1,
      "date": "2026-06-09 13:08:00",
      "bill_number": "VTE1234567890",
      "tracking_status_text": "ພັດສະດຸຮອດສູນຕັດແຍກນະຄອນຫຼວງວຽງຈັນ",
      "receiver": { "name": "Meii", "tel": "92930101" },
      "cod_amount": 120000,
      "settlement_status": "ຍັງບໍ່ໄດ້ຊຳລະ"
    }
  ]
}
```

- **Row field names match the list** — the client parses the same keys in the export `data` as in the paginated list, so the transform is reused: `date`, `bill_number`, `tracking_status_text`, `receiver.{name,tel}`, `cod_amount`, `settlement_status`, plus a 1-based `index`.
- `settlement_status` — server-localized COD settlement text (`ຊຳລະແລ້ວ` / `ຍັງບໍ່ໄດ້ຊຳລະ`); `null` for non-COD rows. `cod_amount` is `null` for non-COD rows.
- `header.quantity` = on-screen **`ຈຳນວນບິນ`**; `header.total_cod_amount` = **`ຍອດບິນ COD`** (= Σ `data[].cod_amount`).
- `summary` reconciles with `GET /api/v2/auth/users/me/reports/shipments` (`quantity` / `freight` / `price`) for the same `status` + range, so the export and the list agree.
- `data` is the **full, non-paginated** row set for the bucket.

### 2. Download PDF

```
GET /api/v2/auth/users/me/reports/shipments/export/pdf?status=<bucket>&start_date=&end_date=
```

Returns `application/pdf` (attachment), rendered from the **same** payload via Browsershot — so the PDF matches the preview 1:1. Synchronous render; large lists may be slow (client uses a generous timeout).

---

## Validation Errors (HTTP 422)

Standard Laravel body (`{ "message": "...", "errors": { "<field>": ["..."] } }`). Applies to the list **and** both export endpoints.

| Case                                     | Field               |
|------------------------------------------|---------------------|
| Missing / invalid `status`               | `status`            |
| Missing / bad-format dates               | `start_date` / `end_date` |
| `end_date` before `start_date`           | `end_date`          |
| `shipment_pay_type` not in the enum      | `shipment_pay_type` |

---

## Notes

- Reconciles with `shipping_fee_details.<status>.quantity` (and freight/price) from `GET /reports/shipping-summary`.
- Delegates to the v1 orders query — no duplicated status/scope/date logic.
- Export is **two-step + synchronous** (preview JSON → PDF), not a background job — matching the COD-bill export so the app shares one export UX across both report details.
- Amounts in **LAK** (integers).
