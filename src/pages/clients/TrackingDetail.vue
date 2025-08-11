<script setup lang="ts">
import { watchEffect, computed, ref } from "vue";
import { useRoute } from "vue-router";
import { message } from "ant-design-vue";
import { useTracking } from "@/composables/useTracking";
import Breadcrumb from "@/components/breadcrumb.vue";
import {
  CopyOutlined,
  WhatsAppOutlined,
  LinkOutlined,
} from "@ant-design/icons-vue";

// Type definitions
interface TrackingEvent {
  delivery_state: number;
  date: string;
  place: string;
  message: string;
  delivery_state_name?: string;
}

interface ShipmentInfo {
  bill_number: string;
  from_branch: string;
  from_branch_code: string;
  from_branch_prefix: string;
  destination_branch: string;
  destination_branch_code: string;
  destination_branch_prefix: string;
  pickup_date: string;
  delivery_date?: string;
  parcel_category_name: string;
  sender_phone_number: string;
  sender_name: string;
  receiver_phone_number: string;
  receiver_name: string;
  total_weight: number;
  weight_unit: string;
  item_count: number;
  total_dimension_length: number;
  volume_unit: string;
  total_price: number | null;
  total_freight: number | null;
  status: string;
}

const route = useRoute();
const shipmentInfo = ref<ShipmentInfo>({} as ShipmentInfo);
const trackingEvent = ref<TrackingEvent[]>([]);

// Use the tracking composable
const { loading, fetchTracking, formatDate } = useTracking();

// Load tracking data using the composable
async function loadTrackingData(trackingNumber: string) {
  try {
    const response = await fetchTracking(trackingNumber);
    
    if (response) {
      console.log("Tracking API response:", response);
      
      // Set shipment info
      if (response.shipment_info) {
        shipmentInfo.value = response.shipment_info;
      }
      
      // Set tracking events
      if (response.tracking_events) {
        trackingEvent.value = response.tracking_events;
      }
      
      return response;
    }
  } catch (error) {
    // Error is already handled in useTracking composable
    console.error("Failed to load tracking data:", error);
  }
}

const copyToClipboard = async (value: string): Promise<void> => {
  if (!value) {
    message.warning("No value to copy");
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    message.success("Copied bill number!");
  } catch (err) {
    message.error("Failed to copy");
  }
};

watchEffect(async () => {
  const trackingNumber = route.params.trackingNumber as string;
  if (trackingNumber) {
    await loadTrackingData(trackingNumber);
  }
});

// ✅ Reverse order of tracking event (latest at the bottom)
const reversedTrackingEvent = computed((): TrackingEvent[] => {
  return trackingEvent.value.slice().reverse();
});

const copyTrackingParcel = async (billNumber: string): Promise<void> => {
  if (!billNumber) {
    message.warning("No bill number to copy");
    return;
  }
  const value = `https://halexpress.la/parcel/${billNumber}`;
  try {
    await navigator.clipboard.writeText(value);
    message.success(" Copied link!");
  } catch (err) {
    message.error("Failed to copy");
  }
};

// ✅ Get latest index based on highest delivery_state (in reversed order)
const latestIndex = computed((): number => {
  const reversed = trackingEvent.value.slice().reverse();
  if (reversed.length === 0) return 0;
  
  return reversed.reduce((maxIndex, item, index) => {
    return item.delivery_state > reversed[maxIndex].delivery_state
      ? index
      : maxIndex;
  }, 0);
});
</script>

<template>
  <div class="!bg-white fixed top-20 left-0 right-0 w-full z-20">
    <!-- Breadcrumb Component -->
    <div class="flex items-center h-8 mx-auto max-w-3xl">
      <Breadcrumb />
    </div>
  </div>
  <div class="px-3 pb-4 pt-8">
    <!-- Header Section -->
    <div class="flex mb-2">
      <!-- Billing Information -->
      <div class="w-full p-4 max-w-3xl mx-auto bg-white rounded-2xl">
        <!-- Header Section -->
        <div class="flex justify-between items-center pb-3">
          <div class="flex items-center gap-2">
            <div>
              <h3 class="font-semibold text-gray-800">
                ສາຂາ{{ shipmentInfo.from_branch }} -
                <span class="text-green-600">{{ shipmentInfo.status || 'ຈັດສົ່ງສໍາເລັດ' }}</span>
              </h3>
              <p class="text-xs text-gray-500">
                ສໍາເລັດການຮັບຝາກ ຂອບໃຈທີ່ໃຊ້ບໍລິການ
              </p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-xs text-gray-500">ວັນທີສົ່ງບິນ</p>
            <p class="font-semibold text-gray-800">
              {{ formatDate(shipmentInfo.pickup_date) }}
            </p>
          </div>
        </div>
        <div class="dashed-line"></div>
        <!-- Tracking Info -->
        <div class="my-4">
          <div class="flex items-center mb-2 justify-between">
            <div class="flex items-center">
              <div class="w-8 h-8 flex items-center justify-center">
                <img src="/icons/box_parcel.svg" class="w-6 h-6" />
              </div>
              <span class="text-sm text-gray-800">{{
                shipmentInfo.parcel_category_name
              }}</span>
            </div>

            <div class="flex items-center gap-2">
              <p class="text-sm text-gray-800">
                {{ shipmentInfo.bill_number }}
              </p>

              <CopyOutlined
                class="!text-red-500 text-lg cursor-pointer"
                @click="copyToClipboard(shipmentInfo.bill_number)"
              />
            </div>
          </div>
        </div>

        <div class="flex items-center mb-2">
          <div>
            <span class="font-semibold text-gray-700">
              {{ shipmentInfo.from_branch_code
              }}{{ shipmentInfo.from_branch_prefix }}-{{
                shipmentInfo.from_branch
              }}
            </span>
          </div>
          <div
            class="w-4 h-4 rounded-full bg-white !border-5 !border-orange-500 ml-2"
          ></div>
          <div class="flex-1 h-0.5 bg-gray-200 rounded-full relative">
            <div
              class="h-0.5 bg-red-400 rounded-full absolute top-0 left-0"
              :style="{ width: 100 + '%' }"
            ></div>
            <!-- Car icon -->
            <svg
              width="26"
              height="20"
              viewBox="0 0 33 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              class="absolute -top-4"
              :style="{ left: `calc(50% - 16px)` }"
            >
              <circle cx="24.0382" cy="21.3337" r="2.66667" fill="#262626" />
              <circle cx="7.37175" cy="21.3337" r="2.66667" fill="#262626" />
              <path
                d="M16.0381 0C18.9835 2.6843e-06 21.3709 2.38764 21.3711 5.33301V21.333H5.37109C2.42573 21.3328 0.0380862 18.9454 0.0380859 16L0.0380859 5.33301C0.0382646 2.38775 2.42584 0.000176276 5.37109 0L16.0381 0ZM26.1631 5.66699C27.3367 5.66705 28.435 6.24628 29.0977 7.21484L31.751 11.0918C32.1555 11.6831 32.372 12.3832 32.3721 13.0996V18.667C32.3719 20.1395 31.1777 21.333 29.7051 21.333H21.3721V5.66699H26.1631Z"
                fill="url(#paint0_radial_189_121)"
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
                  id="paint0_radial_189_121"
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
            <span class="font-semibold text-gray-700 justify-end items-end">
              {{ shipmentInfo.destination_branch_code
              }}{{ shipmentInfo.destination_branch_prefix }}-{{
                shipmentInfo.destination_branch
              }}
            </span>
          </div>
        </div>

        <div class="flex justify-end py-2">
          <!-- <a @click="saveBill" target="_blank" rel="noopener" class="!mr-3">
          <SaveOutlined class="text-2xl !text-gray-600" />
        </a> -->
          <a
            @click="copyTrackingParcel(shipmentInfo.bill_number)"
            target="_blank"
            rel="noopener"
            class="!mr-3"
          >
            <LinkOutlined class="text-2xl !text-blue-600" />
          </a>
          <a
            :href="`https://wa.me/+856020${shipmentInfo.receiver_phone_number}`"
            target="_blank"
            rel="noopener"
          >
            <WhatsAppOutlined class="text-2xl !text-green-600" />
          </a>
        </div>

        <!-- Sender/Receiver Info -->

        <div class="my-4 py-3">
          <div class="flex justify-between">
            <div class="w-1/2 text-left">
              <p class="text-gray-500 text-sm pb-2">ຜູ້ຝາກ:</p>
              <p class="font-semibold text-black">
                {{ shipmentInfo.sender_phone_number }} -
                {{ shipmentInfo.sender_name }}
              </p>
            </div>
            <div class="w-1/2 text-right">
              <p class="text-gray-500 text-sm pb-2">ຜູ້ຮັບ:</p>
              <p class="font-semibold text-black">
                {{ shipmentInfo.receiver_phone_number }} -
                {{ shipmentInfo.receiver_name }}
              </p>
            </div>
          </div>
        </div>

        <div class="dashed-line"></div>
        <!-- Parcel Details -->
        <div class="my-4">
          <div class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-500">ນ້ຳໜັກ</span>
              <span class="font-semibold">
                {{ shipmentInfo.total_weight }}
                {{ shipmentInfo.weight_unit }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">ຈຳນວນ</span>
              <span class="font-semibold">
                {{ shipmentInfo.item_count }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">ຂະໜາດ</span>
              <span class="font-semibold">
                {{ shipmentInfo.total_dimension_length }}
                {{ shipmentInfo.volume_unit }}</span
              >
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">COD</span>
              <span class="font-semibold">
                {{
                  shipmentInfo.total_price != null
                    ? shipmentInfo.total_price.toLocaleString()
                    : "-"
                }}
                LAK</span
              >
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">ຄ່າຂົນສົ່ງ</span>
              <span class="font-semibold">
                {{
                  shipmentInfo.total_freight != null
                    ? shipmentInfo.total_freight.toLocaleString()
                    : "-"
                }}
                LAK</span
              >
            </div>
            <div
              class="flex justify-between font-semibold text-gray-700 bg-gray-100 mb-2 p-3 rounded text-center"
            >
              <span class="text-gray-500">ຍອດທີ່ຕ້ອງຈ່າຍ</span>
              <span class="font-semibold text-red-500">
                {{
                  (
                    (shipmentInfo.total_freight != null
                      ? shipmentInfo.total_freight
                      : 0) +
                    (shipmentInfo.total_price != null
                      ? shipmentInfo.total_price
                      : 0)
                  ).toLocaleString() || "-"
                }}
                LAK
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tracking Timeline -->
    <div class="flex mt-3">
      <div class="p-4 bg-white w-full max-w-3xl mx-auto rounded-2xl">
        <h4 class="text-md font-semibold !mb-6">ການເຄື່ອນໄຫວຂອງພັດສະດຸ</h4>
        <!-- Tracking Timeline -->
        <a-timeline mode="left">
          <a-timeline-item
            v-for="(item, index) in reversedTrackingEvent"
            :key="index"
            :color="index === latestIndex ? 'green' : 'gray'"
            class="!flex !gap-4"
          >
            <div class="!flex !flex-col !items-start min-w-[120px]">
              <!-- Move Date and Time to Left -->
              <span class="text-sm font-semibold text-gray-800">{{
                item.date
              }}</span>
            </div>

            <div>
              <div class="font-semibold text-gray-800">
                {{ item.place }}
                <span v-if="index === latestIndex" class="ml-1 text-green-500"
                  >●</span
                >
              </div>
              <div class="text-sm text-gray-600">
                {{ item.message }}
              </div>
            </div>
          </a-timeline-item>
        </a-timeline>
      </div>
    </div>
  </div>
</template>
<style scoped>
.bill-capture * {
  color: #222 !important;
  background: #fff !important;
  border-color: #ccc !important;
}
/* Timeline item alignment */
.a-timeline-item {
  padding-left: 10px !important;
}

/* Adjust the spacing and alignment of the circle and text */
.a-timeline-item-head-green {
  background-color: #10b981 !important;
}

.a-timeline-item-head-gray {
  background-color: #d1d5db !important;
}
</style>
