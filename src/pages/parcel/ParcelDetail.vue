<script setup lang="ts">
import { watchEffect, ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { message } from "ant-design-vue";
import Breadcrumb from "@/components/breadcrumb.vue";
import Barcode from "@/components/barcode.vue";
import TrackingView from "@/components/modals/TrackingView.vue";
import logo from "@/assets/images/logo.png";
import html2canvas from "html2canvas";
import {
  CopyOutlined,
  ArrowRightOutlined,
  WhatsAppOutlined,
  LinkOutlined,
  SaveOutlined,
  EyeOutlined,
} from "@ant-design/icons-vue";
import { useInboundParcelStore } from "@/stores/parcel/inboundStore";

const { t } = useI18n();

const billRef = ref<HTMLElement | null>(null);
const showTrackingDrawer = ref(false);

const inboundStore = useInboundParcelStore();
const route = useRoute();
const router = useRouter();
const copyToClipboard = async (value: string) => {
  if (!value) {
    message.warning(" No value to copy");
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    message.success(" Copied bill number!");
  } catch (err) {
    message.error(" Failed to copy");
  }
};
watchEffect(async () => {
  const trackingId = route.params.trackingId as string;
  if (trackingId) {
    await inboundStore.fetchTrackingParcel(trackingId);
  }
});
// Pay type from the API — the response may use either "paid_type" or "shipment_pay_type".
const payType = computed((): string => {
  const info = inboundStore.shipmentInfo as any;
  return info.paid_type || info.shipment_pay_type || "";
});

// Freight paid at origin: receiver does not pay freight, so it is excluded from the total.
const isOriginFreight = computed((): boolean => {
  return payType.value.startsWith("origin_freight");
});
const isDestinationFreight = computed((): boolean => {
  return payType.value.startsWith("destination_freight");
});

// Freight row label reflects where the freight is paid.
const freightLabel = computed((): string => {
  if (isOriginFreight.value) return t("parcel.freightOrigin");
  if (isDestinationFreight.value) return t("parcel.freightDestination");
  return t("parcel.columnFreight");
});

// Amount the receiver must pay: COD always, plus freight only when paid at destination.
const amountToPay = computed((): number => {
  const info = inboundStore.shipmentInfo as any;
  const price = info.total_price != null ? info.total_price : 0;
  const freight = info.total_freight != null ? info.total_freight : 0;
  return isOriginFreight.value ? price : freight + price;
});

// ✅ Reverse order of tracking event (latest at the bottom)
const reversedTrackingEvent = computed(() => {
  return inboundStore.trackingEvent.slice().reverse();
});
const trackingParcel = (billNumber: string) => {
  // Generate the route URL for parcelDetail
  const url = router.resolve({
    name: "parcelDetail",
    params: { trackingNumber: billNumber },
  }).href;
  window.open(url, "_blank");
};

const saveBill = async () => {
  if (!billRef.value) return;

  // Optional: Override problematic colors for html2canvas
  const originalColor = billRef.value.style.color;
  billRef.value.style.color = "#222"; // or your preferred color

  const canvas = await html2canvas(billRef.value, {
    backgroundColor: "#fff", // ensures white background
    useCORS: true, // if you have images from other domains
  });

  // Revert color if you changed it
  billRef.value.style.color = originalColor;

  const link = document.createElement("a");
  link.download = "bill.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
};
// ✅ Get latest index based on highest delivery_state (in reversed order)
const latestIndex = computed(() => {
  const reversed = inboundStore.trackingEvent.slice().reverse();
  return reversed.reduce((maxIndex, item, index) => {
    return item.delivery_state > reversed[maxIndex].delivery_state
      ? index
      : maxIndex;
  }, 0);
});

// Function to open tracking drawer
const openTrackingDrawer = () => {
  showTrackingDrawer.value = true;
};
</script>

<template>
  <div class="!bg-white px-6 pb-2">
    <!-- Breadcrumb Component -->
    <Breadcrumb />
  </div>
  <div class="px-3 py-2">
    <!-- Header Section -->
    <div class="flex justify-between">
      <!-- Billing Information -->
      <div class="w-1/3">
        <div ref="billRef" class="p-4 max-w-md mx-auto bg-white">
          <!-- Header Section -->
          <div class="flex justify-between items-center pb-3">
            <div class="flex items-center gap-2">
              <img :src="logo" alt="Logo" class="w-12 h-12" />
              <div>
                <h3 class="font-semibold text-gray-800">
                  {{ t('common.brandTagline') }}
                </h3>
                <p class="text-xs text-gray-500">{{ t('parcel.hotline') }}: 1419</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-xs text-gray-500">{{ t('cod.columnShipmentDate') }}</p>
              <p class="font-semibold text-gray-800">
                {{ inboundStore.shipmentInfo.pickup_date }}
              </p>
            </div>
          </div>
          <div class="dashed-line"></div>
          <!-- Tracking Info -->
          <div class="my-4">
            <div class="flex justify-between items-center">
              <span class="text-gray-500 text-sm">{{ t('cod.columnShipmentNumber') }}</span>
              <span class="font-semibold">
                {{ inboundStore.shipmentInfo.bill_number }}
              </span>
              <CopyOutlined
                class="!text-red-500 text-lg cursor-pointer"
                @click="copyToClipboard(inboundStore.shipmentInfo.bill_number)"
              />
            </div>
            <div class="flex justify-center my-2">
              <Barcode :value="inboundStore.shipmentInfo.bill_number" />
            </div>
            <div
              class="flex justify-between items-center text-gray-500 text-sm"
            >
              <span>
                {{ inboundStore.shipmentInfo.from_branch_code
                }}{{ inboundStore.shipmentInfo.from_branch_prefix }}-{{
                  inboundStore.shipmentInfo.from_branch
                }}
              </span>
              <ArrowRightOutlined class="text-gray-400" />
              <span>
                {{ inboundStore.shipmentInfo.destination_branch_code
                }}{{ inboundStore.shipmentInfo.destination_branch_prefix }}-{{
                  inboundStore.shipmentInfo.destination_branch
                }}
              </span>
            </div>
          </div>
          <div class="flex justify-end py-2">
            <a @click="openTrackingDrawer" class="!mr-3 cursor-pointer">
              <EyeOutlined
                class="text-2xl !text-blue-600"
                title="View Details"
              />
            </a>
            <!-- <a @click="saveBill" target="_blank" rel="noopener" class="!mr-3">
          <SaveOutlined class="text-2xl !text-gray-600" />
        </a> -->
            <a
              @click="trackingParcel(inboundStore.shipmentInfo.bill_number)"
              target="_blank"
              rel="noopener"
              class="!mr-3"
            >
              <LinkOutlined class="text-2xl !text-blue-600" />
            </a>
            <a
              :href="`https://wa.me/+856020${inboundStore.shipmentInfo.receiver_phone_number}`"
              target="_blank"
              rel="noopener"
            >
              <WhatsAppOutlined class="text-2xl !text-green-600" />
            </a>
          </div>
          <h4
            class="font-semibold text-gray-700 bg-gray-100 mb-2 p-3 rounded text-center"
          >
            {{ inboundStore.shipmentInfo.parcel_category_name }}
          </h4>
          <!-- Sender/Receiver Info -->
          <div class="my-4 py-3">
            <div class="flex justify-between">
              <div>
                <p class="text-gray-500 text-sm">{{ t('parcel.sender') }}</p>
                <p class="font-semibold">
                  {{ inboundStore.shipmentInfo.sender_name }}
                </p>
                <p class="text-gray-500 text-sm">
                  {{ inboundStore.shipmentInfo.sender_phone_number }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-gray-500 text-sm">{{ t('parcel.columnReceiver') }}</p>
                <p class="font-semibold">
                  {{ inboundStore.shipmentInfo.receiver_name }}
                </p>
                <p class="text-gray-500 text-sm">
                  {{ inboundStore.shipmentInfo.receiver_phone_number }}
                </p>
              </div>
            </div>
          </div>
          <div class="dashed-line"></div>
          <!-- Parcel Details -->
          <div class="my-4">
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-500">{{ t('parcel.weight') }}</span>
                <span class="font-semibold">
                  {{ inboundStore.shipmentInfo.total_weight }}
                  {{ inboundStore.shipmentInfo.weight_unit }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">{{ t('parcel.quantity') }}</span>
                <span class="font-semibold">
                  {{ inboundStore.shipmentInfo.item_count }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">{{ t('parcel.size') }}</span>
                <span class="font-semibold">
                  {{ inboundStore.shipmentInfo.total_dimension_length }}
                  {{ inboundStore.shipmentInfo.volume_unit }}</span
                >
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">COD</span>
                <span class="font-semibold">
                  {{
                    inboundStore.shipmentInfo.total_price != null
                      ? inboundStore.shipmentInfo.total_price.toLocaleString()
                      : "-"
                  }}
                  LAK</span
                >
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">{{ freightLabel }}</span>
                <span class="font-semibold">
                  {{
                    inboundStore.shipmentInfo.total_freight != null
                      ? inboundStore.shipmentInfo.total_freight.toLocaleString()
                      : "-"
                  }}
                  LAK</span
                >
              </div>
              <div class="dashed-line"></div>
              <div class="flex justify-between">
                <span class="text-gray-500">{{ t('parcel.amountToPay') }}</span>
                <span class="font-semibold text-red-500">
                  {{ amountToPay.toLocaleString() }}
                  LAK
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tracking Timeline -->
      <div class="w-2/3 ml-4">
        <div class="p-4 bg-white">
          <h4 class="text-md font-semibold !mb-6 !text-gray-800">
            {{ t('parcel.parcelMovement') }}
          </h4>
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
                <span class="text-sm font-semibold text-gray-800">
                  {{ item.message }}
                </span>
              </div>

              <div>
                <!-- <div class="font-semibold text-gray-800">
                  {{ item.place }}
                  <span v-if="index === latestIndex" class="ml-1 text-green-500"
                    >●</span
                  >
                </div> -->
                <div class="text-sm text-gray-600">
                  {{ item.date }}
                </div>
              </div>
            </a-timeline-item>
          </a-timeline>
        </div>
      </div>
    </div>
  </div>

  <!-- Tracking Details Drawer -->
  <TrackingView
    v-model="showTrackingDrawer"
    :title="t('cod.parcelDetail')"
    :parcel-data="inboundStore.shipmentInfo"
    :tracking-events="inboundStore.trackingEvent"
  />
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
