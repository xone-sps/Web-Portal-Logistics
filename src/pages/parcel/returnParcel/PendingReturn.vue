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
            :disabled-date="disableStartDate"
          />
          <a-date-picker
            v-model:value="endDate"
            placeholder="ມື້ສິ້ນສຸດ"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
            :disabled-date="disableEndDate"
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
            class="search-button !text-white !mr-4 !bg-blue-500"
            @click="handleSearch"
          >
            ຄົ້ນຫາ
          </a-button>
          <a-button type="primary" class="clear-button" @click="clearSearch">
            <ClearOutlined class="!mr-1" />
            ລົບການຄົ້ນຫາ
          </a-button>
        </div>

        <a-button
          type="green"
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
            ຈໍານວນບິນຕີກັບ
            <span class="text-red-500">{{
              inboundStore.count
            }}</span>
          </p>
        </div>
        <div class="flex items-center gap-4">
          <Pagination
            :pagination="inboundStore.pagination"
            @paginate="handlePaginate"
            @pageSizeChange="handlePageSizeChange"
          />
          <!-- Search Input -->
          <div class="relative w-90">
            <a-input-search
              v-model:value="searchQuery"
              @keydown.enter="debouncedSearch"
              placeholder="ປ້ອນເລກບິນ"
              class="!w-full !pl-10 1text-left"
            >
              <template #enterButton>
                <a-button class="!bg-blue-500 !border-blue-600 !text-white hover:!bg-blue-400">
                  <SearchOutlined />
                </a-button>
              </template>
            </a-input-search>
          </div>
        </div>
      </div>
      <a-table
        :columns="columns"
        :data-source="inboundStore.inboundList"
        :loading="inboundStore.loading"
        :pagination="false"
        :locale="{ emptyText: $emptyText() }"
        :scroll="{ x: 1500 }"
      >
        <template #bodyCell="{ column, record }">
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
import { onMounted, ref, watch } from "vue";
import { EyeOutlined, SearchOutlined, ClearOutlined } from "@ant-design/icons-vue";
import Pagination from "@/components/Pagination.vue";
import ViewTracking from "@/components/modals/TrackingView.vue";
import { useInboundParcelStore } from "@/stores/parcel/inboundStore";
import { useExportStore } from "@/stores/useExportStore";
import { useRouter } from "vue-router";
import dayjs, { Dayjs } from "dayjs";
import { debounce } from "lodash";
import { formatDate } from "@/utils/format";
import { returnParcelColumns } from "@/utils/tableColumns";
import { useTracking } from "@/composables/useTracking";
import { notification } from "ant-design-vue";

const router = useRouter();
const inboundStore = useInboundParcelStore();
const exportStore = useExportStore();
const searchQuery = ref("");
// const startDate = ref<Dayjs>(dayjs().subtract(3, "month"));
const startDate = ref<Dayjs>(dayjs());
const endDate = ref<Dayjs>(dayjs());
const {openTracking, shipmentInfo, trackingEvents, fetchTracking } = useTracking();

const columns = returnParcelColumns;
const parcelType = ref("all");
// Disable dates for the Start Date picker
const disableStartDate = (current: Date) => {
  if (!endDate.value) {
    return false; // If no endDate is selected, allow all dates
  }
  return current > new Date(formatDate(endDate.value)); // Disable dates after the selected endDate
};

// Disable dates for the End Date picker
const disableEndDate = (current: Date) => {
  if (!startDate.value) {
    return false; // If no startDate is selected, allow all dates
  }
  return current < new Date(formatDate(startDate.value)); // Disable dates before the selected startDate
};

// Function to handle row detail view
const viewDetails = (trackingId: string) => {
  router.push({ name: "parcel-detail", params: { trackingId } });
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
const handlePaginate = (cursor: string, direction: 'next' | 'prev') => {
  if (direction === 'next') {
    inboundStore.pagination.currentPage++;
  } else {
    inboundStore.pagination.currentPage = Math.max(1, inboundStore.pagination.currentPage - 1);
  }
  inboundStore.fetchInboundDataReturnedSuccess({
    status: "returned_processing",
    cursor: cursor,
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  }).then(() => inboundStore.filterByParcelType(parcelType.value));
};

const handlePageSizeChange = (newSize: number) => {
  inboundStore.pagination.pageSize = newSize;
  inboundStore.pagination.currentPage = 1;
  inboundStore.fetchInboundDataReturnedSuccess({
    status: "returned_processing",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  }).then(() => inboundStore.filterByParcelType(parcelType.value));
};
const handleSearch = async () => {
  if (startDate.value !== null && endDate.value !== null) {
        await inboundStore.fetchInboundDataReturnedCount({
    status: "returned_processing",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
    await inboundStore.fetchInboundDataReturnedSuccess({
      status: "returned_processing",
      query: searchQuery.value,
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
    }).then(() => inboundStore.filterByParcelType(parcelType.value));
  }
};
const debouncedSearch = debounce(async () => {
  if (searchQuery.value.trim()) {
    await inboundStore.fetchInboundDataReturnedSuccess({
      status: "returned_processing",
      query: searchQuery.value.trim(),
    }).then(() => inboundStore.filterByParcelType(parcelType.value));
  }
}, 300);
const handleExport = async () => {
  await exportStore.exportExcel({
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
    status: "returned_processing",
    query: "",
    exportType: "excel",
  });
};
const clearSearch = () => {
  startDate.value = <Dayjs>dayjs();
  endDate.value = <Dayjs>dayjs();
  searchQuery.value = "";
};

// Watch for parcelType changes and filter the data
watch(parcelType, (newParcelType) => {
  inboundStore.filterByParcelType(newParcelType);
});

onMounted(async () => {
    await inboundStore.fetchInboundDataReturnedCount({
    status: "returned_processing",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
  await inboundStore.fetchInboundDataReturnedSuccess({
    status: "returned_processing",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  });
  inboundStore.filterByParcelType(parcelType.value);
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
