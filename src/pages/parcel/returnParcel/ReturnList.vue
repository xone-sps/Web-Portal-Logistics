<template>
  <div class="px-3">
    <!-- Filters -->
    <a-card class="!mb-1">
      <div class="flex justify-between items-center">
        <div class="flex items-center">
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
          <!-- Return status: replaces the old pending / returned tabs -->
          <a-select
            v-model:value="status"
            :options="statusOptions"
            style="width: 220px"
            class="!mr-3"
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
          type="green"
          class="export-button !text-white"
          @click="handleExport"
          :loading="exportStore.isExportLoading"
        >
          {{ exportStore.isExportLoading ? `${exportStore.exportProgress || 0}% ${t('common.exportExcel')}` : t('common.exportExcel') }}
        </a-button>
      </div>
    </a-card>

    <!-- Table -->
    <a-card class="custom-table-card">
      <div class="flex justify-between items-center !mb-4">
        <div>
          <p class="text-lg font-semibold">
            {{ t('parcel.returnList') }}
            <a-tag color="red" class="!text-base !px-3 !py-1 !rounded-full !font-bold !ml-2">
              {{ inboundStore.count?.toLocaleString() || 0 }}
            </a-tag>
          </p>
          <!-- "All" merges two independently-paginated queries, so say what is shown -->
          <p v-if="isAllStatus && inboundStore.inboundList.length" class="text-xs text-gray-400 !mt-1">
            {{ t('parcel.showingLatest', { count: inboundStore.inboundList.length }) }}
          </p>
        </div>
        <div class="flex items-center gap-4">
          <Pagination
            v-if="!isAllStatus"
            :pagination="inboundStore.pagination"
            @paginate="handlePaginate"
            @pageSizeChange="handlePageSizeChange"
          />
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
        :loading="inboundStore.loading"
        :pagination="false"
        :locale="{ emptyText: $emptyText() }"
        :scroll="{ x: 1500 }"
        :row-class-name="rowClassName"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'index'">
            {{ isAllStatus
              ? index + 1
              : (inboundStore.pagination.currentPage - 1) * inboundStore.pagination.pageSize + index + 1 }}
          </template>
          <!-- Per-row status, since the list can now mix both return states -->
          <template v-if="column.key === 'return_status'">
            <a-tag :color="record.status === 'returned_success' ? 'green' : 'orange'">
              {{ record.status === 'returned_success'
                ? t('parcel.returnStatusSuccess')
                : t('parcel.returnStatusProcessing') }}
            </a-tag>
          </template>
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
import { useRoute, useRouter } from "vue-router";
import dayjs, { Dayjs } from "dayjs";
import { formatDate } from "@/utils/format";
import { makeReturnParcelColumns } from "@/utils/tableColumns";
import { useTracking } from "@/composables/useTracking";
import { notification } from "ant-design-vue";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const inboundStore = useInboundParcelStore();
const exportStore = useExportStore();

const ALL = "all";
const searchQuery = ref("");
const startDate = ref<Dayjs>(dayjs().subtract(3, "day"));
const endDate = ref<Dayjs>(dayjs());

// Seeded from ?status= so the old /pending and /returned links keep working.
const status = ref<string>(String(route.query.status || ALL));

const {
  openTracking, shipmentInfo, trackingEvents, openTrackingWithNav,
  hasPrev, hasNext, goPrevTracking, goNextTracking, currentTrackingNumber,
} = useTracking();

const statusOptions = computed(() => [
  { value: ALL, label: t("parcel.returnStatusAll") },
  { value: "returned_processing", label: t("parcel.returnStatusProcessing") },
  { value: "returned_success", label: t("parcel.returnStatusSuccess") },
]);

const isAllStatus = computed(() => status.value === ALL);

// Show the per-row status column only when the list can mix both states.
const columns = computed(() => {
  const base = makeReturnParcelColumns(t);
  if (!isAllStatus.value) return base;
  const statusCol = {
    title: t("parcel.returnStatusColumn"),
    key: "return_status",
    dataIndex: "status",
    width: 160,
  };
  // Sit next to the row number, before the shipment details.
  return [base[0], statusCol, ...base.slice(1)];
});

const rowClassName = (record: any) =>
  record.shipment_number && record.shipment_number === currentTrackingNumber.value
    ? "active-tracking-row"
    : "";

const disableStartDate = (current: Date) => {
  if (!endDate.value) return false;
  return current > new Date(formatDate(endDate.value));
};
const disableEndDate = (current: Date) => {
  if (!startDate.value) return false;
  return current < new Date(formatDate(startDate.value));
};

const openTrackingEvent = async (trackingNumber: string) => {
  try {
    if (trackingNumber) {
      await openTrackingWithNav(trackingNumber, inboundStore.inboundList);
    } else {
      notification.warning({
        message: t("parcel.dataIncomplete"),
        description: t("parcel.trackingNotFound"),
        placement: "topRight",
        duration: 3,
      });
    }
  } catch (error) {
    console.error("Tracking error:", error);
  }
};

const dateRange = () => ({
  startDate: formatDate(startDate.value),
  endDate: formatDate(endDate.value),
});

const handleSearch = async () => {
  if (isAllStatus.value) {
    await inboundStore.fetchInboundReturnCombined({
      query: searchQuery.value,
      ...dateRange(),
    });
    return;
  }
  await inboundStore.fetchInboundReturnWithCount({
    status: status.value,
    query: searchQuery.value,
    ...dateRange(),
  });
};

const handlePaginate = (cursor: string, direction: "next" | "prev") => {
  if (direction === "next") {
    inboundStore.pagination.currentPage++;
  } else {
    inboundStore.pagination.currentPage = Math.max(1, inboundStore.pagination.currentPage - 1);
  }
  inboundStore.fetchInboundDataReturn({
    status: status.value,
    cursor,
    ...dateRange(),
  });
};

const handlePageSizeChange = (newSize: number) => {
  inboundStore.pagination.pageSize = newSize;
  inboundStore.pagination.currentPage = 1;
  inboundStore.fetchInboundDataReturn({
    status: status.value,
    ...dateRange(),
  });
};

const handleExport = async () => {
  // The export endpoint takes one status; "all" exports the in-progress bucket.
  await exportStore.exportExcel({
    ...dateRange(),
    status: isAllStatus.value ? "returned_processing" : status.value,
    query: "",
    exportType: "excel",
  });
};

const clearSearch = () => {
  startDate.value = <Dayjs>dayjs();
  endDate.value = <Dayjs>dayjs();
  searchQuery.value = "";
  status.value = ALL;
};

watch(searchQuery, (newValue) => {
  if (!newValue) handleSearch();
});

// Keep the URL in step so the view is shareable and reloads the same way.
watch(status, (next) => {
  inboundStore.pagination.currentPage = 1;
  router.replace({ query: next === ALL ? {} : { status: next } });
  handleSearch();
});

onMounted(handleSearch);
</script>

<style scoped>
:deep(.active-tracking-row > td) {
  background-color: #fff1f0 !important;
}
:deep(.active-tracking-row:hover > td) {
  background-color: #ffe2e0 !important;
}
</style>
