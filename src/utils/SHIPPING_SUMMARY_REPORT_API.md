# Shipping Summary Report API

## Overview

Returns a shipping summary for the **authenticated customer's own shipments** over a date range:

1. **`shipping_fee_details`** — shipments grouped by the six order-status tabs used on the app's shipment list (`GET /api/v1/.../shipments/orders?status=<...>`): `processing`, `arrived_status`, `success`, `returned_processing`, `returned_success`, `all_status`. Each bucket has `quantity`, shipping `freight`, and parcel `price`.
2. **`report_summary`** — COD bill counts/amounts and a freight payer breakdown.

The report is scoped to the logged-in user the same way the v1 orders endpoint scopes it: by **phone number**. Shipments are counted when their `sender_customer_id` belongs to **any customer record sharing the authenticated user's `tel`** (not just one customer id). Scope is derived from the token — it is **not** a request parameter.

`shipping_fee_details` matches the v1 orders tabs exactly: `quantity` = `COUNT(DISTINCT shipments.id)`, `freight` = `SUM(total_freight)`, `price` = `SUM(total_price)` for the same customer + range.

All amounts are in **LAK**. Figures are served from the reporting read replica and **cached for ~15 minutes**, so values may lag real time by up to 15 minutes.

Authentication: `auth:api` → `Authorization: Bearer <token>`.

---

## Endpoint

```
GET /api/v2/auth/users/me/reports/shipping-summary
```

### Query Parameters

| Parameter           | Type                | Required | Description                                                                                 |
|---------------------|---------------------|----------|---------------------------------------------------------------------------------------------|
| `start_date`        | string `YYYY-MM-DD` | Yes      | Start of the date range.                                                                    |
| `end_date`          | string `YYYY-MM-DD` | Yes      | End of the date range. Must be **on or after** `start_date`.                                |
| `shipment_pay_type` | string (enum)       | No       | Filters **only** the `shipping_fee_details` buckets. Does not affect `report_summary`.       |

**`shipment_pay_type` enum:** `origin_freight_fees`, `destination_freight_fees`, `origin_freight_fees_cod`, `destination_freight_fees_cod`.

> **Note on dates — each bucket uses its own date column** (matching the v1 orders endpoint, so counts reconcile with the tabs):
>
> | Bucket | Date column filtered by `start_date`/`end_date` |
> |---|---|
> | `processing` | `start_date_actual` |
> | `arrived_status` | `end_date_actual` |
> | `success`, `returned_processing`, `returned_success`, `all_status` | `updated_at` |
>
> Because the columns differ per bucket, buckets are **not** directly comparable across different date bases (e.g. `all_status` on `updated_at` vs `processing` on `start_date_actual`). `report_summary` filters on `start_date_actual`.

### Example Request

```bash
GET /api/v2/auth/users/me/reports/shipping-summary?start_date=2026-06-01&end_date=2026-06-30&shipment_pay_type=destination_freight_fees_cod
Authorization: Bearer <token>
```

---

## Response

### HTTP 200

The payload is returned **directly** (no `error`/`message`/`code`/`data` envelope).

```json
{
  "shipping_fee_details": {
    "processing":          { "quantity": 12, "freight": 120000, "price": 0 },
    "arrived_status":      { "quantity": 38, "freight": 230000, "price": 0 },
    "success":             { "quantity": 171, "freight": 230000, "price": 2230000 },
    "returned_processing": { "quantity": 9,  "freight": 50000,  "price": 700000 },
    "returned_success":    { "quantity": 2,  "freight": 70000,  "price": 0 },
    "all_status":          { "quantity": 232, "freight": 700000, "price": 2930000 }
  },
  "report_summary": {
    "total_all_shipments": 1220,
    "cod_summary": {
      "total_cod_bills":        { "quantity": 300, "amount": 23000000 },
      "successful_cod_bills":   { "quantity": 171, "amount": 2230000 },
      "unsuccessful_cod_bills": { "quantity": 129, "amount": 20770000 }
    },
    "freight_summary": {
      "total_freight":            { "quantity": 1220, "amount": 1900000 },
      "destination_freight_fees": { "quantity": 800,  "amount": 1200000 },
      "origin_freight_fees":      { "quantity": 420,  "amount": 700000 }
    }
  }
}
```

---

## Field Reference

### `shipping_fee_details`

Shipments grouped by the six order-status tabs from `GET /api/v1/.../shipments/orders?status=<...>`. Membership is derived from `shipment_statuses.step` using the **same logic as the v1 orders endpoint** (mirrored in the report), so the numbers reconcile with those tabs.

| Bucket key            | v1 `status`           | Membership (mirrors v1)                                                                 |
|-----------------------|-----------------------|-----------------------------------------------------------------------------------------|
| `processing`          | `processing`          | step ∈ {processing, return_to_sender, address_error, wrong_flow, block_sign_shipment} **and** not yet delivered/arrived |
| `arrived_status`      | `arrived_status`      | step ∈ {processing, address_error, return_to_sender, wrong_flow} **and** has a delivered tracking event |
| `success`             | `success`             | step = success (returned shipments excluded only when the customer's active store id = 1) |
| `returned_processing` | `returned_processing` | has a `customer_return_issue` issue stock **and** step ∈ {return_to_sender, wrong_flow}  |
| `returned_success`    | `returned_success`    | has a `customer_return_issue` issue stock **and** step ∈ {success, single_sign}          |
| `all_status`          | `all_status`          | step ∈ the common shipment-status set                                                   |

Each bucket object:

| Field      | Type    | Description                                                    |
|------------|---------|----------------------------------------------------------------|
| `quantity` | integer | Number of shipments in this status bucket.                     |
| `freight`  | integer | Sum of shipment `total_freight` (shipping fee) in this bucket. |
| `price`    | integer | Sum of shipment `total_price` (parcel/COD value) in this bucket.|

**`all_status`** is its own bucket (step ∈ the common set), evaluated independently — it is **not** the arithmetic sum of the other five, and buckets can overlap (a shipment may appear in more than one tab, exactly as in the v1 list).

> If `shipment_pay_type` is supplied, every group here (including `total`) reflects only that pay type.

### `report_summary`

| Field                  | Type    | Description                                                                 |
|------------------------|---------|-----------------------------------------------------------------------------|
| `total_all_shipments`  | integer | Count of the customer's `order_type = normal` shipments in the range.       |

#### `cod_summary`

Sourced from `cod_balance_requests` — the same source as `GET {endPoint}/cod/owner/list?status=success|pending` — scoped to the customer (`customer_id`), so it **reconciles with that detail list**. `successful_cod_bills` = settled requests (`status='success'`, filtered by `paid_at`); `unsuccessful_cod_bills` = waiting-to-transfer (`status='pending'`, filtered by `created_at`). For each, `quantity` = `SUM(qty)` (bill count) and `amount` = `SUM(total_price)`.

| Field                            | Type    | Description                                                              |
|----------------------------------|---------|--------------------------------------------------------------------------|
| `successful_cod_bills.quantity`  | integer | `SUM(qty)` of `status='success'` requests (`paid_at` in range).          |
| `successful_cod_bills.amount`    | integer | `SUM(total_price)` of those requests.                                    |
| `unsuccessful_cod_bills.quantity`| integer | `SUM(qty)` of `status='pending'` requests (`created_at` in range).       |
| `unsuccessful_cod_bills.amount`  | integer | `SUM(total_price)` of those requests.                                    |
| `total_cod_bills.quantity`       | integer | `successful_cod_bills.quantity + unsuccessful_cod_bills.quantity`.       |
| `total_cod_bills.amount`         | integer | `successful_cod_bills.amount + unsuccessful_cod_bills.amount`.           |

> **Reconciliation:** both quantity and amount reconcile — `total_cod_bills = successful + unsuccessful`. This block matches `cod/owner/list`. Note `cod_summary` is scoped to a single `customer_id`, whereas `shipping_fee_details` uses the tel-based scope and `total_all_shipments`/`freight_summary` stay shipment-based.

#### `freight_summary`

Shipment counts and `sub_total_freight` sums across the customer's in-range shipments, split by who pays freight. Each field is an object with `quantity` (number of shipments / bills) and `amount` (freight in LAK).

| Field                               | Type    | Description                                                                            |
|-------------------------------------|---------|----------------------------------------------------------------------------------------|
| `total_freight.quantity`            | integer | Number of in-range shipments (= `total_all_shipments`).                                |
| `total_freight.amount`              | integer | Total shipping fee across all in-range shipments.                                      |
| `destination_freight_fees.quantity` | integer | Number of receiver-paid shipments (`shipment_pay_type` in `destination_freight_fees`, `destination_freight_fees_cod`). |
| `destination_freight_fees.amount`   | integer | Receiver-paid freight total.                                                           |
| `origin_freight_fees.quantity`      | integer | Number of sender-paid shipments (everything else).                                     |
| `origin_freight_fees.amount`        | integer | Sender-paid freight total.                                                             |

Both reconcile: `destination_freight_fees.quantity + origin_freight_fees.quantity == total_freight.quantity` and likewise for `amount`.

---

## Validation Errors

`HTTP 422` with a standard Laravel validation body:

```json
{
  "message": "end_date must be on or after start_date.",
  "errors": {
    "end_date": ["end_date must be on or after start_date."]
  }
}
```

| Case                                      | Field               |
|-------------------------------------------|---------------------|
| Missing / non-`YYYY-MM-DD` start date     | `start_date`        |
| Missing / non-`YYYY-MM-DD` end date       | `end_date`          |
| `end_date` earlier than `start_date`      | `end_date`          |
| `shipment_pay_type` not in the enum       | `shipment_pay_type` |

---

## Notes

- Monetary values are integers in **LAK**.
- Response is cached ~15 minutes per `(customer, start_date, end_date, shipment_pay_type)`.
- If the authenticated user has no linked customer, all figures are `0`.
