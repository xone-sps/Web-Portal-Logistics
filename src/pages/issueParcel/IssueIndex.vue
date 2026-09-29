<template>
  <div class="px-3">
    <a-alert
      v-if="!config.available && !config.loading"
      type="warning"
      show-icon
      class="!mb-3"
      :message="t('issue.configUnavailable')"
    />

    <a-card>
      <div class="!mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-lg font-semibold">
            {{ t('issue.listTitle') }}
            <a-tag color="red" class="!ml-2 !rounded-full !px-3 !py-1 !text-base !font-bold">
              {{ store.total.toLocaleString() }}
            </a-tag>
          </p>
          <!-- The tabs group customer terms, which span several internal statuses,
               so filtering happens over what has been loaded. Saying so keeps the
               row count from looking wrong. -->
          <p v-if="store.hasMore" class="!mt-1 text-xs text-gray-400">
            {{ t('issue.loadedOf', { loaded: store.loaded.length, total: store.total }) }}
          </p>
        </div>

        <div class="flex items-center gap-3">
          <div class="w-80">
            <a-input-search
              v-model:value="search"
              :placeholder="t('issue.searchPlaceholder')"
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
            {{ t('issue.newReport') }}
          </a-button>
        </div>
      </div>

      <a-tabs :active-key="store.tab" @change="onTabChange">
        <a-tab-pane v-for="tab in CLAIM_TABS" :key="tab.key" :tab="t(tab.labelKey)" />
      </a-tabs>

      <a-table
        :columns="columns"
        :data-source="store.visibleList"
        :loading="store.listLoading"
        :pagination="false"
        :scroll="{ x: 1100 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'no'">{{ index + 1 }}</template>

          <template v-else-if="column.key === 'date'">
            {{ formatDate(record.created_at, 'DD/MM/YYYY HH:mm') }}
          </template>

          <template v-else-if="column.key === 'claimNo'">
            <span class="font-semibold">{{ record.claim_no }}</span>
          </template>

          <template v-else-if="column.key === 'bill'">
            <!-- shipment_number is the FIRST bill; say how many more there are. -->
            {{ claimBillsText(record, (count) => t('issue.moreBills', { count })) }}
          </template>

          <template v-else-if="column.key === 'kind'">
            <!-- null on a multi-bill claim: each bill can be a different kind. -->
            <a-tag v-if="record.claim_kind" color="blue">{{ kindLabel(record.claim_kind) }}</a-tag>
            <a-tag v-else-if="(record.parcels?.total ?? 0) > 1">{{ t('issue.multiKind') }}</a-tag>
            <span v-else>-</span>
          </template>

          <template v-else-if="column.key === 'status'">
            <div class="flex items-center gap-2">
              <ClaimStatusTag :claim="record" />
              <a-tooltip v-if="config.needsClaimantAction(record)" :title="record.info_request">
                <ExclamationCircleOutlined class="text-orange-500" />
              </a-tooltip>
            </div>
            <ClaimOutcomeLine :claim="record" class="!mt-1" />
          </template>

          <template v-else-if="column.key === 'amount'">
            {{ formatClaimAmount(record.claimed_amount) }} {{ t('issue.kip') }}
          </template>

          <template v-else-if="column.key === 'action'">
            <a-button type="link" class="!px-0" @click="goDetail(record.id)">
              <EyeOutlined class="!mr-1" />
              {{ t('common.viewDetails') }}
            </a-button>
          </template>
        </template>

        <template #emptyText>
          <EmptyState :image-src="''" :message="t('issue.empty')" />
        </template>
      </a-table>

      <div v-if="store.hasMore" class="mt-4 flex justify-center">
        <a-button :loading="store.loadingMore" @click="loadMore">
          {{ t('issue.loadMore') }}
        </a-button>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import {
  ExclamationCircleOutlined,
  EyeOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import { useClaimStore } from "@/stores/claim/claimStore";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import { CLAIM_TABS, type ClaimTabKey } from "@/constants/claim";
import { formatDate } from "@/utils/format";
import { claimBillsText, errorMessageOf, formatClaimAmount } from "@/utils/claim";
import EmptyState from "@/components/EmptyState.vue";
import ClaimStatusTag from "./components/ClaimStatusTag.vue";
import ClaimOutcomeLine from "./components/ClaimOutcomeLine.vue";

const { t } = useI18n();
const router = useRouter();
const store = useClaimStore();
const config = useClaimConfigStore();

const search = ref(store.search);

const columns = computed(() => [
  { title: t("issue.column.no"), key: "no", width: 70 },
  { title: t("issue.column.date"), key: "date", width: 160 },
  { title: t("issue.column.claimNo"), key: "claimNo", width: 180 },
  { title: t("issue.column.shipmentNumber"), key: "bill", width: 220 },
  { title: t("issue.column.kind"), key: "kind", width: 140 },
  { title: t("issue.column.status"), key: "status", width: 220 },
  { title: t("issue.column.amount"), key: "amount", width: 160 },
  { title: t("issue.column.action"), key: "action", width: 130, fixed: "right" },
]);

/** Kind labels are published by config; there is no local table to fall back to. */
function kindLabel(kind: string) {
  return config.kindLabels[kind] || kind;
}

async function load() {
  try {
    await store.reloadList();
  } catch (error: any) {
    message.error(errorMessageOf(error, t("issue.fileTooLarge")) || t("issue.loadError"));
  }
}

function onSearch() {
  store.search = search.value;
  return load();
}

function onTabChange(key: ClaimTabKey) {
  store.setTab(key);
}

async function loadMore() {
  try {
    await store.loadNextPage();
  } catch (error: any) {
    message.error(errorMessageOf(error, t("issue.fileTooLarge")) || t("issue.loadError"));
  }
}

function goCreate() {
  router.push({ name: "issue-create" });
}

function goDetail(id: number) {
  router.push({ name: "issue-detail", params: { id } });
}

onMounted(() => {
  // Config first: without it there are no status labels to render.
  config.load();
  load();
});
</script>
