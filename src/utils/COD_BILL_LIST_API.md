# COD Bill Detail List API

## Overview

Paginated list of the authenticated customer's COD bills, opened from the report's `cod_summary` (`successful_cod_bills` / `unsuccessful_cod_bills`). Each item is a per-bill card (receiver, tracking number, COD amount, status), plus a header `summary` (bill count + total amount).

Data comes from the same source as `GET {endPoint}/cod/owner/list?status=success|pending` — `cod_balance_requests` (header) + `cod_balance_request_details` (per-bill lines) — so the header reconciles with the report's `cod_summary` (which is also sourced from `cod_balance_requests`).

Authentication: `auth:api` → `Authorization: Bearer <token>`. Scoped to the customer linked to the authenticated user (`customers.user_id`). Amounts in **LAK**.

---

## Endpoint

```
GET /api/v2/auth/users/me/reports/cod-bills
```

### Query Parameters

| Parameter    | Type                | Required | Description                                              |
|--------------|---------------------|----------|----------------------------------------------------------|
| `status`     | string (enum)       | Yes      | `success` (settled) or `pending` (waiting to transfer).  |
| `start_date` | string `YYYY-MM-DD` | No       | Range start.                                             |
| `end_date`   | string `YYYY-MM-DD` | No       | Range end (must be ≥ `start_date`).                      |
| `per_page`   | integer             | No       | Page size (1–100, default 10).                           |

Date range is applied per status, matching `cod/owner/list`: `success` filters on `paid_at`, `pending` on `created_at`. Cursor pagination.

### Example

```bash
GET /api/v2/auth/users/me/reports/cod-bills?status=pending&start_date=2026-06-01&end_date=2026-06-30
Authorization: Bearer <token>
```

---

## Response (HTTP 200)

```json
{
  "summary": { "status": "pending", "quantity": 893, "total_amount": 20770000 },
  "data": [
    {
      "date": "2026-06-09 13:08:00",
      "tracking_status_text": "ພັດສະດຸຮອດສາຂາປາຍທາງແລ້ວ",
      "latest_tracking": { "message": "ພັດສະດຸຮອດສາຂາປາຍທາງແລ້ວ", "created_at": "2026-06-09 13:08:00" },
      "tracking_status_step": "arrived_status",
      "end_date_actual": "2026-06-08 09:00:00",
      "receiver": { "name": "Meii", "tel": "92930101" },
      "start_branch": { "id": 12, "name": "ຄອນວັດ" },
      "end_branch": { "id": 34, "name": "ຕະຫຼາດນ້ອຍ" },
      "bill_number": "VTE1234567890",
      "cod_amount": 120000,
      "settlement_status": "ຍັງບໍ່ໄດ້ຊຳລະ"
    }
  ],
  "pagination": {
    "per_page": 10,
    "next_cursor": "eyJ...",
    "prev_cursor": null,
    "next_page_url": "...",
    "prev_page_url": null
  }
}
```

### `summary`

| Field          | Type    | Description                                                              |
|----------------|---------|--------------------------------------------------------------------------|
| `status`       | string  | Echoes the requested status.                                             |
| `quantity`     | integer | `SUM(cod_balance_requests.qty)` for the status/range (matches `cod_summary`). |
| `total_amount` | integer | `SUM(cod_balance_requests.total_price)` for the status/range.            |

### bill card (`data[]`)

| Field                  | Type          | Source                                                             |
|------------------------|---------------|--------------------------------------------------------------------|
| `date`                 | datetime      | `shipment_payment.paid_at` ?? the detail's `created_at`.           |
| `tracking_status_text` | string \| null| The latest tracking **event** message (`latest_tracking.message`) — localized, the same text the tracking tabs show; falls back to the shipment's status name (`shipment_statuses.name`, English) when the shipment has no tracking event. |
| `latest_tracking`      | object \| null| `{message, created_at}` for the latest tracking event, resolved via `ShipmentTrackingStatusRepository::latestTrackingMessagesByShipmentIds` (one batch per page, customer-masked). `message` is the literal `N/A` when the shipment has no event. **List only** — the export payload omits it (see below). |
| `end_date_actual`      | datetime \| null| `shipment.end_date_actual` — arrival at the destination branch. The app card shows a days-since-arrival label instead of the status text when the parcel has arrived (falls back to `latest_tracking.created_at`). |
| `tracking_status_step` | string \| null| The shipment's status step (`shipment_statuses.step`) — `processing` / `arrived_status` / `success` / `pending` / `returned_*`. Drives the app card's status-chip palette + route-strip progress. |
| `receiver.name`        | string \| null| `shipment.receiver_customer.name`.                                 |
| `receiver.tel`         | string \| null| `shipment.receiver_customer.tel`.                                  |
| `start_branch`         | object        | `{id, name}` from `shipment.start_branch` — the card's route-strip origin. Both fields null when the shipment has no start branch. |
| `end_branch`           | object        | `{id, name}` from `shipment.end_branch` — the card's route-strip destination. Both fields null when the shipment has no end branch. |
| `bill_number`          | string \| null| `shipment.shipment_number` ?? `shipment.vendor_tracking_number`.   |
| `cod_amount`           | integer       | `shipment_payment.paid` (LAK).                                     |
| `settlement_status`    | string        | `ຊຳລະແລ້ວ` for `success`, `ຍັງບໍ່ໄດ້ຊຳລະ` for `pending`.            |

> `tracking_status_text` resolves the latest tracking **event** message per page in one batch (the same source and viewer masking as the customer order list), so a bill reads the same here as on the tracking tabs; the shipment's overall status name remains the fallback for event-less shipments.
>
> The **export** payload (`/export`, `/export/pdf`) deliberately does NOT resolve `latest_tracking`: it renders every bill (thousands of rows) in a table that shows the plain status name, so the batch's eager-loaded tracking bundle would be pure cost there. Its `tracking_status_text` is therefore still the status name.

---

## Export (two-step: preview → download)

The app first shows a print **preview** (rendered from JSON), then downloads the **PDF** only when the user taps "ດາວໂຫຼດ PDF". Both use the same `status`/date filters as the list and include **all** bills (not paginated).

### 1. Preview (JSON)

```
GET /api/v2/auth/users/me/reports/cod-bills/export?status=success|pending&start_date=&end_date=
```

```json
{
  "header": {
    "company": { "name": "HAL LOGISTIC SOLE CO.,Ltd", "address": "...", "tel": "...", "email": "...", "logo": "https://..." },
    "title": "ລາຍການບິນ COD ຍັງບໍ່ສຳເລັດ",
    "date_range": { "start": "2026-05-02", "end": "2026-06-09" },
    "print_date": "08/06/2026, 15:20",
    "quantity": 893,
    "total_amount": 20770000
  },
  "summary": { "status": "pending", "quantity": 893, "total_amount": 20770000 },
  "data": [
    { "index": 1, "receiver": { "name": "Meii", "tel": "92930101" },
      "tracking_status_text": "ກຳລັງຈັດສົ່ງ", "bill_number": "VTE1234567890",
      "cod_amount": 120000, "date": "2026-05-12 10:00:00" }
  ]
}
```

- `header.title` = `ລາຍການບິນ COD ທີ່ສຳເລັດ` (success) / `ລາຍການບິນ COD ຍັງບໍ່ສຳເລັດ` (pending).
- `header.quantity` / `header.total_amount` = the list `summary` (reconciles).
- `data` is the full, non-paginated row set (`index`, `receiver`, `tracking_status_text`, `bill_number`, `cod_amount`, `date`).

### 2. Download PDF

```
GET /api/v2/auth/users/me/reports/cod-bills/export/pdf?status=success|pending&start_date=&end_date=
```

Returns `application/pdf` (attachment), rendered from the **same** payload via Browsershot — so the PDF matches the preview. (Synchronous render; large lists may be slow — see the change's design notes.)

---

## Validation Errors (HTTP 422)

| Case                              | Field    |
|-----------------------------------|----------|
| Missing `status`                  | `status` |
| `status` not `success`/`pending`  | `status` |
| Bad date format / `end < start`   | `start_date` / `end_date` |
