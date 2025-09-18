<template>
  <div>
    <a-tabs v-model:activeKey="activeTab" @change="handleTabChange">
            <a-tab-pane key="one-parcel" tab="ສ້າງບິນ"/>
      <!-- <a-tab-pane key="my-parcel" tab="ລາຍການສ້າງບິນ"/> -->
      <a-tab-pane key="import-excel" tab="ສ້າງບິນຫຼາຍບິນ (ອັບໂຫຼດໄຟລ)"/>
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

const activeTab = ref(
    route.path.includes("one-parcel")
        ? "one-parcel"
            // : route.path.includes("my-parcel")
            //     ? "my-parcel"
                : route.path.includes("import-excel")
                    ? "import-excel"
                : "multiple-parcel"
);

watch(() => route.path, (newPath) => {
  activeTab.value = newPath.includes("one-parcel")
      ? "one-parcel"
      // : newPath.includes("my-parcel")
      //     ? "my-parcel"
          : newPath.includes("import-excel")
              ? "import-excel"
              : "multiple-parcel";
});

const handleTabChange = (key: string) => {
  router.push(`/self-service/${key}`);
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