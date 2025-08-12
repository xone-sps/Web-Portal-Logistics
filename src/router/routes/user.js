import AuthLayout from "@/layouts/AuthLayout.vue";
import DefaultLayout from "@/layouts/DefaultLayout.vue";
import Dashboard from "@/pages/Dashboard.vue";
import AllCod from "@/pages/cod/AllCod.vue";
import SummaryCod from "@/pages/cod/Summary.vue";
import PendingCod from "@/pages/cod/PendingCod.vue";
import CompleteCod from "@/pages/cod/CompleteCod.vue";
import CodDetail from "@/pages/cod/CodDetail.vue";
import SelfServiceIndex from "@/pages/selfDelivery/SelfServiceIndex.vue";
import SelfDelivery from "@/pages/selfDelivery/SelfDelivery.vue";
import DeliveryMoreParcel from "@/pages/selfDelivery/DeliveryMoreParcel.vue";
import OutboundIndex from "@/pages/parcel/outboundParcel/OutboundIndex.vue";
import OutboundProcessing from "@/pages/parcel/outboundParcel/OutboundProcessing.vue";
import OutboundArrived from "@/pages/parcel/outboundParcel/OutboundArrived.vue";
import OutboundDelivered from "@/pages/parcel/outboundParcel/OutboundDelivered.vue";
import InboundIndex from "@/pages/parcel/inboundParcel/InboundIndex.vue";
import InboundProcessing from "@/pages/parcel/inboundParcel/InboundProcessing.vue";
import InboundArrived from "@/pages/parcel/inboundParcel/InboundArrived.vue";
import InboundDelivered from "@/pages/parcel/inboundParcel/InboundDelivered.vue";
import IndexReturn from "@/pages/parcel/returnParcel/ReturnIndex.vue";
import PendingReturn from "@/pages/parcel/returnParcel/PendingReturn.vue";
import Returning from "@/pages/parcel/returnParcel/Returning.vue";
import ArrivedReturnOrigin from "@/pages/parcel/returnParcel/ArrivedReturnOrigin.vue";
import Returned from "@/pages/parcel/returnParcel/Returned.vue";
import ParcelDetail from "@/pages/parcel/ParcelDetail.vue";
import Profile from "@/pages/Profile.vue";
import AllAddress from "@/pages/address/AllAddress.vue";
import SenderAddress from "@/pages/address/Sender.vue";
import ReceiverAddress from "@/pages/address/Receiver.vue";
import Login from "@/pages/auth/Login.vue";
import ImportExcel from "@/pages/selfDelivery/ImportExcel.vue";
import ImportSuccess from "@/pages/selfDelivery/Success.vue";
import ImportPreview from "@/pages/selfDelivery/UploadPreview.vue";
import MyParcel from "@/pages/selfDelivery/MyParcel.vue";
import ChangePasswordVue from "@/pages/auth/ChangePassword.vue";
export const userRoutes = [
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
                path: "",
                name: "dashboard",
                component: Dashboard,
                meta: {
                    requiresAuth: true,
                    title: "Dashboard",
                    description: "ສະຖິຕິພາບລວມການເຄື່ອນໄຫວພັດສະດຸຂອງທ່ານ",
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
                            title: "ສະຫຼຸບຍອດ COD",
                            description: "ລາຍລະອຽດການເກັບເງິນປາຍທາງ (COD)",
                        },
                    },
                    {
                        path: "pending",
                        name: "cod-pending",
                        component: PendingCod,
                        meta: {
                            requiresAuth: true,
                            title: "ລໍຖ້າການໂອນ",
                            description: "ລາຍການ COD ທີ່ກຳລັງລໍຖ້າການໂອນ",
                        },
                    },
                    {
                        path: "completed",
                        name: "cod-completed",
                        component: CompleteCod,
                        meta: {
                            requiresAuth: true,
                            title: "ໂອນສຳເລັດ",
                            description: "ລາຍການ COD ທີ່ໄດ້ຮັບເງິນແລ້ວ",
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
                meta: { requiresAuth: true, title: "ຝາກເຄື່ອງເອງ", description: "" },
                children: [
                    {
                        path: "one-parcel", // ✅ Correct relative path
                        name: "one-parcel",
                        component: SelfDelivery,
                        meta: {
                            requiresAuth: true,
                            title: "ຝາກເຄື່ອງເອງ",
                            description: "",
                        },
                    },
                    {
                        path: "multiple-parcel", // ✅ Correct relative path
                        name: "multiple-parcel",
                        component: DeliveryMoreParcel,
                        meta: {
                            requiresAuth: true,
                            title: "ຝາກເຄື່ອງເອງ",
                            description: "",
                        },
                    },
                    {
                        path: "my-parcel", // ✅ Correct relative path
                        name: "my-parcel",
                        component: MyParcel,
                        meta: {
                            requiresAuth: true,
                            title: "ຝາກເຄື່ອງເອງ - ບິນສ້າງເອງ",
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
                meta: { requiresAuth: true, title: "ຝາກເຄື່ອງເອງ", description: "" },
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
                meta: { requiresAuth: true, title: "ຝາກເຄື່ອງເອງ", description: "" },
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
                    {
                        path: "returning", // ✅ Correct relative path
                        name: "returning",
                        component: Returning,
                        meta: { requiresAuth: true, title: "ກໍາລັງຕີກັບ", description: "" },
                    },
                    {
                        path: "arrived-origin", // ✅ Correct relative path
                        name: "arrived-origin-return",
                        component: ArrivedReturnOrigin,
                        meta: {
                            requiresAuth: true,
                            title: "ຕີກັບຮອດຕົ້ນທາງ",
                            description: "",
                        },
                    },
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
                redirect: "/address/sender", // ✅ Redirect to summary tab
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
];
