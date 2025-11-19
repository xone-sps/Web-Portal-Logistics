/**
 * Cash on Delivery (COD) Status Enums
 */

export enum CODStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  COMPLETE = 'complete',
  SUMMARY = 'summary'
}

export enum CODPaymentStatus {
  WAITING_TRANSFER = 'waiting_transfer',
  TRANSFERRED = 'transferred',
  RECEIVED = 'received'
}
