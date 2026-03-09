<template>
  <div>
  <SearchTracking />
  <!-- Our Service -->
  <Services />
  <DownloadApp/>
  </div>
</template>

<script setup lang="ts">
import SearchTracking from "@/pages/clients/SearchTracking.vue";
import Services from "@/pages/clients/Services.vue";
import DownloadApp from "@/pages/clients/DownloadApp.vue";
import { useUserStore } from "@/stores/useUserStore";
import { useSeo, pageSeoConfig } from '@/composables/useSeo';
import { useDevToolsProtection } from "@/composables/useDevToolsProtection";

const userStore = useUserStore();


// Enable DevTools protection
useDevToolsProtection();
// SEO Configuration for Home page
useSeo(pageSeoConfig.home);
</script>
