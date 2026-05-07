<template>
  <a-layout-header class="!bg-white flex items-center justify-between !px-7 border-b border-gray-200 shadow">
    <!-- Title aligned to start -->
    <a-typography-title :level="4" class="mb-0 text-black">
      <span class="text-base font-semibold">{{pageTitle}}</span>
      <p class="text-sub-title text-xs">{{pageDescription}}</p>
    </a-typography-title>
    <!-- Avatar aligned to end -->

    <div class="!w-full max-w-md mx-8 relative">
      <div class="vertical-center flex">
        <!-- Search Icon -->
                    <a-input-search
              v-model:value="trackingNumber"
              :placeholder="t('common.searchPlaceholder')"
              class="!w-full !pl-10 text-left"
              @search="onSearch"
              @pressEnter="onSearch"
            >
              <template #enterButton>
                <a-button class="!bg-red-600 !border-red-600 !text-white hover:!bg-red-700">
                  <SearchOutlined />
                </a-button>
              </template>
            </a-input-search>
      </div>
    </div>

    <div class="flex items-center gap-3">
         <LanguageSwitcher variant="light" />
         <div>
                <a-button class="cursor-pointer !bg-red-500 !text-white" @click="Logout">
                            {{ t('auth.logout') }}
        <LogoutOutlined class="!ml-2"/>
      </a-button>
         </div>
    </div>
  </a-layout-header>

</template>

<script setup lang="ts">
import { computed,ref } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { LogoutOutlined, SearchOutlined, CloseCircleFilled } from "@ant-design/icons-vue";
import router from "@/router";
import {useUserStore} from "@/stores/useUserStore";
import logo from "@/assets/images/logo_hal.png";
import { useTracking } from "@/composables/useTracking";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";

const { t, te } = useI18n();
const trackingNumber = ref("");

// Use the tracking composable
const { loading, fetchTracking } = useTracking();
const route = useRoute();
const userStore = useUserStore();

// Resolve a meta value as either an i18n key or a literal fallback.
const resolveMeta = (raw: unknown): string => {
  if (typeof raw !== "string" || !raw) return "";
  return te(raw) ? t(raw) : raw;
};
const pageTitle = computed(() => resolveMeta(route.meta.title) || "HAL Logistics");
const pageDescription = computed(() => resolveMeta(route.meta.description));
const Logout = () =>{
  userStore.logout();
  router.push({
    name: "login",
  });
}

async function onSearch() {
  try {
    const result = await fetchTracking(trackingNumber.value);

    if (result) {
      // Open Parcel page in new tab with tracking data and search query
      const routeUrl = router.resolve({
        name: 'parcel',
        query: {
          search: trackingNumber.value.trim(),
        }
      });
      window.open(routeUrl.href, '_blank');
    }
  } catch (error) {
    // Error is already handled in useTracking composable
  }
}
</script>

<style scoped>
/* Ensure the navbar does not shrink */
.a-layout-header {
  width: 100%;
  height: 64px;
  display: flex;
  align-items: center;
}
.bg-white {
  background-color: white;
}
.shadow {
  box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
