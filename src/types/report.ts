/**
 * COD Report Feature Types
 *
 * Mirrors the API contracts documented in:
 * - src/utils/SHIPPING_SUMMARY_REPORT_API.md
 * - src/utils/COD_BILL_LIST_API.md
 * - src/utils/SHIPMENT_STATUS_DETAIL_LIST_API.md
 *
 * All amounts are integers in LAK.
 */

// ---------------------------------------------------------------------------
// Shared
// ---------------------------------------------------------------------------

/** The six order-status buckets used by the shipping summary + shipment detail list */
export type ShipmentStatusBucket =
  | 'processing'
  | 'arrived_status'
  | 'success'
  | 'returned_processing'
  | 'returned_success'
  | 'all_status';

/** COD bill settlement status filter */
export type CodBillStatus = 'success' | 'pending';

/** Freight payer filter (shipping summary + shipment export) */
export type ShipmentPayType =
  | 'origin_freight_fees'
  | 'destination_freight_fees'
  | 'origin_freight_fees_cod'
  | 'destination_freight_fees_cod';

export interface CursorPagination {
  per_page: number;
  next_cursor: string | null;
  prev_cursor: string | null;
  next_page_url: string | null;
  prev_page_url: string | null;
}

export interface QuantityAmount {
  quantity: number;
  amount: number;
}

// ---------------------------------------------------------------------------
// GET /v2/auth/users/me/reports/shipping-summary
// ---------------------------------------------------------------------------

export interface ShippingFeeBucket {
  quantity: number;
  /** Sum of shipment total_freight (shipping fee) */
  freight: number;
  /** Sum of shipment total_price (parcel/COD value) */
  price: number;
}

export interface ShippingSummaryParams {
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  shipment_pay_type?: ShipmentPayType;
}

export interface ShippingSummaryResponse {
  shipping_fee_details: Record<ShipmentStatusBucket, ShippingFeeBucket>;
  report_summary: {
    total_all_shipments: number;
    cod_summary: {
      total_cod_bills: QuantityAmount;
      successful_cod_bills: QuantityAmount;
      unsuccessful_cod_bills: QuantityAmount;
    };
    freight_summary: {
      total_freight: QuantityAmount;
      destination_freight_fees: QuantityAmount;
      origin_freight_fees: QuantityAmount;
    };
  };
}

// ---------------------------------------------------------------------------
// GET /v2/auth/users/me/reports/cod-bills
// ---------------------------------------------------------------------------

export interface CodBillListParams {
  status: CodBillStatus;
  start_date?: string;
  end_date?: string;
  per_page?: number;
  cursor?: string;
}

export interface CodBillSummary {
  status: CodBillStatus;
  quantity: number;
  total_amount: number;
}

export interface CodBillItem {
  date: string;
  tracking_status_text: string | null;
  latest_tracking: { message: string; created_at: string } | null;
  tracking_status_step: string | null;
  end_date_actual: string | null;
  receiver: { name: string | null; tel: string | null };
  start_branch: { id: number | null; name: string | null };
  end_branch: { id: number | null; name: string | null };
  bill_number: string | null;
  cod_amount: number;
  settlement_status: string;
}

export interface CodBillListResponse {
  summary: CodBillSummary;
  data: CodBillItem[];
  pagination: CursorPagination;
}

// ---------------------------------------------------------------------------
// GET /v2/auth/users/me/reports/shipments
// ---------------------------------------------------------------------------

export interface ShipmentStatusListParams {
  status: ShipmentStatusBucket;
  start_date: string;
  end_date: string;
  per_page?: number;
  cursor?: string;
}

/**
 * Row shape observed from the live API — mirrors the COD bill card
 * (bill_number / receiver / branches / tracking), NOT the v1 orders card.
 * Per-row freight is not returned; `total_price` is the parcel/COD value.
 */
export interface ShipmentStatusItem {
  date: string;
  end_date_actual: string | null;
  bill_number: string | null;
  tracking_status_text: string | null;
  latest_tracking: { message: string; created_at: string } | null;
  shipment_status_id: number;
  tracking_status_step: string | null;
  receiver: { name: string | null; tel: string | null };
  start_branch: { id: number | null; name: string | null };
  end_branch: { id: number | null; name: string | null };
  total_price: number;
  /** Bill (freight pay) type — the API may use either key */
  shipment_pay_type?: ShipmentPayType | null;
  paid_type?: ShipmentPayType | null;
}

export interface ShipmentStatusListResponse {
  summary: ShippingFeeBucket;
  data: ShipmentStatusItem[];
  pagination: CursorPagination;
}

// ---------------------------------------------------------------------------
// Export (preview JSON → download PDF) — shared by both report details
// ---------------------------------------------------------------------------

export interface ExportCompany {
  name: string;
  address: string;
  tel: string;
  email: string;
  logo: string;
}

export interface ExportHeader {
  company: ExportCompany;
  title: string;
  date_range: { start: string | null; end: string | null };
  print_date: string;
  quantity: number;
  /** COD bill export only */
  total_amount?: number;
  /** Shipment export only */
  total_cod_amount?: number;
}

export interface ExportRow {
  index: number;
  date: string;
  bill_number: string | null;
  tracking_status_text: string | null;
  receiver: { name: string | null; tel: string | null };
  cod_amount: number | null;
  settlement_status: string | null;
}

export interface CodBillExportResponse {
  header: ExportHeader;
  summary: CodBillSummary;
  data: ExportRow[];
}

export interface ShipmentExportParams extends Omit<ShipmentStatusListParams, 'per_page' | 'cursor'> {
  shipment_pay_type?: ShipmentPayType;
}

export interface ShipmentExportResponse {
  header: ExportHeader;
  summary: ShippingFeeBucket & { status: ShipmentStatusBucket; total_cod_amount: number };
  data: ExportRow[];
}
