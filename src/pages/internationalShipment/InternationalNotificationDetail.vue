<template>
  <div class="px-3">
    <a-button type="link" class="!mb-2 !px-0" @click="goBack">
      <LeftOutlined class="!mr-1" />
      {{ t('common.back') }}
    </a-button>

    <a-card :loading="store.detailLoading">
      <template v-if="detail">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-lg font-semibold">{{ detail.reference_number }}</p>
            <p class="text-sm text-gray-500">
              {{ formatDate(detail.created_at, 'DD/MM/YYYY | HH:mm') }}
            </p>
          </div>
          <div class="text-right">
            <p class="text-xl font-bold">
              {{ detail.total_bills }} {{ t('international.billUnit') }}
            </p>
            <p class="text-sm text-gray-500">
              {{ t('international.countriesCount', { count: detail.total_countries }) }}
            </p>
          </div>
        </div>

        <a-descriptions :column="1" class="!mt-4" size="small">
          <a-descriptions-item :label="t('international.receiverName')">
            {{ detail.receiver_name || '-' }}
          </a-descriptions-item>
          <a-descriptions-item :label="t('international.receiverTel')">
            {{ detail.receiver_tel || '-' }}
          </a-descriptions-item>
          <a-descriptions-item :label="t('international.destinationBranch')">
            {{ branchLabel(detail.destination_branch_id) }}
          </a-descriptions-item>
        </a-descriptions>

        <div v-for="group in detail.groups" :key="group.zone_code" class="!mt-6">
          <div class="!mb-2 flex items-center justify-between">
            <p class="font-semibold">
              {{ zoneOf(group.zone_code).flag }} {{ t(zoneOf(group.zone_code).labelKey) }}
            </p>
            <a-tag color="default">{{ group.count }} {{ t('international.billUnit') }}</a-tag>
          </div>

          <a-table
            size="small"
            :columns="columns"
            :data-source="group.bills"
            :pagination="false"
            :scroll="{ x: 720 }"
            row-key="id"
          >
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'no'">{{ index + 1 }}</template>
              <template v-else-if="column.key === 'shipmentNumber'">
                <span v-if="record.shipment_number">{{ record.shipment_number }}</span>
                <span v-else class="text-gray-400">-</span>
              </template>
              <template v-else-if="column.key === 'status'">
                <a-tag :color="STATUS_COLOR[record.status]">
                  {{ t(`international.status.${record.status}`) }}
                </a-tag>
              </template>
            </template>
          </a-table>
        </div>
      </template>

      <EmptyState v-else-if="!store.detailLoading" :image-src="''" :message="t('international.notFound')" />
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { message } from "ant-design-vue";
import { LeftOutlined } from "@ant-design/icons-vue";
import { useInternationalNotificationStore } from "@/stores/internationalShipment/internationalNotificationStore";
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";
import { STATUS_COLOR, ZONE_BY_CODE } from "@/constants/internationalShipment";
import { formatDate } from "@/utils/format";
import { messageOf } from "@/utils/claim";
import EmptyState from "@/components/EmptyState.vue";
import type { ZoneCode } from "@/types/internationalShipment";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useInternationalNotificationStore();
const manageOrderStore = useManageOrderStore();

const detail = computed(() => store.detail);
const zoneOf = (code: ZoneCode) => ZONE_BY_CODE[code];

/**
 * §2.4, like §2.3, returns only `destination_branch_id`. Resolved against the branch
 * listing; the raw id shows if that call has not answered.
 */
function branchLabel(branchId: number | null) {
  if (!branchId) return "-";
  const branch = manageOrderStore.originBranches.find(
    (row: any) => String(row.value) === String(branchId)
  );
  if (!branch) return `#${branchId}`;
  return branch.code ? `${branch.code} - ${branch.label}` : branch.label;
}

const columns = computed(() => [
  { title: t("international.column.no"), key: "no", width: 70 },
  {
    title: t("international.column.vendorNumber"),
    dataIndex: "vendor_tracking_number",
    key: "vendorNumber",
  },
  { title: t("international.column.shipmentNumber"), key: "shipmentNumber", width: 190 },
  { title: t("international.column.status"), key: "status", width: 150 },
]);

const goBack = () => router.back();

onMounted(async () => {
  if (!manageOrderStore.originBranches.length) {
    manageOrderStore.fetchOriginBranch().catch(() => {
      /* the row falls back to the raw branch id */
    });
  }
  try {
    await store.fetchDetail(route.params.id as string);
  } catch (error: any) {
    // 404 means the submission is not this customer's.
    message.error(messageOf(error?.response?.data) || t("international.notFound"));
  }
});
</script>
