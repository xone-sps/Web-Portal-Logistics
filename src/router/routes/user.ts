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
const PendingReturn = () => import("@/pages/parcel/returnParcel/PendingReturn.vue");
// const Returning = () => import("@/pages/parcel/returnParcel/Returning.vue");
// const ArrivedReturnOrigin = () => import("@/pages/parcel/returnParcel/ArrivedReturnOrigin.vue");
const Returned = () => import("@/pages/parcel/returnParcel/Returned.vue");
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
          title: "ໜ້າລາຍງານ",
          description: "ສະຖິຕິພາບລວມການເຄື່ອນໄຫວພັດສະດຸ",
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
        path: "", // Empty path
        redirect: "/cod/summary", // ✅ Redirect to summary tab
      },
      {
        path: "",
        component: AllCod, // ✅ This will be the parent of the COD tabs
        children: [
          {
            path: "summary",
            name: "cod-summary",
            component: SummaryCod,
            meta: {
              requiresAuth: true,
              title: "ສະຫຼຸບຍອດມູນຄ່າສິນຄ້າ",
              description: "ລາຍລະອຽດການເກັບເງິນຄ່າສິນຄ້າປາຍທາງ",
            },
          },
          {
            path: "pending",
            name: "cod-pending",
            component: PendingCod,
            meta: {
              requiresAuth: true,
              title: "ລໍຖ້າການໂອນ",
              description: "ມູນຄ້າສິນຄ້າທີ່ກຳລັງລໍຖ້າການໂອນ",
            },
          },
          {
            path: "completed",
            name: "cod-completed",
            component: CompleteCod,
            meta: {
              requiresAuth: true,
              title: "ໂອນສຳເລັດ",
              description: "ມູນຄ້າສິນຄ້າທີ່ໄດ້ຮັບເງິນແລ້ວ",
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
          title: "ລາຍລະອຽດ COD",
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
      // {
      //     path: "",
      //     redirect: "/self-service/one-parcel",
      // },
      {
        path: "",
        component: SelfServiceIndex, // ✅ This should be a wrapper component with <router-view />
        meta: { requiresAuth: true, title: "ສ້າງບິນ", description: "" },
        children: [
          {
            path: "one-parcel", // ✅ Correct relative path
            name: "one-parcel",
            component: SelfDelivery,
            meta: {
              requiresAuth: true,
              title: "ສ້າງບິນ",
              description: "",
            },
          },
          {
            path: "multiple-parcel", // ✅ Correct relative path
            name: "multiple-parcel",
            component: DeliveryMoreParcel,
            meta: {
              requiresAuth: true,
              title: "ສ້າງບິນ",
              description: "",
            },
          },
          {
            path: "import-excel", // ✅ Correct relative path
            name: "import-excel",
            component: ImportExcel,
            meta: {
              requiresAuth: true,
              title: "ເພີ່ມໄຟລຂໍ້ມູນ (Excel)",
              description: "",
            },
          },
          {
            path: "import-excel/upload-preview", // ✅ Correct relative path
            name: "import-excel-preview",
            component: ImportPreview,
            meta: {
              requiresAuth: true,
              title: "ກວດສອບຂໍ້ມູນກ່ອນອັບໂຫລດ",
              description: "",
            },
          },
          {
            path: "import-excel/upload-success", // ✅ Correct relative path
            name: "import-excel-success",
            component: ImportSuccess,
            meta: {
              requiresAuth: true,
              title: "Import Excel Success",
              description: "",
            },
          },
        ],
      },
                {
            path: "my-parcel", // ✅ Correct relative path
            name: "my-parcel",
            component: MyParcel,
            meta: {
              requiresAuth: true,
              title: "ລາຍການສ້າງບິນ",
              description: "",
            },
          },
    ],
  },
  // Outbound parcel  and Inbound parcel

  {
    path: "/parcel",
    component: DefaultLayout,
    children: [
      //Outbound route
      {
        path: "outbound",
        component: OutboundIndex,
        meta: { requiresAuth: true, title: "ສ້າງບິນ", description: "" },
        children: [
          {
            path: "", // ✅ Correct relative path
            name: "outbound-processing",
            component: OutboundProcessing,
            meta: {
              requiresAuth: true,
              title: "ກໍາລັງຈັດສົ່ງ",
              description: "",
            },
          },
          {
            path: "arrived", // ✅ Correct relative path
            name: "outbound-arrived",
            component: OutboundArrived,
            meta: {
              requiresAuth: true,
              title: "ພັດສະດຸຮອດສາຂາປາຍທາງ",
              description: "",
            },
          },
          {
            path: "delivered", // ✅ Correct relative path
            name: "outbound-delivered",
            component: OutboundDelivered,
            meta: {
              requiresAuth: true,
              title: "ພັດສະດຸຈັດສົ່ງສໍາເລັດ",
              description: "",
            },
          },
        ],
      },
      // Inbound route
      {
        path: "inbound",
        component: InboundIndex,
        meta: { requiresAuth: true, title: "ສ້າງບິນ", description: "" },
        children: [
          {
            path: "", // ✅ Correct relative path
            name: "inbound-processing",
            component: InboundProcessing,
            meta: {
              requiresAuth: true,
              title: "ກໍາລັງຈັດສົ່ງ",
              description: "",
            },
          },
          {
            path: "arrived", // ✅ Correct relative path
            name: "inbound-arrived",
            component: InboundArrived,
            meta: {
              requiresAuth: true,
              title: "ພັດສະດຸຮອດສາຂາປາຍທາງ",
              description: "",
            },
          },
          {
            path: "delivered", // ✅ Correct relative path
            name: "inbound-delivered",
            component: InboundDelivered,
            meta: {
              requiresAuth: true,
              title: "ພັດສະດຸຈັດສົ່ງສໍາເລັດ",
              description: "",
            },
          },
        ],
      },
      // return parcel route
      {
        path: "return",
        component: IndexReturn,
        meta: { requiresAuth: true, title: "ພັດສະດຸຕີກັບ", description: "" },
        children: [
          {
            path: "pending", // ✅ Correct relative path
            name: "pending-return",
            component: PendingReturn,
            meta: {
              requiresAuth: true,
              title: "ຮອດກໍານົດຕີກັບ",
              description: "",
            },
          },
          // {
          //   path: "returning", // ✅ Correct relative path
          //   name: "returning",
          //   component: Returning,
          //   meta: { requiresAuth: true, title: "ກໍາລັງຕີກັບ", description: "" },
          // },
          // {
          //   path: "arrived-origin", // ✅ Correct relative path
          //   name: "arrived-origin-return",
          //   component: ArrivedReturnOrigin,
          //   meta: {
          //     requiresAuth: true,
          //     title: "ຕີກັບຮອດຕົ້ນທາງ",
          //     description: "",
          //   },
          // },
          {
            path: "returned", // ✅ Correct relative path
            name: "success-returned",
            component: Returned,
            meta: {
              requiresAuth: true,
              title: "ພັດສະດຸຕີກັບສໍາເລັດ",
              description: "",
            },
          },
        ],
      },
      {
        path: "detail/:trackingId",
        name: "parcel-detail",
        component: ParcelDetail,
        meta: { requiresAuth: true, title: "ລາຍລະອຽດພັດສະດຸ", description: "" },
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
        meta: { requiresAuth: true, title: "ຂໍ້ມູນທົ່ວໄປ", description: "" },
      },
    ],
  },
  //Address Route
  {
    path: "/address",
    component: DefaultLayout,
    children: [
      {
        path: "", // Empty path
        redirect: "/address/receiver", // ✅ Redirect to summary tab
      },
      {
        path: "",
        component: AllAddress, // ✅ This will be the parent of the COD tabs
        children: [
          {
            path: "sender",
            name: "address-sender",
            component: SenderAddress,
            meta: {
              requiresAuth: true,
              title: "ທີ່ຢູ່ຜູ້ສົ່ງ",
              description: "",
            },
          },
          {
            path: "receiver",
            name: "address-receiver",
            component: ReceiverAddress,
            meta: {
              requiresAuth: true,
              title: "ທີ່ຢູ່ຜູ້ຮັບ",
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
        meta: { requiresAuth: true, title: "ປ່ຽນລະຫັດຜ່ານ", description: "" },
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
        meta: { requiresAuth: true, title: "ຄົ້ນຫາຂໍ້ມູນສາຂາ", description: "" },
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
        meta: { requiresAuth: true, title: "ແຈ້ງເຄື່ອງເສຍຫາຍ", description: "" },
      },
    ],
  },
];
