<template>
  <div class="px-3">
    <!-- Status tabs — the buckets the API filters on, each with its server count -->
    <a-tabs v-model:activeKey="status" class="custom-tab">
      <a-tab-pane v-for="opt in statusOptions" :key="opt.value">
        <template #tab>
          {{ opt.label }}
          <span v-if="store.listAvailable" class="tab-count">{{ opt.count.toLocaleString() }}</span>
        </template>
      </a-tab-pane>
    </a-tabs>

    <!-- Table -->
    <a-card class="custom-table-card">
      <div class="flex justify-between items-center !mb-4">
        <div>
          <p class="text-lg font-semibold">
            {{ t('changeDestination.listTitle') }}
            <a-tag color="red" class="!text-base !px-3 !py-1 !rounded-full !font-bold !ml-2">
              {{ store.listPagination.totalItems.toLocaleString() }}
            </a-tag>
          </p>
        </div>
        <div class="flex items-center gap-3">
          <div class="relative w-90">
            <a-input-search
              v-model:value="searchQuery"
              :maxlength="50"
              allow-clear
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

      <!-- 404 = the feature is switched off on the server -->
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
        :scroll="{ x: 1500 }"
        :row-class-name="rowClassName"
        row-key="id"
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
            <div class="flex items-center justify-center gap-1">
              <a-button type="link" @click="openTrackingEvent(record.shipment_number)">
                <EyeOutlined class="!text-red-500 text-xl cursor-pointer" />
              </a-button>
              <!-- Only a request the branch has not decided yet can be withdrawn -->
              <a-button
                v-if="record.status === 'pending' && record.shipment_number"
                size="small"
                danger
                @click="openCancel(record.shipment_number)"
              >
                {{ t('changeDestination.cancelButton') }}
              </a-button>
            </div>
          </template>
        </template>
      </a-table>

      <div v-if="store.listAvailable && store.listPagination.totalItems > 0" class="flex justify-end !mt-4">
        <a-pagination
          :current="store.listPagination.currentPage"
          :page-size="store.listPagination.pageSize"
          :total="store.listPagination.totalItems"
          :page-size-options="['15', '30', '50', '100']"
          show-size-changer
          @change="handlePageChange"
        />
      </div>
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

  <CancelUpdateRequestModal
    v-model="cancelOpen"
    :shipment-number="cancelShipmentNumber"
    @cancelled="reloadPage"
    @refresh="reloadPage"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import {
  EyeOutlined,
  SearchOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons-vue";
import ViewTracking from "@/components/modals/TrackingView.vue";
import CancelUpdateRequestModal from "@/components/modals/CancelUpdateRequestModal.vue";
import { useRoute, useRouter } from "vue-router";
import { useUpdateRequestStore } from "@/stores/parcel/updateRequestStore";
import { HISTORY_STATUSES, statusLabelKey, statusTagColor } from "@/utils/updateRequest";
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
const initialStatus = String(route.query.status || ALL);
const status = ref<string>(
  (HISTORY_STATUSES as string[]).includes(initialStatus) ? initialStatus : ALL
);

// The API takes no value meaning "all" — the param is simply omitted.
const apiStatus = computed(() => (status.value === ALL ? "" : status.value));

const {
  openTracking, shipmentInfo, trackingEvents, openTrackingWithNav,
  hasPrev, hasNext, goPrevTracking, goNextTracking, currentTrackingNumber,
} = useTracking();

// "All" shows each bill's latest request, so its badge counts bills (`counts.all`).
const statusOptions = computed(() => [
  { value: ALL, label: t("changeDestination.filterAll"), count: store.listCounts.all ?? 0 },
  ...HISTORY_STATUSES.map((s) => ({
    value: s,
    label: t(statusLabelKey(s) as string),
    count: store.listCounts[s] ?? 0,
  })),
]);

// A status this page does not know is shown as itself, never as "pending".
const statusLabel = (s: string) => {
  const key = statusLabelKey(s);
  return key ? t(key) : s;
};
const statusColor = statusTagColor;

const columns = computed(() => [
  { title: t("common.sequence"), key: "index", width: 70, fixed: "left" },
  { title: t("cod.columnShipmentNumber"), dataIndex: "shipment_number", key: "shipment_number", width: 180 },
  { title: t("changeDestination.listStatus"), key: "status", width: 150 },
  { title: t("changeDestination.newDestination"), key: "destination", width: 320 },
  { title: t("parcel.columnReceiver"), key: "receiver", width: 200 },
  { title: t("changeDestination.codAmount"), key: "cod", width: 150 },
  { title: t("changeDestination.requestedAt"), dataIndex: "requested_at", key: "requested_at", width: 180 },
  { title: t("cod.columnDetails"), key: "details", width: 200, fixed: "right" },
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

const load = async (page: number) => {
  try {
    await store.fetchList({ status: apiStatus.value, query: searchQuery.value, page });
  } catch {
    // 404 (feature off) is handled in the store; a real 5xx/timeout lands here and
    // shows an error instead of an uncaught rejection.
    notification.error({
      message: t("common.error"),
      description: t("common.unexpectedError"),
      placement: "topRight",
    });
  }
};

const handleSearch = () => load(1);

const handlePageChange = (page: number, pageSize: number) => {
  if (pageSize !== store.listPagination.pageSize) {
    store.listPagination.pageSize = pageSize;
    load(1);
    return;
  }
  load(page);
};

// Re-read the page the customer is on (after a cancel, or a refused one that may
// mean the request was decided meanwhile). The counts move too.
const reloadPage = () => load(store.listPagination.currentPage);

const cancelOpen = ref(false);
const cancelShipmentNumber = ref("");
const openCancel = (shipmentNumber: string) => {
  cancelShipmentNumber.value = shipmentNumber;
  cancelOpen.value = true;
};

// Clearing the box (✕ or backspace) shows everything again.
watch(searchQuery, (v) => {
  if (!v) handleSearch();
});

// Keep the URL in step so a tab is shareable and reloads onto the same tab.
watch(status, (next) => {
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

.tab-count {
  display: inline-block;
  min-width: 22px;
  margin-left: 6px;
  padding: 0 6px;
  border-radius: 10px;
  background: #f5f5f5;
  color: #595959;
  font-size: 12px;
  line-height: 20px;
  text-align: center;
}

:deep(.active-tracking-row > td) {
  background-color: #fff1f0 !important;
}
:deep(.active-tracking-row:hover > td) {
  background-color: #ffe2e0 !important;
}
</style>
