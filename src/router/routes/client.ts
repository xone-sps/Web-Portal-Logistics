import type { RouteRecordRaw } from "vue-router";
import ClientLayout from "@/layouts/ClientLayout.vue";
import AuthLayout from "@/layouts/AuthLayout.vue";
import NavbarOnlyLayout from "@/layouts/NavbarOnlyLayout.vue";
import Home from "@/pages/HomeView.vue";
import Parcel from "@/pages/clients/Parcel.vue";
import ParcelDetail from "@/pages/clients/TrackingDetail.vue";
import Register from "@/pages/clients/Register.vue";
import CalCulateFreight from "@/pages/clients/CalculateFreight.vue";
import AboutUs from "@/pages/clients/AboutUs.vue";
import Branch from "@/pages/clients/Branch.vue";

export const clientRoutes: RouteRecordRaw[] = [
    {
        path: "",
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
        component: NavbarOnlyLayout,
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
            {
        path: "/calculate-freight",
        component: NavbarOnlyLayout,
        children: [
            {
                path: "",
                name: "calculate-freight",
                component: CalCulateFreight,
                meta: {title: "Calculate Freight", description: "ຄິດຄະແນນຄ່າຂົນສົ່ງ" },
            },
        ],
    }, 
      {
        path: "/branch",
        component: NavbarOnlyLayout,
        children: [
            {
                path: "",
                name: "branch",
                component: Branch,
                meta: {title: "Branch", description: "ຈຸດບໍລິການ" },
            },
        ],
    }, 
    
    {
        path: "/about-us",
        component: NavbarOnlyLayout,
        children: [
            {
                path: "",
                name: "about-us",
                component: AboutUs,
                meta: {title: "About Us", description: "ກ່ຽວກັບພວກເຮົາ" },
            },
        ],
    }, 
];
