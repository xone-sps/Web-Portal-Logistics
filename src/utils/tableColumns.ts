// Table column definitions for various components

// Base columns for outbound parcels
const baseOutboundColumns = [
  { title: "ເລກພັດສະດຸ", dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: "ປະເພດພັດສະດຸ",
    dataIndex: ["parcel", "parcel_category", "name"],
    key: "parcel_category",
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
    title: "ວັນທີສົ່ງບິນ",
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
  {
    title: "ລຳດັບ",
    key: "index",
    width: "60px",
    align: "center" as const,
    customRender: ({ index }: { index: number }) => index + 1,
  },
  { title: "ເລກພັດສະດຸ", dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: "ປະເພດພັດສະດຸ",
    dataIndex: ["parcel", "parcel_category", "name"],
    key: "parcel_category",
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
  {
    title: "ລາຍລະອຽດ",
    key: "details",
    align: "center" as const,
  },
];

// Columns for outbound parcel status pages (Arrived, Processing, Delivered)
export const outboundStatusColumns = [
  ...baseOutboundColumns,
  {
    title: "ລາຍລະອຽດ",
    key: "details",
    align: "center" as const,
  },
];

// Base columns for inbound parcels
const baseInboundColumns = [
  { title: "ເລກພັດສະດຸ", dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: "ປະເພດພັດສະດຸ",
    dataIndex: ["parcel", "parcel_category", "name"],
    key: "parcel_category",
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

// Columns for inbound parcel status pages (Arrived, Delivered - without shipping date)
export const inboundStatusColumns = [
  ...baseInboundColumns,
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
  {
    title: "ເລກບິນ",
    dataIndex: ["invoice_number"],
    key: "invoice_number",
  },
  {
    title: "ລວມຍອດສຸດທິ",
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
    title: "ຄ່າທໍານຽມການໂອນ",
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
  {
    title: "ເລກບິນໂອນ",
    dataIndex: ["invoice_number"],
    key: "invoice_number",
  },
  {
    title: "ຍອດລວມສຸດທິ",
    dataIndex: "total_price",
    key: "total_price",
    customRender: ({ text }: { text: number }) =>
      `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(text)} ກີບ`,
  },
  { 
    title: "% COD", 
    dataIndex: "cod_fee_percent", 
    key: "cod_fee_percent" 
  },
  {
    title: "ຄ່າທໍານຽມໂອນ",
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
  {
    title: "ເລກພັດສະດຸ",
    dataIndex: ["shipment", "shipment_number"],
    key: "shipment_number",
  },
  {
    title: "ປະເພດພັດສະດຸ",
    dataIndex: [
      "shipment",
      "parcel_in_shipment",
      "parcel",
      "parcel_category",
      "name",
    ],
    key: "parcel_category",
  },
  {
    title: "ລາຄາຄ່າສົ່ງ",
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
