import type { RouteRecordRaw } from "vue-router";
// Layouts - Keep eager loading for immediate use
import AuthLayout from "@/layouts/AuthLayout.vue";
import DefaultLayout from "@/layouts/DefaultLayout.vue";

// Lazy-loaded page components for better performance
const Dashboard = () => import("@/pages/Dashboard.vue");
const Profile = () => import("@/pages/Profile.vue");

// COD pages
const AllCod = () => import("@/pages/cod/AllCod.vue");
const SummaryCod = () => import("@/pages/cod/Summary.vue");
const PendingCod = () => import("@/pages/cod/PendingCod.vue");
const CompleteCod = () => import("@/pages/cod/CompleteCod.vue");
const CodDetail = () => import("@/pages/cod/CodDetail.vue");

// Self Delivery pages
const SelfServiceIndex = () => import("@/pages/selfDelivery/SelfServiceIndex.vue");
const SelfDelivery = () => import("@/pages/selfDelivery/SelfDelivery.vue");
const DeliveryMoreParcel = () => import("@/pages/selfDelivery/DeliveryMoreParcel.vue");
const ImportExcel = () => import("@/pages/selfDelivery/ImportExcel.vue");
const ImportSuccess = () => import("@/pages/selfDelivery/Success.vue");
const ImportPreview = () => import("@/pages/selfDelivery/UploadPreview.vue");
const MyParcel = () => import("@/pages/selfDelivery/MyParcel.vue");
const SearchBranch = () => import("@/pages/selfDelivery/Searching/SearchPage.vue");

// Outbound Parcel pages
const OutboundIndex = () => import("@/pages/parcel/outboundParcel/OutboundIndex.vue");
const OutboundProcessing = () => import("@/pages/parcel/outboundParcel/OutboundProcessing.vue");
const OutboundArrived = () => import("@/pages/parcel/outboundParcel/OutboundArrived.vue");
const OutboundDelivered = () => import("@/pages/parcel/outboundParcel/OutboundDelivered.vue");

// Inbound Parcel pages
const InboundIndex = () => import("@/pages/parcel/inboundParcel/InboundIndex.vue");
const InboundProcessing = () => import("@/pages/parcel/inboundParcel/InboundProcessing.vue");
const InboundArrived = () => import("@/pages/parcel/inboundParcel/InboundArrived.vue");
const InboundDelivered = () => import("@/pages/parcel/inboundParcel/InboundDelivered.vue");

// Return Parcel pages
const IndexReturn = () => import("@/pages/parcel/returnParcel/ReturnIndex.vue");
const ReturnList = () => import("@/pages/parcel/returnParcel/ReturnList.vue");
const ChangeDestinationList = () =>
  import("@/pages/parcel/changeDestination/ChangeDestinationList.vue");
const ParcelDetail = () => import("@/pages/parcel/ParcelDetail.vue");

// Address pages
const AllAddress = () => import("@/pages/address/AllAddress.vue");
const SenderAddress = () => import("@/pages/address/Sender.vue");
const ReceiverAddress = () => import("@/pages/address/Receiver.vue");

// Auth pages
const Login = () => import("@/pages/auth/Login.vue");
const ChangePasswordVue = () => import("@/pages/auth/ChangePassword.vue");

// Report pages
const ReportParcel = () => import("@/pages/reportParcel/ReportParcel.vue");

// Issue report pages (ແຈ້ງບັນຫາພັດສະດຸ) — a separate module from the legacy
// /report/parcel screen above, which is left untouched.
const IssueIndex = () => import("@/pages/issueParcel/IssueIndex.vue");
const IssueCreate = () => import("@/pages/issueParcel/IssueCreate.vue");
const IssueDetail = () => import("@/pages/issueParcel/IssueDetail.vue");
const CompensationAccount = () => import("@/pages/issueParcel/CompensationAccount.vue");

// ແຈ້ງບິນຕ່າງປະເທດ (international bill-number notification) pages.
// Contract: src/utils/INTEGRATION.md — customer endpoints only (§2).
const InternationalCreate = () => import("@/pages/internationalShipment/InternationalCreate.vue");
const InternationalBillList = () => import("@/pages/internationalShipment/InternationalBillList.vue");
const InternationalNotificationList = () =>
  import("@/pages/internationalShipment/InternationalNotificationList.vue");
const InternationalNotificationDetail = () =>
  import("@/pages/internationalShipment/InternationalNotificationDetail.vue");

// COD Report pages
const CodReport = () => import("@/pages/reportCod/CodReport.vue");
const CodBillList = () => import("@/pages/reportCod/CodBillList.vue");
const ShipmentStatusList = () => import("@/pages/reportCod/ShipmentStatusList.vue");

// NOTE: meta.title and meta.description are i18n keys (e.g. "route.dashboardTitle"),
// not raw strings. Components that surface them call t(meta.title).
export const userRoutes: RouteRecordRaw[] = [
  {
    path: "/login",
    component: AuthLayout,
    children: [
      {
        path: "",
        name: "login",
        component: Login,
      },
    ],
  },
  {
    path: "/dashboard",
    component: DefaultLayout,
    children: [
      {
        path: "/dashboard",
        name: "dashboard",
        component: Dashboard,
        meta: {
          requiresAuth: true,
          title: "route.dashboardTitle",
          description: "route.dashboardDesc",
        },
      },
    ],
  },

  //Cod Route
  {
    path: "/cod",
    component: DefaultLayout,
    children: [
      {
        path: "",
        redirect: "/cod/summary",
      },
      {
        path: "",
        component: AllCod,
        children: [
          {
            path: "summary",
            name: "cod-summary",
            component: SummaryCod,
            meta: {
              requiresAuth: true,
              title: "route.codSummaryTitle",
              description: "route.codSummaryDesc",
            },
          },
          {
            path: "pending",
            name: "cod-pending",
            component: PendingCod,
            meta: {
              requiresAuth: true,
              title: "route.codPendingTitle",
              description: "route.codPendingDesc",
            },
          },
          {
            path: "completed",
            name: "cod-completed",
            component: CompleteCod,
            meta: {
              requiresAuth: true,
              title: "route.codCompletedTitle",
              description: "route.codCompletedDesc",
            },
          },
        ],
      },
      {
        path: "detail/:id",
        name: "cod-detail",
        component: CodDetail,
        meta: {
          requiresAuth: true,
          title: "route.codDetailTitle",
          description: "",
        },
      },
    ],
  },

  //Self Delivery
  {
    path: "/self-service",
    component: DefaultLayout,
    children: [
      {
        path: "",
        component: SelfServiceIndex,
        meta: { requiresAuth: true, title: "route.createBillTitle", description: "" },
        children: [
          {
            path: "one-parcel",
            name: "one-parcel",
            component: SelfDelivery,
            meta: {
              requiresAuth: true,
              title: "route.createBillTitle",
              description: "",
            },
          },
          {
            path: "multiple-parcel",
            name: "multiple-parcel",
            component: DeliveryMoreParcel,
            meta: {
              requiresAuth: true,
              title: "route.createBillTitle",
              description: "",
            },
          },
          {
            path: "import-excel",
            name: "import-excel",
            component: ImportExcel,
            meta: {
              requiresAuth: true,
              title: "route.importExcelTitle",
              description: "",
            },
          },
          {
            path: "import-excel/upload-preview",
            name: "import-excel-preview",
            component: ImportPreview,
            meta: {
              requiresAuth: true,
              title: "route.importPreviewTitle",
              description: "",
            },
          },
          {
            path: "import-excel/upload-success",
            name: "import-excel-success",
            component: ImportSuccess,
            meta: {
              requiresAuth: true,
              title: "route.importSuccessTitle",
              description: "",
            },
          },
        ],
      },
      {
        path: "my-parcel",
        name: "my-parcel",
        component: MyParcel,
        meta: {
          requiresAuth: true,
          title: "route.myParcelTitle",
          description: "",
        },
      },
    ],
  },

  {
    path: "/parcel",
    component: DefaultLayout,
    children: [
      //Outbound route
      {
        path: "outbound",
        component: OutboundIndex,
        meta: { requiresAuth: true, title: "route.outboundTitle", description: "" },
        children: [
          {
            path: "",
            name: "outbound-processing",
            component: OutboundProcessing,
            meta: {
              requiresAuth: true,
              title: "route.outboundTitle",
              description: "",
            },
          },
          {
            path: "arrived",
            name: "outbound-arrived",
            component: OutboundArrived,
            meta: {
              requiresAuth: true,
              title: "route.outboundTitle",
              description: "",
            },
          },
          {
            path: "delivered",
            name: "outbound-delivered",
            component: OutboundDelivered,
            meta: {
              requiresAuth: true,
              title: "route.outboundTitle",
              description: "",
            },
          },
        ],
      },
      // Inbound route
      {
        path: "inbound",
        component: InboundIndex,
        meta: { requiresAuth: true, title: "route.inboundTitle", description: "" },
        children: [
          {
            path: "",
            name: "inbound-processing",
            component: InboundProcessing,
            meta: {
              requiresAuth: true,
              title: "route.inboundTitle",
              description: "",
            },
          },
          {
            path: "arrived",
            name: "inbound-arrived",
            component: InboundArrived,
            meta: {
              requiresAuth: true,
              title: "route.inboundTitle",
              description: "",
            },
          },
          {
            path: "delivered",
            name: "inbound-delivered",
            component: InboundDelivered,
            meta: {
              requiresAuth: true,
              title: "route.inboundTitle",
              description: "",
            },
          },
        ],
      },
      // change-destination requests
      {
        path: "change-destination",
        name: "change-destination-list",
        component: ChangeDestinationList,
        meta: {
          requiresAuth: true,
          title: "route.changeDestinationTitle",
          description: "",
        },
      },
      // return parcel route
      {
        path: "return",
        component: IndexReturn,
        meta: { requiresAuth: true, title: "route.returnTitle", description: "" },
        children: [
          {
            path: "",
            name: "return-list",
            component: ReturnList,
            meta: {
              requiresAuth: true,
              title: "route.returnTitle",
              description: "",
            },
          },
          // The old tabs are now the status filter; keep the links working.
          {
            path: "pending",
            name: "pending-return",
            redirect: { name: "return-list", query: { status: "returned_processing" } },
          },
          {
            path: "returned",
            name: "success-returned",
            redirect: { name: "return-list", query: { status: "returned_success" } },
          },
        ],
      },
      {
        path: "detail/:trackingId",
        name: "parcel-detail",
        component: ParcelDetail,
        meta: { requiresAuth: true, title: "route.parcelDetailTitle", description: "" },
      },
    ],
  },
  {
    path: "/",
    component: DefaultLayout,
    children: [
      {
        path: "profile",
        name: "profile",
        component: Profile,
        meta: { requiresAuth: true, title: "route.profileTitle", description: "" },
      },
    ],
  },
  //Address Route
  {
    path: "/address",
    component: DefaultLayout,
    children: [
      {
        path: "",
        redirect: "/address/receiver",
      },
      {
        path: "",
        component: AllAddress,
        children: [
          {
            path: "sender",
            name: "address-sender",
            component: SenderAddress,
            meta: {
              requiresAuth: true,
              title: "route.senderAddressTitle",
              description: "",
            },
          },
          {
            path: "receiver",
            name: "address-receiver",
            component: ReceiverAddress,
            meta: {
              requiresAuth: true,
              title: "route.receiverAddressTitle",
              description: "",
            },
          },
        ],
      },
    ],
  },
  {
    path: "/",
    component: DefaultLayout,
    children: [
      {
        path: "change-password",
        name: "change-password",
        component: ChangePasswordVue,
        meta: { requiresAuth: true, title: "route.changePasswordTitle", description: "" },
      },
    ],
  },
  {
    path: "/search",
    component: DefaultLayout,
    children: [
      {
        path: "branch",
        name: "search-branch",
        component: SearchBranch,
        meta: { requiresAuth: true, title: "route.searchBranchTitle", description: "" },
      },
    ],
  },
  {
    path: "/report",
    component: DefaultLayout,
    children: [
      {
        path: "parcel",
        name: "search-parcel",
        component:  ReportParcel,
        meta: { requiresAuth: true, title: "route.reportParcelTitle", description: "" },
      },
      {
        path: "cod",
        name: "report-cod",
        component: CodReport,
        meta: { requiresAuth: true, title: "route.codReportTitle", description: "" },
      },
      {
        path: "cod/bills/:status",
        name: "report-cod-bills",
        component: CodBillList,
        meta: { requiresAuth: true, title: "route.codReportBillsTitle", description: "" },
      },
      {
        path: "cod/shipments/:status",
        name: "report-cod-shipments",
        component: ShipmentStatusList,
        meta: { requiresAuth: true, title: "route.codReportShipmentsTitle", description: "" },
      },
    ],
  },
  // Parcel issue reports. Its own tree so the legacy /report/parcel page keeps working.
  {
    path: "/issue",
    component: DefaultLayout,
    children: [
      {
        path: "",
        redirect: "/issue/list",
      },
      {
        path: "list",
        name: "issue-list",
        component: IssueIndex,
        meta: { requiresAuth: true, title: "route.issueListTitle", description: "" },
      },
      {
        path: "create",
        name: "issue-create",
        component: IssueCreate,
        meta: { requiresAuth: true, title: "route.issueCreateTitle", description: "" },
      },
      {
        path: "detail/:id",
        name: "issue-detail",
        component: IssueDetail,
        meta: { requiresAuth: true, title: "route.issueDetailTitle", description: "" },
      },
      {
        path: "account",
        name: "issue-account",
        component: CompensationAccount,
        meta: { requiresAuth: true, title: "route.issueAccountTitle", description: "" },
      },
    ],
  },
  // ແຈ້ງບິນຕ່າງປະເທດ. Its own tree: the bills here are pre-orders registered from
  // an overseas vendor number, not the domestic bills under /parcel.
  {
    path: "/international",
    component: DefaultLayout,
    children: [
      {
        path: "",
        redirect: "/international/create",
      },
      {
        path: "create",
        name: "international-create",
        component: InternationalCreate,
        meta: { requiresAuth: true, title: "route.internationalCreateTitle", description: "" },
      },
      {
        path: "bills",
        name: "international-bills",
        component: InternationalBillList,
        meta: { requiresAuth: true, title: "route.internationalBillsTitle", description: "" },
      },
      {
        path: "notifications",
        name: "international-notifications",
        component: InternationalNotificationList,
        meta: { requiresAuth: true, title: "route.internationalHistoryTitle", description: "" },
      },
      {
        path: "notifications/:id",
        name: "international-notification-detail",
        component: InternationalNotificationDetail,
        meta: { requiresAuth: true, title: "route.internationalDetailTitle", description: "" },
      },
    ],
  },
];
