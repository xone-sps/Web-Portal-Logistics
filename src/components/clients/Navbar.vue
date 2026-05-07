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
          <LanguageSwitcher variant="dark" />
          <!-- Show Logout if logged in -->
          <a v-if="userStore.isAuthenticated" class="!text-white text-xs lg:text-base px-2 py-1 rounded hover:bg-[#c2000f] whitespace-nowrap cursor-pointer flex items-center gap-1" @click="Logout">
            <LogoutOutlined />
            {{ t('auth.logout') }}
          </a>
          <!-- Show Login if not logged in -->
          <template v-else>
            <a class="!text-white text-xs lg:text-base px-2 py-1 rounded hover:bg-[#c2000f] whitespace-nowrap" href="/login">{{ t('auth.login') }}</a>|
            <a class="!text-white text-xs lg:text-base px-2 py-1 rounded-full cursor-pointer whitespace-nowrap" @click.prevent="showAlert = true">{{ t('auth.register') }}</a>
          </template>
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

    <!-- Mobile Menu Dropdown -->
    <div
      v-if="isMobileMenuOpen"
      class="md:hidden absolute top-full left-0 w-full bg-[#E60012] shadow-lg z-50 border-t border-[#f4f6f6]"
    >
      <div class="flex flex-col py-4 space-y-2">
        <router-link
          to="/"
          :class="[
            'mx-4 px-6 py-3 transition-colors text-base font-medium rounded-full',
            route.path === '/' ? '!bg-white text-gray-700' : '!text-white hover:bg-[#fbeaec]'
          ]"
          @click="closeMobileMenu"
        >
          {{ t('nav.services') }}
        </router-link>
        <router-link
          to="/about-us"
          :class="[
            'mx-4 px-6 py-3 transition-colors text-base font-medium rounded-full',
            route.path === '/about-us' ? '!bg-white text-gray-700' : '!text-white hover:bg-[#fbeaec]'
          ]"
          @click="closeMobileMenu"
        >
          {{ t('nav.about') }}
        </router-link>
        <router-link
          to="/parcel"
          :class="[
            'mx-4 px-6 py-3 transition-colors text-base font-medium rounded-full',
            route.path === '/parcel' ? '!bg-white text-gray-700' : '!text-white hover:bg-[#fbeaec]'
          ]"
          @click="closeMobileMenu"
        >
          {{ t('nav.tracking') }}
        </router-link>
        <router-link
          to="/news/promotion"
          :class="[
            'mx-4 px-6 py-3 transition-colors text-base font-medium rounded-full',
            route.path === '/news/promotion' ? '!bg-white text-gray-700' : '!text-white hover:bg-[#fbeaec]'
          ]"
          @click="closeMobileMenu"
        >
          {{ t('nav.promotion') }}
        </router-link>
        <div class="flex items-center justify-center px-6 py-3 border-t border-[#f4f6f6] border-opacity-20 mt-2">
          <LanguageSwitcher variant="dark" />
        </div>
        <div class="flex items-center justify-center px-6 py-4 space-x-4 border-t border-[#f4f6f6] border-opacity-20 mt-2">
          <!-- Show Logout if logged in -->
          <a
            v-if="userStore.isAuthenticated"
            class="!text-white text-base font-medium py-2 px-4 rounded-full hover:bg-[#fbeaec] transition-colors text-center cursor-pointer flex items-center gap-2"
            @click="Logout(); closeMobileMenu()"
          >
            <LogoutOutlined />
            {{ t('auth.logout') }}
          </a>
          <!-- Show Login/Register if not logged in -->
          <template v-else>
            <a
              class="!text-white text-base font-medium py-2 px-4 rounded-full hover:bg-[#fbeaec] transition-colors text-center"
              href="/login"
              @click="closeMobileMenu"
            >
              {{ t('auth.login') }}
            </a>
            <span class="!text-white flex items-center justify-center opacity-50"> | </span>
            <a
              class="!text-white text-base font-medium py-2 px-4 rounded-full hover:bg-[#fbeaec] transition-colors text-center cursor-pointer"
              @click.prevent="showAlert = true; closeMobileMenu()"
            >
              {{ t('auth.register') }}
            </a>
          </template>
        </div>
      </div>
    </div>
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
import { LogoutOutlined } from "@ant-design/icons-vue";
import router from "@/router";
import {useUserStore} from "@/stores/useUserStore";
import logo from "@/assets/images/logo_hal.png";
import AlertModal from "@/components/modals/AlertModal.vue";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";

const { t } = useI18n();
const showAlert = ref(false);

const route = useRoute();
const userStore = useUserStore();

// Mobile menu state
const isMobileMenuOpen = ref(false);

// Dynamically update the title from meta
const pageTitle = computed(() => route.meta.title || "HAL Logistics");
// Get page description from meta
const pageDescription = computed(() => route.meta.description || "");

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false;
};

const Logout = () =>{
  userStore.logout();
  router.push({
    path: "/",
  });
}
</script>

<style scoped>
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
