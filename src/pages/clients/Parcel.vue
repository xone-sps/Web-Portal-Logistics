<script lang="ts" setup>
import { ref, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter, useRoute } from "vue-router";
import { useTracking } from "@/composables/useTracking";
import { useSeo, pageSeoConfig } from '@/composables/useSeo';
import { useUserStore } from "@/stores/useUserStore";
import { useDevToolsProtection } from "@/composables/useDevToolsProtection";
import { debounce } from "lodash";
import {
  UnorderedListOutlined,
  CloseCircleFilled,
} from "@ant-design/icons-vue";
import Breadcrumb from "@/components/breadcrumb.vue";

// SEO Configuration for Parcel tracking page
useSeo(pageSeoConfig.parcel);

// Enable DevTools protection
useDevToolsProtection();

// Get user store for phone number check
const userStore = useUserStore();

interface Parcel {
  status: string;
  statusColor: string;
  statusText: string;
  date: string;
  code: string;
  originalCode: string; // Original bill number for navigation
  name: string;
  from: string;
  to: string;
  cod: number | null;
  codColor: string;
  icon: string;
  progress: number;
  latestEvent: string; // Latest tracking event description
  latestEventBranch: string; // Latest tracking event branch/location
}

const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const trackingNumber = ref("");
const parcels = ref<Parcel[]>([]);

// Use the tracking composable
const {
  loading,
  fetchTracking,
  getStatusColor: getComposableStatusColor,
  getStatusText: getComposableStatusText,
  getProgressFromState: getComposableProgress,
  formatDate: composableFormatDate
} = useTracking();

// Get user phone number (check multiple field names)
const getUserPhone = (): string => {
  const user = userStore.user as any;
  if (!user) return "";
  return user.userTel || user.phone || user.tel || "";
};

// Check if should show full data (has shipment_pay_type AND phone matches)
const shouldShowFullData = (shipment: any): boolean => {
  const hasPayType = shipment.shipment_pay_type !== undefined;
  const userPhone = getUserPhone();
  const senderPhone = shipment.sender_phone_number || "";
  const receiverPhone = shipment.receiver_phone_number || "";
  const phoneMatches = userPhone === senderPhone || userPhone === receiverPhone;
  return hasPayType && phoneMatches;
};

// Mask bill number (hide last 4 characters)
const maskBillNumber = (billNumber: string): string => {
  if (!billNumber) return "";
  if (billNumber.length > 4) {
    return billNumber.slice(0, -4) + "****";
  }
  return "****";
};

// Search for tracking data using the composable
async function onSearch() {
  if (!trackingNumber.value.trim()) {
    return;
  }

  try {
    const result = await fetchTracking(trackingNumber.value.trim());
    if (result) {
      transformAndDisplayData(result);
    } else {
      parcels.value = [];
    }
  } catch (error) {
    console.error("Search error:", error);
    // Error is already handled in useTracking composable
    parcels.value = [];
  }
}

// Helper function to transform a single shipment
function transformShipment(shipment: any, trackingEvents: any[]): Parcel {
  const lastEvent = trackingEvents?.[trackingEvents.length - 1];
  const currentDeliveryState = lastEvent?.delivery_state || lastEvent?.delivery_state_name || shipment.status;
  const showFull = shouldShowFullData(shipment);
  const displayCode = showFull ? shipment.bill_number : maskBillNumber(shipment.bill_number);

  // Get latest event description from tracking events
  const latestEventDescription = lastEvent?.message || lastEvent?.description || lastEvent?.delivery_state_name || getComposableStatusText(currentDeliveryState);

  // Get latest event branch/location
  const latestEventBranchName = lastEvent?.branch_name || lastEvent?.place || lastEvent?.location || "";

  return {
    status: getComposableStatusText(currentDeliveryState),
    statusColor: getComposableStatusColor(currentDeliveryState),
    statusText: getComposableStatusText(currentDeliveryState),
    date: composableFormatDate(lastEvent?.date || shipment.pickup_date),
    code: displayCode,
    originalCode: shipment.bill_number,
    name: shipment.parcel_name || shipment.parcel_category_name || t("parcel.breadcrumbParcel"),
    from: `${shipment.from_branch_prefix || ''} - ${shipment.from_branch}`.trim(),
    to: `${shipment.destination_branch_prefix || ''} - ${shipment.destination_branch}`.trim(),
    cod: shipment.shipment_pay_type === 'destination_freight_fees'
      ? `COD ${shipment.total_price?.toLocaleString()} ${shipment.freight_currency?.toUpperCase()}`
      : null,
    codColor: "text-red-500",
    icon: "/icons/box_parcel.svg",
    progress: getComposableProgress(currentDeliveryState),
    latestEvent: latestEventDescription,
    latestEventBranch: latestEventBranchName
  };
}

// Transform API data to display format
function transformAndDisplayData(apiData: any) {
  const transformedData: Parcel[] = [];

  // Handle phone search response (array of parcels)
  if (apiData.phone_search && apiData.results) {
    apiData.results.forEach((item: any) => {
      if (item.shipment_info) {
        transformedData.push(transformShipment(item.shipment_info, item.tracking_events));
      }
    });
  }
  // Handle single tracking response
  else if (apiData.shipment_info) {
    transformedData.push(transformShipment(apiData.shipment_info, apiData.tracking_events));
  }
  // Fallback - no data found
  else {
    // Don't push fallback data, just leave empty
  }

  parcels.value = transformedData;
}

const parcelDetail = (parcel: Parcel) => {
  // Store original bill number in sessionStorage before navigation
  sessionStorage.setItem("originalBillNumber", parcel.originalCode);

  router.push({
    name: "parcelDetail",
    params: { trackingNumber: parcel.originalCode },
  });
};

// Handle incoming data from SearchTracking page
onMounted(async () => {
  // Check if we have search query and data from navigation
  const searchQuery = route.query.search as string;
  const searchData = route.query.data as string;
  console.log(transformShipment, "transformShipment function") // Debug log to check if function is defined;

  if (searchQuery) {
    trackingNumber.value = searchQuery;
    // If we have a search query but no data, fetch it
    if (!searchData) {
      try {
        const result = await fetchTracking(searchQuery);
        if (result) {
          transformAndDisplayData(result);
        }
      } catch (error) {
        loadDefaultData();
      }
    }
  }

  if (searchData) {
    try {
      const parsedData = JSON.parse(searchData);
      transformAndDisplayData(parsedData);
    } catch (error) {
      loadDefaultData();
    }
  } else if (!searchQuery) {
    // Load default/demo data if no search data or query provided
    loadDefaultData();
  }
});

// Load default demo data
function loadDefaultData() {
  parcels.value = [
  ];
}

// Debounced auto-search function (500ms delay)
const debouncedSearch = debounce(async () => {
  // Skip if already loading to prevent duplicate requests
  if (loading.value) return;

  if (trackingNumber.value.trim().length >= 8) {
    await onSearch();
  }
}, 600);

// Watch trackingNumber for auto-search (triggers when 8+ characters)
watch(trackingNumber, (newVal) => {
  const trimmed = newVal.trim();

  // Cancel pending search if input is cleared or too short
  if (trimmed.length < 8) {
    debouncedSearch.cancel();
    return;
  }

  // Skip if already loading
  if (loading.value) return;

  debouncedSearch();
});
</script>

<template>
     <div class="!bg-white fixed lg:top-[94px] md:top-[94px] top-[70px] left-0 right-0 w-full z-50">
        <div class="flex items-center h-10 mx-auto max-w-3xl">
            <Breadcrumb />
        </div>
    </div>
  <div class="w-full flex flex-col items-center justify-center px-4 sm:px-6 md:px-8 lg:px-4 py-4 sm:py-2 md:py-6 lg:py-4 lg:pt-38 md:pt-36 sm:pt-16 pt-30">
    <div class="text-center mb-6">
      <h2 class="lg:text-3xl md:text-2xl sm:text-xl font-bold text-[#E60012] mb-2">
        {{ t('home.hero.title') }}
      </h2>
      <p class="lg:text-lg md:text-2xl sm:text-xl text-gray-700 py-2">{{ t('home.hero.subtitle') }}</p>
    </div>
    <div class="w-full max-w-3xl relative">
      <input
        v-model="trackingNumber"
        type="text"
        :placeholder="t('home.search.placeholder')"
        class="w-full h-14 px-6 pr-36 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#E60012] text-base bg-white shadow"
        @keyup.enter="onSearch"
      />
      <!-- Close icon: set right-24 to place it before the button -->
      <CloseCircleFilled
        v-if="trackingNumber"
        class="absolute top-1/2 transform -translate-y-1/2 right-36 h-10 w-10 flex items-center justify-center !text-gray-400 text-xl cursor-pointer"
        style="display: flex !important;"
        @click="trackingNumber = ''"
      />
      <button
        @click="onSearch"
        :disabled="loading"
        class="absolute top-2 right-3 h-10 px-6 rounded-xl bg-[#E60012] !text-white shadow hover:bg-[#c2000f] transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span v-if="loading" class="flex items-center">
          <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ t('home.search.loading') }}
        </span>
        <span v-else>{{ t('parcel.search') }}</span>
      </button>
    </div>
  </div>

  <!-- List Tracking -->
  <div class="w-full flex flex-col items-center mt-4 px-4 sm:px-6 md:px-8 lg:px-4 pb-6">
    <div class="w-full max-w-3xl">
      <div class="flex items-center justify-between mb-2">
        <div class="text-gray-500 text-sm">
          {{ t('parcel.foundItems', { count: parcels.length }) }}
        </div>
        <button
          class="flex items-center !px-3 !py-2 rounded-full !border-1 !border-red-500 text-gray-600 text-xs cursor-pointer"
        >
          <UnorderedListOutlined class="!text-red-500 text-xl" />
          <span class="!ml-1">{{ t('parcel.total') }}</span>
        </button>
      </div>
      <a-card
        v-for="(parcel, idx) in parcels"
        @click="parcelDetail(parcel)"
        :key="idx"
        class="bg-white !rounded-2xl !mb-2 cursor-pointer"
      >
        <!-- <div class="flex items-center justify-between">
          <div
            :class="[
              'px-4 py-2 rounded-full text-xs font-semibold',
              parcel.statusColor,
            ]"
          >
            {{ parcel.status }}
          </div>

          <div class="flex items-center">
            <div class="w-8 h-8 flex items-center justify-center">
              <svg
                class="w-5 h-5 text-red-400 mx-2"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="2"
                  fill="none"
                />
                <path
                  d="M12 8v4l3 3"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <span class="text-sm text-gray-800">{{ parcel.date }}</span>
          </div>
        </div> -->

        <div class="flex items-center mb-2 justify-between">
          <div class="flex items-center">
            <div class="w-8 h-8 flex items-center justify-center">
              <img :src="parcel.icon" class="w-6 h-6" />
            </div>
            <span class="text-sm text-gray-800">{{ parcel.name }}</span>
          </div>
          <div>
            <p class="text-sm text-gray-800">{{ parcel.code }}</p>
          </div>
        </div>

        <!-- From origin to destination -->
        <div class="flex items-center mb-2">
          <div>
            <span class="font-semibold text-gray-700">{{ parcel.from }}</span>
          </div>
          <div
            class="w-4 h-4 rounded-full bg-white !border-5 !border-orange-500 ml-2"
          ></div>
          <div class="flex-1 h-0.5 bg-gray-200 rounded-full relative">
            <div
              class="h-0.5 bg-red-400 rounded-full absolute top-0 left-0"
              :style="{ width: parcel.progress + '%' }"
            ></div>
            <!-- Car icon -->
            <svg
              width="26"
              height="20"
              viewBox="0 0 33 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              class="absolute -top-4"
              :style="{ left: `calc(${parcel.progress}% - 16px)` }"
            >
              <circle cx="24.0382" cy="21.3337" r="2.66667" fill="#262626" />
              <circle cx="7.37175" cy="21.3337" r="2.66667" fill="#262626" />
              <path
                d="M16.0381 0C18.9835 2.6843e-06 21.3709 2.38764 21.3711 5.33301V21.333H5.37109C2.42573 21.3328 0.0380862 18.9454 0.0380859 16L0.0380859 5.33301C0.0382646 2.38775 2.42584 0.000176276 5.37109 0L16.0381 0ZM26.1631 5.66699C27.3367 5.66705 28.435 6.24628 29.0977 7.21484L31.751 11.0918C32.1555 11.6831 32.372 12.3832 32.3721 13.0996V18.667C32.3719 20.1395 31.1777 21.333 29.7051 21.333H21.3721V5.66699H26.1631Z"
                :fill="`url(#paint0_radial_189_121_${idx})`"
              />
              <path
                d="M26.0276 7.11084H23.7605C23.2696 7.11084 22.8716 7.50881 22.8716 7.99973V12.4442C22.8716 12.9351 23.2696 13.3331 23.7605 13.3331H29.0938C29.5847 13.3331 29.9827 12.9351 29.9827 12.4442V11.6926C29.9827 11.5442 29.9455 11.3981 29.8746 11.2677L28.3699 8.5028C27.9029 7.64486 27.0043 7.11084 26.0276 7.11084Z"
                fill="white"
                fill-opacity="0.81"
              />
              <!-- Brand logo image -->
              <image
                href="/icons/logo.png"
                x="8"
                y="6"
                height="10"
                width="10"
              />
              <defs>
                <radialGradient
                  :id="`paint0_radial_189_121_${idx}`"
                  cx="0"
                  cy="0"
                  r="1"
                  gradientUnits="userSpaceOnUse"
                  gradientTransform="translate(-0.239696 2.85063e-06) scale(31.5562 47.8257)"
                >
                  <stop stop-color="#FF787E" />
                  <stop offset="1" stop-color="#BF0009" />
                </radialGradient>
              </defs>
            </svg>
          </div>
          <!-- Destinaiton icon -->
          <svg
            width="18"
            height="20"
            viewBox="0 0 23 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M11.179 23.621C10.7176 24.1263 9.92184 24.1263 9.46043 23.621L3.01474 16.5618C-2.78267 10.2126 1.72173 -7.51644e-07 10.3195 0C18.9172 7.51634e-07 23.4217 10.2124 17.6245 16.5617L11.179 23.621Z"
              fill="#E00C16"
            />
            <path
              d="M15.0367 9.62893C15.0367 12.1992 12.9531 14.2828 10.3828 14.2828C7.81255 14.2828 5.72894 12.1992 5.72894 9.62893C5.72894 7.05867 7.81255 4.97506 10.3828 4.97506C12.9531 4.97506 15.0367 7.05867 15.0367 9.62893Z"
              fill="white"
            />
          </svg>
          <div class="ml-2">
            <span class="font-semibold text-gray-700 justify-end items-end">{{
              parcel.to
            }}</span>
          </div>
        </div>

        <div class="dashed-line" v-if="parcel.cod > 0"></div>

        <div class="flex items-center justify-between" v-if="parcel.cod > 0">
          <div :class="['text-xs font-semibold', parcel.codColor]">
            {{ parcel.cod }}
          </div>
          <div
            class="text-xs text-green-600"
            v-if="parcel.statusText === t('parcel.statusSuccess')"
          >
            {{ t('parcel.statusSuccess') }}
          </div>
          <div
            class="text-xs text-orange-500"
            v-else-if="parcel.statusText === t('parcel.statusOnTheWay')"
          >
            {{ t('parcel.statusOnTheWay') }}
          </div>
          <div
            class="text-xs text-red-500"
            v-else-if="parcel.statusText === t('parcel.statusArrivedDest')"
          >
            {{ t('parcel.statusArrivedDest') }}
          </div>
          <div class="text-xs text-gray-400" v-else>
            {{ parcel.statusText }}
          </div>
        </div>

          <div class="dashed-line" v-if="parcel"></div>

        <div class="flex items-center justify-between" v-if="parcel?.latestEvent">
          <div class="text-xs text-gray-600">
            <span class="font-semibold">{{ t('parcel.latestMovement') }}</span> <span>{{ parcel.latestEvent }}</span>
            <!-- <span>{{ parcel.latestEventBranch }}</span> -->
            <div class="flex items-center">
            <div class="w-8 h-8 flex items-center justify-center">
              <svg
                class="w-5 h-5 text-red-400 mx-2"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="2"
                  fill="none"
                />
                <path
                  d="M12 8v4l3 3"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <span class="">{{ parcel.date }}</span>
          </div>
          </div>
        </div>

      </a-card>

    </div>
  </div>
</template>
