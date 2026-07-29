/**
 * Shared metadata for the COD report pages:
 * status-bucket labels/colors used by the dashboard and drill-down lists.
 */

import type { ShipmentStatusBucket, CodBillStatus } from '@/types/report';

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
