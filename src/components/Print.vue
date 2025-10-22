<script setup lang="ts">
import { onMounted, ref, toRefs } from "vue";
// import logo from "@/assets/images/logo.png";
import logo from "@/assets/images/logo_hal.png";
import Barcode from "@/components/barcode.vue";
import { formatDate } from "@/utils/format";

// import "./example.css";

const props = defineProps<{
  shipmentInfo: any[];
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
    <component :is="'style'" type="text/css" media="print"></component>
    <!-- <component :is="'style'" type="text/css" media="print"> @page { size: landscape; } </component> -->
    <!-- <div class="flash"></div> -->
    <div>
      <div ref="billRef" class="bg-white bill-capture" v-for="(item, idx) in shipmentInfo" :key="idx">
        <!-- Title Section -->
        <div class="flex items-center justify-center w-full">
          <h2 class="text-base font-normal">ບິນສ້າງຂໍ້ມູນລ່ວງໜ້າ</h2>
        </div>
   <div class="dashed-line"></div>
        <div class="bill-content">
          <!-- Company Info -->
          <div class="flex items-center gap-2 mb-3">
            <img :src="logo" alt="Logo" class="w-10 h-10" />
            <div>
              <h3 class="font-semibold text-sm">ຮຸ່ງອາລຸນຂົນສົ່ງດ່ວນ</h3>
              <p class="text-xs">ສາຍດ່ວນ: 1419</p>
            </div>
            <div class="ml-auto text-right">
              <p class="text-xs">ວັນທີສ້າງບິນ</p>
              <p class="text-xs">
                {{ formatDate(item.start_date_expected) }}
              </p>
            </div>
          </div>

          <div class="dashed-line"></div>
          <!-- Tracking Info -->
          <div class="my-4">
            <div class="flex justify-between items-center">
              <span class="text-sm">ເລກພັດສະດຸ</span>
              <span class="text-sm">
                {{ item.shipment_number }}
              </span>
            </div>
            <div class="flex justify-centerm my-2">
              <Barcode :value="item.shipment_number" class="w-full" />
            </div>
            <div class="flex text-xs justify-between items-center">
              <span class="shrink-0">ສາຂາປາຍທາງ: </span>
              <span class="break-words text-right"> {{ item.end_branch.prefix }}-{{ item.end_branch.name }}</span>
            </div>
          </div>

          <div class="my-2 py-2">
            <div class="flex justify-between">
              <div>
                <p class="text-xs py-2">ຜູ້ຝາກ</p>
                <p class="text-xs">
                  ຊື່: {{ item.sender_customer.name }}
                </p>
                <p class="text-xs">
                  ເບີໂທ: {{ item.sender_customer.tel }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-xs py-2">ຜູ້ຮັບ</p>
                <p class="text-xs">
                  ຊື່: {{ item.receiver_customer.name }}
                </p>
                <p class="text-xs">
                  ເບີໂທ:{{ item.receiver_customer.tel }}
                </p>
              </div>
            </div>
          </div>

          <div class="text-center my-3">
            <span class="text-sm font-medium">{{ item.parcel.parcel_category.name }}</span>
          </div>
          <div class="flex justify-between" v-if="item.total_price > 0">
            <span class="">ມູນຄ່າສິນຄ້າ(COD):</span>
            <span class="text-sm">
              {{
                item.total_price != null
                  ? item.total_price.toLocaleString()
                  : "-"
              }}
              LAK</span>
          </div>
          <!-- Sender/Receiver Info -->

          <div class="dashed-line"></div>
          <p class="text-sm" v-if="item.remark">
            ໝາຍເຫດ: {{ item.remark }}
          </p>
          <!-- Parcel Details -->
          <!-- <div class="space-y-2 text-sm">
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
            </div> -->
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
    width: 7cm;
    height: 12cm;
    margin: 0 auto 2cm auto;
    box-sizing: border-box;
    page-break-after: always;
    page-break-before: always;
    page-break-inside: avoid;
 
    /* Balanced padding for left and right, reduced for smaller height */
  }
.bill-content {
  padding: 14px;
  padding-top: 0;
}
  .bill-capture:first-child {
    page-break-before: auto;
  }

  .bill-capture:last-child {
    page-break-after: avoid;
    margin-bottom: 0;
  }

  @page {
    size: 7.5cm 13cm;
    margin: 0;
  }

  body {
    margin: 0 !important;
    padding: 0 !important;
  }
}

/* General styling for better balance */
.bill-capture {
  max-width: 7.5cm;
  margin: 0 auto;
  font-family: Arial, sans-serif;
}

.bill-content {
  padding: 0px 0px 10px 0px;
}

.dashed-line {
  border-top: 1px dashed #d1d5db;
  /* Gray color */
  margin: 16px 0;
}
</style>