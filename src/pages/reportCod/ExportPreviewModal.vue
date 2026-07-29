<template>
  <a-modal
    :open="open"
    :title="t('codReport.exportPreviewTitle')"
    :width="900"
    @cancel="handleClose"
  >
    <a-spin :spinning="store.exportPreviewLoading">
      <div v-if="preview" class="export-preview">
        <!-- Company header -->
        <div class="flex items-center justify-between border-b pb-3 mb-3">
          <div class="flex items-center gap-3">
            <img
              v-if="preview.header.company.logo"
              :src="preview.header.company.logo"
              alt="logo"
              class="w-14 h-14 object-contain"
            />
            <div>
              <p class="font-bold text-base">{{ preview.header.company.name }}</p>
              <p class="text-gray-500 text-xs">{{ preview.header.company.address }}</p>
              <p class="text-gray-500 text-xs">
                {{ preview.header.company.tel }} | {{ preview.header.company.email }}
              </p>
            </div>
          </div>
          <div class="text-right text-sm">
            <p class="font-semibold">{{ preview.header.title }}</p>
            <p class="text-gray-500">
              {{ t('codReport.dateRange') }}:
              {{ preview.header.date_range.start || '-' }} → {{ preview.header.date_range.end || '-' }}
            </p>
            <p class="text-gray-500">{{ t('codReport.printDate') }}: {{ preview.header.print_date }}</p>
          </div>
        </div>

        <!-- Totals -->
        <div class="flex gap-6 mb-3">
          <p class="text-sm">
            {{ t('codReport.quantity') }}:
            <span class="font-bold">{{ preview.header.quantity.toLocaleString() }}</span>
          </p>
          <p class="text-sm">
            {{ t('codReport.totalCodAmount') }}:
            <span class="font-bold text-red-600">{{ totalAmount.toLocaleString() }} {{ t('cod.kip') }}</span>
          </p>
        </div>

        <!-- Rows: client-side paging — rendering the full export (can be tens of
             thousands of rows) in one go freezes the browser -->
        <p class="text-gray-400 text-xs mb-2">{{ t('codReport.previewNote') }}</p>
        <a-alert
          v-if="preview.data.length > 1000"
          type="warning"
          show-icon
          class="!mb-2"
          :message="t('codReport.largeExportWarning', { count: preview.data.length.toLocaleString() })"
        />
        <a-table
          :columns="columns"
          :data-source="preview.data"
          :pagination="{ pageSize: 50, showSizeChanger: false, size: 'small' }"
          :scroll="{ x: 800, y: 380 }"
          size="small"
          row-key="index"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'receiver'">
              {{ record.receiver?.name || '-' }} ({{ record.receiver?.tel || '-' }})
            </template>
            <template v-if="column.key === 'cod_amount'">
              {{ record.cod_amount != null ? `${record.cod_amount.toLocaleString()} ${t('cod.kip')}` : '-' }}
            </template>
            <template v-if="column.key === 'settlement_status'">
              <a-tag v-if="record.settlement_status" :color="record.settlement_status === 'ຊຳລະແລ້ວ' ? 'green' : 'orange'">
                {{ record.settlement_status }}
              </a-tag>
              <span v-else>-</span>
            </template>
          </template>
        </a-table>
      </div>
      <a-empty v-else-if="!store.exportPreviewLoading" :description="t('codReport.noData')" />
    </a-spin>

    <template #footer>
      <a-button @click="handleClose">{{ t('common.cancel') }}</a-button>
      <a-button
        type="primary"
        class="!bg-red-600"
        :disabled="!preview || store.exportPreviewLoading"
        :loading="store.exportPdfLoading"
        @click="emit('download')"
      >
        <FilePdfOutlined class="!mr-1" />
        {{ t('codReport.downloadPdf') }}
      </a-button>
    </template>
  </a-modal>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { FilePdfOutlined } from '@ant-design/icons-vue';
import { useCodReportStore } from '@/stores/report/codReportStore';

defineProps<{ open: boolean }>();
const emit = defineEmits<{ (e: 'close'): void; (e: 'download'): void }>();

const { t } = useI18n();
const store = useCodReportStore();

const preview = computed(() => store.exportPreview);

const totalAmount = computed(() => {
  const header = preview.value?.header;
  return header?.total_amount ?? header?.total_cod_amount ?? 0;
});

const columns = computed(() => [
  { title: t('common.sequence'), dataIndex: 'index', key: 'index', width: 70, align: 'center' as const },
  { title: t('codReport.columnDate'), dataIndex: 'date', key: 'date', width: 150 },
  { title: t('cod.columnInvoice'), dataIndex: 'bill_number', key: 'bill_number', width: 150 },
  { title: t('parcel.columnReceiver'), key: 'receiver', width: 160 },
  { title: t('codReport.columnTrackingStatus'), dataIndex: 'tracking_status_text', key: 'tracking_status_text', width: 200 },
  { title: t('codReport.columnCodAmount'), key: 'cod_amount', width: 130, align: 'right' as const },
  { title: t('codReport.columnSettlementStatus'), key: 'settlement_status', width: 130, align: 'center' as const },
]);

const handleClose = () => {
  emit('close');
  store.clearExportPreview();
};
</script>
