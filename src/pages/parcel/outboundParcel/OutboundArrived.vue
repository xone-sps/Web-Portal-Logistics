<template>
  <div class="px-3">
    <!-- Summary Section -->
    <a-card class="!mb-1">
      <div class="flex justify-between items-center">
        <div class="flex">
          <a-date-picker
            v-model:value="startDate"
            placeholder="ມື້ເລີ່ມຕົ້ນ"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
          />
          <a-date-picker
            v-model:value="endDate"
            placeholder="ມື້ສິ້ນສຸດ"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
          />
                               <a-select
            v-model:value="parcelType"
            placeholder="ປະເພດສິນຄ້າ"
            class="!mr-3"
            style="width: 220px"
          >
            <a-select-option value="all">ທັງໝົດ</a-select-option>
            <a-select-option value="general">ພັດສະດຸທົ່ວໄປ</a-select-option>
            <a-select-option value="cod">ເກັບຄ່າສິນຄ້າປາຍທາງ (COD)</a-select-option>
          </a-select>
          <a-button
            type="primary"
            class="search-button !text-white !mr-4"
            @click="handleSearch"
          >
            ຄົ້ນຫາ
          </a-button>
          <a-button type="primary" class="clear-button" @click="clearSearch">
            ລົບການຄົ້ນຫາ
          </a-button>
        </div>

        <a-button
          type="primary"
          class="export-button !text-white"
          @click="handleExport"
          :loading="exportStore.isExportLoading"
        >
          Export Excel
        </a-button>
      </div>
    </a-card>
    <!-- COD Transactions Table -->
    <a-card class="custom-table-card">
      <div class="flex justify-between items-center !mb-4">
        <div>
          <p class="text-lg font-semibold">
            ລາຍການພັດສະດຸຮອດສາຂາປາຍທາງ
            <span class="text-red-500">{{
              outboundStore.outboundList?.lenght
            }}</span>
          </p>
        </div>
        <div class="flex items-center gap-4">
          <Pagination
            :pagination="outboundStore.pagination"
            @paginate="handlePaginate"
          />
          <!-- <a-pagination v-model:current="pagination.current" :total="pagination.total" :pageSize="pagination.pageSize"
                        show-less-items/> -->
          <!-- Search Input -->
          <div class="relative w-90">
            <a-input-search
              v-model:value="searchQuery"
              @keydown.enter="debouncedSearch"
              placeholder="Search"
              class="!w-full !pl-10 1text-left"
            />
          </div>
        </div>
      </div>
      <a-table
        :columns="columns"
        :data-source="outboundStore.outboundList"
        :pagination="false"
        :loading="outboundStore.loading"
        :locale="{ emptyText: $emptyText() }"
      >
        <template #bodyCell="{ column, record }">
          <!-- Customize Detail Column -->
          <template v-if="column.key === 'details'">
            <a-button type="link" @click="openTrackingEvent(record.shipment_number)">
              <EyeOutlined class="!text-red-500 text-xl cursor-pointer" />
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
  <ViewTracking
    v-model="openTracking"
    title="ລາຍລະອຽດພັດສະດຸ"
    :parcel-data="shipmentInfo"
    :tracking-events="trackingEvents"
  />
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { EyeOutlined } from "@ant-design/icons-vue";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { useModalStore } from "@/stores/useModalStore";
import { useRouter } from "vue-router";
import { useOutboundParcelStore } from "@/stores/parcel/outboundStore";
import Pagination from "@/components/Pagination.vue";
import { useExportStore } from "@/stores/useExportStore";
import { debounce } from "lodash";
import { formatDate } from "@/utils/format";
import { outboundStatusColumns } from "@/utils/tableColumns";
import { useTracking } from "@/composables/useTracking";
import { notification } from "ant-design-vue";

const outboundStore = useOutboundParcelStore();
const parcelType = ref("all");
const exportStore = useExportStore();
const searchQuery = ref("");
const modalStore = useModalStore();
const router = useRouter();
const startDate = ref<Dayjs>(dayjs().subtract(3, "month"));
const endDate = ref<Dayjs>(dayjs());
const {openTracking, shipmentInfo, trackingEvents, fetchTracking } = useTracking();

const columns = outboundStatusColumns;

const handleExport = async () => {
  await exportStore.exportExcel({
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
    status: "arrived_status",
    query: "",
    exportType: "",
  });
};
const handlePaginate = (cursor: string) => {
  outboundStore.fetchOutboundData({
    status: "arrived_status",
    cursor: cursor,
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
};
const handleSearch = () => {
  if (startDate.value != null && endDate.value != null) {
    outboundStore.fetchOutboundData({
      status: "arrived_status",
      query: searchQuery.value,
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
    });
  }
};

const debouncedSearch = debounce(async () => {
  if (searchQuery.value.trim()) {
    await outboundStore.fetchOutboundData({
      status: "arrived_status",
      query: searchQuery.value.trim(),
    });
  }
}, 300);
const clearSearch = () => {
  startDate.value = <Dayjs>dayjs();
  endDate.value = <Dayjs>dayjs();
  searchQuery.value = "";
};

const openTrackingEvent = async (trackingNumber: string) => {
  try {
    if (trackingNumber) {
      // Use the composable's fetchTracking method
      await fetchTracking(trackingNumber);
      // The composable automatically updates shipmentInfo and trackingEvents
      // Open the modal manually
      openTracking.value = true;
    } else {
      notification.warning({
        message: "ຂໍ້ມູນບໍ່ຄົບຖ້ວນ",
        description: "ບໍ່ພົບເລກພັດສະດຸ",
        placement: "topRight",
        duration: 3,
      });
    }
  } catch (error) {
    // Error handling is already done in the composable
    console.error("Tracking error:", error);
  }
};

const viewDetails = (trackingId: string) => {
  router.push({ name: "parcel-detail", params: { trackingId } });
};

onMounted(async () => {
  await outboundStore.fetchOutboundData({
    status: "arrived_status",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
});
</script>

<style scoped>
:deep(.ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: #e00c16 !important; /* Custom active tab color */
  font-size: 15px !important;
}

:deep(.ant-tabs-ink-bar) {
  height: 3px !important; /* Thicker bottom border */
  background-color: #e00c16 !important; /* Custom red border */
  border-radius: 2px;
}
</style>
