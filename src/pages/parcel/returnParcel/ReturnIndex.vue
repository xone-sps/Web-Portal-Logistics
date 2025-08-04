<template>
  <div>
    <a-tabs v-model:activeKey="activeTab" @change="handleTabChange" class="custom-tab">
      <a-tab-pane key="pending" tab="ຮອດກໍານົດຕີກັບ"/>
      <a-tab-pane key="returning" tab="ກໍາລັງຕີກັບ"/>
      <a-tab-pane key="arrived-origin" tab="ຕີກັບຮອດຕົ້ນທາງ"/>
      <a-tab-pane key="returned" tab="ພັດສະດຸຕີກັບສໍາເລັດ"/>
    </a-tabs>
    <!-- Dynamic Content Based on Router -->
    <router-view/>
  </div>
</template>

<script setup lang="ts">
import {ref, watch} from "vue";
import {useRoute, useRouter} from "vue-router";

const route = useRoute();
const router = useRouter();
const tabMapping = ["pending", "returning", "arrived-origin", "returned"];

const getActiveTab = (path: string) => {
  return tabMapping.find((tab) => path.includes(tab)) || "";
};

const activeTab = ref(getActiveTab(route.path));

watch(
    () => route.path,
    (newPath) => {
      activeTab.value = getActiveTab(newPath);
    }
);
const handleTabChange = (key: string) => {
  router.push(`/parcel/return/${key}`);
};
</script>


<style scoped>
:deep(.ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: #E00C16 !important; /* Custom active tab color */
  font-size: 15px !important;
}

:deep(.ant-tabs-ink-bar) {
  height: 6px !important; /* Thicker bottom border */
  background-color: #E00C16 !important; /* Custom red border */
  border-radius: 4px;
}
</style>