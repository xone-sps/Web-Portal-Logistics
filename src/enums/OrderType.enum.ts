/**
 * Order and Shipment Type Enums
 */

export enum OrderType {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound',
  RETURN = 'return',
  SELF_DELIVERY = 'self_delivery'
}

export enum ShipmentPayType {
  SENDER_PAY = 'sender_pay',
  RECEIVER_PAY = 'receiver_pay',
  COD = 'cod'
}

export enum CalculationType {
  WEIGHT = 'weight',
  DIMENSION = 'dimension',
  BOTH = 'both'
}
