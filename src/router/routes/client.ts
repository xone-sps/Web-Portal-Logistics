import { RouteRecordRaw } from "vue-router";
import ClientLayout from "@/layouts/ClientLayout.vue";
import Home from "@/pages/HomeView.vue";
import Parcel from "@/pages/clients/Parcel.vue";
import ParcelDetail from "@/pages/clients/TrackingDetail.vue";

export const clientRoutes: RouteRecordRaw[] = [
    {
        path: "/",
        component: ClientLayout,
        children: [
            {
                path: "",
                name: "home",
                component: Home,
                meta: {title: "Dashboard", description: "ສະຖິຕິພາບລວມການເຄື່ອນໄຫວພັດສະດຸຂອງທ່ານ" },
            },
        ],
    }, 
    {
        path: "/parcel",
        component: ClientLayout,
        children: [
            {
                path: "",
                name: "parcel",
                component: Parcel,
                meta: {title: "Parcel", description: "ຕິດຕາມພັດສະດຸ" },
            },
            {
                path: ":trackingNumber",
                name: "parcelDetail",
                component: ParcelDetail,
                meta: {title: "Parcel", description: "ຕິດຕາມພັດສະດຸ" },
            },
        ],
    }, 
];
