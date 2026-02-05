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

const userStore = useUserStore();

// SEO Configuration for Home page
useSeo(pageSeoConfig.home);
</script>
