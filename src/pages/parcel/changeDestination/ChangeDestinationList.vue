<template>
  <div class="px-3">
    <!-- Status tabs — same four buckets the API filters on -->
    <a-tabs v-model:activeKey="status" class="custom-tab">
      <a-tab-pane v-for="opt in statusOptions" :key="opt.value" :tab="opt.label" />
    </a-tabs>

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
          />
          <a-date-picker
            v-model:value="endDate"
            :placeholder="t('cod.endDate')"
            class="!mr-3"
            style="width: 200px"
            format="DD-MM-YYYY"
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
      </div>
    </a-card>

    <!-- Table -->
    <a-card class="custom-table-card">
      <div class="flex justify-between items-center !mb-4">
        <div>
          <p class="text-lg font-semibold">
            {{ t('changeDestination.listTitle') }}
            <a-tag color="red" class="!text-base !px-3 !py-1 !rounded-full !font-bold !ml-2">
              {{ store.listCount?.toLocaleString() || 0 }}
            </a-tag>
          </p>
        </div>
        <div class="flex items-center gap-4">
          <Pagination
            v-if="store.listAvailable"
            :pagination="store.listPagination"
            @paginate="handlePaginate"
            @pageSizeChange="handlePageSizeChange"
          />
          <div class="relative w-90">
            <a-input-search
              v-model:value="searchQuery"
              @search="handleSearch"
              :placeholder="t('parcel.invoicePlaceholder')"
              class="!w-full !pl-10"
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

      <!-- The list endpoint is not built yet; say so instead of showing a bare empty table -->
      <a-alert
        v-if="!store.listAvailable"
        type="info"
        show-icon
        class="!mb-4"
        :message="t('changeDestination.listUnavailableTitle')"
        :description="t('changeDestination.listUnavailableDesc')"
      />

      <a-table
        :columns="columns"
        :data-source="store.list"
        :loading="store.listLoading"
        :pagination="false"
        :locale="{ emptyText: $emptyText() }"
        :scroll="{ x: 1400 }"
        :row-class-name="rowClassName"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'index'">
            {{ (store.listPagination.currentPage - 1) * store.listPagination.pageSize + index + 1 }}
          </template>

          <template v-if="column.key === 'status'">
            <a-tag :color="statusColor(record.status)">
              {{ statusLabel(record.status) }}
            </a-tag>
          </template>

          <!-- Old → new, so the operator sees the correction at a glance -->
          <template v-if="column.key === 'destination'">
            <div class="flex items-center gap-2">
              <span class="text-gray-400" :class="{ 'line-through': record.new_end_branch }">
                {{ record.old_end_branch?.name || '-' }}
              </span>
              <template v-if="record.new_end_branch">
                <ArrowRightOutlined class="text-xs text-gray-400" />
                <span class="font-semibold text-red-500">{{ record.new_end_branch.name }}</span>
              </template>
            </div>
          </template>

          <template v-if="column.key === 'receiver'">
            <div class="flex flex-col">
              <span>{{ record.new_receiver_name || record.old_receiver_name || '-' }}</span>
              <span class="text-xs text-gray-400">
                {{ record.new_receiver_tel || record.old_receiver_tel || '-' }}
              </span>
            </div>
          </template>

          <template v-if="column.key === 'cod'">
            ₭ {{ Number(record.new_cod_amount ?? record.old_cod_amount ?? 0).toLocaleString() }}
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
import {
  EyeOutlined,
  SearchOutlined,
  ClearOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons-vue";
import Pagination from "@/components/Pagination.vue";
import ViewTracking from "@/components/modals/TrackingView.vue";
import { useRoute, useRouter } from "vue-router";
import { useUpdateRequestStore } from "@/stores/parcel/updateRequestStore";
import dayjs, { Dayjs } from "dayjs";
import { formatDate } from "@/utils/format";
import { useTracking } from "@/composables/useTracking";
import { notification } from "ant-design-vue";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useUpdateRequestStore();

// Tab key for "all". A non-empty key keeps a-tabs' active state unambiguous; it is
// translated to an omitted `status` param when the request is built.
const ALL = "all";
const searchQuery = ref("");
// Seeded from ?status= so a tab can be linked to and survives a reload.
const status = ref<string>(String(route.query.status || ALL));
const startDate = ref<Dayjs>(dayjs().subtract(30, "day"));
const endDate = ref<Dayjs>(dayjs());

// The API takes no value meaning "all" — the param is simply omitted.
const apiStatus = computed(() => (status.value === ALL ? "" : status.value));

const {
  openTracking, shipmentInfo, trackingEvents, openTrackingWithNav,
  hasPrev, hasNext, goPrevTracking, goNextTracking, currentTrackingNumber,
} = useTracking();

// The design offers all / waiting / confirmed. `rejected` is a real backend status,
// so it is listed too rather than being silently invisible.
const statusOptions = computed(() => [
  { value: ALL, label: t("changeDestination.filterAll") },
  { value: "pending", label: t("changeDestination.filterPending") },
  { value: "approved", label: t("changeDestination.filterApproved") },
  { value: "rejected", label: t("changeDestination.filterRejected") },
]);

const statusLabel = (s: string) =>
  s === "approved"
    ? t("changeDestination.filterApproved")
    : s === "rejected"
    ? t("changeDestination.filterRejected")
    : t("changeDestination.filterPending");

const statusColor = (s: string) =>
  s === "approved" ? "green" : s === "rejected" ? "red" : "orange";

const columns = computed(() => [
  { title: t("common.sequence"), key: "index", width: 70, fixed: "left" },
  { title: t("cod.columnShipmentNumber"), dataIndex: "shipment_number", key: "shipment_number", width: 180 },
  { title: t("changeDestination.listStatus"), key: "status", width: 150 },
  { title: t("changeDestination.newDestination"), key: "destination", width: 320 },
  { title: t("parcel.columnReceiver"), key: "receiver", width: 200 },
  { title: t("changeDestination.codAmount"), key: "cod", width: 150 },
  { title: t("changeDestination.requestedAt"), dataIndex: "requested_at", key: "requested_at", width: 180 },
  { title: t("cod.columnDetails"), key: "details", width: 100, fixed: "right" },
]);

const rowClassName = (record: any) =>
  record.shipment_number && record.shipment_number === currentTrackingNumber.value
    ? "active-tracking-row"
    : "";

const openTrackingEvent = async (trackingNumber: string) => {
  try {
    if (trackingNumber) {
      await openTrackingWithNav(trackingNumber, store.list);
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

const notifyListError = () => {
  notification.error({
    message: t("common.error"),
    description: t("common.unexpectedError"),
    placement: "topRight",
  });
};

const handleSearch = async () => {
  store.listPagination.currentPage = 1;
  try {
    await store.fetchList({
      status: apiStatus.value,
      query: searchQuery.value,
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
    });
  } catch {
    // 404 (endpoint not built yet) is handled in the store; a real 5xx/timeout lands
    // here and shows an error instead of an uncaught rejection.
    notifyListError();
  }
};

const handlePaginate = async (cursor: string, direction: "next" | "prev") => {
  if (direction === "next") {
    store.listPagination.currentPage++;
  } else {
    store.listPagination.currentPage = Math.max(1, store.listPagination.currentPage - 1);
  }
  try {
    await store.fetchList({
      status: apiStatus.value,
      query: searchQuery.value,
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value),
      cursor,
    });
  } catch {
    notifyListError();
  }
};

const handlePageSizeChange = (newSize: number) => {
  store.listPagination.pageSize = newSize;
  handleSearch();
};

const clearSearch = () => {
  startDate.value = <Dayjs>dayjs().subtract(30, "day");
  endDate.value = <Dayjs>dayjs();
  searchQuery.value = "";
  status.value = ALL;
};

watch(searchQuery, (v) => {
  if (!v) handleSearch();
});

// Keep the URL in step so a tab is shareable and reloads onto the same tab.
watch(status, (next) => {
  store.listPagination.currentPage = 1;
  router.replace({ query: next === ALL ? {} : { status: next } });
  handleSearch();
});

onMounted(handleSearch);
</script>

<style scoped>
/* Match the tab styling used by the outbound / inbound / return sections */
:deep(.ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: #e00c16 !important;
  font-size: 15px !important;
}
:deep(.ant-tabs-ink-bar) {
  height: 3px !important;
  background-color: #e00c16 !important;
  border-radius: 2px;
}

:deep(.active-tracking-row > td) {
  background-color: #fff1f0 !important;
}
:deep(.active-tracking-row:hover > td) {
  background-color: #ffe2e0 !important;
}
</style>
