/**
 * Shared metadata for the COD report pages:
 * status-bucket labels/colors used by the dashboard and drill-down lists.
 */

import type { Dayjs } from 'dayjs';
import type { ShipmentStatusBucket, CodBillStatus, ShipmentPayType } from '@/types/report';

export interface StatusBucketMeta {
  key: ShipmentStatusBucket;
  labelKey: string;
  color: string;
}

export const statusBucketMeta: StatusBucketMeta[] = [
  { key: 'processing', labelKey: 'codReport.statusProcessing', color: 'blue' },
  { key: 'arrived_status', labelKey: 'codReport.statusArrived', color: 'purple' },
  { key: 'success', labelKey: 'codReport.statusSuccess', color: 'green' },
  { key: 'returned_processing', labelKey: 'codReport.statusReturnedProcessing', color: 'orange' },
  { key: 'returned_success', labelKey: 'codReport.statusReturnedSuccess', color: 'red' },
  { key: 'all_status', labelKey: 'codReport.statusAll', color: 'default' },
];

export function bucketLabelKey(status: ShipmentStatusBucket): string {
  return statusBucketMeta.find((meta) => meta.key === status)?.labelKey ?? 'codReport.statusAll';
}

export const codBillStatusMeta: Record<CodBillStatus, { labelKey: string; color: string }> = {
  success: { labelKey: 'codReport.successfulCodBills', color: 'green' },
  pending: { labelKey: 'codReport.unsuccessfulCodBills', color: 'orange' },
};

/**
 * Export requires both dates and a range of at most 1 month — the export
 * endpoints return every row synchronously, so a wider range gets very slow.
 */
export function isExportRangeAllowed(start: Dayjs | null, end: Dayjs | null): boolean {
  if (!start || !end) return false;
  return end.diff(start, 'month', true) <= 1;
}

/** Label key + tag color for a shipment's bill (freight pay) type */
export const payTypeMeta: Record<ShipmentPayType, { labelKey: string; color: string }> = {
  origin_freight_fees: { labelKey: 'codReport.payTypeOrigin', color: 'blue' },
  destination_freight_fees: { labelKey: 'codReport.payTypeDestination', color: 'orange' },
  origin_freight_fees_cod: { labelKey: 'codReport.payTypeOriginCod', color: 'geekblue' },
  destination_freight_fees_cod: { labelKey: 'codReport.payTypeDestinationCod', color: 'volcano' },
};

/** Tag color for a shipment's tracking_status_step */
export function trackingStepColor(step: string | null): string {
  switch (step) {
    case 'success':
      return 'green';
    case 'arrived_status':
      return 'purple';
    case 'processing':
      return 'blue';
    case 'returned_processing':
      return 'orange';
    case 'returned_success':
      return 'red';
    default:
      return 'default';
  }
}
