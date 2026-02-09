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
          <a-avatar size="small" class="!bg-orange-600 text-white font-bold"
            >T</a-avatar
          >
          <h3 class="text-lg font-semibold">
            {{ title || "ລາຍລະອຽດພັດສະດຸ" }}
          </h3>
        </div>
        <CloseOutlined class="cursor-pointer" @click="handleCancel" />
      </div>
    </template>

    <!-- Parcel Details -->
    <div v-if="parcelData && Object.keys(parcelData).length > 0">
      <div class="px-1 py-2">
        <!-- Header Section -->
        <div class="flex justify-between h-full">
          <!-- Billing Information Section -->
          <div class="w-[50%] flex flex-col">
            <div class="mb-6 flex-1">
              <div class="p-4 bg-white rounded-lg h-full flex flex-col">
                <!-- Header Section -->
                <div class="flex justify-between items-center">
                  <div class="flex items-center gap-2">
                    <img :src="logo" alt="Logo" class="w-10 h-10" />
                    <div>
                      <h4 class="font-semibold text-gray-800">
                        ຮຸ່ງອາລຸນຂົນສົ່ງດ່ວນ
                      </h4>
                      <p class="text-xs text-gray-500">ສາຍດ່ວນ: 1419</p>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="text-xs text-gray-500">ວັນທີສົ່ງບິນ</p>
                    <p class="font-semibold text-gray-800">
                      {{
                        parcelData.pickup_date ||
                        parcelData.start_date_actual ||
                        "-"
                      }}
                    </p>
                  </div>
                </div>
                <div class="dashed-line !my-4"></div>

                <!-- Tracking Info -->
                <div class="mb-4">
                  <div class="flex justify-between items-center mb-2">
                    <span class="text-gray-500 text-sm">ເລກພັດສະດຸ</span>
                    <div class="flex items-center gap-2">
                      <span class="font-semibold">{{
                        parcelData.bill_number ||
                        parcelData.shipment_number ||
                        "-"
                      }}</span>
                      <CopyOutlined
                        class="!text-red-500 text-lg cursor-pointer"
                        @click="
                          copyToClipboard(
                            parcelData.bill_number || parcelData.shipment_number
                          )
                        "
                      />
                    </div>
                  </div>

                  <div
                    class="flex justify-between items-center text-gray-500 text-sm mb-3"
                  >
                  <div>
                     <span>
                     {{ parcelData.from_branch_prefix || "" }}-{{
                        parcelData.from_branch ||
                        parcelData.start_branch?.name ||
                        ""
                      }}
                    </span>
                  </div>

                    <ArrowRightOutlined class="text-gray-400" />
                    <span>{{ parcelData.destination_branch_prefix || "" }}-{{
                        parcelData.destination_branch ||
                        parcelData.end_branch?.name ||
                        ""
                      }}
                    </span>
                  </div>
                  <!-- Barcode -->
                  <div class="flex justify-center my-2">
                    <svg ref="barcodeRef"></svg>
                  </div>
                </div>
                <div class="flex justify-end py-2">
                  <a
                    @click="trackingParcel(parcelData.bill_number || parcelData.shipment_number)"
                    class="!mr-3 cursor-pointer"
                  >
                    <LinkOutlined class="text-2xl !text-blue-600" />
                  </a>
                  <a
                    :href="`https://wa.me/+856020${parcelData.receiver_phone_number}`"
                    target="_blank"
                    rel="noopener"
                  >
                    <WhatsAppOutlined class="text-2xl !text-green-600" />
                  </a>
                </div>
                <h4
                  class="font-semibold text-gray-700 bg-gray-100 mb-2 p-3 rounded text-center"
                >
                  {{
                    parcelData.parcel_category_name ||
                    parcelData.parcel?.parcel_category?.name ||
                    "ບໍ່ລະບຸ"
                  }}
                </h4>
                <!-- Sender/Receiver Info -->
                <div class="py-2">
                  <div class="flex justify-between">
                    <div>
                      <p class="text-gray-500 text-sm">ຜູ້ສົ່ງ</p>
                      <p class="font-semibold">
                        {{ parcelData.sender_name }}
                      </p>
                      <p class="text-gray-500 text-sm">
                        {{ parcelData.sender_phone_number }}
                      </p>
                    </div>
                    <div class="text-right">
                      <p class="text-gray-500 text-sm">ຜູ້ຮັບ</p>
                      <p class="font-semibold">
                        {{ parcelData.receiver_name }}
                      </p>
                      <p class="text-gray-500 text-sm">
                        {{ parcelData.receiver_phone_number }}
                      </p>
                    </div>
                  </div>
                </div>

                <div class="dashed-line !my-4"></div>

                <!-- Parcel Details -->
                <div class="space-y-2 text-sm flex-1">
                  <div class="flex justify-between">
                    <span class="text-gray-500">ນ້ຳໜັກ</span>
                    <span class="font-semibold"
                      >{{ parcelData.total_weight }}
                      {{ parcelData.weight_unit }}</span
                    >
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-500">ຈຳນວນ</span>
                    <span class="font-semibold">{{
                      parcelData.item_count
                    }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-500">ຂະໜາດ</span>
                    <span class="font-semibold"
                      >{{ parcelData.total_dimension_length }}
                      {{ parcelData.volume_unit }}</span
                    >
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-500">COD</span>
                    <span class="font-semibold">
                      {{
                        parcelData.total_price != null
                          ? parcelData.total_price.toLocaleString()
                          : "-"
                      }}
                      LAK
                    </span>
                  </div>

                  <div class="flex justify-between">
                    <span class="text-gray-500">ຄ່າຂົນສົ່ງ</span>
                    <span class="font-semibold">
                      {{
                        parcelData.total_freight != null
                          ? parcelData.total_freight.toLocaleString()
                          : "-"
                      }}
                      LAK
                    </span>
                  </div>
                  <div class="dashed-line !my-4"></div>
                  <div class="mt-auto">
                    <div class="flex justify-between">
                      <span class="text-gray-500 font-semibold"
                        >ຍອດທີ່ຕ້ອງຈ່າຍ</span
                      >
                      <span class="font-semibold text-red-500">
                        {{
                          (
                            (parcelData.total_freight || 0) +
                            (parcelData.total_price || 0)
                          ).toLocaleString()
                        }}
                        LAK
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Tracking Timeline -->
          <div class="w-[50%] ml-4 flex flex-col">
            <div class="!bg-white p-4 rounded-lg flex flex-col">
              <div
                v-if="trackingEvents && trackingEvents.length > 0"
                class="flex-1 flex flex-col"
              >
                <h4 class="text-md font-semibold !mb-4 text-gray-800">
                  ການເຄື່ອນໄຫວຂອງພັດສະດຸ
                </h4>
                <div class="flex-1">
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
    <!-- <div v-else class="p-6 text-center">
      <p class="text-gray-500">ບໍ່ມີຂໍ້ມູນພັດສະດຸ</p>
    </div> -->

    <!-- Footer -->
    <!-- <template #footer>
      <div class="flex justify-end gap-3">
        <a-button @click="handleCancel"  class="w-full">ປິດ</a-button>
      </div>
    </template> -->
  </a-drawer>
</template>

<script setup lang="ts">
import {
  CloseOutlined,
  CopyOutlined,
  ArrowRightOutlined,
  LinkOutlined,
  WhatsAppOutlined,
} from "@ant-design/icons-vue";
import { useRouter } from "vue-router";
import { computed, ref, watch, nextTick } from "vue";
import { message } from "ant-design-vue";
import logo from "@/assets/images/logo.png";
import JsBarcode from "jsbarcode";

const router = useRouter();

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  title: {
    type: String,
    default: "",
  },
  parcelData: {
    type: Object,
    default: null,
  },
  trackingEvents: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["update:modelValue", "confirm"]);

const barcodeRef = ref<SVGElement | null>(null);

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
        width: 1.5,
        height: 40,
        displayValue: false,
        margin: 5,
      });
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

// Reverse tracking events (latest at top)
const reversedTrackingEvents = computed(() => {
  return props.trackingEvents ? props.trackingEvents.slice().reverse() : [];
});

// Open tracking parcel in new tab
const trackingParcel = (billNumber: string) => {
  const url = router.resolve({
    name: "parcelDetail",
    params: { trackingNumber: billNumber },
  }).href;
  window.open(url, "_blank");
};

// Get latest event index
const latestEventIndex = computed(() => {
  if (!props.trackingEvents || props.trackingEvents.length === 0) return -1;
  const reversed = reversedTrackingEvents.value;
  return reversed.reduce((maxIndex, item, index) => {
    return item.delivery_state > reversed[maxIndex].delivery_state
      ? index
      : maxIndex;
  }, 0);
});
</script>

<style scoped>
.custom-drawer .ant-drawer .ant-drawer-footer {
  border-top: none;
}
</style>
