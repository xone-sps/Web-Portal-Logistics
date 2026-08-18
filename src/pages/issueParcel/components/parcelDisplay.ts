/**
 * Field mappers for the parcel cards across the claim screens.
 *
 * Three different shapes describe the same bill depending on where it came from:
 *  - picker row      `/v1/auth/users/me/shipments/orders` → `sender_customer`, `parcel`
 *  - eligibility     `/claims/shipments/{no}`             → `sender`, `receiver`
 *  - claim detail    `/claims/{id}`                       → `shipment` (number + COD only)
 *
 * Every screen renders the same two lines ("ຈາກ {shop} · {tel}" / "{type} · {bill}"),
 * so the shape differences are absorbed here instead of in each template.
 */

export type ParcelLike = Record<string, any> | null | undefined;

export function billNumber(parcel: ParcelLike): string {
  return parcel?.shipment_number || "";
}

/** Sender/shop name, from whichever of the three shapes we were handed. */
export function senderName(parcel: ParcelLike): string {
  if (!parcel) return "";
  const customer = parcel.sender_customer;
  if (customer) {
    return (
      customer.account_name || `${customer.name || ""} ${customer.surname || ""}`.trim()
    );
  }
  return parcel.sender?.name || "";
}

export function senderTel(parcel: ParcelLike): string {
  return parcel?.sender_customer?.tel || parcel?.sender?.tel || "";
}

export function receiverName(parcel: ParcelLike): string {
  if (!parcel) return "";
  const customer = parcel.receiver_customer;
  if (customer) {
    return `${customer.name || ""} ${customer.surname || ""}`.trim();
  }
  return parcel.receiver?.name || "";
}

export function receiverTel(parcel: ParcelLike): string {
  return parcel?.receiver_customer?.tel || parcel?.receiver?.tel || "";
}

export function parcelTypeName(parcel: ParcelLike): string {
  return (
    parcel?.parcel?.parcel_category?.name || parcel?.parcel?.name || ""
  );
}

export function parcelId(parcel: ParcelLike): number | "" {
  return parcel?.id ?? "";
}

/**
 * The delivery status shown on a picker row.
 *
 * `label_status.status` is one of six ROW values; the `success` / `arrived_status`
 * codes seen elsewhere belong to the filter vocabulary and never appear here — using
 * them made every bill read as "in transit".
 */
export function shipmentStatusLabel(parcel: ParcelLike): string {
  return parcel?.label_status?.value || "";
}

/** Joins the non-empty parts with the design's middle dot. */
export function joinDot(...parts: (string | number | undefined | null)[]): string {
  return parts.filter((part) => part !== "" && part != null).join(" · ");
}
