<template>
  <a-layout-sider
      collapsible
      v-model:collapsed="collapsed"
      class="h-screen !fixed left-0 top-0 !bg-white w-[252px] z-50 sidebar-container"
      width="252"
  >
    <div class="sidebar-content px-4 pt-6 h-full overflow-y-auto">
      <!-- Logo & Branding -->
      <div class="flex mb-4">
        <img :src="logo" class="w-16 h-16 rounded-full object-contain" alt="Logo">
        <div v-if="!collapsed" class="!ml-2 !mt-2">
          <h2 class="text-lg font-bold">{{ t('common.brand') }}</h2>
          <p class="text-sm text-gray-500">{{ t('sidebar.tagline') }}</p>
        </div>
      </div>

      <!-- User Profile Dropdown -->
      <div v-if="!collapsed"
           class="flex items-center gap-2 !px-4 !py-2 bg-gray-100 rounded-lg !mb-6 cursor-pointer !mt-4">
        <a-avatar size="large" class="bg-gray-300 flex items-center justify-center custom-avatar-icon">
          <UserOutlined class="text-xl"/>
        </a-avatar>
        <div class="flex-1">
          <p class="font-semibold text-gray-800 text-memu pb-1">{{ profile?.userName || 'No Name' }}</p>
          <p class="font-semibold text-gray-800 text-memu">{{ profile?.userTel || 'N/A' }}</p>
        </div>
        <DownOutlined class="text-gray-500"/>
      </div>

      <!-- Section Divider -->
      <div class="!my-4 border-t border-gray-200"></div>

      <!-- Primary Action Button -->
      <div v-if="!collapsed" class="px-4 !mb-4">
        <a-button block type="primary" @click="selfDelivery"
                  class="!bg-red-600 hover:bg-red-700 text-white font-bold py-2 !text-2l text-menu !h-10">
          {{ t('sidebar.selfDeposit') }}
        </a-button>
      </div>

      <!-- Menu Sections -->
      <div class="!mb-4 !mt-6">
        <p v-if="!collapsed" class="px-4 !mb-2 group-text-menu">{{ t('sidebar.menu') }}</p>
        <a-menu
          v-model:selectedKeys="selectedKeys"
          v-model:openKeys="openKeys"
          mode="inline"
          class="!border-none"
        >
          <a-menu-item key="/dashboard">
            <router-link to="/dashboard" class="flex items-center gap-2">
              <img :src="dashboard_data" alt="Dashboard" class="w-6 h-6"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.dashboard') }}</span>
            </router-link>
          </a-menu-item>

          <a-menu-item key="/cod">
            <router-link to="/cod/summary" class="flex items-center gap-2">
              <img :src="cod" alt="COD" class="w-6 h-6"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.cod') }}</span>
            </router-link>
          </a-menu-item>

          <a-menu-item key="/report/cod">
            <router-link to="/report/cod" class="flex items-center gap-2">
              <BarChartOutlined class="text-xl text-gray-600"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.codReport') }}</span>
            </router-link>
          </a-menu-item>

          <a-menu-item key="/search/branch">
            <router-link to="/search/branch" class="flex items-center gap-2">
              <SearchOutlined class="text-xl text-gray-600"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.searchBranch') }}</span>
            </router-link>
          </a-menu-item>

          <!-- <a-menu-item key="/self-service">
            <router-link to="/self-service/one-parcel" class="flex items-center gap-2">
              <img :src="self_delivery" alt="Self Delivery" class="w-6 h-6"/>
              <span v-if="!collapsed" class="text-menu">ຝາກເຄື່ອງເອງ</span>
            </router-link>
          </a-menu-item> -->
                    <a-menu-item key="/self-service/my-parcel">
            <router-link to="/self-service/my-parcel" class="flex items-center gap-2">
                <OrderedListOutlined class="text-xl text-gray-600"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.billList') }}</span>
            </router-link>
          </a-menu-item>

          <!-- ແຈ້ງບິນຕ່າງປະເທດ — vendor numbers bought overseas, registered as
               pre-orders. Separate from the Preorder bill list above. -->
          <a-sub-menu key="/international">
            <template #title>
              <span class="flex items-center gap-2">
                <GlobalOutlined class="text-xl text-gray-600"/>
                <span v-if="!collapsed" class="text-menu">{{ t('sidebar.international') }}</span>
              </span>
            </template>
            <a-menu-item key="/international/create">
              <router-link to="/international/create">{{ t('sidebar.internationalCreate') }}</router-link>
            </a-menu-item>
            <a-menu-item key="/international/bills">
              <router-link to="/international/bills">{{ t('sidebar.internationalBills') }}</router-link>
            </a-menu-item>
            <a-menu-item key="/international/notifications">
              <router-link to="/international/notifications">{{ t('sidebar.internationalHistory') }}</router-link>
            </a-menu-item>
          </a-sub-menu>
        </a-menu>
      </div>

      <!-- Tracking Section -->
      <div class="!mt-4 mb-6">
        <p v-if="!collapsed" class="px-4 !mb-2 group-text-menu">{{ t('sidebar.tracking') }}</p>
        <a-menu
          v-model:selectedKeys="selectedKeys"
          v-model:openKeys="openKeys"
          mode="inline"
          class="!border-none"
        >
                    <a-menu-item key="/parcel/inbound">
            <router-link to="/parcel/inbound" class="flex items-center gap-2">
              <img :src="open_box" alt="Open Box Icon" class="w-6 h-6"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.inbound') }}</span>
            </router-link>
          </a-menu-item>
          <a-menu-item key="/parcel/outbound">
            <router-link to="/parcel/outbound" class="flex items-center gap-2">
              <img :src="box_fill" alt="Open Box Icon" class="w-6 h-6"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.outbound') }}</span>
            </router-link>
          </a-menu-item>
          <a-menu-item key="/parcel/return">
            <router-link to="/parcel/return" class="flex items-center gap-2">
              <img :src="open_box" alt="Open Box Icon" class="w-6 h-6"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.returns') }}</span>
            </router-link>
          </a-menu-item>
          <a-menu-item key="/parcel/change-destination">
            <router-link to="/parcel/change-destination" class="flex items-center gap-2">
              <img :src="change_des" alt="Change destination Icon" class="w-6 h-6 change-des-icon"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.changeDestination') }}</span>
            </router-link>
          </a-menu-item>
          <!-- <a-menu-item key="/report/parcel">
            <router-link to="/report/parcel" class="flex items-center gap-2">
              <img :src="issue" alt="Open Box Icon" class="w-12 h-12"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.reportDamage') }}</span>
            </router-link>
          </a-menu-item> -->

          <!-- ແຈ້ງບັນຫາພັດສະດຸ — the new module. Separate from the item above, which
               still points at the legacy /report/parcel screen. -->

               
          <a-sub-menu key="/issue">
            <template #title>
              <span class="flex items-center gap-2">
                <ExclamationCircleOutlined class="text-xl text-gray-600"/>
                <span v-if="!collapsed" class="text-menu">{{ t('sidebar.issue') }}</span>
              </span>
            </template>
            <a-menu-item key="/issue/list">
              <router-link to="/issue/list">{{ t('sidebar.issueList') }}</router-link>
            </a-menu-item>
            <a-menu-item key="/issue/create">
              <router-link to="/issue/create">{{ t('sidebar.issueCreate') }}</router-link>
            </a-menu-item>
            <a-menu-item key="/issue/account">
              <router-link to="/issue/account">{{ t('sidebar.issueAccount') }}</router-link>
            </a-menu-item>
          </a-sub-menu>
        </a-menu>
      </div>

      <!-- Settings Section -->
      <div class="!mt-4 mb-6">
        <p v-if="!collapsed" class="px-4 !mb-2 group-text-menu">{{ t('sidebar.account') }}</p>
        <a-menu v-model:selectedKeys="selectedKeys" mode="inline" class="!border-none">
          <a-menu-item key="profile">
            <router-link to="/profile" class="flex items-center gap-2">
              <img :src="user" alt="Open Box Icon" class="w-6 h-6"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.profile') }}</span>
            </router-link>
          </a-menu-item>
          <a-menu-item key="address">
            <router-link to="/address" class="flex items-center gap-2">
              <img :src="location" alt="Open Box Icon" class="w-6 h-6"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.address') }}</span>
            </router-link>
          </a-menu-item>
          <a-menu-item key="change-password">
            <router-link to="/change-password" class="flex items-center gap-2">
              <img :src="change_password" alt="Open Box Icon" class="w-6 h-6"/>
              <span v-if="!collapsed" class="text-menu">{{ t('sidebar.changePassword') }}</span>
            </router-link>
          </a-menu-item>
        </a-menu>
      </div>
    </div>
  </a-layout-sider>
</template>

<script setup lang="ts">
import { ref,computed,watchEffect } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useUserStore } from '@/stores/useUserStore';
import {
  UserOutlined,
  DownOutlined,
  SearchOutlined,
  OrderedListOutlined,
  BarChartOutlined,
  ExclamationCircleOutlined,
  GlobalOutlined
} from "@ant-design/icons-vue";

const { t } = useI18n();


import box_fill from "@/assets/icons/box-fill.svg";
import open_box from "@/assets/icons/box-open.svg";
import change_des from "@/assets/icons/material-des.png";
import self_delivery from "@/assets/icons/self_delivery.svg";
import cod from "@/assets/icons/cod.svg";
import dashboard_data from "@/assets/icons/dashboard.svg";
import user from "@/assets/icons/user.svg";
import location from "@/assets/icons/location.svg";
import change_password from "@/assets/icons/chang_password.svg";
import issue from "/icons/feedback.svg";

import logo from "@/assets/images/logo_hal.png";
import router from "@/router";

const collapsed = ref(false);
const route = useRoute();
const selectedKeys = ref<string[]>([route.path]);
/** Keeps the ແຈ້ງບັນຫາ / ແຈ້ງບິນ submenus expanded while the user is inside them. */
const openKeys = ref<string[]>([]);
const userStore = useUserStore();
const profile = computed(() => userStore.user);

watchEffect(() => {
  const path = route.path;
  if (path.startsWith("/cod")) {
    selectedKeys.value = ["/cod"];
  } else if (path.startsWith("/report/cod")) {
    selectedKeys.value = ["/report/cod"];
  } else if (path.startsWith("/self-service")) {
    selectedKeys.value = ["/self-service/my-parcel"];
  } else if (path.startsWith("/search")) {
    selectedKeys.value = ["/search/branch"];
  } else if (path.startsWith("/parcel/outbound")) {
    selectedKeys.value = ["/parcel/outbound"];
  } else if (path.startsWith("/parcel/inbound")) {
    selectedKeys.value = ["/parcel/inbound"];
  }else if (path.startsWith("/parcel/change-destination")) {
    selectedKeys.value = ["/parcel/change-destination"];
  }else if (path.startsWith("/parcel/return")) {
    selectedKeys.value = ["/parcel/return"];
  } else if (path.startsWith("/international")) {
    // The notification detail page has no menu entry — highlight the list it came from.
    selectedKeys.value = [path.startsWith("/international/bills")
      ? "/international/bills"
      : path.startsWith("/international/notifications")
        ? "/international/notifications"
        : "/international/create"];
    if (!openKeys.value.includes("/international")) {
      openKeys.value = [...openKeys.value, "/international"];
    }
  }else if (path.startsWith("/issue")) {
    // Detail pages have no menu entry of their own — highlight the list they belong to.
    selectedKeys.value = [path.startsWith("/issue/account")
      ? "/issue/account"
      : path.startsWith("/issue/create")
        ? "/issue/create"
        : "/issue/list"];
    if (!openKeys.value.includes("/issue")) openKeys.value = [...openKeys.value, "/issue"];
  }else if (path.startsWith("/profile")) {
    selectedKeys.value = ["profile"];
  } else if (path.startsWith("/address")) {
    selectedKeys.value = ["address"];
  } else if (path.startsWith("/change-password")) {
    selectedKeys.value = ["change-password"];
  } else if (path === "/dashboard") {
    selectedKeys.value = ["/dashboard"];
  } else {
    selectedKeys.value = [path];
  }
});

const selfDelivery = () =>{
  router.push({
    name: "one-parcel",
  });
}
</script>

<style scoped>
.ant-menu-vertical {
  border-inline-end: none;
  border: none;
}

.ant-menu-title-content {
  font-size: 16px;
}

/* Ensure sidebar takes full height */
.a-layout-sider {
  height: 100vh !important;
  transition: width 0.3s ease-in-out;
  position: fixed !important;
  overflow: hidden !important;
}

/* Sidebar content with proper scrolling */
.sidebar-content {
  height: 100%;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  -webkit-overflow-scrolling: touch !important; /* Enable smooth scrolling on iOS */
  scrollbar-width: thin;
  scrollbar-color: #c1c1c1 #f1f1f1;
}

/* Custom scrollbar styling for webkit browsers */
.sidebar-content::-webkit-scrollbar {
  width: 6px;
}

.sidebar-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.sidebar-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 10px;
}

.sidebar-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* Ensure proper touch behavior on mobile devices */
@media (max-width: 1024px) {
  .sidebar-content {
    -webkit-overflow-scrolling: touch !important;
    scroll-behavior: smooth;
  }
}

/* Collapsed Mode */
.a-layout-sider-collapsed {
  width: 80px !important;
}

.a-layout-sider:not(.a-layout-sider-collapsed) {
  width: 280px !important;
}

a:hover {
  background-color: transparent;
}

.router-link-active router-link-exact-active flex items-center gap-2 {
  width: 28px !important;
  height: 28px !important;
}

.ant-menu-item img {
  width: 22px !important;
  height: 22px !important;
  min-width: 24px;
  min-height: 24px;
}

/* change-destination PNG is red by default; force it black when not active,
   and let the original red show through when the menu item is selected. */
.change-des-icon {
  filter: brightness(0);
}

.ant-menu-item-selected .change-des-icon {
  filter: none;
}

</style>
