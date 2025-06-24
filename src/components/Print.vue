<script setup lang="ts">
import { onMounted, ref, toRefs } from "vue";
import { defineProps } from 'vue';
import logo from "@/assets/images/logo.png";
import Barcode from "@/components/barcode.vue";
import { formatDate } from "@/utils/format";

// import "./example.css";

const props = defineProps<{
  shipmentInfo: any[]
}>();
const canvasEl = ref<HTMLCanvasElement | null>(null);
const checked = ref(false);

const handleCheckboxOnChange = () => {
  checked.value = !checked.value;
};

onMounted(() => {
  if (!canvasEl.value) return; // Prevents error if not yet mounted
  const ctx = canvasEl.value.getContext("2d");
  if (ctx) {
    ctx.beginPath();
    ctx.arc(95, 50, 40, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = "rgb(200, 0, 0)";
    ctx.fillRect(85, 40, 20, 20);
    ctx.save();
  }
});
</script>

<template>
  <div class="relativeCSS">
    <component :is="'style'" type="text/css" media="print"> @page { size: landscape; } </component>
    <div class="flash"></div>
   <div class="py-4">
        <div ref="billRef" class="bg-white bill-capture" v-for="(item, idx) in shipmentInfo" :key="idx">
          <!-- Header Section -->
          <div class="flex justify-between items-center pb-3">
            <div class="flex items-center gap-2">
              <img :src="logo" alt="Logo" class="w-12 h-12" />
              <div>
                <h3 class="font-semibold text-gray-800">
                  ຮຸ່ງອາລຸນຂົນສົ່ງດ່ວນ
                </h3>
                <p class="text-xs text-gray-500">ໂນ້ຍາດ່ວນ: 1419</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-xs text-gray-500">ວັນທີສົ່ງບິນ</p>
              <p class="font-semibold text-gray-800">
                {{formatDate(item.start_date_expected) }}
              </p>
            </div>
          </div>
          <div class="dashed-line"></div>
          <!-- Tracking Info -->
          <div class="my-4">
            <div class="flex justify-between items-center">
              <span class="text-gray-500 text-sm">ເລກພັດສະດຸ</span>
              <span class="font-semibold">
                {{ item.shipment_number }}
              </span>
              <CopyOutlined
                class="!text-red-500 text-lg cursor-pointer"
                @click="copyToClipboard(item.shipment_number)"
              />
            </div>
            <div class="flex justify-center my-2">
              <Barcode :value="item.shipment_number" />
            </div>
            <div
              class="flex justify-between items-center text-gray-500 text-sm"
            >
              <span>
           {{ item.start_branch.prefix }}-{{
                  item.start_branch.name
                }}
              </span>
              <ArrowRightOutlined class="text-gray-400" />
              <span>
          {{ item.end_branch.prefix }}-{{
                  item.end_branch.name
                }}
              </span>
            </div>
          </div>
        
          <h4
            class="font-semibold text-gray-700 bg-gray-100 mb-2 p-3 rounded text-center"
          >
            {{ item.parcel.name }}
          </h4>
          <!-- Sender/Receiver Info -->
          <div class="my-2 py-2">
            <div class="flex justify-between">
              <div>
                <p class="text-gray-500 text-sm">ຜູ້ສົ່ງ</p>
                <p class="font-semibold">
                  {{ item.sender_customer.name }}
                </p>
                <p class="text-gray-500 text-sm">
                  {{ item.sender_customer.tel }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-gray-500 text-sm">ຜູ້ຮັບ</p>
                <p class="font-semibold">
                  {{ item.receiver_customer.name }}
                </p>
                <p class="text-gray-500 text-sm">
                  {{ item.receiver_customer.tel }}
                </p>
              </div>
            </div>
          </div>
          <div class="dashed-line"></div>
          <!-- Parcel Details -->
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-500">ນ້ຳໜັກ</span>
                <span class="font-semibold">
                  {{ item.parcel.weight }}
                  {{ item.parcel.weight_unit }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">ຈຳນວນ</span>
                <span class="font-semibold">
                  {{ item.pieces }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">ຂະໜາດ</span>
                <span class="font-semibold">
                  {{ item.parcel.dimension_length }}
                  {{ item.parcel.volume_unit }}</span
                >
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">COD</span>
                <span class="font-semibold">
                  {{
                    item.total_price != null
                      ? item.total_price.toLocaleString()
                      : "-"
                  }}
                  LAK</span
                >
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">ຄ່າຂົນສົ່ງ</span>
                <span class="font-semibold">
                  {{
                    item.total_freight != null
                      ? item.total_freight.toLocaleString()
                      : "-"
                  }}
                  LAK</span
                >
              </div>
              <div class="dashed-line"></div>
              <div class="flex justify-between">
                <span class="text-gray-500">ຍອດທີ່ຕ້ອງຈ່າຍ</span>
                <span class="font-semibold text-red-500">
                  {{
                    (
                      (item.total_freight != null
                        ? item.total_freight
                        : 0) +
                      (item.total_price != null
                        ? item.total_price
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
</template>

<style scoped>

/* 
.column1 {
  color: #ff0000;
}

.customFontText {
  font-family: "Anton";
  font-weight: normal;
  font-style: normal;
}

.indicator {
  font-size: 2rem;
  color: #ff0000;
  font-weight: 700;
}

.relativeCSS {
  border: solid 1px #ff0000;
}

.testClass {
  background: rgba(76, 175, 80, 0.3);
}

@media (max-width: 600px) {
  .testClass {
    color: rebeccapurple;
  }
} */

@media print {
  .bill-capture {
    width: 8.5cm;
    height: 22cm;
    /* Optional: Remove margins and center on page */
    margin: 0 auto;
    box-sizing: border-box;
    /* Optional: Remove page margins */
    page-break-after: avoid;
  }

  body {
    margin: 0 !important;
    padding: 0 !important;
  }
}

/* Optional: Set the print page size for all pages */
@page {
  size: 7.5cm 22cm;
  margin: 0;
}
</style>