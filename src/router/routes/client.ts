import type { RouteRecordRaw } from "vue-router";
import ClientLayout from "@/layouts/ClientLayout.vue";
import AuthLayout from "@/layouts/AuthLayout.vue";
import Home from "@/pages/HomeView.vue";
import Parcel from "@/pages/clients/Parcel.vue";
import ParcelDetail from "@/pages/clients/TrackingDetail.vue";
import Register from "@/pages/clients/Register.vue";

export const clientRoutes: RouteRecordRaw[] = [
    {
        path: "/",
        component: ClientLayout,
        children: [
            {
                path: "",
                name: "home",
                component: Home,
                meta: {title: "Home", description: "HAL Logistics" },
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
        {
        path: "/register",
        component: AuthLayout,
        children: [
            {
                path: "",
                name: "register",
                component: Register,
                meta: {title: "Register", description: "ສະໝັກສະມາຊິກ" },
            },
        ],
    }, 
];
