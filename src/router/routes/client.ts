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
import PrivacyPolicy from "@/pages/clients/PrivacyPolicy.vue";
import UserCustomerDeleteAccountPage from "@/pages/user/customer/UserCustomerDeleteAccountPage.vue";

export const clientRoutes: RouteRecordRaw[] = [
    {
        path: "",
        component: ClientLayout,
        children: [
            {
                path: "",
                name: "home",
                component: Home,
                meta: {title: "common.brand", description: "common.brand" },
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
                meta: {title: "route.parcelTrackingTitle", description: "route.parcelTrackingTitle" },
            },
            {
                path: ":trackingNumber",
                name: "parcelDetail",
                component: ParcelDetail,
                meta: {title: "route.parcelTrackingTitle", description: "route.parcelTrackingTitle" },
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
                meta: {title: "route.registerTitle", description: "route.registerTitle" },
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
                meta: {title: "route.calculateFreightTitle", description: "route.calculateFreightTitle" },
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
                meta: {title: "route.branchTitle", description: "route.branchTitle" },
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
                meta: {title: "route.aboutUsTitle", description: "route.aboutUsTitle" },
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
                meta: {title: "route.newsPromotionTitle", description: "route.newsPromotionTitle" },
                children: [
                    {
                path: "list-news",
                name: "list-news",
                component: News,
                meta: {title: "route.newsPromotionTitle", description: "route.newsPromotionTitle" },
            },
            {
                path: "promotion",
                name: "promotion",
                component: Promotion,
                meta: {title: "route.newsPromotionTitle", description: "route.newsPromotionTitle" },
            },
                ]
            },


        ],
    },
    {
        path: "/privacy",
        name: "privacy",
        component: PrivacyPolicy,
        meta: {title: "Privacy Policy — HAL Express", description: "Privacy Policy — HAL Express" },
    },
    {
        path: "/user/customer/delete-account",
        name: "user-customer-delete-account",
        component: UserCustomerDeleteAccountPage,
        meta: {title: "Account Deletion Request — HAL Express", description: "Account Deletion Request — HAL Express" },
    },
];
