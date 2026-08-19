<template>
  <div class="dashboard-page bg-gray-50 min-h-full">
    <!-- Page header -->
    <div
      class="dashboard-header flex flex-wrap items-end justify-between gap-4 px-4 md:px-6 pt-6 pb-4"
    >
      <div>
        <h1 class="text-2xl font-bold text-gray-900 mb-1 leading-tight">
          {{ t('sidebar.dashboard') }}
        </h1>
        <p class="text-gray-500 text-sm">{{ t('dashboard.statisticsSummary') }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <a-button
          :class="activeButton === 'latest' ? '!bg-red-500 !text-white !border-red-500' : ''"
          @click="setLatest()"
        >
          {{ t('dashboard.latestBtn') }}
        </a-button>
        <a-button
          :class="activeButton === '7days' ? '!bg-red-500 !text-white !border-red-500' : ''"
          @click="setDateRange(7)"
        >
          {{ t('dashboard.weekBtn') }}
        </a-button>
        <a-button
          :class="activeButton === 'month' ? '!bg-red-500 !text-white !border-red-500' : ''"
          @click="setLastMonth()"
        >
          {{ t('dashboard.monthBtn') }}
        </a-button>
        <a-range-picker v-model:value="date" format="DD-MM-YYYY" class="!w-72" />
        <a-button
          type="primary"
          class="!bg-blue-500 !border-blue-500 !text-white"
          @click="handdleSearch"
        >
          {{ t('common.search') }}
        </a-button>
      </div>
    </div>

    <!-- COD strip -->
    <div class="px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <!-- Pending Confirmation -->
      <a-card :loading="codLoading" :body-style="{ padding: '20px' }" class="cod-tile">
        <div class="flex items-start justify-between mb-2">
          <p class="text-gray-600 text-sm">{{ t('dashboard.codPendingConfirmation') }}</p>
          <div class="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center">
            <DollarOutlined class="!text-red-500 text-lg" />
          </div>
        </div>
        <p class="text-red-600 text-2xl font-bold leading-tight">
          {{ formatCurrency(codStore.codSummary || 0) }}
        </p>
      </a-card>

      <!-- Pending Transfer -->
      <a-card :loading="codLoading" :body-style="{ padding: '20px' }" class="cod-tile">
        <div class="flex items-start justify-between mb-2">
          <p class="text-gray-600 text-sm">{{ t('dashboard.codPendingTransfer') }}</p>
          <div class="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
            <ClockCircleOutlined class="!text-amber-500 text-lg" />
          </div>
        </div>
        <p class="text-gray-900 text-2xl font-bold leading-tight">
          {{ formatCurrency(sumPendingCodData || 0) }}
        </p>
        <p class="text-xs text-gray-500 mt-2">
          {{ pendingCodCount }} {{ t('dashboard.invoices') }}
        </p>
      </a-card>

      <!-- Transferred -->
      <a-card :loading="codLoading" :body-style="{ padding: '20px' }" class="cod-tile">
        <div class="flex items-start justify-between mb-2">
          <p class="text-gray-600 text-sm">{{ t('dashboard.codTransferred') }}</p>
          <div class="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center">
            <CheckCircleOutlined class="!text-green-500 text-lg" />
          </div>
        </div>
        <p class="text-green-600 text-2xl font-bold leading-tight">
          {{ formatCurrency(successCodData || 0) }}
        </p>
        <p class="text-xs text-gray-500 mt-2">
          {{ successCodCount }} {{ t('dashboard.invoices') }}
        </p>
      </a-card>
    </div>

    <!-- Parcel cards -->
    <div class="px-4 md:px-6 pb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <!-- Inbound -->
      <a-card :loading="shippingLoading" :body-style="{ padding: '20px' }">
        <div
          class="flex items-center justify-between mb-4 pb-3 border-b border-gray-100"
        >
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
              <InboxOutlined class="!text-red-500 text-lg" />
            </div>
            <div>
              <p class="text-gray-500 text-xs uppercase tracking-wide">
                {{ t('sidebar.inbound') }}
              </p>
              <p class="text-gray-900 text-xl font-bold leading-tight">
                {{ formatNumber(totalInbound) }}
              </p>
            </div>
          </div>
          <a
            @click="inboundParcel"
            class="text-blue-500 text-sm flex items-center gap-1 hover:underline whitespace-nowrap"
          >
            {{ t('common.viewDetails') }}
            <ArrowRightOutlined class="text-xs" />
          </a>
        </div>
        <ul class="space-y-3">
          <li class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-amber-400"></span>
              <span class="text-gray-700 text-sm">{{ t('dashboard.statShipping') }}</span>
            </div>
            <div class="text-right">
              <p class="text-gray-900 font-semibold leading-tight">
                {{ formatNumber(inboundProcessing.qty) }}
              </p>
              <p class="text-xs text-red-600">
                {{ formatCurrency(inboundProcessing.total_freight) }}
              </p>
            </div>
          </li>
          <li class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-blue-400"></span>
              <span class="text-gray-700 text-sm">{{ t('dashboard.statArrivedDest') }}</span>
            </div>
            <div class="text-right">
              <p class="text-gray-900 font-semibold leading-tight">
                {{ formatNumber(shippingData?.in_bound.arrived_destination.qty) }}
              </p>
              <p class="text-xs text-red-600">
                {{ formatCurrency(shippingData?.in_bound.arrived_destination.total_freight || 0) }}
              </p>
            </div>
          </li>
          <li class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-green-500"></span>
              <span class="text-gray-700 text-sm">{{ t('dashboard.statDelivered') }}</span>
            </div>
            <div class="text-right">
              <p class="text-gray-900 font-semibold leading-tight">
                {{ formatNumber(shippingData?.in_bound.success.qty) }}
              </p>
              <p class="text-xs text-red-600">
                {{ formatCurrency(shippingData?.in_bound.success.total_freight || 0) }}
              </p>
            </div>
          </li>
        </ul>
      </a-card>

      <!-- Outbound -->
      <a-card :loading="shippingLoading" :body-style="{ padding: '20px' }">
        <div
          class="flex items-center justify-between mb-4 pb-3 border-b border-gray-100"
        >
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <SendOutlined class="!text-blue-500 text-lg" />
            </div>
            <div>
              <p class="text-gray-500 text-xs uppercase tracking-wide">
                {{ t('sidebar.outbound') }}
              </p>
              <p class="text-gray-900 text-xl font-bold leading-tight">
                {{ formatNumber(totalOutbound) }}
              </p>
            </div>
          </div>
          <a
            @click="outboundParcel"
            class="text-blue-500 text-sm flex items-center gap-1 hover:underline whitespace-nowrap"
          >
            {{ t('common.viewDetails') }}
            <ArrowRightOutlined class="text-xs" />
          </a>
        </div>
        <ul class="space-y-3">
          <li class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-amber-400"></span>
              <span class="text-gray-700 text-sm">{{ t('dashboard.statShipping') }}</span>
            </div>
            <div class="text-right">
              <p class="text-gray-900 font-semibold leading-tight">
                {{ formatNumber(outboundProcessing.qty) }}
              </p>
              <p class="text-xs text-red-600">
                {{ formatCurrency(outboundProcessing.total_freight) }}
              </p>
            </div>
          </li>
          <li class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-blue-400"></span>
              <span class="text-gray-700 text-sm">{{ t('dashboard.statArrivedDest') }}</span>
            </div>
            <div class="text-right">
              <p class="text-gray-900 font-semibold leading-tight">
                {{ formatNumber(shippingData?.out_bound.arrived_destination.qty) }}
              </p>
              <p class="text-xs text-red-600">
                {{ formatCurrency(shippingData?.out_bound.arrived_destination.total_freight || 0) }}
              </p>
            </div>
          </li>
          <li class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-green-500"></span>
              <span class="text-gray-700 text-sm">{{ t('dashboard.statDelivered') }}</span>
            </div>
            <div class="text-right">
              <p class="text-gray-900 font-semibold leading-tight">
                {{ formatNumber(shippingData?.out_bound.success.qty) }}
              </p>
              <p class="text-xs text-red-600">
                {{ formatCurrency(shippingData?.out_bound.success.total_freight || 0) }}
              </p>
            </div>
          </li>
        </ul>
      </a-card>

      <!-- Returns -->
      <a-card :loading="shippingLoading" :body-style="{ padding: '20px' }">
        <div
          class="flex items-center justify-between mb-4 pb-3 border-b border-gray-100"
        >
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
              <RollbackOutlined class="!text-gray-600 text-lg" />
            </div>
            <div>
              <p class="text-gray-500 text-xs uppercase tracking-wide">
                {{ t('sidebar.returns') }}
              </p>
              <p class="text-gray-900 text-xl font-bold leading-tight">
                {{ formatNumber(totalReject) }}
              </p>
            </div>
          </div>
          <a
            @click="returnParcel"
            class="text-blue-500 text-sm flex items-center gap-1 hover:underline whitespace-nowrap"
          >
            {{ t('common.viewDetails') }}
            <ArrowRightOutlined class="text-xs" />
          </a>
        </div>
        <ul class="space-y-3">
          <li class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-amber-400"></span>
              <span class="text-gray-700 text-sm">{{ t('dashboard.statShipping') }}</span>
            </div>
            <div class="text-right">
              <p class="text-gray-900 font-semibold leading-tight">
                {{ formatNumber(rejectProcessing.qty) }}
              </p>
              <p class="text-xs text-red-600">
                {{ formatCurrency(rejectProcessing.total_freight) }}
              </p>
            </div>
          </li>
          <li class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-blue-400"></span>
              <span class="text-gray-700 text-sm">{{ t('dashboard.statArrivedOrigin') }}</span>
            </div>
            <div class="text-right">
              <p class="text-gray-900 font-semibold leading-tight">
                {{ formatNumber(shippingData?.reject.arrived_origin.qty) }}
              </p>
              <p class="text-xs text-red-600">
                {{ formatCurrency(shippingData?.reject.arrived_origin.total_freight || 0) }}
              </p>
            </div>
          </li>
          <li class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-green-500"></span>
              <span class="text-gray-700 text-sm">{{ t('dashboard.statReturnedSuccess') }}</span>
            </div>
            <div class="text-right">
              <p class="text-gray-900 font-semibold leading-tight">
                {{ formatNumber(shippingData?.reject.success.qty) }}
              </p>
              <p class="text-xs text-red-600">
                {{ formatCurrency(shippingData?.reject.success.total_freight || 0) }}
              </p>
            </div>
          </li>
        </ul>
      </a-card>
    </div>

    <!-- Preview tables: Pending COD + Recent shipments -->
    <div class="px-4 md:px-6 pb-8 grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- Pending COD invoices -->
      <a-card :loading="codLoading" :body-style="{ padding: '20px' }">
        <div
          class="flex items-center justify-between mb-4 pb-3 border-b border-gray-100"
        >
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
              <ClockCircleOutlined class="!text-amber-500 text-lg" />
            </div>
            <p class="text-gray-900 font-semibold">
              {{ t('dashboard.pendingInvoicesTitle') }}
            </p>
          </div>
          <a
            @click="goToPendingCod"
            class="text-blue-500 text-sm flex items-center gap-1 hover:underline whitespace-nowrap"
          >
            {{ t('common.viewAll') }}
            <ArrowRightOutlined class="text-xs" />
          </a>
        </div>
        <div v-if="pendingCodPreview.length === 0" class="text-center py-8 text-gray-400 text-sm">
          {{ t('dashboard.noData') }}
        </div>
        <a-table
          v-else
          :columns="pendingCodColumns"
          :data-source="pendingCodPreview"
          :pagination="false"
          size="small"
          :row-key="(record: any) => record.id || record.invoice_number"
        />
      </a-card>

      <!-- Recent shipments -->
      <a-card :loading="recentLoading" :body-style="{ padding: '20px' }">
        <div
          class="flex items-center justify-between mb-4 pb-3 border-b border-gray-100"
        >
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
              <SendOutlined class="!text-blue-500 text-lg" />
            </div>
            <p class="text-gray-900 font-semibold">
              {{ t('dashboard.recentShipmentsTitle') }}
            </p>
          </div>
          <a
            @click="outboundParcel"
            class="text-blue-500 text-sm flex items-center gap-1 hover:underline whitespace-nowrap"
          >
            {{ t('common.viewAll') }}
            <ArrowRightOutlined class="text-xs" />
          </a>
        </div>
        <div v-if="recentShipments.length === 0" class="text-center py-8 text-gray-400 text-sm">
          {{ t('dashboard.noData') }}
        </div>
        <a-table
          v-else
          :columns="recentShipmentColumns"
          :data-source="recentShipments"
          :pagination="false"
          size="small"
          :row-key="(record: any) => record.id || record.shipment_number"
        />
      </a-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue';
import { useI18n } from "vue-i18n";
import dayjs, { type Dayjs } from 'dayjs';
import { useModalStore } from "@/stores/useModalStore";
import {
  InboxOutlined,
  SendOutlined,
  RollbackOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons-vue';
import { useSeo, pageSeoConfig } from '@/composables/useSeo';
type RangeValue = [Dayjs, Dayjs];
import { useRouter } from "vue-router";
import { useCodStore } from '@/stores/cod/codStore';
import {
  ShippingDemandApi,
  type ShippingDemandData,
  type ShippingDemandStats,
} from '@/api/shippingDemandApi';
import { api } from '@/plugins/axios';

const { t } = useI18n();

useSeo(pageSeoConfig.dashboard);

const date = ref<RangeValue>([dayjs().subtract(1, 'day'), dayjs()]);
const activeButton = ref<'month' | '7days' | 'latest' | null>('latest');
const modalStore = useModalStore();
const router = useRouter();
const codStore = useCodStore();
const shippingData = ref<ShippingDemandData | null>(null);
const sumPendingCodData = ref(0);
const successCodData = ref(0);
const pendingCodCount = ref(0);
const successCodCount = ref(0);
const shippingLoading = ref(false);
const codLoading = ref(false);
const pendingCodPreview = ref<any[]>([]);
const recentShipments = ref<any[]>([]);
const recentLoading = ref(false);

const pendingCodColumns = computed(() => [
  { title: t('cod.columnInvoice'), dataIndex: 'invoice_number', key: 'invoice_number', ellipsis: true },
  {
    title: t('cod.columnCodCount'),
    dataIndex: 'qty',
    key: 'qty',
    customRender: ({ text }: { text: number }) => `${(text || 0).toLocaleString()}`,
    width: 90,
  },
  {
    title: t('cod.columnCodAmount'),
    dataIndex: 'total_price',
    key: 'total_price',
    customRender: ({ text }: { text: any }) =>
      `${Number(text || 0).toLocaleString()} ${t('cod.kip')}`,
    align: 'right' as const,
  },
  {
    title: t('cod.columnReceiveDate'),
    dataIndex: 'estimate_receive_date',
    key: 'estimate_receive_date',
    customRender: ({ text }: { text: string }) =>
      text ? dayjs(text, 'DD-MM-YYYY HH:mm:ss').format('DD-MM-YYYY') : '-',
    width: 120,
  },
]);

const recentShipmentColumns = computed(() => [
  {
    title: t('cod.columnShipmentNumber'),
    dataIndex: 'shipment_number',
    key: 'shipment_number',
    ellipsis: true,
  },
  {
    title: t('parcel.columnReceiver'),
    key: 'receiver',
    customRender: ({ record }: any) => {
      const name = `${record?.receiver_customer?.name || ''} ${record?.receiver_customer?.surname || ''}`.trim();
      return name || '-';
    },
    ellipsis: true,
  },
  {
    title: t('parcel.columnFreight'),
    dataIndex: 'total_freight',
    key: 'total_freight',
    customRender: ({ text }: { text: any }) =>
      `${Number(text || 0).toLocaleString()} ${t('cod.kip')}`,
    align: 'right' as const,
  },
  {
    title: t('cod.columnShipmentDate'),
    dataIndex: 'start_date_actual',
    key: 'start_date_actual',
    width: 120,
  },
]);

const formatCurrency = (amount: number): string => {
  return `${amount.toLocaleString()} LAK`;
};
const formatNumber = (amount: number | null | undefined): string => {
  return `${amount?.toLocaleString() || 0}`;
};

const formattedStartDate = computed(() => date.value[0]?.format('YYYY-MM-DD'));
const formattedEndDate = computed(() => date.value[1]?.format('YYYY-MM-DD'));

const fetchShippingData = async () => {
  if (!formattedStartDate.value || !formattedEndDate.value) return;

  shippingLoading.value = true;
  try {
    const response = await ShippingDemandApi.getCustomerShippingDemand(
      formattedStartDate.value,
      formattedEndDate.value
    );
    shippingData.value = response.data;
  } catch (error) {
    console.error('Failed to fetch shipping data:', error);
  } finally {
    shippingLoading.value = false;
  }
};

const fetchCodPendingData = async () => {
  if (!formattedStartDate.value || !formattedEndDate.value) return;

  codLoading.value = true;
  try {
    const response = await codStore.fetchCodStatusData({
      status: "pending",
      start_date: formattedStartDate.value,
      end_date: formattedEndDate.value
    });

    const dataArray = response?.data?.data?.data || [];
    const totalPriceSum = dataArray.reduce((sum: number, item: any) => {
      return sum + parseFloat(item.total_price || 0);
    }, 0);

    sumPendingCodData.value = totalPriceSum;
    pendingCodCount.value = dataArray.length;
    pendingCodPreview.value = dataArray.slice(0, 5);
  } catch (error) {
    console.error('Failed to fetch pending COD data:', error);
  } finally {
    codLoading.value = false;
  }
};

const fetchRecentShipments = async () => {
  if (!formattedStartDate.value || !formattedEndDate.value) return;
  recentLoading.value = true;
  try {
    const response = await api.get('v1/auth/users/me/shipments/orders', {
      params: {
        start_date: formattedStartDate.value,
        end_date: formattedEndDate.value,
        use_cursor: true,
        cursor: '',
        limit: 5,
        sort_order: 'desc',
      },
    });
    recentShipments.value = (response.data?.data || []).slice(0, 5);
  } catch (error) {
    console.error('Failed to fetch recent shipments:', error);
    recentShipments.value = [];
  } finally {
    recentLoading.value = false;
  }
};

const goToPendingCod = () => {
  router.push({ name: 'cod-pending' });
};

const fetchCodSuccessData = async () => {
  if (!formattedStartDate.value || !formattedEndDate.value) return;

  try {
    const response = await codStore.fetchCodStatusData({
      status: "success",
      start_date: formattedStartDate.value,
      end_date: formattedEndDate.value
    });

    const dataArray = response?.data?.data?.data || [];
    const totalPriceSum = dataArray.reduce((sum: number, item: any) => {
      return sum + parseFloat(item.total_price || 0);
    }, 0);

    successCodData.value = totalPriceSum;
    successCodCount.value = dataArray.length;
  } catch (error) {
    console.error('Failed to fetch success COD data:', error);
  }
};

const setDateRange = (days: number) => {
  date.value = [dayjs().subtract(7, 'day'), dayjs()];
  activeButton.value = '7days';
};

const setLastMonth = () => {
  date.value = [dayjs().subtract(1, 'month'), dayjs()];
  activeButton.value = 'month';
};

const setLatest = () => {
  date.value = [dayjs().subtract(1, 'day'), dayjs()];
  activeButton.value = 'latest';
};

const handdleSearch = () => {
  fetchShippingData();
  fetchCodPendingData();
  fetchCodSuccessData();
  fetchRecentShipments();
  codStore.fetchCodData();
};

watch(date, () => {
  const now = dayjs();
  const start = date.value[0];
  const end = date.value[1];

  if (!start || !end) {
    activeButton.value = null;
    return;
  }

  const sevenDaysAgo = now.subtract(7, 'day');
  if (start.isSame(sevenDaysAgo, 'day') && end.isSame(now, 'day')) {
    activeButton.value = '7days';
    return;
  }

  const oneMonthAgo = now.subtract(1, 'month');
  if (start.isSame(oneMonthAgo, 'day') && end.isSame(now, 'day')) {
    activeButton.value = 'month';
    return;
  }

  const oneDayAgo = now.subtract(1, 'day');
  if (start.isSame(oneDayAgo, 'day') && end.isSame(now, 'day')) {
    activeButton.value = 'latest';
    return;
  }

  activeButton.value = null;
}, { deep: true });

const openCODModal = () => {
  modalStore.showModal({
    totalAmount: codStore.codSummary,
    codAmount: codStore.codSummary,
    codRate: codStore.cod_fee_percent,
    transferFee: codStore.transferFee,
    bankAccount: codStore.codList[0]?.shipment?.sender_customer?.account_number,
    bankOwner: codStore.codList[0]?.shipment?.sender_customer?.account_name,
    receiveDate: codStore.estimate_receive_date,
  });
};
const inboundParcel = () => {
  router.push({ name: "inbound-processing" });
};
const outboundParcel = () => {
  router.push({ name: "outbound-processing" });
};
const returnParcel = () => {
  router.push({ name: "pending-return" });
};

// The API's `processing` bucket still contains the parcels that already reached
// the destination branch, while the list pages (status=processing) exclude them.
// Subtract the arrived bucket so both screens report the same figures.
const netProcessing = (
  processing?: ShippingDemandStats,
  arrived?: ShippingDemandStats
): ShippingDemandStats => ({
  qty: Math.max((processing?.qty || 0) - (arrived?.qty || 0), 0),
  total_freight: Math.max(
    (processing?.total_freight || 0) - (arrived?.total_freight || 0),
    0
  ),
});

const inboundProcessing = computed(() =>
  netProcessing(
    shippingData.value?.in_bound.processing,
    shippingData.value?.in_bound.arrived_destination
  )
);

const outboundProcessing = computed(() =>
  netProcessing(
    shippingData.value?.out_bound.processing,
    shippingData.value?.out_bound.arrived_destination
  )
);

const rejectProcessing = computed(() =>
  netProcessing(
    shippingData.value?.reject.processing,
    shippingData.value?.reject.arrived_origin
  )
);

// The header count shows only the "arrived at destination branch" bucket.
const totalInbound = computed(() => shippingData.value?.in_bound.arrived_destination?.qty || 0);

const totalOutbound = computed(() => shippingData.value?.out_bound.arrived_destination?.qty || 0);

const totalReject = computed(() => shippingData.value?.reject.arrived_origin?.qty || 0);

onMounted(() => {
  fetchShippingData();
  fetchCodPendingData();
  fetchCodSuccessData();
  fetchRecentShipments();
  codStore.fetchCodData();
});
</script>

<style scoped>
.dashboard-page {
  min-height: 100%;
}
</style>
