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
import NewsIndex from "@/pages/clients/news/index.vue";
import News from "@/pages/clients/news/news.vue";
import Promotion from "@/pages/clients/news/promotion.vue";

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
    {
        path: "/news",
        component: NavbarOnlyLayout,
        children: [
            {
                path: "",
                name: "news",
                component: NewsIndex,
                meta: {title: "News and Promotion", description: "ຂ່າວສານ ແລະ ໂປຣໂມຊັນ" },
                children: [
                    {
                path: "list-news",
                name: "list-news",
                component: News,
                meta: {title: "News and Promotion", description: "ຂ່າວສານ ແລະ ໂປຣໂມຊັນ" },
            },
            {
                path: "promotion",
                name: "promotion",
                component: Promotion,
                meta: {title: "News and Promotion", description: "ຂ່າວສານ ແລະ ໂປຣໂມຊັນ" },
            },
                ]
            },


        ],
    }, 
];
