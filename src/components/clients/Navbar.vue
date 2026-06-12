<template>
  <a-layout-header class="nav-bg a-layout-header flex !px-4 md:!px-7">
    <!-- Desktop Navbar -->
    <div class="hidden md:flex w-full">
      <!-- Left: Logo and Company Name -->
      <div class="w-[30%] flex">
        <div class="flex items-left justify-between py-2 px-2 lg:px-4">
          <router-link to="/" class="flex items-center space-x-2 lg:space-x-3 cursor-pointer">
            <img :src="logo" alt="HAL Logistics" class="w-16 h-16 lg:w-22 lg:h-22 rounded-full p-1" />
            <div class="text-white font-bold text-sm lg:text-lg leading-tight">
              <span class="hidden md:inline">{{ t('common.brand') }}</span>
              <span class="block text-xs font-normal">{{ t('common.brandTagline') }}</span>
            </div>
          </router-link>
        </div>
      </div>

      <!-- Menu Bar -->
      <div class="w-[70%] flex justify-end items-center">
        <div class="flex space-x-2 lg:space-x-6 py-2 px-2 lg:px-4 rounded-full">
          <router-link to="/" :class="[
            'text-xs lg:text-base px-2 lg:px-4 py-2 rounded-full hover:bg-[#fbeaec] whitespace-nowrap',
            route.path === '/' ? 'text-gray-700 !bg-white' : '!text-white'
          ]">{{ t('nav.services') }}</router-link>
          <router-link to="/parcel" :class="[
            'text-xs lg:text-base px-2 lg:px-4 py-2 rounded-full hover:bg-[#fbeaec] whitespace-nowrap',
            route.path === '/parcel' ? 'text-gray-700 !bg-white' : '!text-white'
          ]">{{ t('nav.tracking') }}</router-link>
          <router-link to="/news/promotion" :class="[
            'text-xs lg:text-base px-2 lg:px-4 py-2 rounded-full hover:bg-[#fbeaec] whitespace-nowrap',
            route.path === '/news/promotion' ? 'text-gray-700 !bg-white' : '!text-white'
          ]">{{ t('nav.promotion') }}</router-link>
          <router-link to="/about-us" :class="[
            'text-xs lg:text-base px-2 lg:px-4 py-2 rounded-full hover:bg-[#fbeaec] whitespace-nowrap',
            route.path === '/about-us' ? 'text-gray-700 !bg-white' : '!text-white'
          ]">{{ t('nav.about') }}</router-link>
        </div>
        <div class="flex items-center space-x-2 py-2 px-2 lg:px-4">
          <!-- Authenticated: Dashboard CTA + Logout -->
          <template v-if="userStore.isAuthenticated">
            <router-link
              to="/dashboard"
              class="dashboard-cta text-xs lg:text-base font-semibold px-3 lg:px-4 py-1.5 rounded-full whitespace-nowrap flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <DashboardOutlined />
              {{ t('nav.dashboard') }}
            </router-link>
            <a class="!text-white text-xs lg:text-base px-2 py-1 rounded hover:bg-[#c2000f] whitespace-nowrap cursor-pointer flex items-center gap-1" @click="Logout">
              <LogoutOutlined />
              {{ t('auth.logout') }}
            </a>
          </template>
          <!-- Guest: Login -->
          <template v-else>
            <a class="!text-white text-xs lg:text-base px-2 py-1 rounded hover:bg-[#c2000f] whitespace-nowrap" href="/login">{{ t('auth.login') }}</a>
            <!-- Register temporarily disabled until backend API is ready -->
            <!-- |
            <a class="!text-white text-xs lg:text-base px-2 py-1 rounded-full whitespace-nowrap" href="/register">{{ t('auth.register') }}</a> -->
          </template>
          <LanguageSwitcher variant="dark" />
        </div>
      </div>
    </div>

    <!-- Mobile Navbar -->
    <div class="md:hidden flex w-full justify-between items-center">
      <!-- Left: Logo -->
      <router-link to="/" class="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity">
        <img :src="logo" alt="HAL Logistics" class="w-10 h-10 rounded-full bg-white p-1" />
        <div class="text-white font-bold text-base leading-tight">
          {{ t('common.brand') }}
        </div>
      </router-link>

      <!-- Right: Hamburger Menu -->
      <button
        @click="toggleMobileMenu"
        class="text-white p-2 rounded-md hover:bg-[#c2000f] transition-colors"
        aria-label="Toggle mobile menu"
      >
        <svg v-if="!isMobileMenuOpen" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
        </svg>
        <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    </div>

    <!-- Mobile Menu Drawer (slides from right) -->
    <a-drawer
      v-model:open="isMobileMenuOpen"
      placement="right"
      :width="320"
      :closable="false"
      :body-style="{ padding: 0 }"
      :header-style="{ display: 'none' }"
      class="mobile-menu-drawer"
    >
      <div class="mm-root">
        <!-- Header: logo + Menu + close -->
        <div class="mm-header">
          <router-link to="/" class="mm-brand" @click="closeMobileMenu">
            <img :src="logo" alt="HAL Logistics" class="mm-logo" />
            <div class="mm-brand-text">
              <div class="mm-brand-name">{{ t('common.brand') }}</div>
              <div class="mm-brand-tagline">{{ t('common.brandTagline') }}</div>
            </div>
          </router-link>
          <button class="mm-close" @click="closeMobileMenu" aria-label="Close menu">
            <CloseOutlined />
          </button>
        </div>

        <!-- Menu items list -->
        <nav class="mm-list">
          <router-link
            v-if="userStore.isAuthenticated"
            to="/dashboard"
            class="mm-item mm-item--cta"
            :class="{ 'mm-item--active': route.path === '/dashboard' }"
            @click="closeMobileMenu"
          >
            <DashboardOutlined class="mm-item-icon" />
            <span class="mm-item-label">{{ t('nav.dashboard') }}</span>
          </router-link>
          <router-link
            v-for="item in menuItems"
            :key="item.path"
            :to="item.path"
            class="mm-item"
            :class="{ 'mm-item--active': route.path === item.path }"
            @click="closeMobileMenu"
          >
            <component :is="item.icon" class="mm-item-icon" />
            <span class="mm-item-label">{{ t(item.labelKey) }}</span>
          </router-link>
        </nav>

        <!-- Auth section -->
        <div class="mm-auth-section">
          <a
            v-if="userStore.isAuthenticated"
            class="mm-signin-link"
            @click="Logout(); closeMobileMenu()"
          >
            <LogoutOutlined class="!mr-2" />
            {{ t('auth.logout') }}
          </a>
          <a
            v-else
            class="mm-signin-link"
            href="/login"
            @click="closeMobileMenu"
          >
            {{ t('nav.signIn') }}
          </a>
          <!-- Get started (register) temporarily disabled until backend API is ready -->
          <!-- <a-button
            type="primary"
            block
            size="large"
            class="mm-cta"
            @click="onGetStartedClick"
          >
            {{ t('nav.getStarted') }}
          </a-button> -->
        </div>

        <!-- Language section -->
        <div class="mm-lang-section">
          <div class="mm-lang-label">{{ t('language.label') }}</div>
          <div class="mm-lang-grid">
            <button
              v-for="opt in localeOptions"
              :key="opt.code"
              class="mm-lang-btn"
              :class="{ 'mm-lang-btn--active': activeLocale === opt.code }"
              @click="setLocale(opt.code)"
            >
              <img :src="opt.flag" :alt="opt.label" class="mm-lang-flag" />
              <span>{{ opt.label }}</span>
            </button>
          </div>
        </div>

        <!-- Contact footer -->
        <div class="mm-contact">
          <div class="mm-contact-row">
            <PhoneOutlined class="mm-contact-icon" />
            <span class="mm-contact-text">{{ t('nav.hotline') }}: 1419</span>
          </div>
          <div class="mm-contact-row">
            <MailOutlined class="mm-contact-icon" />
            <a href="mailto:info@halexpress.la" class="mm-contact-text mm-contact-link">
              info@halexpress.la
            </a>
          </div>
        </div>
      </div>
    </a-drawer>
  </a-layout-header>
  <AlertModal
    v-model="showAlert"
    :title="t('modal.unavailableTitle')"
    :message="t('modal.unavailableMessage')"
  />
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import {
  LogoutOutlined,
  CloseOutlined,
  HomeOutlined,
  InboxOutlined,
  NotificationOutlined,
  InfoCircleOutlined,
  PhoneOutlined,
  MailOutlined,
  DashboardOutlined,
} from "@ant-design/icons-vue";
import router from "@/router";
import { useUserStore } from "@/stores/useUserStore";
import { useLocale } from "@/composables/useLocale";
import logo from "@/assets/images/logo_hal.png";
import AlertModal from "@/components/modals/AlertModal.vue";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";
import type { AppLocale } from "@/locales";

const { t } = useI18n();
const showAlert = ref(false);

const route = useRoute();
const userStore = useUserStore();

// Locale state for the in-drawer language grid
const { current: activeLocale, locales: localeOptions, setLocale } = useLocale();

// Mobile menu state
const isMobileMenuOpen = ref(false);

const pageTitle = computed(() => route.meta.title || "HAL Logistics");
const pageDescription = computed(() => route.meta.description || "");

// Items rendered inside the mobile drawer. Reuses existing nav.* keys so the
// drawer items stay in sync with the desktop navbar.
const menuItems = [
  { path: "/", labelKey: "nav.home", icon: HomeOutlined },
  { path: "/parcel", labelKey: "nav.tracking", icon: InboxOutlined },
  { path: "/news/promotion", labelKey: "nav.promotion", icon: NotificationOutlined },
  { path: "/about-us", labelKey: "nav.about", icon: InfoCircleOutlined },
] as const;

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false;
};

const Logout = () => {
  userStore.logout();
  router.push({ path: "/" });
};

// Get-started CTA: authenticated users go to dashboard; guests go to /register.
const onGetStartedClick = () => {
  closeMobileMenu();
  router.push({ path: userStore.isAuthenticated ? "/dashboard" : "/register" });
};
</script>

<style scoped>
/* ===== Mobile drawer ===== */
.mm-root {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
  color: #1f1f1f;
}

.mm-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.mm-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: inherit;
  flex: 0 0 auto;
}

.mm-logo {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.mm-brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.mm-brand-name {
  font-size: 14px;
  font-weight: 700;
  color: #E00C16;
}

.mm-brand-tagline {
  font-size: 10px;
  color: #6b7280;
}

.mm-menu-label {
  flex: 1;
  text-align: center;
  font-size: 16px;
  font-weight: 600;
  color: #1f1f1f;
}

.mm-close {
  width: 32px;
  height: 32px;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  color: #1f1f1f;
  font-size: 16px;
}
.mm-close:hover {
  background: #f5f5f5;
}

.mm-list {
  display: flex;
  flex-direction: column;
  padding: 4px 0;
}

.mm-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 20px;
  color: #1f1f1f;
  text-decoration: none;
  border-left: 3px solid transparent;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.mm-item:hover {
  background: #fafafa;
}
.mm-item--active {
  background: #fff5f5;
  border-left-color: #E00C16;
  color: #E00C16;
  font-weight: 600;
}
.mm-item--cta {
  background: #fff5f5;
  border-left-color: #E00C16;
  color: #E00C16;
  font-weight: 600;
}
.mm-item--cta:hover {
  background: #fbeaec;
}

.mm-item-icon {
  font-size: 18px;
  color: #E00C16;
  flex: 0 0 22px;
}

.mm-item-label {
  font-size: 15px;
}

.mm-auth-section {
  padding: 16px 20px 20px;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.mm-signin-link {
  font-size: 15px;
  color: #1f1f1f;
  cursor: pointer;
  text-decoration: none;
}
.mm-signin-link:hover {
  color: #E00C16;
}

.mm-cta {
  background: #E00C16 !important;
  border-color: #E00C16 !important;
  font-weight: 600;
  height: 44px !important;
  border-radius: 6px !important;
}
.mm-cta:hover {
  background: #c2000f !important;
  border-color: #c2000f !important;
}

.mm-lang-section {
  padding: 14px 20px;
}

.mm-lang-label {
  font-size: 14px;
  font-weight: 600;
  color: #1f1f1f;
  margin-bottom: 10px;
}

.mm-lang-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.mm-lang-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: #ffffff;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
  color: #1f1f1f;
}
.mm-lang-btn:hover {
  border-color: #E00C16;
}
.mm-lang-btn--active {
  background: #E00C16;
  border-color: #E00C16;
  color: #ffffff;
  font-weight: 600;
}

.mm-lang-flag {
  width: 22px;
  height: 16px;
  object-fit: cover;
  border-radius: 2px;
}

.mm-contact {
  padding: 14px 20px 24px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: auto;
}

.mm-contact-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: #4b5563;
}

.mm-contact-icon {
  color: #E00C16;
  font-size: 16px;
}

.mm-contact-link {
  color: #4b5563;
  text-decoration: none;
}
.mm-contact-link:hover {
  color: #E00C16;
}

/* ===== Dashboard CTA pill (desktop) ===== */
.dashboard-cta {
  background-color: #ffffff !important;
  color: #E00C16 !important;
  display: inline-flex;
  align-items: center;
}
.dashboard-cta:hover,
.dashboard-cta:focus {
  background-color: #fbeaec !important;
  color: #c2000f !important;
}
.dashboard-cta :deep(.anticon),
.dashboard-cta .anticon {
  color: #E00C16 !important;
}

/* ===== Original navbar styles ===== */
/* Ensure the navbar does not shrink */
.a-layout-header {
  width: 100%;
  height: 94px;
  display: flex;
  align-items: center;
  color: #fff;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  line-height: 1.2;
}

@media (max-width: 1024px) {
  .a-layout-header {
    height: 80px;
  }
}

@media (max-width: 890px) {
  .a-layout-header {
    height: 70px;
  }
}

@media (max-width: 768px) {
  .a-layout-header {
    height: 70px;
  }
}

.nav-bg {
  background-color: #E00C16;
}

/* Ensure mobile menu appears above other content */
.mobile-menu {
  z-index: 1010;
}

/* Smooth transitions for menu items */
.menu-item-transition {
  transition: background-color 0.2s ease, color 0.2s ease;
}

/* Hide scrollbar when mobile menu is open */
body.mobile-menu-open {
  overflow: hidden;
}
</style>
