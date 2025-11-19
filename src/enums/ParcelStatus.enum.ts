/**
 * Parcel Status Enums
 * Used across inbound, outbound, and return parcels
 */

export enum ParcelStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  IN_TRANSIT = 'in_transit',
  ARRIVED = 'arrived',
  DELIVERED = 'delivered',
  RETURNED = 'returned',
  RETURNING = 'returning',
  CANCELLED = 'cancelled',
  FAILED = 'failed'
}

export enum InboundParcelStatus {
  PROCESSING = 'processing',
  ARRIVED = 'arrived',
  DELIVERED = 'delivered'
}

export enum OutboundParcelStatus {
  PROCESSING = 'processing',
  ARRIVED = 'arrived',
  DELIVERED = 'delivered'
}

export enum ReturnParcelStatus {
  PENDING_RETURN = 'pending_return',
  RETURNING = 'returning',
  ARRIVED_RETURN_ORIGIN = 'arrived_return_origin',
  RETURNED = 'returned'
}
