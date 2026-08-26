<template>
  <div class="px-3">
    <a-card>
      <div class="!mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-lg font-semibold">
            {{ t('international.historyTitle') }}
            <a-tag color="red" class="!ml-2 !rounded-full !px-3 !py-1 !text-base !font-bold">
              {{ store.list.length.toLocaleString() }}
            </a-tag>
          </p>
          <p class="text-sm text-gray-500">{{ t('international.historyHint') }}</p>
        </div>
        <a-button type="primary" class="!bg-red-500 !text-white" @click="goCreate">
          <PlusOutlined class="!mr-1" />
          {{ t('international.newReport') }}
        </a-button>
      </div>

      <a-spin :spinning="store.listLoading">
        <div v-if="store.list.length" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div
            v-for="item in store.list"
            :key="item.id"
            class="cursor-pointer rounded-lg border border-gray-200 !p-4 transition hover:border-red-300 hover:shadow-sm"
            @click="goDetail(item.id)"
          >
            <div class="!mb-3 flex items-center justify-between text-sm text-gray-500">
              <span>{{ formatDate(item.created_at, 'DD/MM/YYYY | HH:mm') }}</span>
              <span class="font-semibold text-red-500">{{ item.reference_number }}</span>
            </div>

            <div class="flex justify-between gap-3 text-sm">
              <span class="text-gray-500">{{ t('international.receiverName') }}</span>
              <span class="text-right font-semibold">
                {{ item.receiver_name || '-' }} - {{ item.receiver_tel || '-' }}
              </span>
            </div>
            <div class="!mt-1 flex justify-between gap-3 text-sm">
              <span class="shrink-0 text-gray-500">{{ t('international.destinationBranch') }}</span>
              <span class="text-right font-semibold">{{ branchLabel(item.destination_branch_id) }}</span>
            </div>

            <div class="!my-3 border-t border-dashed border-gray-200"></div>

            <div
              v-for="zone in zonesOf(item)"
              :key="zone.code"
              class="!mb-1 flex justify-between text-sm"
            >
              <span>{{ zone.flag }} {{ t(zone.labelKey) }}</span>
              <span class="font-semibold">{{ zone.count }} {{ t('international.billUnit') }}</span>
            </div>

            <div class="!mt-3 text-right text-xs text-gray-400">
              {{ t('international.historySummary', {
                bills: item.total_bills,
                countries: item.total_countries,
              }) }}
            </div>
          </div>
        </div>

        <EmptyState v-else-if="!store.listLoading" :image-src="''" :message="t('international.empty')" />
      </a-spin>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { message } from "ant-design-vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { useInternationalNotificationStore } from "@/stores/internationalShipment/internationalNotificationStore";
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";
import { ZONES } from "@/constants/internationalShipment";
import { formatDate } from "@/utils/format";
import { messageOf } from "@/utils/claim";
import EmptyState from "@/components/EmptyState.vue";
import type { NotificationListItem } from "@/types/internationalShipment";

const { t } = useI18n();
const router = useRouter();
const store = useInternationalNotificationStore();
const manageOrderStore = useManageOrderStore();

/**
 * §2.3 rows carry only `destination_branch_id`, no branch name — unlike the flat bill
 * list, which inlines the whole destination. The branch listing already loaded for
 * the address picker resolves it; the raw id is shown if that call has not answered.
 */
function branchLabel(branchId: number | null) {
  if (!branchId) return "-";
  const branch = manageOrderStore.originBranches.find(
    (row: any) => String(row.value) === String(branchId)
  );
  if (!branch) return `#${branchId}`;
  return branch.code ? `${branch.code} - ${branch.label}` : branch.label;
}

/** Only the zones this submission actually used, in the canonical ch / th / vn order. */
function zonesOf(item: NotificationListItem) {
  return ZONES.map((zone) => ({ ...zone, count: item.zone_counts?.[zone.code] ?? 0 })).filter(
    (zone) => zone.count > 0
  );
}

const goCreate = () => router.push({ name: "international-create" });
const goDetail = (id: number) =>
  router.push({ name: "international-notification-detail", params: { id } });

onMounted(async () => {
  if (!manageOrderStore.originBranches.length) {
    manageOrderStore.fetchOriginBranch().catch(() => {
      /* the card falls back to the raw branch id */
    });
  }
  try {
    await store.fetchList();
  } catch (error: any) {
    message.error(messageOf(error?.response?.data) || t("international.loadError"));
  }
});
</script>
