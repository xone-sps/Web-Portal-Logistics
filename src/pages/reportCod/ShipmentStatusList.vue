<template>
  <div class="px-3">
    <!-- Header + filter -->
    <a-card class="!mb-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <a-button @click="router.push({ name: 'report-cod' })">
            <LeftOutlined />
            {{ t('common.back') }}
          </a-button>
          <a-date-picker
            v-model:value="store.startDate"
            :placeholder="t('cod.startDate')"
            style="width: 180px"
            format="DD-MM-YYYY"
            :disabled-date="disableStartDate"
          />
          <a-date-picker
            v-model:value="store.endDate"
            :placeholder="t('cod.endDate')"
            style="width: 180px"
            format="DD-MM-YYYY"
            :disabled-date="disableEndDate"
          />
          <a-button type="primary" class="!text-white !bg-blue-500" @click="handleSearch">
            {{ t('common.search') }}
          </a-button>
        </div>
        <a-button
          type="primary"
          class="!bg-green-600 !text-white"
          :loading="store.exportPreviewLoading"
          @click="openExportPreview"
        >
          <FilePdfOutlined class="!mr-1" />
          {{ t('codReport.export') }}
        </a-button>
      </div>
    </a-card>

    <!-- Summary -->
    <a-card class="!mb-4">
      <div class="flex flex-wrap items-center gap-8">
        <div>
          <p class="text-gray-500">{{ t('report.statusLabel') }}</p>
          <a-tag :color="bucketColor" class="!text-base !px-3 !py-1 !rounded-full !font-bold">
            {{ t(bucketLabelKey(status)) }}
          </a-tag>
        </div>
        <div>
          <p class="text-gray-500">{{ t('codReport.quantity') }}</p>
          <p class="text-xl font-bold">
            {{ store.shipmentSummary?.quantity?.toLocaleString() || 0 }}
            <span class="text-sm font-normal text-gray-400">{{ t('codReport.billsUnit') }}</span>
          </p>
        </div>
        <div>
          <p class="text-gray-500">{{ t('codReport.freight') }}</p>
          <p class="text-xl font-bold text-red-600">
            {{ store.shipmentSummary?.freight?.toLocaleString() || 0 }} {{ t('cod.kip') }}
          </p>
        </div>
        <div>
          <p class="text-gray-500">{{ t('codReport.price') }}</p>
          <p class="text-xl font-bold">
            {{ store.shipmentSummary?.price?.toLocaleString() || 0 }} {{ t('cod.kip') }}
          </p>
        </div>
      </div>
    </a-card>

    <!-- Shipment list -->
    <a-card>
      <div class="flex justify-end !mb-4">
        <Pagination
          :pagination="paginationView"
          @paginate="handlePaginate"
          @pageSizeChange="handlePageSizeChange"
        />
      </div>
      <a-table
        :columns="columns"
        :data-source="store.shipments"
        :pagination="false"
        :loading="store.shipmentsLoading"
        :scroll="{ x: 1600 }"
        row-key="bill_number"
        :row-class-name="rowClassName"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'index'">
            {{ (store.shipmentsPagination.currentPage - 1) * store.shipmentsPagination.perPage + index + 1 }}
          </template>
          <template v-if="column.key === 'receiver'">
            {{ record.receiver?.name || '-' }} ({{ record.receiver?.tel || '-' }})
          </template>
          <template v-if="column.key === 'route'">
            {{ record.start_branch?.name || '-' }}
            <RightOutlined class="!mx-1 text-gray-400" />
            {{ record.end_branch?.name || '-' }}
          </template>
          <template v-if="column.key === 'tracking_status_text'">
            <a-tag :color="trackingStepColor(record.tracking_status_step)" class="!whitespace-normal !break-words !leading-5 !py-1">
              {{ record.tracking_status_text || '-' }}
            </a-tag>
          </template>
          <!-- Bill type column hidden: the list API doesn't send shipment_pay_type yet,
               and COD can already be read from the goods value (ມູນຄ່າສິນຄ້າ) column.
          <template v-if="column.key === 'bill_type'">
            <a-tag v-if="payTypeOf(record)" :color="payTypeMeta[payTypeOf(record)!]?.color">
              {{ t(payTypeMeta[payTypeOf(record)!]?.labelKey ?? '') || payTypeOf(record) }}
            </a-tag>
            <span v-else>-</span>
          </template>
          -->
          <template v-if="column.key === 'total_price'">
            {{ record.total_price?.toLocaleString() || 0 }} {{ t('cod.kip') }}
          </template>
          <template v-if="column.key === 'details'">
            <a-button type="link" @click="openTrackingEvent(record.bill_number)">
              <EyeOutlined class="!text-red-500 text-xl cursor-pointer" />
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>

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

    <ExportPreviewModal
      :open="isExportModalOpen"
      @close="isExportModalOpen = false"
      @download="store.downloadShipmentsPdf(status)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { LeftOutlined, RightOutlined, FilePdfOutlined, EyeOutlined } from '@ant-design/icons-vue';
import Pagination from '@/components/Pagination.vue';
import ExportPreviewModal from '@/pages/reportCod/ExportPreviewModal.vue';
import { useCodReportStore } from '@/stores/report/codReportStore';
import { useTracking } from '@/composables/useTracking';
import { message, notification } from 'ant-design-vue';
import {
  statusBucketMeta,
  bucketLabelKey,
  trackingStepColor,
  isExportRangeAllowed,
  // payTypeMeta, // bill type column hidden
} from '@/pages/reportCod/reportCodMeta';
import type { ShipmentStatusBucket, ShipmentStatusItem } from '@/types/report';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useCodReportStore();
const {
  openTracking,
  shipmentInfo,
  trackingEvents,
  openTrackingWithNav,
  hasPrev,
  hasNext,
  goPrevTracking,
  goNextTracking,
  currentTrackingNumber,
} = useTracking();

// Bill type column hidden — re-enable once the list API sends shipment_pay_type.
// const payTypeOf = (record: ShipmentStatusItem): ShipmentPayType | null =>
//   record.shipment_pay_type || record.paid_type || null;

// Highlight the row whose detail is currently open (follows prev/next).
const rowClassName = (record: ShipmentStatusItem) =>
  record.bill_number && record.bill_number === currentTrackingNumber.value ? 'active-tracking-row' : '';

const openTrackingEvent = async (billNumber: string | null) => {
  if (!billNumber) {
    notification.warning({
      message: t('parcel.dataIncomplete'),
      description: t('parcel.trackingNotFound'),
      placement: 'topRight',
      duration: 3,
    });
    return;
  }
  await openTrackingWithNav(billNumber, store.shipments);
};

const validBuckets = statusBucketMeta.map((meta) => meta.key);

const status = computed<ShipmentStatusBucket>(() => {
  const param = route.params.status as ShipmentStatusBucket;
  return validBuckets.includes(param) ? param : 'all_status';
});

const bucketColor = computed(
  () => statusBucketMeta.find((meta) => meta.key === status.value)?.color ?? 'default'
);

const isExportModalOpen = ref(false);

const columns = computed(() => [
  { title: t('common.sequence'), key: 'index', width: 70, align: 'center' as const },
  { title: t('codReport.columnDate'), dataIndex: 'date', key: 'date', width: 160 },
  { title: t('cod.columnShipmentNumber'), dataIndex: 'bill_number', key: 'bill_number', width: 170 },
  { title: t('parcel.columnReceiver'), key: 'receiver', width: 180 },
  { title: t('codReport.columnRoute'), key: 'route', width: 220 },
  { title: t('codReport.columnTrackingStatus'), key: 'tracking_status_text', width: 360 },
  // { title: t('codReport.columnBillType'), key: 'bill_type', width: 170 }, // hidden: see bill_type cell
  { title: t('codReport.price'), key: 'total_price', width: 140, align: 'right' as const },
  { title: t('cod.columnDetails'), key: 'details', width: 90, align: 'center' as const, fixed: 'right' as const },
]);

const paginationView = computed(() => ({
  pageSize: store.shipmentsPagination.perPage,
  currentPage: store.shipmentsPagination.currentPage,
  nextPageUrl: store.shipmentsPagination.nextPageUrl,
  prevPageUrl: store.shipmentsPagination.prevPageUrl,
}));

const disableStartDate = (current: any) => (store.endDate ? current > store.endDate : false);
const disableEndDate = (current: any) => (store.startDate ? current < store.startDate : false);

const handleSearch = () => store.fetchShipments(status.value);

const handlePaginate = (cursor: string, direction: 'next' | 'prev') => {
  store.shipmentsPagination.currentPage += direction === 'next' ? 1 : -1;
  store.fetchShipments(status.value, cursor);
};

const handlePageSizeChange = (size: number) => {
  store.shipmentsPagination.perPage = size;
  store.fetchShipments(status.value);
};

const openExportPreview = async () => {
  if (!isExportRangeAllowed(store.startDate, store.endDate)) {
    message.warning(t('codReport.exportRangeLimit'));
    return;
  }
  isExportModalOpen.value = true;
  await store.fetchShipmentsExportPreview(status.value);
};

watch(status, () => store.fetchShipments(status.value));

onMounted(() => {
  store.fetchShipments(status.value);
});
</script>

<style scoped>
/* Highlight the row currently open in the tracking modal */
:deep(.active-tracking-row > td) {
  background-color: #fff1f0 !important;
}
:deep(.active-tracking-row:hover > td) {
  background-color: #ffe2e0 !important;
}
</style>
