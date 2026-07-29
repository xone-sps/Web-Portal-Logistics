<template>
  <div class="px-3">
    <!-- Summary Section -->
    <a-card class="!mb-1">
      <div class="flex justify-between items-center">
        <div class="flex">
          <a-date-picker
            v-model:value="startDate"
            :placeholder="t('cod.startDate')"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
            :disabled-date="disableStartDate"
          />
          <a-date-picker
            v-model:value="endDate"
            :placeholder="t('cod.endDate')"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
            :disabled-date="disableEndDate"
          />
                               <a-select
            v-model:value="parcelType"
            :placeholder="t('selfDelivery.parcelTypeFilter')"
            class="!mr-3"
            style="width: 220px"
          >
            <a-select-option value="all">{{ t('selfDelivery.allTypes') }}</a-select-option>
            <a-select-option value="general">{{ t('selfDelivery.parcelGeneral') }}</a-select-option>
            <a-select-option value="cod">{{ t('selfDelivery.codType') }}</a-select-option>
          </a-select>
          <a-button
            type="primary"
            class="search-button !text-white !mr-4 !bg-blue-500"
            @click="handleSearch"
          >
            {{ t('common.search') }}
          </a-button>
          <a-button type="primary" class="clear-button" @click="clearSearch">
            <ClearOutlined class="!mr-1" />
            {{ t('cod.clearSearch') }}
          </a-button>
        </div>

        <!-- <a-button
          type="primary"
          class="export-button !text-white"
          @click="handleExport"
          :loading="exportStore.isExportLoading"
        >
          Export Excel
        </a-button> -->
      </div>
    </a-card>
    <!-- COD Transactions Table -->
    <a-card class="custom-table-card">
      <div class="flex justify-between items-center !mb-4">
        <div>
          <p class="text-lg font-semibold">
            {{ t('cod.parcelList') }}
            <span class="text-red-500">{{
              inboundStore.inboundList.length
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
              @search="handleSearch"
              :placeholder="t('parcel.invoicePlaceholder')"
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
        :pagination="false"
        :locale="{ emptyText: $emptyText() }"
        :scroll="{ x: 1500 }"
        :row-class-name="rowClassName"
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
    :title="t('cod.parcelDetail')"
    :parcel-data="shipmentInfo"
    :tracking-events="trackingEvents"
    :show-nav="true"
    :has-prev="hasPrev"
    :has-next="hasNext"
    @prev="goPrevTracking"
    @next="goNextTracking"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { EyeOutlined, SearchOutlined, ClearOutlined } from "@ant-design/icons-vue";
import Pagination from "@/components/Pagination.vue";
import ViewTracking from "@/components/modals/TrackingView.vue";
import { useInboundParcelStore } from "@/stores/parcel/inboundStore";
import { useExportStore } from "@/stores/useExportStore";
import { useRouter } from "vue-router";
import dayjs, { Dayjs } from "dayjs";
import { debounce } from "lodash";
import { formatDate } from "@/utils/format";
import { makeReturnParcelColumns } from "@/utils/tableColumns";
import { useTracking } from "@/composables/useTracking";
import { notification } from "ant-design-vue";

const router = useRouter();
const inboundStore = useInboundParcelStore();
const exportStore = useExportStore();
const searchQuery = ref("");
const startDate = ref<Dayjs>(dayjs().subtract(3, "day"));
const endDate = ref<Dayjs>(dayjs());
const {openTracking, shipmentInfo, trackingEvents, openTrackingWithNav, hasPrev, hasNext, goPrevTracking, goNextTracking, currentTrackingNumber } = useTracking();

// Highlight the row whose detail is currently open in the drawer (follows prev/next).
const rowClassName = (record: any) =>
  record.shipment_number && record.shipment_number === currentTrackingNumber.value
    ? "active-tracking-row"
    : "";

const { t } = useI18n();
const columns = computed(() => makeReturnParcelColumns(t));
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
      // Open the drawer and remember the list for prev/next navigation
      await openTrackingWithNav(trackingNumber, inboundStore.inboundList);
    } else {
      notification.warning({
        message: t('parcel.dataIncomplete'),
        description: t('parcel.trackingNotFound'),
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
  inboundStore.fetchInboundData({
    status: "returned_processing",
    cursor: cursor,
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  }).then(() => inboundStore.filterByParcelType(parcelType.value));
};

const handlePageSizeChange = (newSize: number) => {
  inboundStore.pagination.pageSize = newSize;
  inboundStore.pagination.currentPage = 1;
  inboundStore.fetchInboundData({
    status: "returned_processing",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
  }).then(() => inboundStore.filterByParcelType(parcelType.value));
};
const handleSearch = async () => {
  // if (startDate.value !== null && endDate.value !== null) {
    await inboundStore.fetchInboundData({
      status: "returned_processing",
      query: searchQuery.value,
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
    }).then(() => inboundStore.filterByParcelType(parcelType.value));
  // }
};

watch(searchQuery, (newValue) => {
  if (!newValue) {
    handleSearch();
  }
});
const debouncedSearch = debounce(async () => {
  if (searchQuery.value.trim()) {
    await inboundStore.fetchInboundData({
      status: "returned_processing",
      query: searchQuery.value.trim(),
    }).then(() => inboundStore.filterByParcelType(parcelType.value));
  }
}, 300);
// const handleExport = async () => {
//   await exportStore.exportExcel({
//     startDate: formatDate(startDate.value),
//     endDate: formatDate(endDate.value),
//     status: "returned_processing",
//     query: "",
//   });
// };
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
  await inboundStore.fetchInboundData({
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

/* Highlight the row currently open in the tracking drawer */
:deep(.active-tracking-row > td) {
  background-color: #fff1f0 !important;
}
:deep(.active-tracking-row:hover > td) {
  background-color: #ffe2e0 !important;
}
</style>
