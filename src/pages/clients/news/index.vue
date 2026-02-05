<template>

        <div class="!bg-white fixed lg:top-[94px] md:top-[94px] top-[70px] left-0 right-0 w-full z-50">
        <div class="flex items-center h-10 max-w-7xl mx-auto">
            <Breadcrumb />
        </div>
    </div>
    
      <div class="min-h-screen bg-gray-50 pt-36 rounded-lg">
    <div class="max-w-7xl mx-auto px-2 sm:px-2 lg:px-6 py-4 bg-white">
    <a-tabs v-model:activeKey="activeTab" @change="handleTabChange">
      <a-tab-pane key="promotion">
        <template #tab>
          <span class="flex items-center gap-2">
            <TagsOutlined />
            <span>ໂປຣໂມຊັນ</span>
          </span>
        </template>
      </a-tab-pane>
      <a-tab-pane key="list-news">
        <template #tab>
          <span class="flex items-center gap-2">
            <NotificationOutlined />
            <span>ຂ່າວສານ</span>
          </span>
        </template>
      </a-tab-pane>
    </a-tabs>
    <router-view />
  </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSeo, pageSeoConfig } from '@/composables/useSeo';
import Breadcrumb from "@/components/breadcrumb.vue";
import { TagsOutlined, NotificationOutlined } from "@ant-design/icons-vue";

// SEO Configuration for News page
useSeo(pageSeoConfig.news);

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
.ant-tabs-nav-wrap-custom{
  padding-left: 12px !important;
  padding-right: 12px !important;
}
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
