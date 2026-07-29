<template>
  <div class="px-3">
    <!-- Filter -->
    <a-card class="!mb-4">
      <div class="flex flex-wrap items-center gap-3">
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
        <a-select
          v-model:value="payType"
          :placeholder="t('codReport.payTypeLabel')"
          style="width: 260px"
          allow-clear
        >
          <a-select-option value="origin_freight_fees">{{ t('codReport.payTypeOrigin') }}</a-select-option>
          <a-select-option value="destination_freight_fees">{{ t('codReport.payTypeDestination') }}</a-select-option>
          <a-select-option value="origin_freight_fees_cod">{{ t('codReport.payTypeOriginCod') }}</a-select-option>
          <a-select-option value="destination_freight_fees_cod">{{ t('codReport.payTypeDestinationCod') }}</a-select-option>
        </a-select>
        <a-button type="primary" class="!text-white !bg-blue-500" @click="handleSearch">
          {{ t('common.search') }}
        </a-button>
        <a-button type="primary" class="clear-button" @click="handleClear">
          <ClearOutlined class="!mr-1" />
          {{ t('cod.clearSearch') }}
        </a-button>
      </div>
    </a-card>

    <a-spin :spinning="store.summaryLoading">
      <!-- COD summary -->
      <a-card class="!mb-4" :title="t('codReport.codSummaryTitle')">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="stat-card border border-gray-200">
            <p class="text-gray-500">{{ t('codReport.totalCodBills') }}</p>
            <p class="text-xl font-bold">
              {{ codSummary?.total_cod_bills.quantity?.toLocaleString() || 0 }}
              <span class="text-sm font-normal text-gray-400">{{ t('codReport.billsUnit') }}</span>
            </p>
            <p class="text-red-600 font-bold">
              {{ codSummary?.total_cod_bills.amount?.toLocaleString() || 0 }} {{ t('cod.kip') }}
            </p>
          </div>
          <div class="stat-card border border-green-200 bg-green-50 cursor-pointer hover:shadow-md" @click="goToBills('success')">
            <div class="flex justify-between">
              <p class="text-gray-500">{{ t('codReport.successfulCodBills') }}</p>
              <RightOutlined class="text-gray-400" />
            </div>
            <p class="text-xl font-bold">
              {{ codSummary?.successful_cod_bills.quantity?.toLocaleString() || 0 }}
              <span class="text-sm font-normal text-gray-400">{{ t('codReport.billsUnit') }}</span>
            </p>
            <p class="text-green-600 font-bold">
              {{ codSummary?.successful_cod_bills.amount?.toLocaleString() || 0 }} {{ t('cod.kip') }}
            </p>
          </div>
          <div class="stat-card border border-orange-200 bg-orange-50 cursor-pointer hover:shadow-md" @click="goToBills('pending')">
            <div class="flex justify-between">
              <p class="text-gray-500">{{ t('codReport.unsuccessfulCodBills') }}</p>
              <RightOutlined class="text-gray-400" />
            </div>
            <p class="text-xl font-bold">
              {{ codSummary?.unsuccessful_cod_bills.quantity?.toLocaleString() || 0 }}
              <span class="text-sm font-normal text-gray-400">{{ t('codReport.billsUnit') }}</span>
            </p>
            <p class="text-orange-500 font-bold">
              {{ codSummary?.unsuccessful_cod_bills.amount?.toLocaleString() || 0 }} {{ t('cod.kip') }}
            </p>
          </div>
        </div>
      </a-card>

      <!-- Status buckets -->
      <a-card class="!mb-4">
        <template #title>
          {{ t('codReport.shippingFeeDetailsTitle') }}
          <a-tag color="red" class="!ml-2 !rounded-full !font-bold">
            {{ store.summary?.report_summary.total_all_shipments?.toLocaleString() || 0 }}
          </a-tag>
        </template>
        <a-table
          :columns="bucketColumns"
          :data-source="bucketRows"
          :pagination="false"
          row-key="key"
          :scroll="{ x: 700 }"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <a-tag :color="record.color">{{ record.label }}</a-tag>
            </template>
            <template v-if="column.key === 'quantity'">
              {{ record.quantity.toLocaleString() }}
            </template>
            <template v-if="column.key === 'freight'">
              {{ record.freight.toLocaleString() }} {{ t('cod.kip') }}
            </template>
            <template v-if="column.key === 'price'">
              {{ record.price.toLocaleString() }} {{ t('cod.kip') }}
            </template>
            <template v-if="column.key === 'action'">
              <a-button type="link" @click="goToShipments(record.key)">
                {{ t('common.viewDetails') }}
                <RightOutlined />
              </a-button>
            </template>
          </template>
        </a-table>
      </a-card>

      <!-- Freight summary -->
      <a-card :title="t('codReport.freightSummaryTitle')">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="stat-card border border-gray-200">
            <p class="text-gray-500">{{ t('codReport.totalFreight') }}</p>
            <p class="text-xl font-bold">
              {{ freightSummary?.total_freight.quantity?.toLocaleString() || 0 }}
              <span class="text-sm font-normal text-gray-400">{{ t('codReport.billsUnit') }}</span>
            </p>
            <p class="text-red-600 font-bold">
              {{ freightSummary?.total_freight.amount?.toLocaleString() || 0 }} {{ t('cod.kip') }}
            </p>
          </div>
          <div class="stat-card border border-gray-200">
            <p class="text-gray-500">{{ t('codReport.originFreightFees') }}</p>
            <p class="text-xl font-bold">
              {{ freightSummary?.origin_freight_fees.quantity?.toLocaleString() || 0 }}
              <span class="text-sm font-normal text-gray-400">{{ t('codReport.billsUnit') }}</span>
            </p>
            <p class="font-bold">
              {{ freightSummary?.origin_freight_fees.amount?.toLocaleString() || 0 }} {{ t('cod.kip') }}
            </p>
          </div>
          <div class="stat-card border border-gray-200">
            <p class="text-gray-500">{{ t('codReport.destinationFreightFees') }}</p>
            <p class="text-xl font-bold">
              {{ freightSummary?.destination_freight_fees.quantity?.toLocaleString() || 0 }}
              <span class="text-sm font-normal text-gray-400">{{ t('codReport.billsUnit') }}</span>
            </p>
            <p class="font-bold">
              {{ freightSummary?.destination_freight_fees.amount?.toLocaleString() || 0 }} {{ t('cod.kip') }}
            </p>
          </div>
        </div>
      </a-card>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { ClearOutlined, RightOutlined } from '@ant-design/icons-vue';
import { useCodReportStore } from '@/stores/report/codReportStore';
import { statusBucketMeta } from '@/pages/reportCod/reportCodMeta';
import type { CodBillStatus, ShipmentStatusBucket } from '@/types/report';

const { t } = useI18n();
const router = useRouter();
const store = useCodReportStore();

const payType = computed({
  get: () => store.shipmentPayType,
  set: (value) => (store.shipmentPayType = value || undefined),
});

const codSummary = computed(() => store.summary?.report_summary.cod_summary);
const freightSummary = computed(() => store.summary?.report_summary.freight_summary);

const bucketColumns = computed(() => [
  { title: t('report.statusLabel'), key: 'status', width: 200 },
  { title: t('codReport.quantity'), key: 'quantity', width: 120, align: 'right' as const },
  { title: t('codReport.freight'), key: 'freight', width: 150, align: 'right' as const },
  { title: t('codReport.price'), key: 'price', width: 150, align: 'right' as const },
  { title: t('common.actions'), key: 'action', width: 140, align: 'center' as const },
]);

const bucketRows = computed(() => {
  const details = store.summary?.shipping_fee_details;
  return statusBucketMeta.map((meta) => ({
    key: meta.key,
    label: t(meta.labelKey),
    color: meta.color,
    quantity: details?.[meta.key]?.quantity ?? 0,
    freight: details?.[meta.key]?.freight ?? 0,
    price: details?.[meta.key]?.price ?? 0,
  }));
});

const disableStartDate = (current: any) => (store.endDate ? current > store.endDate : false);
const disableEndDate = (current: any) => (store.startDate ? current < store.startDate : false);

const handleSearch = () => store.fetchShippingSummary();

const handleClear = () => {
  store.resetFilters();
  store.fetchShippingSummary();
};

const goToBills = (status: CodBillStatus) => {
  router.push({ name: 'report-cod-bills', params: { status } });
};

const goToShipments = (status: ShipmentStatusBucket) => {
  router.push({ name: 'report-cod-shipments', params: { status } });
};

onMounted(() => {
  store.fetchShippingSummary();
});
</script>

<style scoped>
.stat-card {
  border-radius: 0.5rem;
  padding: 1rem;
  transition: box-shadow 0.2s ease-in-out;
}
</style>
