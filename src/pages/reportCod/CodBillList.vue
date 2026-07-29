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
          <a-tag :color="statusMeta.color" class="!text-base !px-3 !py-1 !rounded-full !font-bold">
            {{ t(statusMeta.labelKey) }}
          </a-tag>
        </div>
        <div>
          <p class="text-gray-500">{{ t('codReport.quantity') }}</p>
          <p class="text-xl font-bold">
            {{ store.codBillSummary?.quantity?.toLocaleString() || 0 }}
            <span class="text-sm font-normal text-gray-400">{{ t('codReport.billsUnit') }}</span>
          </p>
        </div>
        <div>
          <p class="text-gray-500">{{ t('codReport.totalCodAmount') }}</p>
          <p class="text-xl font-bold text-red-600">
            {{ store.codBillSummary?.total_amount?.toLocaleString() || 0 }} {{ t('cod.kip') }}
          </p>
        </div>
      </div>
    </a-card>

    <!-- Bill list -->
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
        :data-source="store.codBills"
        :pagination="false"
        :loading="store.codBillsLoading"
        :scroll="{ x: 1200 }"
        row-key="bill_number"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'index'">
            {{ (store.codBillsPagination.currentPage - 1) * store.codBillsPagination.perPage + index + 1 }}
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
            <a-tag :color="stepColor(record.tracking_status_step)">
              {{ record.tracking_status_text || '-' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'cod_amount'">
            {{ record.cod_amount?.toLocaleString() || 0 }} {{ t('cod.kip') }}
          </template>
          <template v-if="column.key === 'settlement_status'">
            <a-tag :color="status === 'success' ? 'green' : 'orange'">
              {{ record.settlement_status }}
            </a-tag>
          </template>
        </template>
      </a-table>
    </a-card>

    <ExportPreviewModal
      :open="isExportModalOpen"
      @close="isExportModalOpen = false"
      @download="store.downloadCodBillsPdf(status)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { LeftOutlined, RightOutlined, FilePdfOutlined } from '@ant-design/icons-vue';
import Pagination from '@/components/Pagination.vue';
import ExportPreviewModal from '@/pages/reportCod/ExportPreviewModal.vue';
import { useCodReportStore } from '@/stores/report/codReportStore';
import { message } from 'ant-design-vue';
import { codBillStatusMeta, trackingStepColor as stepColor, isExportRangeAllowed } from '@/pages/reportCod/reportCodMeta';
import type { CodBillStatus } from '@/types/report';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useCodReportStore();

const status = computed<CodBillStatus>(() =>
  route.params.status === 'success' ? 'success' : 'pending'
);
const statusMeta = computed(() => codBillStatusMeta[status.value]);

const isExportModalOpen = ref(false);

const columns = computed(() => [
  { title: t('common.sequence'), key: 'index', width: 70, align: 'center' as const },
  { title: t('codReport.columnDate'), dataIndex: 'date', key: 'date', width: 160 },
  { title: t('cod.columnInvoice'), dataIndex: 'bill_number', key: 'bill_number', width: 160 },
  { title: t('parcel.columnReceiver'), key: 'receiver', width: 170 },
  { title: t('codReport.columnRoute'), key: 'route', width: 200 },
  { title: t('codReport.columnTrackingStatus'), key: 'tracking_status_text', width: 220 },
  { title: t('codReport.columnCodAmount'), key: 'cod_amount', width: 140, align: 'right' as const },
  { title: t('codReport.columnSettlementStatus'), key: 'settlement_status', width: 140, align: 'center' as const },
]);

// Adapt store pagination to the shared <Pagination /> component's shape
const paginationView = computed(() => ({
  pageSize: store.codBillsPagination.perPage,
  currentPage: store.codBillsPagination.currentPage,
  nextPageUrl: store.codBillsPagination.nextPageUrl,
  prevPageUrl: store.codBillsPagination.prevPageUrl,
}));

const disableStartDate = (current: any) => (store.endDate ? current > store.endDate : false);
const disableEndDate = (current: any) => (store.startDate ? current < store.startDate : false);

const handleSearch = () => store.fetchCodBills(status.value);

const handlePaginate = (cursor: string, direction: 'next' | 'prev') => {
  store.codBillsPagination.currentPage += direction === 'next' ? 1 : -1;
  store.fetchCodBills(status.value, cursor);
};

const handlePageSizeChange = (size: number) => {
  store.codBillsPagination.perPage = size;
  store.fetchCodBills(status.value);
};

const openExportPreview = async () => {
  if (!isExportRangeAllowed(store.startDate, store.endDate)) {
    message.warning(t('codReport.exportRangeLimit'));
    return;
  }
  isExportModalOpen.value = true;
  await store.fetchCodBillsExportPreview(status.value);
};

watch(status, () => store.fetchCodBills(status.value));

onMounted(() => {
  store.fetchCodBills(status.value);
});
</script>
