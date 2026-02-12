// Table column definitions for various components
import dayjs from "dayjs";

// Index column - used as first column in all tables
const indexColumn = {
  title: "ລຳດັບ",
  key: "index",
  width: "70px",
  align: "center" as const,
};

// Arrival date column with days calculation from today
const arrivalDateColumn = {
  title: "ຮອດປາຍທາງ",
  dataIndex: "end_date_actual",
  key: "end_date_actual",
  customRender: ({ text }: { text: string }) => {
    if (!text) return "-";
    const arrivalDate = dayjs(text);
    const today = dayjs();
    const diffDays = today.diff(arrivalDate, "day");
    const formattedDate = arrivalDate.format("DD-MM-YYYY");

    if (diffDays === 0) {
      return `${formattedDate} (ມື້ນີ້)`;
    } else if (diffDays > 0) {
      return `${formattedDate} (${diffDays} ມື້)`;
    } else {
      return `${formattedDate} (${Math.abs(diffDays)} ມື້)`;
    }
  },
};

// Base columns for outbound parcels
const baseOutboundColumns = [
  indexColumn,
  { title: "ເລກພັດສະດຸ", dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: "ປະເພດພັດສະດຸ",
    key: "parcel_name",
    customRender: ({ record }: any) => {
      const parcelName = record.parcel?.name;
      const categoryName = record.parcel?.parcel_category?.name;
      return parcelName || categoryName || "-";
    },
  },
  {
    title: "ຄ່າຂົນສົ່ງ",
    dataIndex: "total_freight",
    key: "total_freight",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "COD",
    dataIndex: "total_price",
    key: "cod",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "ສາຂາຕົ້ນທາງ",
    key: "start_branch",
    customRender: ({ record }: any) => {
      return `${record.start_branch?.name || ""} (${
        record.start_branch?.tel || ""
      })`;
    },
  },
  {
    title: "ສາຂາປາຍທາງ",
    key: "end_branch",
    customRender: ({ record }: any) => {
      return `${record.end_branch?.name || ""} (${
        record.end_branch?.tel || ""
      })`;
    },
  },
    {
    title: "ເລກບິນຈາກລະບົບລູກຄ້າ",
    key: "vendor_tracking_number",
    customRender: ({ record }: any) => {
      return `${record.vendor_tracking_number || ""}`;
    },
  },
  {
    title: "ຜູ້ຮັບ",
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
    title: "ມື້ສ້າງບິນ",
    dataIndex: "start_date_actual",
    key: "start_date_actual",
    sorter: (a: any, b: any) =>
      new Date(a.start_date_actual).getTime() -
      new Date(b.start_date_actual).getTime(),
  },
];

// Columns for DeliveryMoreParcel component
export const outboundParcelColumns = [
  ...baseOutboundColumns,
  {
    title: "ຈັດການຂໍ້ມູນ",
    key: "action",
    width: "140px",
    align: "center" as const,
  },
];

// Columns for MyParcel component (different action column)
export const myParcelColumns = [
  ...baseOutboundColumns.filter(col => col.key !== "start_date_actual"), // Remove sorter for MyParcel
  {
    title: "ວັນທີສົ່ງບິນ",
    dataIndex: "start_date_actual",
    key: "start_date_actual",
  },
  {
    title: "ລາຍລະອຽດ",
    width: "170px",
    key: "action",
    align: "center" as const,
  },
];

// Columns for return parcel components
export const returnParcelColumns = [
  indexColumn,
  { title: "ເລກພັດສະດຸ", dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: "ປະເພດພັດສະດຸ",
    key: "parcel_name",
    customRender: ({ record }: any) => {
      const parcelName = record.parcel?.name;
      const categoryName = record.parcel?.parcel_category?.name;
      return parcelName || categoryName || "-";
    },
  },
  {
    title: "ຄ່າຂົນສົ່ງ",
    dataIndex: "total_freight",
    key: "total_freight",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "COD",
    dataIndex: "total_price",
    key: "cod",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "ສາຂາຕົ້ນທາງ",
    key: "start_branch",
    customRender: ({ record }: any) => {
      return `${record.start_branch?.name || ""} (${
        record.start_branch?.tel || ""
      })`;
    },
  },
  {
    title: "ສາຂາປາຍທາງ",
    key: "end_branch",
    customRender: ({ record }: any) => {
      return `${record.end_branch?.name || ""} (${
        record.end_branch?.tel || ""
      })`;
    },
  },
  {
    title: "ເລກບິນຈາກລະບົບລູກຄ້າ",
    key: "vendor_tracking_number",
    customRender: ({ record }: any) => {
      return `${record.vendor_tracking_number || ""}`;
    },
  },
  {
    title: "ຜູ້ຮັບ",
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
    title: "ມື້ສ້າງບິນ",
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
  // {
  //   title: "ວັນທີຕີກັບສຳເລັດ",
  //   dataIndex: "updated_at",
  //   key: "returned_success_date",
  //   customRender: ({ text }: { text: string }) => {
  //     if (!text) return "-";
  //     const date = new Date(text);
  //     const day = String(date.getDate()).padStart(2, "0");
  //     const month = String(date.getMonth() + 1).padStart(2, "0");
  //     const year = date.getFullYear();
  //     return `${day}-${month}-${year}`;
  //   },
  // },
  {
    title: "ລາຍລະອຽດ",
    key: "details",
    align: "center" as const,
  },
];

// Columns for outbound parcel processing (without arrival date)
export const outboundProcessingColumns = [
  ...baseOutboundColumns,
  {
    title: "ລາຍລະອຽດ",
    key: "details",
    align: "center" as const,
  },
];

// Columns for outbound parcel status pages (Arrived, Delivered - with arrival date)
export const outboundStatusColumns = [
  ...baseOutboundColumns,
  arrivalDateColumn,
  {
    title: "ລາຍລະອຽດ",
    key: "details",
    align: "center" as const,
  },
];

// Base columns for inbound parcels
const baseInboundColumns = [
  indexColumn,
  { title: "ເລກພັດສະດຸ", dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: "ປະເພດພັດສະດຸ",
    key: "parcel_name",
    customRender: ({ record }: any) => {
      const parcelName = record.parcel?.name;
      const categoryName = record.parcel?.parcel_category?.name;
      return parcelName || categoryName || "-";
    },
  },
  {
    title: "ຄ່າຂົນສົ່ງ",
    dataIndex: "total_freight",
    key: "total_freight",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "COD",
    dataIndex: "total_price",
    key: "cod",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "ສາຂາຕົ້ນທາງ",
    key: "start_branch",
    customRender: ({ record }: any) => {
      return `${record.start_branch?.name || ""} (${
        record.start_branch?.tel || ""
      })`;
    },
  },
  {
    title: "ສາຂາປາຍທາງ",
    key: "end_branch",
    customRender: ({ record }: any) => {
      return `${record.end_branch?.name || ""} (${
        record.end_branch?.tel || ""
      })`;
    },
  },
  {
    title: "ຜູ້ຮັບ",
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
export const inboundProcessingColumns = [
  ...baseInboundColumns,
  {
    title: "ວັນທີສົ່ງບິນ",
    dataIndex: "start_date_actual",
    key: "start_date_actual",
  },
  {
    title: "ລາຍລະອຽດ",
    key: "details",
    align: "center" as const,
  },
];

// Columns for inbound parcel status pages (Arrived, Delivered - with arrival date)
export const inboundStatusColumns = [
  ...baseInboundColumns,
  arrivalDateColumn,
  {
    title: "ລາຍລະອຽດ",
    key: "details",
    align: "center" as const,
  },
];

// You can add more column definitions here for other tables
export const inboundParcelColumns = [
  // Add inbound parcel columns if needed
];

// COD table columns for pending status
export const pendingCodColumns = [
  indexColumn,
  {
    title: "ເລກບິນ",
    dataIndex: ["invoice_number"],
    key: "invoice_number",
  },
    {
    title: "ຈໍານວນລາຍການ COD",
    dataIndex: "qty",
    key: "qty",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(text)} ລາຍການ`,
  },
  {
    title: "ຍອດສຸດທິ",
    dataIndex: "sub_total_price",
    key: "sub_total_price",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ກີບ`,
  },
    {
    title: "ຍອດ COD",
    dataIndex: "total_price",
    key: "total_price",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ກີບ`,
  },
  {
    title: "ບໍລິການ COD",
    dataIndex: "cod_fee",
    key: "cod_fee",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} %`,
  },
  {
    title: "ທໍານຽມການໂອນ",
    dataIndex: "transfer_fee",
    key: "transfer_fee",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ກີບ`,
  },
  {
    title: "ວັນທີຈະໄດ້ຮັບເງິນ",
    dataIndex: "estimate_receive_date",
    key: "estimate_receive_date",
  },
  {
    title: "ລາຍລະອຽດ",
    key: "details",
    align: "center" as const,
    dataIndex: "details",
  },
];

// COD table columns for complete/success status
export const completeCodColumns = [
  indexColumn,
  {
    title: "ເລກບິນໂອນ",
    dataIndex: ["invoice_number"],
    key: "invoice_number",
  },
  {
    title: "ຈໍານວນລາຍການ COD",
    dataIndex: "qty",
    key: "qty",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US").format(text || 0)} ລາຍການ`,
  },
   {
    title: "ຍອດສຸດທິ",
    dataIndex: "sub_total_price",
    key: "sub_total_price",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ກີບ`,
  },
    {
    title: "ຍອດ COD",
    dataIndex: "total_price",
    key: "total_price",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ກີບ`,
  },
  {
    title: "ບໍລິການ COD",
    dataIndex: "cod_fee",
    key: "cod_fee",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} %`,
  },
  {
    title: "ທໍານຽມໂອນ",
    dataIndex: "transfer_fee",
    key: "transfer_fee",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ກີບ`,
  },
  {
    title: "ວັນທີຊໍາລະ",
    dataIndex: "paid_at",
    key: "paid_at",
  },
  {
    title: "ຈັດການ",
    key: "details",
    align: "center" as const,
    dataIndex: "details",
  },
];

// COD summary table columns
export const codSummaryColumns = [
  indexColumn,
  {
    title: "ເລກພັດສະດຸ",
    dataIndex: ["shipment", "shipment_number"],
    key: "shipment_number",
  },
  {
    title: "ປະເພດພັດສະດຸ",
    key: "parcel_name",
    customRender: ({ record }: any) => {
      const parcelName = record.shipment?.parcel_in_shipment?.parcel?.name;
      const categoryName = record.shipment?.parcel_in_shipment?.parcel?.parcel_category?.name;
      return parcelName || categoryName || "-";
    },
  },
  {
    title: "ຍອດ COD",
    key: "paid",
    dataIndex: "paid",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "ສາຂາປາຍທາງ",
    dataIndex: ["shipment", "end_branch", "name"],
    key: "end_branch",
  },
  {
    title: "ຜູ້ຝາກ",
    dataIndex: ["shipment", "sender_customer", "account_name"],
    key: "sender",
  },
  {
    title: "ວັນທີສົ່ງບິນ",
    dataIndex: ["shipment", "start_date_actual"],
    key: "date",
  },
];

// Legacy codColumns (keeping for backward compatibility)
export const codColumns = [
  // Add COD columns if needed
];
