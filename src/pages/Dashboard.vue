<template>
  
      <!-- Hero Section -->
      <div class="relative w-full overflow-hidden">
      <div class="w-full h-32 md:h-36 lg:h-66 xl:h-72 !bg-gray-500">
     <img :src="cover" alt="Dashboard Banner" class="w-full h-full object-cover object-center"/>
      </div>
      </div>

    <div class="bg-gray-100 dashboard-container">
      <!-- Filters & Date Range -->
      <div class="flex flex-wrap items-center !mt-4 p-4 rounded-lg justify-end">
        <!-- Buttons and Date Picker aligned to the end -->
        <div class="flex gap-2 ml-auto">
          <p class="text-gray-600 !my-auto text-lg mr-4">{{ t('dashboard.statisticsSummary') }}</p>
          <a-button
            type="default"
            :class="activeButton === 'month' ? '!bg-red-500 !text-white rounded-md px-4 py-2' : '!bg-gray-200 !text-black rounded-md px-4 py-2'"
            @click="setLastMonth()">
            {{ t('dashboard.monthBtn') }}
          </a-button>
          <a-button
            type="default"
            :class="activeButton === '7days' ? '!bg-red-500 !text-white rounded-md px-4 py-2' : '!bg-gray-200 !text-black rounded-md px-4 py-2'"
            @click="setDateRange(7)">
            {{ t('dashboard.weekBtn') }}
          </a-button>
          <a-button
            type="default"
            :class="activeButton === 'latest' ? '!bg-red-500 !text-white rounded-md px-4 py-2' : '!bg-gray-200 !text-black rounded-md px-4 py-2'"
            @click="setLatest()">
            {{ t('dashboard.latestBtn') }}
          </a-button>
          <a-range-picker v-model:value="date" format="DD-MM-YYYY" class="w-72"/>
              <a-button
            type="primary"
            class="search-button !text-white !mr-4 !bg-blue-500"
            @click="handdleSearch"
          >
            {{ t('common.search') }}
          </a-button>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 lg:grid-cols-3 !mt-2">
        <a-card class="p-4" :loading="shippingLoading">
          <template #title>
            <div class="flex justify-between items-center">
              <span class="font-semibold text-lg">{{ t('sidebar.inbound') }} <a-spin v-if="shippingLoading" size="small" /><span v-else class="text-red-600">({{ formatNumber(totalInbound) || 0}}) </span></span>
              <a @click="inboundParcel" class="text-red-500 text-sm">
                 <EyeOutlined />
              </a>
            </div>
          </template>
          <div class="flex justify-between text-md">
            <div>
              <p class="text-gray-600">{{ t('dashboard.statShipping') }}</p>
              <p class=" font-bold text-base sm:text-small md:text-small lg:text-lg">{{ formatNumber(shippingData?.in_bound.processing.qty) || 0 }}</p>
              <p class="text-xs text-red-600 pt-1">{{ formatCurrency(shippingData?.in_bound.processing.total_freight || 0) }}</p>
            </div>
            <div>
              <p class="text-gray-600">{{ t('dashboard.statArrivedDest') }}</p>
              <p class="font-bold text-base sm:text-small md:text-small lg:text-lg">{{ formatNumber(shippingData?.in_bound.arrived_destination.qty) || 0 }}</p>
              <p class="text-xs text-red-600 pt-1">{{ formatCurrency(shippingData?.in_bound.arrived_destination.total_freight || 0) }}</p>
            </div>
            <div>
              <p class="text-gray-600">{{ t('dashboard.statDelivered') }}</p>
              <p class="font-bold text-base sm:text-small md:text-small lg:text-lg">{{ formatNumber(shippingData?.in_bound.success.qty) || 0 }}</p>
              <p class="text-xs text-red-600 pt-1">{{ formatCurrency(shippingData?.in_bound.success.total_freight || 0) }}</p>
            </div>
          </div>
        </a-card>

        <a-card class="p-4" :loading="shippingLoading">
          <template #title>
            <div class="flex justify-between items-center">
              <span class="font-semibold text-lg">{{ t('sidebar.outbound') }} <a-spin v-if="shippingLoading" size="small" /><span v-else class="text-red-600">({{ formatNumber(totalOutbound) || 0}}) </span></span>
              <a @click="outboundParcel" class="text-red-500 text-sm">
                 <EyeOutlined />
              </a>

            </div>
          </template>
          <div class="flex justify-between text-md">
            <div>
              <p class="text-gray-600">{{ t('dashboard.statShipping') }}</p>
              <p class=" font-bold text-base sm:text-small md:text-small lg:text-lg">{{ formatNumber(shippingData?.out_bound.processing.qty) || 0 }}</p>
              <p class="text-xs text-red-600 pt-1">{{ formatCurrency(shippingData?.out_bound.processing.total_freight || 0) }}</p>
            </div>
            <div>
              <p class="text-gray-600">{{ t('dashboard.statArrivedDest') }}</p>
              <p class="font-bold text-base sm:text-small md:text-small lg:text-lg">{{ formatNumber(shippingData?.out_bound.arrived_destination.qty) || 0 }}</p>
              <p class="text-xs text-red-600 pt-1">{{ formatCurrency(shippingData?.out_bound.arrived_destination.total_freight || 0) }}</p>
            </div>
            <div>
              <p class="text-gray-600">{{ t('dashboard.statDelivered') }}</p>
              <p class="font-bold text-base sm:text-small md:text-small lg:text-lg">{{ formatNumber(shippingData?.out_bound.success.qty) || 0 }}</p>
              <p class="text-xs text-red-600 pt-1">{{ formatCurrency(shippingData?.out_bound.success.total_freight || 0) }}</p>
            </div>
          </div>
        </a-card>
         <a-card class="p-4" :loading="shippingLoading">
          <template #title>
            <div class="flex justify-between items-center">
                   <div>
              <span class="font-semibold text-lg">{{ t('sidebar.returns') }} <a-spin v-if="shippingLoading" size="small" /><span v-else class="text-red-600">({{formatNumber(totalReject) || 0}}) </span></span>
                   </div>
              <a @click="returnParcel" class="text-red-500 text-lg flex items-center gap-1">
                <EyeOutlined />
              </a>
            </div>
          </template>
          <div class="flex justify-between text-md">
            <div>
              <p class="text-gray-600">{{ t('dashboard.statShipping') }}</p>
              <p class="text-base sm:text-small md:text-small lg:text-lg">{{ formatNumber(shippingData?.reject.processing.qty) || 0 }}</p>
              <p class="text-xs text-red-600 pt-1">{{ formatCurrency(shippingData?.reject.processing.total_freight || 0) }}</p>
            </div>
            <div>
              <p class="text-gray-600">{{ t('dashboard.statArrivedOrigin') }}</p>
              <p class="font-bold text-base sm:text-small md:text-small lg:text-lg">{{ formatNumber(shippingData?.reject.arrived_origin.qty) || 0 }}</p>
              <p class="text-xs text-red-600 pt-1">{{ formatCurrency(shippingData?.reject.arrived_origin.total_freight || 0) }}</p>
            </div>
            <div>
              <p class="text-gray-600">{{ t('dashboard.statReturnedSuccess') }}</p>
              <p class="font-bold text-base sm:text-small md:text-small lg:text-lg">{{ formatNumber(shippingData?.reject.success.qty) || 0 }}</p>
              <p class="text-xs text-red-600 pt-1">{{ formatCurrency(shippingData?.reject.success.total_freight || 0) }}</p>
            </div>
          </div>
        </a-card>

      </div>

      <!-- COD Section -->
      <a-card class="!mt-2 p-6" :loading="codLoading">
        <span class="font-semibold text-lg">{{ t('dashboard.codSummaryTitle') }}</span>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div>
            <p class="text-gray-600">{{ t('dashboard.codPendingConfirmation') }}</p>
            <p class="text-red-600 text-base sm:text-lg md:text-xl lg:text-xl font-bold py-2">{{formatCurrency(codStore.codSummary) || 0}}</p>
          </div>
          <div>
            <p class="text-gray-600">{{ t('dashboard.codPendingTransfer') }}</p>
            <p class="text-black text-base sm:text-lg md:text-xl lg:text-xl font-bold py-2">{{formatCurrency(sumPendingCodData) || 0}}</p>
            <p class="text-xs text-gray-500">{{pendingCodCount}} {{ t('dashboard.invoices') }}</p>
          </div>
          <div>
            <p class="text-green-600">{{ t('dashboard.codTransferred') }}</p>
            <p class="text-green-600 text-base sm:text-lg md:text-xl lg:text-xl font-bold py-2">{{formatCurrency(successCodData) || 0}}</p>
            <p class="text-xs text-gray-500">{{successCodCount}} {{ t('dashboard.invoices') }}</p>
          </div>
        </div>
        <!-- <div class="divider !mt-2"></div>
        <a-button type="primary" class="primary-button !mt-6 px-6 py-3 text-lg rounded-md !h-10 " :class="{ 'btn-disabled': codStore.codSummary <= 0 }" @click="openCODModal" :disabled="codStore.codSummary <= 0">ຢືນຢັນຮັບຍອດເງິນ COD</a-button> -->
      </a-card>
    </div>

</template>

<script setup lang="ts">
import {onMounted, ref, watch, computed} from 'vue';
import { useI18n } from "vue-i18n";
import dayjs, { type Dayjs } from 'dayjs';
import { useModalStore } from "@/stores/useModalStore";
import { EyeOutlined } from '@ant-design/icons-vue';
import { useSeo, pageSeoConfig } from '@/composables/useSeo';
type RangeValue = [Dayjs, Dayjs];
import cover from "@/assets/images/dashboard-cover.png";
import {useRouter} from "vue-router";
import { useCodStore } from '@/stores/cod/codStore';
import { ShippingDemandApi, type ShippingDemandData } from '@/api/shippingDemandApi';
import box_fill from "@/assets/icons/box-fill.svg";

const { t } = useI18n();

// SEO Configuration for Dashboard page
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

// Format currency helper function
const formatCurrency = (amount: number): string => {
  return `${amount.toLocaleString()} LAK`;
};
const formatNumber = (amount: number | null | undefined): string => {
  return `${amount?.toLocaleString() || 0}`;
};

// Computed formatted dates
const formattedStartDate = computed(() => date.value[0]?.format('YYYY-MM-DD'));
const formattedEndDate = computed(() => date.value[1]?.format('YYYY-MM-DD'));

// Fetch shipping demand data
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

    // Calculate sum of total_price and count invoices from data array
    const dataArray = response?.data?.data?.data || [];
    const totalPriceSum = dataArray.reduce((sum: number, item: any) => {
      return sum + parseFloat(item.total_price || 0);
    }, 0);

    sumPendingCodData.value = totalPriceSum;
    pendingCodCount.value = dataArray.length;
  } catch (error) {
    console.error('Failed to fetch pending COD data:', error);
  } finally {
    codLoading.value = false;
  }
};

const fetchCodSuccessData = async () => {
  if (!formattedStartDate.value || !formattedEndDate.value) return;

  try {
    const response = await codStore.fetchCodStatusData({
      status: "success",
      start_date: formattedStartDate.value,
      end_date: formattedEndDate.value
    });

    // Calculate sum of total_price and count invoices from data array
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

// Quick date range setters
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
  codStore.fetchCodData();
};

// Watch for manual date picker changes to clear active button
watch(date, () => {
  // Check if the current date matches any preset range
  const now = dayjs();
  const start = date.value[0];
  const end = date.value[1];

  if (!start || !end) {
    activeButton.value = null;
    return;
  }

  // Check if it matches 7 days
  const sevenDaysAgo = now.subtract(7, 'day');
  if (start.isSame(sevenDaysAgo, 'day') && end.isSame(now, 'day')) {
    activeButton.value = '7days';
    return;
  }

  // Check if it matches 1 month
  const oneMonthAgo = now.subtract(1, 'month');
  if (start.isSame(oneMonthAgo, 'day') && end.isSame(now, 'day')) {
    activeButton.value = 'month';
    return;
  }

  // Check if it matches latest (1 day)
  const oneDayAgo = now.subtract(1, 'day');
  if (start.isSame(oneDayAgo, 'day') && end.isSame(now, 'day')) {
    activeButton.value = 'latest';
    return;
  }

  // Custom range - no button should be active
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
  router.push({
    name: "inbound-processing",
  });
};
const outboundParcel = () => {
  router.push({
    name: "outbound-processing",
  });
};
const returnParcel = () => {
  router.push({
    name: "pending-return",
  });
};

const totalInbound = computed(() => {
  const inb = shippingData.value?.in_bound;
  if (!inb) return 0;
  return (
    (inb.processing?.qty || 0) +
    (inb.arrived_destination?.qty || 0) +
    (inb.success?.qty || 0)
  );
});

const totalOutbound = computed(() => {
  const outb = shippingData.value?.out_bound;
  if (!outb) return 0;
  return (
    (outb.processing?.qty || 0) +
    (outb.arrived_destination?.qty || 0) +
    (outb.success?.qty || 0)
  );
});

const totalReject = computed(() => {
  const rej = shippingData.value?.reject;
  if (!rej) return 0;
  return (
    (rej.processing?.qty || 0) +
    (rej.arrived_origin?.qty || 0) +
    (rej.success?.qty || 0)
  );
});

onMounted(() => {
  fetchShippingData();
  fetchCodPendingData();
  fetchCodSuccessData();
  codStore.fetchCodData();
});
</script>

<style scoped>
.divider {
  width: 100%;
  height: 1px;
  background-color:#EFEFEF;
}
.a-btn[disabled] {
  background-color: #ccc !important; /* Gray background */
  color: #666 !important; /* Gray text */
  cursor: not-allowed !important; /* Not-allowed cursor */
  border-color: #ccc !important; /* Gray border */
}
</style>
