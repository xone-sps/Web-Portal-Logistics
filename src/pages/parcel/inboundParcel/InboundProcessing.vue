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

        <a-button
          type="primary"
          class="!bg-green-600 !text-white"
          @click="handleExport"
          :loading="exportStore.isExportLoading"
        >
          {{ exportStore.isExportLoading ? `${exportStore.exportProgress || 0}% ${t('common.exportExcel')}` : t('common.exportExcel') }}
        </a-button>
      </div>
    </a-card>
    <!-- COD Transactions Table -->
    <a-card class="custom-table-card">
      <div class="flex justify-between items-center !mb-4">
        <div>
          <p class="text-lg font-semibold">
            {{ t('cod.parcelList') }}
            <a-tag color="red" class="!text-base !px-3 !py-1 !rounded-full !font-bold !ml-2">
              {{ inboundStore.totalQty?.toLocaleString() || 0 }}
            </a-tag>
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
        :loading="inboundStore.loading"
        :locale="{ emptyText: $emptyText() }"
        :scroll="{ x: 1500 }"
        :row-class-name="rowClassName"
      >
        <template #bodyCell="{ column, record, index }">
          <!-- Index Column -->
          <template v-if="column.key === 'index'">
            {{ (inboundStore.pagination.currentPage - 1) * inboundStore.pagination.pageSize + index + 1 }}
          </template>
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
import { debounce } from "lodash";
import { useRouter } from "vue-router";
import { useInboundParcelStore } from "@/stores/parcel/inboundStore";
import { useExportStore } from "@/stores/useExportStore";
import Pagination from "@/components/Pagination.vue";
import dayjs, { Dayjs } from "dayjs";
import { formatDate } from "@/utils/format";
import { makeInboundProcessingColumns } from "@/utils/tableColumns";
import { useTracking } from "@/composables/useTracking";
import { notification } from "ant-design-vue";

const { t } = useI18n();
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

const columns = computed(() => makeInboundProcessingColumns(t));
const parcelType = ref("all");

// Disable dates for the Start Date picker
const disableStartDate = (current: Date) => {
  if (!endDate.value) {
    return false; // If no endDate is selected, allow all dates
  }
  return current > new Date(formatDate(startDate.value)); // Disable dates after the selected endDate
};

// Disable dates for the End Date picker
const disableEndDate = (current: Date) => {
  if (!startDate.value) {
    return false; // If no startDate is selected, allow all dates
  }
  return current < new Date(formatDate(startDate.value)); // Disable dates before the selected startDate
};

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

const handleExport = async () => {
  await exportStore.exportExcel({
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
    status: "processing",
    query: "",
    exportType: "receive",
  });
};
const handlePaginate = (cursor: string, direction: 'next' | 'prev') => {
  if (direction === 'next') {
    inboundStore.pagination.currentPage++;
  } else if (direction === 'prev') {
    inboundStore.pagination.currentPage = Math.max(1, inboundStore.pagination.currentPage - 1);
  }
  inboundStore.fetchInboundData({
    status: "processing",
    cursor: cursor,
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
    type: "receive",
  });
};

const handlePageSizeChange = (newSize: number) => {
  inboundStore.pagination.pageSize = newSize;
  inboundStore.pagination.currentPage = 1;
  inboundStore.fetchInboundData({
    status: "processing",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
    type: "receive",
  });
};

const handleSearch = async () => {
  // if (startDate.value != null && endDate.value != null) {
    await inboundStore.fetchInboundDataWithCount({
      status: "processing",
      query: searchQuery.value,
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
      type: "receive",
    });
  // }
};

watch(searchQuery, (newValue) => {
  if (!newValue) {
    handleSearch();
  }
});

const debouncedSearch = debounce(async () => {
  if (searchQuery.value.trim()) {
    await inboundStore.fetchInboundDataWithCount({
      status: "processing",
      query: searchQuery.value.trim(),
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
      type: "receive",
    });
  }
}, 300);

const clearSearch = () => {
  startDate.value = <Dayjs>dayjs();
  endDate.value = <Dayjs>dayjs();
  searchQuery.value = "";
};

onMounted(async () => {
  await inboundStore.fetchInboundDataWithCount({
    status: "processing",
    startDate: formatDate(startDate.value),
    endDate: formatDate(endDate.value),
    type: "receive",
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

/* Highlight the row currently open in the tracking drawer */
:deep(.active-tracking-row > td) {
  background-color: #fff1f0 !important;
}
:deep(.active-tracking-row:hover > td) {
  background-color: #ffe2e0 !important;
}
</style>
