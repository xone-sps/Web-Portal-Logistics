<template>
  <div class="px-3">
    <a-card>
      <div class="!mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-lg font-semibold">
            {{ t('international.listTitle') }}
            <a-tag color="red" class="!ml-2 !rounded-full !px-3 !py-1 !text-base !font-bold"> 
              {{ store.counts.all.toLocaleString() }}
            </a-tag>
          </p>
          <p class="text-sm text-gray-500">{{ t('international.listHint') }}</p>
        </div>

        <div class="flex items-center gap-3">
          <div class="w-96">
            <a-input-search
              v-model:value="search"
              :maxlength="60"
              :placeholder="t('international.searchPlaceholder')"
              @search="onSearch"
            >
              <template #enterButton>
                <a-button class="!border-blue-600 !bg-blue-500 !text-white hover:!bg-blue-400">
                  <SearchOutlined />
                </a-button>
              </template>
            </a-input-search>
          </div>
          <a-button type="primary" class="!bg-red-500 !text-white" @click="goCreate">
            <PlusOutlined class="!mr-1" />
            {{ t('international.newReport') }}
          </a-button>
        </div>
      </div>

      <!-- Badges come from `counts` (whole search result), never from `total`
           (only the selected tab's set) — see §2.4b. -->
      <a-tabs :active-key="store.tab" @change="onTabChange">
        <a-tab-pane v-for="tab in BILL_TABS" :key="tab.key">
          <template #tab>
            <span class="flex items-center gap-2">
              {{ t(tab.labelKey) }}
              <a-badge
                :count="store.counts[tab.countKey]"
                show-zero
                :number-style="{
                  backgroundColor: store.tab === tab.key ? '#ef4444' : '#d1d5db',
                }"
              />
            </span>
          </template>
        </a-tab-pane>
      </a-tabs>

      <a-table
        :columns="columns"
        :data-source="store.rows"
        :loading="store.loading"
        :pagination="false"
        :scroll="{ x: 1200 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'no'">
            {{ (store.currentPage - 1) * store.perPage + index + 1 }}
          </template>

          <template v-else-if="column.key === 'date'">
            {{ formatDate(record.created_at, 'DD/MM/YYYY HH:mm') }}
          </template>

          <template v-else-if="column.key === 'zone'">
            <span class="whitespace-nowrap">
              {{ zoneOf(record.zone_code).flag }} {{ t(zoneOf(record.zone_code).labelKey) }}
            </span>
          </template>

          <template v-else-if="column.key === 'vendorNumber'">
            <span class="font-semibold">{{ record.vendor_tracking_number }}</span>
          </template>

          <template v-else-if="column.key === 'shipmentNumber'">
            <span v-if="record.shipment_number" class="font-semibold">
              {{ record.shipment_number }}
            </span>
            <span v-else class="text-gray-400">-</span>
          </template>

          <template v-else-if="column.key === 'status'">
            <!-- `status_label` is already localised server-side; re-mapping the enum
                 here is how the two screens start disagreeing. -->
            <a-tag :color="STATUS_COLOR[record.status]">{{ record.status_label }}</a-tag>
          </template>

          <template v-else-if="column.key === 'receiver'">
            <div>{{ record.receiver_name || '-' }}</div>
            <div class="text-xs text-gray-500">{{ record.receiver_tel || '-' }}</div>
          </template>

          <template v-else-if="column.key === 'destination'">
            <div>{{ record.destination?.branch_name || '-' }}</div>
            <!-- branch_code is null when the branch has no real code; the API already
                 mapped the "-" placeholder away, so never print a bare dash. -->
            <div v-if="branchCodeOf(record)" class="text-xs text-gray-500">
              {{ branchCodeOf(record) }}
            </div>
          </template>

          <template v-else-if="column.key === 'action'">
            <a-button type="link" class="!px-0" @click="goDetail(record.notification_id)">
              <EyeOutlined class="!mr-1" />
              {{ record.reference_number }}
            </a-button>
          </template>
        </template>

        <template #emptyText>
          <EmptyState :image-src="''" :message="t('international.empty')" />
        </template>
      </a-table>

      <!-- Pagination follows `total`, which tracks the SELECTED tab. -->
      <div class="!mt-4 flex justify-end">
        <a-pagination
          :current="store.currentPage"
          :page-size="store.perPage"
          :total="store.total"
          :page-size-options="['10', '20', '50', '100']"
          show-size-changer
          :show-total="(total: number) => t('international.showTotal', { total })"
          @change="onPageChange"
          @show-size-change="onPageSizeChange"
        />
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { message } from "ant-design-vue";
import { EyeOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons-vue";
import { useInternationalBillStore } from "@/stores/internationalShipment/internationalBillStore";
import {
  BILL_TABS,
  STATUS_COLOR,
  ZONE_BY_CODE,
  type BillTabKey,
} from "@/constants/internationalShipment";
import { formatDate } from "@/utils/format";
import { messageOf } from "@/utils/claim";
import EmptyState from "@/components/EmptyState.vue";
import type { BillRow, ZoneCode } from "@/types/internationalShipment";

const { t } = useI18n();
const router = useRouter();
const store = useInternationalBillStore();

const search = ref(store.search);

const zoneOf = (code: ZoneCode) => ZONE_BY_CODE[code];

/** `branch_prefix` is the documented fallback — the two columns can diverge. */
const branchCodeOf = (row: BillRow) =>
  row.destination?.branch_code || row.destination?.branch_prefix || "";

const columns = computed(() => [
  { title: t("international.column.no"), key: "no", width: 70 },
  { title: t("international.column.date"), key: "date", width: 160 },
  { title: t("international.column.zone"), key: "zone", width: 130 },
  { title: t("international.column.vendorNumber"), key: "vendorNumber", width: 200 },
  { title: t("international.column.shipmentNumber"), key: "shipmentNumber", width: 190 },
  { title: t("international.column.status"), key: "status", width: 150 },
  { title: t("international.column.receiver"), key: "receiver", width: 170 },
  { title: t("international.column.destination"), key: "destination", width: 220 },
  { title: t("international.column.reference"), key: "action", width: 160, fixed: "right" },
]);

async function run(action: Promise<unknown>) {
  try {
    await action;
  } catch (error: any) {
    message.error(messageOf(error?.response?.data) || t("international.loadError"));
  }
}

const onSearch = () => run(store.setSearch(search.value));
const onTabChange = (key: BillTabKey) => run(store.setTab(key));
const onPageChange = (page: number) => run(store.goToPage(page));

function onPageSizeChange(_: number, size: number) {
  store.perPage = size;
  return run(store.goToPage(1));
}

const goCreate = () => router.push({ name: "international-create" });
const goDetail = (id: number) =>
  router.push({ name: "international-notification-detail", params: { id } });

onMounted(() => run(store.fetch(1)));
</script>
