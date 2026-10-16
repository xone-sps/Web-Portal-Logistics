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

    <!-- Parcel Details -->
    <div v-if="parcelData && Object.keys(parcelData).length > 0">
      <div class="px-1 py-2">
        <!-- Change-destination status banner -->
        <div
          v-if="showChangeStatus"
          class="flex items-center justify-between gap-3 rounded-lg px-4 py-3 !mb-3"
          :class="isChangeApproved ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'"
        >
          <div class="flex items-start gap-2">
            <CheckCircleFilled v-if="isChangeApproved" class="!text-green-600 mt-0.5" />
            <ClockCircleFilled v-else class="!text-amber-500 mt-0.5" />
            <div>
              <p class="text-sm font-semibold" :class="isChangeApproved ? 'text-green-700' : 'text-amber-700'">
                {{ isChangeApproved ? t('changeDestination.approvedTitle') : t('changeDestination.pendingTitle') }}
              </p>
              <p class="text-xs text-gray-500">
                {{ isChangeApproved ? t('changeDestination.approvedDesc') : t('changeDestination.pendingDesc') }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <a-button size="small" @click="requestedInfoOpen = true">
              {{ t('changeDestination.requestedInfo') }}
            </a-button>
            <!-- The sender may withdraw a request the branch has not decided yet. -->
            <a-button v-if="uiState === 'pending'" size="small" danger @click="cancelOpen = true">
              {{ t('changeDestination.cancelButton') }}
            </a-button>
          </div>
        </div>

        <!-- Header Section -->
        <div class="flex justify-between">
          <!-- Billing Information Section - Matching PrintBill design -->
          <div class="w-[50%] flex flex-col">
            <div>
              <div class="p-4 bg-white rounded-lg bill-capture relative overflow-hidden">
                <!-- Watermark Grid -->
                <div class="wm-grid" aria-hidden="true">
                  <span
                    v-for="(cell, i) in getWatermarkCells()"
                    :key="i"
                    class="wm-cell"
                    :style="cellStyle(cell)"
                  >
                    {{ watermarkText }}
                    {{ watermarkText }}
                    {{ watermarkText }}
                  </span>
                </div>

                <!-- Bill Content -->
                <div class="bill-content relative z-10">
                <!-- Header Section -->
                <div class="flex items-center gap-2 mb-3">
                  <img :src="logo" alt="Logo" class="w-10 h-10" />
                  <div>
                    <h4 class="font-semibold text-sm text-gray-800">ຮຸ່ງອາລຸນຂົນສົ່ງດ່ວນ</h4>
                    <p class="text-xs text-gray-500">ສາຍດ່ວນ: 1419</p>
                  </div>
                  <div class="ml-auto text-right">
                    <p class="text-xs text-gray-500">ວັນທີສ້າງບິນ</p>
                    <p class="text-xs text-gray-800">
                      {{ parcelData.pickup_date || parcelData.start_date_actual || "-" }}
                    </p>
                  </div>
                </div>

                <div class="dashed-line"></div>

                <!-- Shipment Number -->
                <div class="flex justify-between items-center py-2">
                  <span class="text-sm text-gray-600">ເລກພັດສະດຸ</span>
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-semibold">
                      {{ parcelData.bill_number || parcelData.shipment_number || "-" }}
                    </span>
                    <CopyOutlined
                      class="!text-red-500 text-lg cursor-pointer"
                      @click="copyToClipboard(parcelData.bill_number || parcelData.shipment_number)"
                    />
                  </div>
                </div>

                <!-- Barcode -->
                <div class="barcode-container my-2">
                  <svg ref="barcodeRef"></svg>
                </div>

                <!-- Branch Route -->
                <div class="flex justify-between items-center text-sm pb-2">
                  <span class="text-xs text-gray-600">
                    {{ parcelData.from_branch_prefix || parcelData.start_branch?.prefix || "" }}-{{ parcelData.from_branch || parcelData.start_branch?.name || "" }}
                  </span>
                  <ArrowRightOutlined class="text-xs text-gray-400" />
                  <div class="flex flex-col items-end gap-1">
                    <span class="text-xs text-gray-600">
                      {{ parcelData.destination_branch_prefix || parcelData.end_branch?.prefix || "" }}-{{ parcelData.destination_branch || parcelData.end_branch?.name || "" }}
                    </span>
                    <!-- Reflects an in-flight / completed destination change -->
                    <a-tag
                      v-if="showChangeStatus"
                      :color="isChangeApproved ? 'green' : 'orange'"
                      class="!mr-0 !text-[11px] !rounded-full"
                    >
                      {{ isChangeApproved ? t('changeDestination.completeBadge') : t('changeDestination.pendingBadge') }}
                    </a-tag>
                  </div>
                </div>

                <div class="dashed-line"></div>

                <!-- Sender/Receiver Info -->
                <div class="flex justify-between py-2">
                  <div>
                    <p class="text-xs text-gray-500">ຜູ້ຝາກ:</p>
                    <p class="text-xs font-semibold">{{ parcelData.sender_name }}</p>
                    <p class="text-xs text-gray-500">{{ parcelData.sender_phone_number }}</p>
                  </div>
                  <div class="text-right">
                    <p class="text-xs text-gray-500">ຜູ້ຮັບ:</p>
                    <p class="text-xs font-semibold">{{ parcelData.receiver_name }}</p>
                    <p class="text-xs text-gray-500">{{ parcelData.receiver_phone_number }}</p>
                  </div>
                </div>

                <div class="dashed-line"></div>

                <!-- Parcel Category -->
                <div class="text-center py-2">
                  <p class="text-sm font-semibold text-gray-700">
                    {{ parcelData.parcel_category_name || parcelData.parcel?.parcel_category?.name || "ບໍ່ລະບຸ" }}
                  </p>
                </div>

                <div class="dashed-line"></div>

                <!-- Parcel Details -->
                <div class="space-y-2 text-sm flex-1 py-2">
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">ນ້ຳໜັກ</span>
                    <span class="text-sm">{{ parcelData.total_weight }} {{ parcelData.weight_unit }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">ຈຳນວນ</span>
                    <span class="text-sm">{{ parcelData.item_count }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">ຂະໜາດ</span>
                    <span class="text-sm">{{ parcelData.total_dimension_length }} cm</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">ມູນຄ່າສິນຄ້າ(COD):</span>
                    <span class="text-sm">₭ {{ parcelData.total_price != null ? parcelData.total_price.toLocaleString() : "-" }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">{{ freightLabel }}</span>
                    <span class="text-sm">₭ {{ parcelData.total_freight != null ? parcelData.total_freight.toLocaleString() : "-" }}</span>
                  </div>

                  <!-- Total Row with Gray Background -->
                  <div class="total-row bg-gray-100 flex justify-between items-center rounded mt-2">
                    <span class="text-sm font-semibold">ລວມທັງໝົດ</span>
                    <span class="text-sm font-semibold text-red-500">
                      ₭ {{ amountToPay.toLocaleString() }}
                    </span>
                  </div>
                </div>

                <!-- Remark Section -->
                <div v-if="parcelData.remark" class="mt-2">
                  <div class="dashed-line"></div>
                  <p class="text-sm text-gray-600">ໝາຍເຫດ: {{ parcelData.remark }}</p>
                </div>

                <!-- Change destination action — the server decides, not the client -->
                <div v-if="canEditDestination" class="py-2 mt-2">
                  <a-button
                    block
                    class="!border-red-500 !text-red-500 hover:!bg-red-50"
                    @click="$emit('edit-destination', parcelData)"
                  >
                    <EditOutlined class="!mr-1" />
                    {{ t('changeDestination.action') }}
                  </a-button>
                </div>
                <p v-else-if="blockedMessage" class="text-xs text-gray-400 py-2 mt-2">
                  {{ blockedMessage }}
                </p>

                <!-- Action Buttons -->
                <div class="flex justify-end py-2 mt-2">
                  <!-- <a
                    @click="trackingParcel(parcelData.bill_number || parcelData.shipment_number)"
                    class="!mr-3 cursor-pointer"
                  >
                    <LinkOutlined class="text-2xl !text-blue-600" />
                  </a> -->
                  <a
                    :href="`https://wa.me/+856020${parcelData.receiver_phone_number}`"
                    target="_blank"
                    rel="noopener"
                  >
                    <WhatsAppOutlined class="text-2xl !text-green-600" />
                  </a>
                </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Tracking Timeline -->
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

  <!-- Requested change details -->
  <a-modal
    :open="requestedInfoOpen"
    :title="t('changeDestination.requestedInfo')"
    :footer="null"
    :width="440"
    @cancel="requestedInfoOpen = false"
  >
    <div v-if="showChangeStatus">
      <div class="flex items-start gap-2 !mb-4">
        <CheckCircleFilled v-if="isChangeApproved" class="!text-green-600 mt-0.5" />
        <ClockCircleFilled v-else class="!text-amber-500 mt-0.5" />
        <div>
          <p class="text-sm font-semibold" :class="isChangeApproved ? 'text-green-700' : 'text-amber-700'">
            {{ isChangeApproved ? t('changeDestination.approvedTitle') : t('changeDestination.pendingTitle') }}
          </p>
          <p class="text-xs text-gray-500">
            {{ isChangeApproved ? t('changeDestination.approvedDesc') : t('changeDestination.pendingDesc') }}
          </p>
        </div>
      </div>

      <p class="text-sm font-semibold text-gray-700 !mb-2">
        {{ t('changeDestination.newDestInfo') }}
      </p>
      <div class="border border-gray-200 rounded px-3 py-3">
        <div v-for="row in requestedRows" :key="row.label" class="flex justify-between py-1 gap-3">
          <span class="text-sm text-gray-500 shrink-0">{{ row.label }}</span>
          <span class="text-sm text-right">
            <span class="text-gray-400 line-through !mr-2">{{ row.from }}</span>
            <span class="font-semibold text-red-500">{{ row.to }}</span>
          </span>
        </div>
        <div v-if="!requestedRows.length" class="text-sm text-gray-400 text-center py-2">
          {{ t('changeDestination.noChangeRows') }}
        </div>
        <div
          v-if="changeRequest.customer_remark"
          class="flex justify-between py-1 gap-3 border-t border-gray-100 !mt-2 !pt-2"
        >
          <span class="text-sm text-gray-500 shrink-0">{{ t('changeDestination.remark') }}</span>
          <span class="text-sm text-right">{{ changeRequest.customer_remark }}</span>
        </div>
      </div>
    </div>
  </a-modal>

  <CancelUpdateRequestModal
    v-model="cancelOpen"
    :shipment-number="shipmentNumber"
    @cancelled="onRequestCancelled"
    @refresh="onCancelRefused"
  />
</template>

<script setup lang="ts">
import {
  CloseOutlined,
  CopyOutlined,
  ArrowRightOutlined,
  LinkOutlined,
  WhatsAppOutlined,
  LeftOutlined,
  RightOutlined,
  EditOutlined,
  CheckCircleFilled,
  ClockCircleFilled,
} from "@ant-design/icons-vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { computed, ref, watch, nextTick } from "vue";
import { useUpdateRequestStore } from "@/stores/parcel/updateRequestStore";
import { useUserStore } from "@/stores/useUserStore";
import { resolveUpdateRequestUi, type UpdateRequestUi } from "@/utils/updateRequest";
import CancelUpdateRequestModal from "@/components/modals/CancelUpdateRequestModal.vue";

const { t } = useI18n();
const updateRequestStore = useUpdateRequestStore();
const userStore = useUserStore();
import { message } from "ant-design-vue";
import logo from "@/assets/images/logo_hal.png";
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
  // Show the "Edit destination" action (only for eligible/arrived parcels).
  allowEditDestination: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits([
  "update:modelValue",
  "confirm",
  "prev",
  "next",
  "edit-destination",
]);

const shipmentNumber = computed((): string =>
  String(props.parcelData?.bill_number || props.parcelData?.shipment_number || "")
);

// The sender's latest update request. Source of truth is the server — never
// localStorage, and never the tracking payload (that endpoint is public, so the
// backend deliberately refuses to carry the request on it).
const changeRequest = computed(() => updateRequestStore.request);

const isChangeApproved = computed(
  (): boolean => changeRequest.value?.status === "approved"
);

// Drives the status banner/tag/header. Gate on the resolved enum, NOT on
// `changeRequest` truthiness: a rejected request is still a truthy object, and the
// design says it must "render like never requested" (see resolveUpdateRequestUi).
// Sharing the enum keeps the banner and the Edit button from contradicting each other.
const showChangeStatus = computed(
  (): boolean => uiState.value === "pending" || uiState.value === "approved"
);

// One enum drives both the button slot and the banner slot, so they cannot disagree.
// Every failure (dark flag, 404, wrong role, network) degrades to "hidden".
const uiState = computed((): UpdateRequestUi =>
  resolveUpdateRequestUi({
    eligibility: updateRequestStore.eligibility,
    request: updateRequestStore.request,
    isCompanyAccount: userStore.isCompanyAccount,
  })
);

const canEditDestination = computed(
  (): boolean => props.allowEditDestination && uiState.value === "canEdit"
);

// Shown as a hint when the server says the parcel cannot be corrected right now.
const blockedMessage = computed((): string =>
  props.allowEditDestination && uiState.value === "blocked"
    ? updateRequestStore.eligibility?.message || ""
    : ""
);

const requestedInfoOpen = ref(false);
const cancelOpen = ref(false);

// Old → new rows for the requested-details dialog. A null `new_*` means "not
// requested", not "requested as null" — those rows are omitted entirely.
const requestedRows = computed(() => {
  const r = changeRequest.value;
  if (!r) return [];
  const rows: { label: string; from: string; to: string }[] = [];
  if (r.new_receiver_name != null) {
    rows.push({
      label: t("changeDestination.receiverName"),
      from: r.old_receiver_name || "-",
      to: r.new_receiver_name,
    });
  }
  if (r.new_receiver_tel != null) {
    rows.push({
      label: t("changeDestination.receiverPhone"),
      from: r.old_receiver_tel || "-",
      to: r.new_receiver_tel,
    });
  }
  if (r.new_end_branch != null) {
    rows.push({
      label: t("changeDestination.newDestination"),
      from: r.old_end_branch?.name || "-",
      to: r.new_end_branch.name,
    });
  }
  if (r.new_cod_amount != null) {
    rows.push({
      label: t("changeDestination.codAmount"),
      from: `₭ ${Number(r.old_cod_amount ?? 0).toLocaleString()}`,
      to: `₭ ${r.new_cod_amount.toLocaleString()}`,
    });
  }
  return rows;
});

// Load eligibility + the latest request whenever the drawer shows a parcel.
// Both are fired in parallel inside the store and neither may block rendering.
watch(
  [() => props.modelValue, shipmentNumber],
  ([open, num]) => {
    requestedInfoOpen.value = false;
    cancelOpen.value = false;
    if (!open || !num) return;
    if (userStore.isCompanyAccount) return; // would be a bare 403
    // Only fetch (and therefore show) the change-destination status on the surface that
    // actually offers the edit action. Elsewhere, reset so a request loaded for a
    // previous parcel cannot leak its banner onto this drawer (the store is a singleton).
    if (!props.allowEditDestination) {
      updateRequestStore.reset();
      return;
    }
    updateRequestStore.loadFor(String(num));
  },
  { immediate: true }
);

// Withdrawing a pending request (backend §1.5). The cancel's answer already replaced
// the request in the store; eligibility is re-read because the bill may be filed again.
const onRequestCancelled = () => {
  if (shipmentNumber.value) updateRequestStore.refreshEligibility(shipmentNumber.value);
};
// Refused (decided meanwhile, branch started acting…): re-read both so the banner is true.
const onCancelRefused = () => {
  const num = shipmentNumber.value;
  if (!num) return;
  updateRequestStore.refreshRequest(num);
  updateRequestStore.refreshEligibility(num);
};

// Pay type from the API — the response may use either "paid_type" or "shipment_pay_type".
const payType = computed((): string => {
  const d = props.parcelData as any;
  return d?.paid_type || d?.shipment_pay_type || "";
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
  if (isOriginFreight.value) return "ຄ່າຂົນສົ່ງຕົ້ນທາງ";
  if (isDestinationFreight.value) return "ຄ່າຂົນສົ່ງປາຍທາງ";
  return "ຄ່າຂົນສົ່ງ";
});

// Amount the receiver must pay: COD always, plus freight only when paid at destination.
const amountToPay = computed((): number => {
  const d = props.parcelData as any;
  const price = d?.total_price != null ? d.total_price : 0;
  const freight = d?.total_freight != null ? d.total_freight : 0;
  return isOriginFreight.value ? price : freight + price;
});

const barcodeRef = ref<SVGElement | null>(null);

const handleCancel = () => {
  emit("update:modelValue", false);
};

// Watermark configuration
const TILE_W = 190;
const TILE_H = 110;
const ANGLE = -22;
const FONT_PX = 10;
const COLOR = "rgba(0,0,0,0.06)";

type Cell = { top: number; left: number };

// Generate watermark text
const watermarkText = computed(() => {
  if (!props.parcelData) return "";
  const from = `${props.parcelData.from_branch_prefix || props.parcelData.start_branch?.prefix || ""}-${props.parcelData.from_branch || props.parcelData.start_branch?.name || ""}`;
  const to = `${props.parcelData.destination_branch_prefix || props.parcelData.end_branch?.prefix || ""}-${props.parcelData.destination_branch || props.parcelData.end_branch?.name || ""}`;
  const date = props.parcelData.pickup_date || props.parcelData.start_date_actual || "";
  const product = props.parcelData.parcel_category_name || props.parcelData.parcel?.parcel_category?.name || "";
  const size = props.parcelData.total_dimension_length || "";
  const price = props.parcelData.total_price || "";
  const code = props.parcelData.bill_number || props.parcelData.shipment_number || "";
  return `${code} · ${from} → ${to} · ${date} · ${product} · ${size} · ${price} ₭`;
});

// Generate watermark grid cells
const getWatermarkCells = (w = 400, h = 600): Cell[] => {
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

// Style for each watermark cell
const cellStyle = (pos: Cell) => ({
  position: "absolute",
  top: `${pos.top + TILE_H / 2}px`,
  left: `${pos.left + TILE_W / 2}px`,
  transform: `translate(-50%, -50%) rotate(${ANGLE}deg)`,
  transformOrigin: "center",
  fontWeight: "350",
  fontSize: `${FONT_PX}px`,
  lineHeight: "1.05",
  color: COLOR,
  whiteSpace: "nowrap",
  width: "max-content",
  height: "auto",
  pointerEvents: "none",
  userSelect: "none",
} as Record<string, string>);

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
      // Make barcode responsive full width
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

/* Bill content line height */
.bill-content,
.bill-content p,
.bill-content span {
  line-height: 1.3;
}

/* Dashed line separator - matching PrintBill design */
.dashed-line {
  height: 1px;
  transform: scaleY(0.5);
  transform-origin: center;
  margin: 8px 0;
  background-image: repeating-linear-gradient(
    to right,
    rgba(209, 213, 219, 1) 0,
    rgba(209, 213, 219, 1) 2px,
    transparent 2px,
    transparent 12px
  );
}

/* Total row styling */
.total-row {
  min-height: 32px;
  padding: 8px 12px;
  align-items: center;
}

.total-row span {
  line-height: 1;
  display: inline-block;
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
}

/* Watermark grid */
.wm-grid {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: visible;
  pointer-events: none;
  user-select: none;
}

.wm-cell {
  position: absolute;
}

</style>
