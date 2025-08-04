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
    title: "ລາຄາຂົນສົ່ງ",
    dataIndex: "total_freight",
    key: "total_freight",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "ລາຄາ COD",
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
  { title: "ເລກພັດສະດຸ", dataIndex: "shipment_number", key: "shipment_number" },
  {
    title: "ປະເພດພັດສະດຸ",
    dataIndex: ["parcel", "parcel_category", "name"],
    key: "parcel_category",
  },
  {
    title: "ລາຄາຂົນສົ່ງ",
    dataIndex: "total_freight",
    key: "total_freight",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "ລາຄາ COD",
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
    title: "ລາຄາຂົນສົ່ງ",
    dataIndex: "total_freight",
    key: "total_freight",
    customRender: ({ text }: { text: number }) =>
      `${text.toLocaleString()} ກີບ`,
  },
  {
    title: "ລາຄາ COD",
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

export const codColumns = [
  // Add COD columns if needed
];
