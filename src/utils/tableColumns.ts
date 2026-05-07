// Table column definitions for various components
import dayjs from "dayjs";

type TFn = (key: string, named?: Record<string, unknown>) => string;

// Index column factory - used as first column in all tables
export const makeIndexColumn = (t: TFn) => ({
  title: t("common.sequence"),
  key: "index",
  width: "70px",
  align: "center" as const,
});

// Arrival date column factory
const makeArrivalDateColumn = (t: TFn) => ({
  title: t("parcel.columnArrivedDate"),
  dataIndex: "end_date_actual",
  key: "end_date_actual",
  customRender: ({ text }: { text: string }) => {
    if (!text) return "-";
    const arrivalDate = dayjs(text);
    const today = dayjs();
    const diffDays = today.diff(arrivalDate, "day");
    const formattedDate = arrivalDate.format("DD-MM-YYYY");

    if (diffDays === 0) {
      return `${formattedDate} (${t("parcel.today")})`;
    } else if (diffDays > 0) {
      return `${formattedDate} (${diffDays} ${t("parcel.daysUnit")})`;
    } else {
      return `${formattedDate} (${Math.abs(diffDays)} ${t("parcel.daysUnit")})`;
    }
  },
});

// Base columns for outbound parcels (factory)
const makeBaseOutboundColumns = (t: TFn) => [
  makeIndexColumn(t),
  { title: t("cod.columnShipmentNumber"), dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: t("cod.columnParcelType"),
    key: "parcel_name",
    customRender: ({ record }: any) => {
      const parcelName = record.parcel?.name;
      const categoryName = record.parcel?.parcel_category?.name;
      return parcelName || categoryName || "-";
    },
  },
  {
    title: t("parcel.columnFreight"),
    dataIndex: "total_freight",
    key: "total_freight",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ${t("cod.kip")}`,
  },
  {
    title: "COD",
    dataIndex: "total_price",
    key: "cod",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ${t("cod.kip")}`,
  },
  {
    title: t("parcel.columnSourceBranch"),
    key: "start_branch",
    customRender: ({ record }: any) => {
      return `${record.start_branch?.name || ""} (${
        record.start_branch?.tel || ""
      })`;
    },
  },
  {
    title: t("cod.columnDestinationBranch"),
    key: "end_branch",
    customRender: ({ record }: any) => {
      return `${record.end_branch?.name || ""} (${
        record.end_branch?.tel || ""
      })`;
    },
  },
  {
    title: t("parcel.columnVendorTracking"),
    key: "vendor_tracking_number",
    customRender: ({ record }: any) => {
      return `${record.vendor_tracking_number || ""}`;
    },
  },
  {
    title: t("parcel.columnReceiver"),
    key: "receiver_customer",
    customRender: ({ record }: any) => {
      const name = record.receiver_customer?.name || "";
      const surname = record.receiver_customer?.surname || "";
      const fullName = `${name} ${surname}`.trim();
      const tel = record.receiver_customer?.tel || "";
      return `${fullName} (${tel})`;
    },
  },
  {
    title: t("parcel.columnCreatedDate"),
    dataIndex: "start_date_actual",
    key: "start_date_actual",
    sorter: (a: any, b: any) =>
      new Date(a.start_date_actual).getTime() -
      new Date(b.start_date_actual).getTime(),
  },
];

// Columns for DeliveryMoreParcel component
export const makeOutboundParcelColumns = (t: TFn) => [
  ...makeBaseOutboundColumns(t),
  {
    title: t("common.actions"),
    key: "action",
    width: "140px",
    align: "center" as const,
  },
];

// Columns for MyParcel component (different action column)
export const makeMyParcelColumns = (t: TFn) => [
  ...makeBaseOutboundColumns(t).filter((col) => col.key !== "start_date_actual"),
  {
    title: t("cod.columnShipmentDate"),
    dataIndex: "start_date_actual",
    key: "start_date_actual",
  },
  {
    title: t("cod.columnDetails"),
    width: "170px",
    key: "action",
    align: "center" as const,
  },
];

// Columns for return parcel components
export const makeReturnParcelColumns = (t: TFn) => [
  makeIndexColumn(t),
  { title: t("cod.columnShipmentNumber"), dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: t("cod.columnParcelType"),
    key: "parcel_name",
    customRender: ({ record }: any) => {
      const parcelName = record.parcel?.name;
      const categoryName = record.parcel?.parcel_category?.name;
      return parcelName || categoryName || "-";
    },
  },
  {
    title: t("parcel.columnFreight"),
    dataIndex: "total_freight",
    key: "total_freight",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ${t("cod.kip")}`,
  },
  {
    title: "COD",
    dataIndex: "total_price",
    key: "cod",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ${t("cod.kip")}`,
  },
  {
    title: t("parcel.columnSourceBranch"),
    key: "start_branch",
    customRender: ({ record }: any) => {
      return `${record.start_branch?.name || ""} (${
        record.start_branch?.tel || ""
      })`;
    },
  },
  {
    title: t("cod.columnDestinationBranch"),
    key: "end_branch",
    customRender: ({ record }: any) => {
      return `${record.end_branch?.name || ""} (${
        record.end_branch?.tel || ""
      })`;
    },
  },
  {
    title: t("parcel.columnVendorTracking"),
    key: "vendor_tracking_number",
    customRender: ({ record }: any) => {
      return `${record.vendor_tracking_number || ""}`;
    },
  },
  {
    title: t("parcel.columnReceiver"),
    key: "receiver_customer",
    customRender: ({ record }: any) => {
      const name = record.receiver_customer?.name || "";
      const surname = record.receiver_customer?.surname || "";
      const fullName = `${name} ${surname}`.trim();
      const tel = record.receiver_customer?.tel || "";
      return `${fullName} (${tel})`;
    },
  },
  {
    title: t("parcel.columnCreatedDate"),
    dataIndex: "created_at",
    key: "created_at",
    customRender: ({ text }: { text: string }) => {
      if (!text) return "";
      const date = new Date(text);
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    },
  },
  {
    title: t("cod.columnDetails"),
    key: "details",
    align: "center" as const,
  },
];

// Outbound processing (no arrival date)
export const makeOutboundProcessingColumns = (t: TFn) => [
  ...makeBaseOutboundColumns(t),
  {
    title: t("cod.columnDetails"),
    key: "details",
    align: "center" as const,
  },
];

// Outbound status pages (Arrived, Delivered - with arrival date)
export const makeOutboundStatusColumns = (t: TFn) => [
  ...makeBaseOutboundColumns(t),
  makeArrivalDateColumn(t),
  {
    title: t("cod.columnDetails"),
    key: "details",
    align: "center" as const,
  },
];

// Base columns for inbound parcels (factory)
const makeBaseInboundColumns = (t: TFn) => [
  makeIndexColumn(t),
  { title: t("cod.columnShipmentNumber"), dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: t("cod.columnParcelType"),
    key: "parcel_name",
    customRender: ({ record }: any) => {
      const parcelName = record.parcel?.name;
      const categoryName = record.parcel?.parcel_category?.name;
      return parcelName || categoryName || "-";
    },
  },
  {
    title: t("parcel.columnFreight"),
    dataIndex: "total_freight",
    key: "total_freight",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ${t("cod.kip")}`,
  },
  {
    title: "COD",
    dataIndex: "total_price",
    key: "cod",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ${t("cod.kip")}`,
  },
  {
    title: t("parcel.columnSourceBranch"),
    key: "start_branch",
    customRender: ({ record }: any) => {
      return `${record.start_branch?.name || ""} (${
        record.start_branch?.tel || ""
      })`;
    },
  },
  {
    title: t("cod.columnDestinationBranch"),
    key: "end_branch",
    customRender: ({ record }: any) => {
      return `${record.end_branch?.name || ""} (${
        record.end_branch?.tel || ""
      })`;
    },
  },
  {
    title: t("parcel.columnReceiver"),
    key: "receiver_customer",
    customRender: ({ record }: any) => {
      const name = record.receiver_customer?.name || "";
      const surname = record.receiver_customer?.surname || "";
      const fullName = `${name} ${surname}`.trim();
      const tel = record.receiver_customer?.tel || "";
      return `${fullName} (${tel})`;
    },
  },
];

// Columns for inbound parcel processing (includes shipping date)
export const makeInboundProcessingColumns = (t: TFn) => [
  ...makeBaseInboundColumns(t),
  {
    title: t("cod.columnShipmentDate"),
    dataIndex: "start_date_actual",
    key: "start_date_actual",
  },
  {
    title: t("cod.columnDetails"),
    key: "details",
    align: "center" as const,
  },
];

// Columns for inbound parcel status pages (Arrived, Delivered - with arrival date)
export const makeInboundStatusColumns = (t: TFn) => [
  ...makeBaseInboundColumns(t),
  makeArrivalDateColumn(t),
  {
    title: t("cod.columnDetails"),
    key: "details",
    align: "center" as const,
  },
];

// COD table columns for pending status (factory: re-runs on locale change)
export const makePendingCodColumns = (t: TFn) => [
  makeIndexColumn(t),
  {
    title: t("cod.columnInvoice"),
    dataIndex: ["invoice_number"],
    key: "invoice_number",
  },
  {
    title: t("cod.columnCodCount"),
    dataIndex: "qty",
    key: "qty",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(text)} ${t("cod.items")}`,
  },
  {
    title: t("cod.columnNetAmount"),
    dataIndex: "sub_total_price",
    key: "sub_total_price",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ${t("cod.kip")}`,
  },
  {
    title: t("cod.columnCodAmount"),
    dataIndex: "total_price",
    key: "total_price",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ${t("cod.kip")}`,
  },
  {
    title: t("cod.columnCodFee"),
    dataIndex: "cod_fee",
    key: "cod_fee",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} %`,
  },
  {
    title: t("cod.columnTransferFeeAlt"),
    dataIndex: "transfer_fee",
    key: "transfer_fee",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ${t("cod.kip")}`,
  },
  {
    title: t("cod.columnReceiveDate"),
    dataIndex: "estimate_receive_date",
    key: "estimate_receive_date",
  },
  {
    title: t("cod.columnDetails"),
    key: "details",
    align: "center" as const,
    dataIndex: "details",
  },
];

// COD table columns for complete/success status
export const makeCompleteCodColumns = (t: TFn) => [
  makeIndexColumn(t),
  {
    title: t("cod.columnTransferInvoice"),
    dataIndex: ["invoice_number"],
    key: "invoice_number",
  },
  {
    title: t("cod.columnCodCount"),
    dataIndex: "qty",
    key: "qty",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US").format(text || 0)} ${t("cod.items")}`,
  },
  {
    title: t("cod.columnNetAmount"),
    dataIndex: "sub_total_price",
    key: "sub_total_price",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ${t("cod.kip")}`,
  },
  {
    title: t("cod.columnCodAmount"),
    dataIndex: "total_price",
    key: "total_price",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ${t("cod.kip")}`,
  },
  {
    title: t("cod.columnCodFee"),
    dataIndex: "cod_fee",
    key: "cod_fee",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} %`,
  },
  {
    title: t("cod.columnTransferFee"),
    dataIndex: "transfer_fee",
    key: "transfer_fee",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ${t("cod.kip")}`,
  },
  {
    title: t("cod.columnPaidDate"),
    dataIndex: "paid_at",
    key: "paid_at",
  },
  {
    title: t("common.actions"),
    key: "details",
    align: "center" as const,
    dataIndex: "details",
  },
];

// COD summary table columns
export const makeCodSummaryColumns = (t: TFn) => [
  makeIndexColumn(t),
  {
    title: t("cod.columnShipmentNumber"),
    dataIndex: ["shipment", "shipment_number"],
    key: "shipment_number",
  },
  {
    title: t("cod.columnParcelType"),
    key: "parcel_name",
    customRender: ({ record }: any) => {
      const parcelName = record.shipment?.parcel_in_shipment?.parcel?.name;
      const categoryName =
        record.shipment?.parcel_in_shipment?.parcel?.parcel_category?.name;
      return parcelName || categoryName || "-";
    },
  },
  {
    title: t("cod.columnCodAmount"),
    key: "paid",
    dataIndex: "paid",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ${t("cod.kip")}`,
  },
  {
    title: t("cod.columnDestinationBranch"),
    dataIndex: ["shipment", "end_branch", "name"],
    key: "end_branch",
  },
  {
    title: t("cod.columnSender"),
    dataIndex: ["shipment", "sender_customer", "account_name"],
    key: "sender",
  },
  {
    title: t("cod.columnShipmentDate"),
    dataIndex: ["shipment", "start_date_actual"],
    key: "date",
  },
];


// Legacy codColumns (keeping for backward compatibility)
export const codColumns = [
  // Add COD columns if needed
];
