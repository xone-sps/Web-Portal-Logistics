<template>
  <div class="px-3">
    <!-- Success panel. Shown INSTEAD of the form, because a submitted number cannot
         be submitted again — re-posting it comes back as `already_exists`. -->
    <a-card v-if="store.result">
      <a-result
        :status="createdCount ? 'success' : 'warning'"
        :title="createdCount
          ? t('international.result.successTitle', { count: createdCount })
          : t('international.result.nothingCreated')"
        :sub-title="referenceNumber
          ? t('international.result.reference', { reference: referenceNumber })
          : ''"
      >
        <template #extra>
          <a-button @click="startOver">{{ t('international.result.reportMore') }}</a-button>
          <a-button type="primary" class="!bg-red-500" @click="goBills">
            {{ t('international.result.viewBills') }}
          </a-button>
        </template>
      </a-result>

      <!-- Always rendered: a 200 does not mean every number was accepted (§2.2). -->
      <div v-if="store.result.failed.length" class="!mt-2">
        <a-alert
          type="warning"
          show-icon
          class="!mb-3"
          :message="t('international.result.failedTitle', { count: store.result.failed.length })"
        />
        <a-table
          size="small"
          :columns="failedColumns"
          :data-source="store.result.failed"
          :pagination="false"
          row-key="vendor_tracking_number"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'zone'">
              {{ zoneOf(record.zone_code).flag }} {{ t(zoneOf(record.zone_code).labelKey) }}
            </template>
            <template v-else-if="column.key === 'reason'">
              <span class="text-red-500">{{ t(`international.failReason.${record.reason}`) }}</span>
            </template>
          </template>
        </a-table>
      </div>
    </a-card>

    <template v-else>
      <!-- Destination / receiver -->
      <a-card :loading="store.loading" class="!mb-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-lg font-semibold">{{ t('international.destinationTitle') }}</p>
            <p class="text-sm text-gray-500">{{ t('international.destinationHint') }}</p>
          </div>
          <a-button type="link" class="!px-0 !text-red-500" @click="addressDrawerOpen = true">
            <UserSwitchOutlined class="!mr-1" />
            {{ t('international.changeReceiver') }}
          </a-button>
        </div>

        <a-alert
          v-if="!store.loading && !store.addresses.length"
          type="warning"
          show-icon
          class="!mt-4"
          :message="t('international.noAddress')"
        />

        <a-descriptions v-else :column="1" class="!mt-4" size="small">
          <a-descriptions-item :label="t('international.receiverName')">
            <span class="font-semibold">{{ store.receiverName || '-' }}</span>
          </a-descriptions-item>
          <a-descriptions-item :label="t('international.receiverTel')">
            <span class="font-semibold">{{ store.receiverTel || '-' }}</span>
          </a-descriptions-item>
          <a-descriptions-item :label="t('international.destinationBranch')">
            <span class="font-semibold">{{ store.selectedAddress?.branch_name || '-' }}</span>
          </a-descriptions-item>
        </a-descriptions>
      </a-card>

      <!-- Numbers -->
      <a-card>
        <p class="text-lg font-semibold">{{ t('international.numbersTitle') }}</p>
        <p class="text-sm text-gray-500">{{ t('international.numbersHint') }}</p>

        <a-tabs v-model:activeKey="activeZone" class="!mt-2">
          <a-tab-pane v-for="zone in ZONES" :key="zone.code">
            <template #tab>
              <span class="flex items-center gap-2">
                <span>{{ zone.flag }}</span>
                <span>{{ t(zone.labelKey) }}</span>
                <a-badge
                  :count="filledCount(zone.code)"
                  :number-style="{ backgroundColor: filledCount(zone.code) ? '#ef4444' : '#d1d5db' }"
                  show-zero
                />
              </span>
            </template>

            <!-- vn has no origin branch configured yet, so every vn number is
                 rejected with `no_branch_for_zone` (§1). Say so before submitting. -->
            <a-alert
              v-if="!zone.available"
              type="warning"
              show-icon
              class="!mb-4"
              :message="t('international.zoneUnavailable', { zone: t(zone.labelKey) })"
            />

            <p class="!mb-3 text-sm text-gray-400">{{ t(zone.platformsKey) }}</p>

            <div
              v-for="(_, index) in numbers[zone.code]"
              :key="index"
              class="!mb-3 flex items-center gap-3"
            >
              <span
                class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-300 text-sm"
              >
                {{ index + 1 }}
              </span>
              <a-input
                v-model:value="numbers[zone.code][index]"
                :maxlength="MAX_TRACKING_NUMBER_LENGTH"
                :placeholder="t('international.numberPlaceholder')"
                @press-enter="addRow(zone.code, index)"
              />
              <a-button
                type="text"
                :disabled="numbers[zone.code].length === 1"
                @click="removeRow(zone.code, index)"
              >
                <CloseOutlined class="text-gray-400" />
              </a-button>
            </div>

            <a-button
              block
              type="dashed"
              class="!border-red-300 !text-red-500"
              :disabled="numbers[zone.code].length >= MAX_NUMBERS_PER_ZONE"
              @click="addRow(zone.code)"
            >
              <PlusOutlined class="!mr-1" />
              {{ t('international.addNumber') }}
            </a-button>
            <p
              v-if="numbers[zone.code].length >= MAX_NUMBERS_PER_ZONE"
              class="!mt-2 text-xs text-gray-400"
            >
              {{ t('international.maxNumbers', { max: MAX_NUMBERS_PER_ZONE }) }}
            </p>
          </a-tab-pane>
        </a-tabs>

        <div class="!mt-6 flex items-center justify-between border-t border-gray-100 !pt-4">
          <p class="text-gray-500">{{ t('international.total') }}</p>
          <p class="text-xl font-bold">
            {{ totalNumbers }} {{ t('international.billUnit') }}
          </p>
        </div>

        <a-button
          block
          type="primary"
          size="large"
          class="!mt-4 !bg-red-500"
          :loading="store.submitting"
          :disabled="!canSubmit"
          @click="submit"
        >
          {{ t('international.submit') }}
        </a-button>
      </a-card>
    </template>

    <ReceiveAddressDrawer
      v-model:open="addressDrawerOpen"
      :addresses="store.addresses"
      :selected-id="store.selectedAddressId"
      :customer-name="store.prefill?.customer_name"
      :customer-tel="store.prefill?.customer_tel"
      :saving="store.savingAddress"
      @select="store.selectAddress"
      @create="onCreateAddress"
      @update="onUpdateAddress"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { message } from "ant-design-vue";
import { CloseOutlined, PlusOutlined, UserSwitchOutlined } from "@ant-design/icons-vue";
import { useInternationalCreateStore } from "@/stores/internationalShipment/internationalCreateStore";
import {
  MAX_NUMBERS_PER_ZONE,
  MAX_TRACKING_NUMBER_LENGTH,
  ZONES,
  ZONE_BY_CODE,
} from "@/constants/internationalShipment";
import { messageOf } from "@/utils/claim";
import type { PickUpBranchPayload, ZoneCode } from "@/types/internationalShipment";
import ReceiveAddressDrawer from "./components/ReceiveAddressDrawer.vue";

const { t } = useI18n();
const router = useRouter();
const store = useInternationalCreateStore();

const addressDrawerOpen = ref(false);
const activeZone = ref<ZoneCode>("ch");

/** One input list per zone. Each list always keeps a blank row to type into. */
const numbers = reactive<Record<ZoneCode, string[]>>({ ch: [""], th: [""], vn: [""] });

const zoneOf = (code: ZoneCode) => ZONE_BY_CODE[code];

function cleaned(code: ZoneCode): string[] {
  return numbers[code].map((value) => value.trim()).filter(Boolean);
}

function filledCount(code: ZoneCode) {
  return cleaned(code).length;
}

const totalNumbers = computed(() =>
  ZONES.reduce((sum, zone) => sum + filledCount(zone.code), 0)
);

const canSubmit = computed(
  () => totalNumbers.value > 0 && !!store.selectedAddress && !store.submitting
);

const createdCount = computed(() => store.result?.notification?.total_bills ?? 0);
const referenceNumber = computed(() => store.result?.notification?.reference_number ?? "");

const failedColumns = computed(() => [
  { title: t("international.column.vendorNumber"), dataIndex: "vendor_tracking_number", key: "vendor" },
  { title: t("international.column.zone"), key: "zone", width: 160 },
  { title: t("international.column.reason"), key: "reason", width: 260 },
]);

function addRow(code: ZoneCode, afterIndex?: number) {
  if (numbers[code].length >= MAX_NUMBERS_PER_ZONE) return;
  if (afterIndex != null) numbers[code].splice(afterIndex + 1, 0, "");
  else numbers[code].push("");
}

function removeRow(code: ZoneCode, index: number) {
  if (numbers[code].length === 1) return;
  numbers[code].splice(index, 1);
}

function resetNumbers() {
  (Object.keys(numbers) as ZoneCode[]).forEach((code) => {
    numbers[code] = [""];
  });
}

async function submit() {
  // Only zones that actually have numbers: an empty `tracking_numbers` array is a
  // 422, not an ignored group (§2.2).
  const groups = ZONES.map((zone) => ({
    zone_code: zone.code,
    tracking_numbers: cleaned(zone.code),
  })).filter((group) => group.tracking_numbers.length > 0);

  try {
    const result = await store.submit(groups);
    if (result.notification) {
      message.success(t("international.result.successTitle", { count: result.notification.total_bills }));
    }
    resetNumbers();
  } catch (error: any) {
    message.error(messageOf(error?.response?.data) || t("international.submitError"));
  }
}

function startOver() {
  store.resetResult();
  resetNumbers();
}

function goBills() {
  store.resetResult();
  router.push({ name: "international-bills" });
}

async function onCreateAddress(payload: PickUpBranchPayload) {
  try {
    await store.createAddress(payload);
    message.success(t("common.saveSuccess"));
  } catch (error: any) {
    message.error(messageOf(error?.response?.data) || t("international.address.saveError"));
  }
}

async function onUpdateAddress({ id, payload }: { id: number; payload: Partial<PickUpBranchPayload> }) {
  try {
    await store.updateAddress(id, payload);
    message.success(t("common.saveSuccess"));
  } catch (error: any) {
    message.error(messageOf(error?.response?.data) || t("international.address.saveError"));
  }
}

onMounted(async () => {
  store.resetResult();
  try {
    await store.loadPrefill();
  } catch (error: any) {
    message.error(messageOf(error?.response?.data) || t("international.loadError"));
  }
});
</script>
