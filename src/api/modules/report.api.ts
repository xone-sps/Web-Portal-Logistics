/**
 * COD Report API Module
 *
 * Endpoints documented in:
 * - src/utils/SHIPPING_SUMMARY_REPORT_API.md
 * - src/utils/COD_BILL_LIST_API.md
 * - src/utils/SHIPMENT_STATUS_DETAIL_LIST_API.md
 */

import { api } from '@/plugins/axios';
import type {
  ShippingSummaryParams,
  ShippingSummaryResponse,
  CodBillListParams,
  CodBillListResponse,
  CodBillExportResponse,
  CodBillStatus,
  ShipmentStatusListParams,
  ShipmentStatusListResponse,
  ShipmentExportParams,
  ShipmentExportResponse,
} from '@/types/report';

const BASE = 'v2/auth/users/me/reports';

export const reportApi = {
  /** Shipping summary report (status buckets + COD/freight summary) */
  getShippingSummary: async (params: ShippingSummaryParams): Promise<ShippingSummaryResponse> => {
    const response = await api.get<ShippingSummaryResponse>(`${BASE}/shipping-summary`, { params });
    return response.data;
  },

  /** Paginated COD bill list for a settlement status */
  getCodBills: async (params: CodBillListParams): Promise<CodBillListResponse> => {
    const response = await api.get<CodBillListResponse>(`${BASE}/cod-bills`, { params });
    return response.data;
  },

  /** COD bill export preview (full, non-paginated JSON) */
  getCodBillsExportPreview: async (
    params: Omit<CodBillListParams, 'per_page' | 'cursor'>
  ): Promise<CodBillExportResponse> => {
    const response = await api.get<CodBillExportResponse>(`${BASE}/cod-bills/export`, { params });
    return response.data;
  },

  /** COD bill export PDF (same filters as the preview) */
  downloadCodBillsPdf: async (
    params: Omit<CodBillListParams, 'per_page' | 'cursor'>
  ): Promise<Blob> => {
    const response = await api.get(`${BASE}/cod-bills/export/pdf`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  /** Paginated shipment detail list for a status bucket */
  getShipmentStatusList: async (
    params: ShipmentStatusListParams
  ): Promise<ShipmentStatusListResponse> => {
    const response = await api.get<ShipmentStatusListResponse>(`${BASE}/shipments`, { params });
    return response.data;
  },

  /** Shipment export preview (full, non-paginated JSON) */
  getShipmentsExportPreview: async (
    params: ShipmentExportParams
  ): Promise<ShipmentExportResponse> => {
    const response = await api.get<ShipmentExportResponse>(`${BASE}/shipments/export`, { params });
    return response.data;
  },

  /** Shipment export PDF (same filters as the preview) */
  downloadShipmentsPdf: async (params: ShipmentExportParams): Promise<Blob> => {
    const response = await api.get(`${BASE}/shipments/export/pdf`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};

/** Trigger a browser download for a PDF blob */
export function savePdfBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export type { CodBillStatus };
