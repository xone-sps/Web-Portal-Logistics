<template>
  <div>
    <a-tabs v-model:activeKey="activeTab" class="mb-4" @change="handleTabChange">
      <!-- <a-tab-pane key="sender" :tab="t('address.senderTab')" /> -->
      <a-tab-pane key="receiver" :tab="t('address.receiverTab')" />
    </a-tabs>

    <!-- Dynamic Content Based on Router -->
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const tabMapping = ["receiver", "sender"];

const getActiveTab = (path: string) => {
  return tabMapping.find((tab) => path.includes(tab)) || "receiver";
};
const activeTab = ref(getActiveTab(route.path));

watch(
    () => route.path,
    (newPath) => {
      activeTab.value = getActiveTab(newPath);
    }
);
const handleTabChange = (key: string) => {
  router.push(`/address/${key}`);
};
</script>


<style scoped>
:deep(.ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: #E00C16 !important; /* Custom active tab color */
  font-size: 15px !important;
}

:deep(.ant-tabs-ink-bar) {
  height: 6px !important;  /* Thicker bottom border */
  background-color: #E00C16 !important; /* Custom red border */
  border-radius: 4px;
}

</style>