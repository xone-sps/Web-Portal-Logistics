<template>

        <div class="!bg-white fixed lg:top-[94px] md:top-[94px] top-[70px] left-0 right-0 w-full z-50">
        <div class="flex items-center h-10 max-w-7xl mx-auto">
            <Breadcrumb />
        </div>
    </div>
    
      <div class="min-h-screen bg-gray-50 pt-26">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <a-tabs v-model:activeKey="activeTab" class="mb-4" @change="handleTabChange"> 
      <a-tab-pane key="promotion"
        tab="ໂປຣໂມຊັນ" />
      <a-tab-pane key="list-news" tab="ຂ່າວສານ" />
    </a-tabs>
    <router-view />
  </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import Breadcrumb from "@/components/breadcrumb.vue";

const route = useRoute();
const router = useRouter();

const activeTab = ref(
  route.path.includes("list-news")
    ? "list-news"
    : route.path.includes("promotion")
      ? "promotion"
      : "list-news"
);

watch(
  () => route.path,
  (newPath) => {
    activeTab.value = newPath.includes("list-news")
      ? "list-news"
      : newPath.includes("promotion")
        ? "promotion"
        : "list-news";
  }
);

const handleTabChange = (key: string) => {
  router.push(`/news/${key}`);
};
</script>

<style scoped>
:deep(.ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: #e00c16 !important;
  /* Custom active tab color */
  font-size: 15px !important;
}

:deep(.ant-tabs-ink-bar) {
  height: 6px !important;
  /* Thicker bottom border */
  background-color: #e00c16 !important;
  /* Custom red border */
  border-radius: 4px;
}
</style>
