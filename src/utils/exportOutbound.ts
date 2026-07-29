import dayjs from "dayjs";
import * as XLSX from "xlsx";

/**
 * Client-side outbound export mapping.
 *
 * Column headers and order are matched to the backend "export all" .xlsx so a
 * selected-rows export produces the same layout. Field paths are derived from
 * the outbound list row shape (same source the table renders from).
 *
 * NOTE: A few columns are best-effort — see the comments below. If a field is
 * absent on the row it exports blank/0 rather than a wrong value.
 */

// shipment_pay_type / paid_type -> Lao label used in the backend export.
const PAY_TYPE_LABELS: Record<string, string> = {
  origin_freight_fees: "ເກັບຄ່າຂົນສົ່ງຕົ້ນທາງ",
  origin_freight_fees_cod: "ເກັບຄ່າຂົນສົ່ງຕົ້ນທາງ+COD",
  destination_freight_fees: "ເກັບຄ່າຂົນສົ່ງປາຍທາງ",
  destination_freight_fees_cod: "ເກັບຄ່າຂົນສົ່ງປາຍທາງ+COD",
};

const payTypeLabel = (r: any): string => {
  const code = r?.paid_type || r?.shipment_pay_type || "";
  return PAY_TYPE_LABELS[code] || code || "";
};

const branchLabel = (b: any, provincePrefix?: string): string => {
  if (!b) return "";
  const prefix = provincePrefix || b?.prefix || "";
  const name = b?.name || "";
  return prefix ? `${prefix}-${name}` : name;
};

const fullName = (c: any): string =>
  `${c?.name || ""} ${c?.surname || ""}`.trim();

const fmtDate = (v: any): string => {
  if (!v) return "";
  const d = dayjs(v);
  return d.isValid() ? d.format("DD/MM/YYYY HH:mm") : String(v);
};

/**
 * Map a list of outbound records to export rows keyed by the backend headers.
 * Object key order is preserved by SheetJS, so this defines the column order.
 */
export function buildOutboundExportRows(records: any[]): Record<string, any>[] {
  return (records || []).map((r, i) => ({
    "ລຳດັບ": i + 1,
    "ວັນທີສ້າງບິນ": fmtDate(r?.start_date_actual || r?.start_date_expected),
    "ວັນທີເຄື່ອງຮອດ": fmtDate(r?.end_date_actual),
    "ເລກທີບິນ": r?.shipment_number || "",
    "ນ້ຳໜັກ": r?.parcel?.weight != null
      ? `${r.parcel.weight} ${r?.parcel?.weight_unit || "kg"}`
      : "",
    "ຂະຫນາດ": r?.parcel?.dimension_length ?? r?.total_dimension_length ?? "",
    // Base freight vs total: total_freight is the summed figure; freight is the
    // base leg if present, otherwise fall back to total.
    "ຄ່າຂົນສົ່ງ": Number(r?.freight ?? r?.total_freight ?? 0),
    "ປະກັນໄພ": Number(r?.parcel?.insurance_price ?? r?.insurance_price ?? 0),
    "ລວມຄ່າຂົນສົ່ງ": Number(r?.total_freight ?? 0),
    "ຄ່າສິນຄ້າ": Number(r?.total_price ?? 0),
    "ຄ່າຝາກສາງ": Number(r?.storage_fee ?? 0),
    "ຜູ້ຝາກ": fullName(r?.sender_customer),
    "ເບີຜູ້ຝາກ": r?.sender_customer?.tel || "",
    "ຜູ້ຮັບ": fullName(r?.receiver_customer),
    "ເບີຜູ້ຮັບ": r?.receiver_customer?.tel || "",
    "ປະເພດພັດສະດຸ": r?.parcel?.name || r?.parcel?.parcel_category?.name || "",
    "ປະເພດຈ່າຍເງິນ": payTypeLabel(r),
    "ສາຂາຕົ້ນທາງ": branchLabel(r?.start_branch, r?.start_province?.prefix),
    "ສາຂາປາຍທາງ": branchLabel(r?.end_branch, r?.end_province?.prefix),
    "ປະເພດຂົນສົ່ງ": r?.shipment_type || "",
    "ສະຖານະ": r?.label_status?.value || r?.name || r?.status || "",
    // Latest tracking message — may not be present on the list row.
    "ລາຍລະອຽດບິນ": r?.label_status?.description || r?.tracking_message || "",
    "ເລກບິນຈາກລະບົບລູກຄ້າ": r?.vendor_tracking_number || "",
    "ໝາຍເຫດ": r?.remark || "",
  }));
}

/**
 * Build and download an .xlsx of the given outbound records (client-side),
 * matching the backend export layout. Returns the number of rows exported.
 */
export function downloadOutboundExcel(records: any[]): number {
  const rows = buildOutboundExportRows(records);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "ລາຍການອໍເດີ");
  const filename = `ລາຍການພັດສະດຸຂາອອກ (${rows.length}) ${dayjs().format("DD-MM-YYYY_HH-mm-ss")}.xlsx`;
  XLSX.writeFile(workbook, filename);
  return rows.length;
}
