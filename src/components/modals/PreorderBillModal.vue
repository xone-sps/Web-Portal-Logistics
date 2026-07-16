<template>
  <a-drawer
    :open="modelValue"
    :width="820"
    placement="right"
    :closable="false"
    class="!bg-gray-100"
  >
    <template #title>
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <a-avatar size="small" class="!bg-orange-600 text-white font-bold">P</a-avatar>
          <h3 class="text-lg font-semibold">{{ title || "ບິນສ້າງຂໍ້ມູນລ່ວງໜ້າ" }}</h3>
        </div>
        <div class="flex items-center gap-2">
          <a-button
            v-if="showNav"
            size="small"
            :disabled="!hasPrev"
            @click="$emit('prev')"
          >
            <template #icon><LeftOutlined /></template>
            ກ່ອນໜ້າ
          </a-button>
          <a-button
            v-if="showNav"
            size="small"
            :disabled="!hasNext"
            @click="$emit('next')"
          >
            ຖັດໄປ
            <template #icon><RightOutlined /></template>
          </a-button>
          <CloseOutlined class="cursor-pointer" @click="handleCancel" />
        </div>
      </div>
    </template>

    <!-- Preorder Bill Content -->
    <div v-if="parcelData && Object.keys(parcelData).length > 0">
      <div class="px-1 py-2">
        <div class="flex justify-between">
          <!-- Bill Section -->
          <div class="w-[50%] flex flex-col">
            <div ref="billRef" class="bg-white rounded-lg bill-capture relative overflow-hidden" style="padding: 20px 24px;">
              <!-- Bill Content - Preorder Style -->
              <div class="bill-content relative z-10">
                <!-- Title -->
                <h2 class="text-center text-lg font-bold text-gray-800 pb-4">ບິນສ້າງຂໍ້ມູນລ່ວງໜ້າ</h2>

                <div class="dashed-line"></div>

                <!-- Header Section -->
                <div class="flex items-center gap-3 py-3">
                  <img :src="logo" alt="Logo" class="w-12 h-12" />
                  <div>
                    <h4 class="font-semibold text-sm text-gray-800">ຮຸ່ງອາລຸນຂົນສົ່ງດ່ວນ</h4>
                    <p class="text-sm text-gray-500">ສາຍດ່ວນ: 1419</p>
                  </div>
                  <div class="ml-auto text-right">
                    <p class="text-sm text-gray-500">ວັນທີສ້າງບິນ</p>
                    <p class="text-sm text-gray-600">
                      {{ parcelData.pickup_date || parcelData.start_date_actual || "-" }}
                    </p>
                  </div>
                </div>

                <div class="dashed-line"></div>

                <!-- Shipment Number -->
                <div class="flex justify-between items-center py-3">
                  <span class="text-base text-gray-700">ເລກພັດສະດຸ</span>
                  <div class="flex items-center gap-2">
                    <span class="text-base font-bold">
                      {{ parcelData.bill_number || parcelData.shipment_number || "-" }}
                    </span>
                    <CopyOutlined
                      class="!text-red-500 text-lg cursor-pointer no-print"
                      @click="copyToClipboard(parcelData.bill_number || parcelData.shipment_number)"
                    />
                  </div>
                </div>

                <!-- Barcode -->
                <div class="barcode-container my-3">
                  <svg ref="barcodeRef"></svg>
                </div>

                <!-- Destination Branch -->
                <div class="flex justify-between items-center py-3">
                  <span class="text-base text-gray-700">ສາຂາປາຍທາງ:</span>
                  <span class="text-base font-semibold text-right">
                    {{ parcelData.destination_branch_prefix || parcelData.end_branch?.prefix || "" }}-{{ parcelData.destination_branch || parcelData.end_branch?.name || "" }}
                  </span>
                </div>

                <!-- Sender/Receiver Info -->
                <div class="flex justify-between py-3">
                  <div>
                    <p class="text-base font-semibold text-gray-800 mb-1">ຜູ້ຝາກ</p>
                    <p class="text-sm text-gray-600">ຊື່: {{ parcelData.sender_name || "-" }}</p>
                    <p class="text-sm text-gray-600">ເບີໂທ: {{ parcelData.sender_phone_number || "-" }}</p>
                  </div>
                  <div class="text-right">
                    <p class="text-base font-semibold text-gray-800 mb-1">ຜູ້ຮັບ</p>
                    <p class="text-sm text-gray-600">ຊື່: {{ parcelData.receiver_name || "-" }}</p>
                    <p class="text-sm text-gray-600">ເບີໂທ: {{ parcelData.receiver_phone_number || "-" }}</p>
                  </div>
                </div>

                <!-- Parcel Category -->
                <div class="text-center py-3">
                  <p class="text-lg font-semibold text-gray-800">
                    {{ parcelData.parcel_category_name || parcelData.parcel?.parcel_category?.name || "ອື່ນໆ" }}
                  </p>
                </div>

                <!-- COD Amount -->
                <div class="flex justify-between items-center py-3">
                  <span class="text-base text-gray-700">ມູນຄ່າສິນຄ້າ(COD):</span>
                  <span class="text-base font-bold">
                    {{ parcelData.total_price != null ? parcelData.total_price.toLocaleString() : "0" }} LAK
                  </span>
                </div>

                <div class="dashed-line"></div>

                <!-- Remark Section -->
                <div class="py-3">
                  <p class="text-base text-gray-700">
                    <span class="font-semibold">ໝາຍເຫດ:</span> {{ parcelData.remark || "-" }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div class="w-[50%] ml-4 flex flex-col">
            <div class="!bg-white p-4 rounded-lg flex flex-col">
              <h4 class="text-md font-semibold !mb-4 text-gray-800">
                ການເຄື່ອນໄຫວຂອງພັດສະດຸ
              </h4>
              <div
                v-if="trackingEvents && trackingEvents.length > 0"
                class="flex-1"
              >
                <a-timeline>
                  <a-timeline-item
                    v-for="(item, index) in reversedTrackingEvents"
                    :key="index"
                    :color="index === latestEventIndex ? 'green' : 'gray'"
                  >
                    <div class="flex flex-col">
                      <span
                        class="text-sm font-semibold text-gray-800 mb-1"
                        >{{ item.message }}</span
                      >
                      <span class="text-xs text-gray-600">{{
                        item.date
                      }}</span>
                    </div>
                  </a-timeline-item>
                </a-timeline>
              </div>
              <div v-else class="flex-1 flex items-center justify-center">
                <p class="text-gray-500">ບໍ່ມີຂໍ້ມູນການຕິດຕາມ</p>
              </div>
            </div>
            </div>
          

          
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="p-6 text-center">
      <p class="text-gray-500">ບໍ່ມີຂໍ້ມູນພັດສະດຸ</p>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
import {
  CloseOutlined,
  CopyOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons-vue";
import { ref, watch, nextTick, computed } from "vue";
import { message } from "ant-design-vue";
import logo from "@/assets/images/logo_hal.png";
import JsBarcode from "jsbarcode";

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  title: {
    type: String,
    default: "ບິນສ້າງຂໍ້ມູນລ່ວງໜ້າ",
  },
  parcelData: {
    type: Object,
    default: null,
  },
  trackingEvents: {
    type: Array,
    default: () => [],
  },
  // Show the prev/next bill navigation buttons in the header.
  showNav: {
    type: Boolean,
    default: false,
  },
  hasPrev: {
    type: Boolean,
    default: false,
  },
  hasNext: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["update:modelValue", "prev", "next"]);

const barcodeRef = ref<SVGElement | null>(null);
const billRef = ref<HTMLElement | null>(null);

const handleCancel = () => {
  emit("update:modelValue", false);
};

// Generate barcode function
const generateBarcode = async () => {
  const billNumber = props.parcelData?.bill_number || props.parcelData?.shipment_number;
  if (billNumber) {
    await nextTick();
    if (barcodeRef.value) {
      JsBarcode(barcodeRef.value, billNumber, {
        format: "CODE128",
        width: 2,
        height: 50,
        displayValue: false,
        margin: 0,
      });
      barcodeRef.value.setAttribute('preserveAspectRatio', 'none');
      barcodeRef.value.style.width = '100%';
      barcodeRef.value.style.height = 'auto';
    }
  }
};

// Generate barcode when parcelData changes
watch(
  () => props.parcelData,
  async (newData) => {
    if (newData && props.modelValue) {
      await generateBarcode();
    }
  },
  { immediate: true }
);

// Generate barcode when drawer opens
watch(
  () => props.modelValue,
  async (isOpen) => {
    if (isOpen && props.parcelData) {
      await generateBarcode();
      // Debug: Log tracking events when modal opens
      console.log("PreorderBillModal - trackingEvents:", props.trackingEvents);
      console.log("PreorderBillModal - trackingEvents length:", props.trackingEvents?.length);
    }
  }
);

// Copy to clipboard function
const copyToClipboard = async (value: string) => {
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

// Watch trackingEvents prop for debugging
watch(
  () => props.trackingEvents,
  (newEvents) => {
    console.log("PreorderBillModal - trackingEvents changed:", newEvents);
  },
  { immediate: true, deep: true }
);

// Reverse tracking events (latest at top)
const reversedTrackingEvents = computed(() => {
  console.log("Computing reversedTrackingEvents, input:", props.trackingEvents);
  return props.trackingEvents ? props.trackingEvents.slice().reverse() : [];
});

// Get latest event index
const latestEventIndex = computed(() => {
  if (!props.trackingEvents || props.trackingEvents.length === 0) return -1;
  const reversed = reversedTrackingEvents.value as any[];
  return reversed.reduce((maxIndex: number, item: any, index: number) => {
    return item.delivery_state > reversed[maxIndex].delivery_state
      ? index
      : maxIndex;
  }, 0);
});
</script>

<style scoped>
/* Bill content line height */
.bill-content,
.bill-content p,
.bill-content span {
  line-height: 1.4;
}

/* Dashed line separator */
.dashed-line {
  border: none;
  border-top: 1px dashed #d1d5db;
  margin: 0;
}

/* Barcode full width */
.barcode-container {
  width: 100%;
}

.barcode-container svg {
  width: 100% !important;
  height: auto !important;
}

/* Bill capture container */
.bill-capture {
  position: relative;
  overflow: hidden;
  max-width: 400px;
  margin: 0 auto;
}

/* Hide elements when printing */
@media print {
  .no-print {
    display: none !important;
  }
}
</style>
