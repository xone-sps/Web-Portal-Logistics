<script setup lang="ts">
import { ref } from "vue";
import logo from "@/assets/images/logo_hal.png";
import Barcode from "@/components/barcode.vue";
import { formatDate } from "@/utils/format";
import { ArrowRightOutlined } from "@ant-design/icons-vue";

type ShipmentItem = any;

const props = defineProps<{ shipmentInfo: ShipmentItem[] }>();

/** Text for watermark */
const watermarkText = (item: ShipmentItem) => {
  const from = `${item?.start_branch?.prefix ?? ""}-${item?.start_branch?.name ?? ""}`;
  const to = `${item?.end_branch?.prefix ?? ""}-${item?.end_branch?.name ?? ""}`;
  const date = formatDate(item?.start_date_expected);
  const product = item?.parcel?.parcel_category?.name ?? "";
  const size = item?.parcel?.dimension_length ?? "";
  const price = item?.total_price ?? "";
  const code = item?.shipment_number ?? "";
  // one full line, complete
  return `${code} · ${from} → ${to} · ${date} · ${product} · ${size} · ${price} ₭`;
};

/** Pay type — the response may use either "paid_type" or "shipment_pay_type". */
const payType = (item: ShipmentItem): string => item?.paid_type || item?.shipment_pay_type || "";
const isOriginFreight = (item: ShipmentItem): boolean => payType(item).startsWith("origin_freight");
const isDestinationFreight = (item: ShipmentItem): boolean => payType(item).startsWith("destination_freight");

/** Freight row label reflects where the freight is paid. */
const freightLabel = (item: ShipmentItem): string => {
  if (isOriginFreight(item)) return "ຄ່າຂົນສົ່ງຕົ້ນທາງ";
  if (isDestinationFreight(item)) return "ຄ່າຂົນສົ່ງປາຍທາງ";
  return "ຄ່າຂົນສົ່ງ";
};

/** Amount the receiver must pay: COD always, plus freight only when paid at destination. */
const amountToPay = (item: ShipmentItem): number => {
  const price = item?.total_price ?? 0;
  const freight = item?.total_freight ?? 0;
  return isOriginFreight(item) ? price : freight + price;
};



/** ---- Watermark grid (duplicates text across full background) ---- */
const BILL_W = 284;     // px (~7.5cm)
const BILL_H = 492;     // px (~13cm)
const TILE_W = 190;     // px spacing horizontally (smaller = denser)
const TILE_H = 110;
const ANGLE = -22;     // deg
const FONT_PX = 10;
const COLOR = "rgba(0,0,0,0.06)";

type Cell = { top: number; left: number };

const getWatermarkCells = (w = BILL_W, h = BILL_H): Cell[] => {
  const cols = Math.ceil(w / TILE_W) + 3;
  const rows = Math.ceil(h / TILE_H) + 1;
  const cells: Cell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({ top: r * TILE_H, left: c * TILE_W });
    }
  }
  return cells;
};

const cellStyle = (pos: Cell) =>
({
  position: "absolute",
  // center inside the tile
  top: `${pos.top + TILE_H / 2}px`,
  left: `${pos.left + TILE_W / 2}px`,
  transform: `translate(-50%, -50%) rotate(${ANGLE}deg)`,
  transformOrigin: "center",

  // typography
  fontWeight: "350",
  fontSize: `${FONT_PX}px`,
  lineHeight: "1.05",
  color: COLOR,

  // ensure full line shows
  whiteSpace: "nowrap",
  width: "max-content",
  height: "auto",

  pointerEvents: "none",
  userSelect: "none",
} as Record<string, string>);

/** Expose DOM for PDF export */
const exportRoot = ref<HTMLElement | null>(null);
defineExpose({
  getExportRoot: () => exportRoot.value,
  getBills: () =>
    exportRoot.value
      ? (Array.from(exportRoot.value.querySelectorAll(".bill-capture")) as HTMLElement[])
      : [],
});
</script>

<template>
  <div ref="exportRoot">
    <div class="relativeCSS">
      <component :is="'style'" type="text/css" media="print"></component>

      <div>
        <div class="bg-white bill-capture" v-for="(item, idx) in props.shipmentInfo" :key="idx" data-h2c-target="1">
          <!-- 🔹 Watermark grid (duplicates text across the full bill) -->
          <div class="wm-grid" aria-hidden="true">
            <span v-for="(cell, i) in getWatermarkCells()" :key="i" class="wm-cell" :style="cellStyle(cell)">
              {{ watermarkText(item) }}
              {{ watermarkText(item) }}
              {{ watermarkText(item) }}
            </span>
          </div>

          <!-- Foreground content -->
          <div class="bill-content">
            <div class="flex items-center gap-2 mb-3">
              <img :src="logo" alt="Logo" class="w-10 h-10" crossorigin="anonymous" />
              <div>
                <h3 class="font-semibold text-sm">ຮຸ່ງອາລຸນຂົນສົ່ງດ່ວນ</h3>
                <p class="text-xs">ສາຍດ່ວນ: 1419</p>
              </div>
              <div class="ml-auto text-right">
                <p class="text-xs">ວັນທີສ້າງບິນ</p>
                <p class="text-xs">{{ formatDate(item.start_date_expected) }}</p>
              </div>
            </div>

            <div class="dashed-line"></div>

            <div class="flex justify-between items-center">
              <span class="text-sm">ເລກພັດສະດຸ</span>
              <span class="text-sm">{{ item.shipment_number }}</span>
            </div>

            <div class="flex justify-center my-2">
              <Barcode :value="item.shipment_number" />
            </div>

            <div class="flex justify-between items-center text-sm pb-2">
              <span class="text-xs">{{ item.start_branch.prefix }}-{{ item.start_branch.name }}</span>
              <ArrowRightOutlined class="text-xs" />
              <span class="text-xs">{{ item.end_branch.prefix }}-{{ item.end_branch.name }}</span>
            </div>

            <div class="dashed-line"></div>

            <div class="flex justify-between pb-2">
              <div>
                <p class="text-xs">ຜູ້ຝາກ:</p>
                <p class="text-xs">{{ item.sender_customer.name }}</p>
                <p class="text-xs">{{ item.sender_customer.tel }}</p>
              </div>
              <div class="text-right">
                <p class="text-xs">ຜູ້ຮັບ:</p>
                <p class="text-xs">{{ item.receiver_customer.name }}</p>
                <p class="text-xs">{{ item.receiver_customer.tel }}</p>
              </div>
            </div>

            <div class="dashed-line"></div>

            <div class="text-center">
              <p class="text-sm pb-2">{{ item.parcel.parcel_category.name }}</p>
            </div>

            <div class="dashed-line"></div>

            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-sm">ນ້ຳໜັກ</span>
                <span class="text-sm">{{ item.parcel.weight }} {{ item.parcel.weight_unit }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm">ຈຳນວນ</span>
                <span class="text-sm">{{ item.pieces }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm">ຂະໜາດ</span>
                <span class="">{{ item.parcel.dimension_length }} {{ item.parcel.volume_unit }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm">ມູນຄ່າສິນຄ້າ(COD):</span>
                <span class="">₭ {{ (item.total_price ?? 0).toLocaleString() }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm">{{ freightLabel(item) }}</span>
                <span class="text-sm">₭ {{ (item.total_freight ?? 0).toLocaleString() }}</span>
              </div>

              <div class="total-row bg-gray flex justify-between items-center">
                <span class="text-sm font-semibold pb-2">ລວມທັງໝົດ</span>
                <span class="text-sm font-semibold pb-2">
                  ₭ {{ amountToPay(item).toLocaleString() }}
                </span>
              </div>
            </div>



            <div v-if="item.remark" class="dashed-line"></div>
            <p class="text-sm" v-if="item.remark">ໝາຍເຫດ: {{ item.remark }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media print {
  .bill-capture {
    width: 7cm;
    height: 12cm;
    margin: 0 auto 2cm auto;
    box-sizing: border-box;
    page-break-after: always;
    page-break-before: always;
    page-break-inside: avoid;
    padding: 6px 8px 6px 14px;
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

/* Screen layout so html2canvas can measure */
.bill-capture {
  position: relative;
  width: 284px;
  /* ~7.5cm */
  min-height: 492px;
  /* ~13cm */
  box-sizing: border-box;
}

/* 🔹 Watermark grid: duplicates text across the full bill */
.wm-grid {
  position: absolute;
  inset: 0;
  z-index: 0;
  /* was overflow: hidden; */
  overflow: visible;
  /* ✅ let long lines extend */
  pointer-events: none;
  user-select: none;
}

.wm-cell {
  position: absolute;
  /* rotation, font, color applied inline via :style for clarity */
}

/* Content above watermark */
.bill-content {
  position: relative;
  z-index: 1;
}

.bill-content,
.bill-content p,
.bill-content span {
  line-height: 1.1;
}

.bg-gray {
  background-color: #eee !important;
  padding: 8px 4px;

}

.total-row span {
  line-height: 1 !important;
  /* stronger than the .bill-content span rule */
  display: inline-block;
  /* avoids baseline quirks */
}

/* Give the gray bar a consistent vertical box to center within */
.total-row {
  min-height: 32px;
  /* pick what looks right to you (28–36px) */
  padding: 6px 8px;
  /* equal top/bottom padding */
  align-items: center;
  /* redundancy with items-center, but safe */
}

/* Dashed line */
.dashed-line {
  height: 1px;
  transform: scaleY(0.5);
  transform-origin: center;
  margin: 8px 0;
  background-image: repeating-linear-gradient(to right,
      rgba(209, 213, 219, 1) 0,
      rgba(209, 213, 219, 1) 2px,
      transparent 2px,
      transparent 12px,
    );
}
</style>
