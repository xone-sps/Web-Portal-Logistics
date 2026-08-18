<template>
  <div>
    <div class="mb-3 flex flex-wrap items-center gap-3">
      <a-input-search
        v-model:value="query"
        :placeholder="t('issue.searchPlaceholder')"
        style="width: 340px"
        @search="reload"
      >
        <template #enterButton>
          <a-button class="!border-red-500 !bg-red-500 !text-white hover:!bg-red-400">
            <SearchOutlined />
          </a-button>
        </template>
      </a-input-search>

      <div class="ml-auto">
        <a-pagination
          :current="store.shipmentsPage"
          :page-size="store.shipmentsPerPage"
          :total="store.shipmentsTotal"
          :show-size-changer="false"
          size="small"
          @change="onPageChange"
        />
      </div>
    </div>

    <a-table
      :columns="columns"
      :data-source="store.shipments"
      :loading="store.shipmentsLoading"
      :pagination="false"
      :scroll="{ y: scrollY }"
      row-key="id"
      size="middle"
      :custom-row="customRow"
      :row-class-name="rowClassName"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'pick'">
          <a-radio :checked="isSelected(record)" @click.stop="select(record)" />
        </template>
        <template v-else-if="column.key === 'no'">{{ index + 1 }}</template>
        <template v-else-if="column.key === 'date'">
          {{ record.created_at ? formatDate(record.created_at, 'DD/MM/YYYY HH:mm') : '-' }}
        </template>
        <template v-else-if="column.key === 'bill'">
          <span class="font-semibold">{{ billNumber(record) || '-' }}</span>
        </template>
        <template v-else-if="column.key === 'sender'">
          {{ senderName(record) || '-' }}
          <span v-if="senderTel(record)" class="text-gray-500">· {{ senderTel(record) }}</span>
        </template>
        <template v-else-if="column.key === 'parcelType'">
          {{ parcelTypeName(record) || '-' }}
        </template>
        <template v-else-if="column.key === 'status'">
          <a-tag v-if="shipmentStatusLabel(record)" color="green">
            {{ shipmentStatusLabel(record) }}
          </a-tag>
          <span v-else>-</span>
        </template>
      </template>

      <template #emptyText>
        <EmptyState :image-src="''" :message="t('issue.noParcelFound')" />
      </template>
    </a-table>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { SearchOutlined } from "@ant-design/icons-vue";
import { useClaimStore } from "@/stores/claim/claimStore";
import { formatDate } from "@/utils/format";
import EmptyState from "@/components/EmptyState.vue";
import {
  billNumber,
  parcelId,
  parcelTypeName,
  senderName,
  senderTel,
  shipmentStatusLabel,
  type ParcelLike,
} from "./parcelDisplay";

/**
 * The bill picker.
 *
 * This list is a convenience only. Whether a bill can actually be claimed is decided
 * by the eligibility call the wizard makes on "next" — a row appearing here is not
 * permission to claim it.
 */
const props = withDefaults(
  defineProps<{ modelValue?: ParcelLike; scrollY?: number }>(),
  { scrollY: 420 }
);

const emit = defineEmits<{ (e: "update:modelValue", parcel: ParcelLike): void }>();

const { t } = useI18n();
const store = useClaimStore();

const query = ref("");

const columns = computed(() => [
  { title: "", key: "pick", width: 48 },
  { title: t("issue.column.no"), key: "no", width: 70 },
  { title: t("issue.column.date"), key: "date", width: 160 },
  { title: t("issue.column.shipmentNumber"), key: "bill", width: 190 },
  { title: t("issue.column.sender"), key: "sender" },
  { title: t("issue.parcelType"), key: "parcelType", width: 140 },
  { title: t("issue.column.status"), key: "status", width: 150 },
]);

function isSelected(record: any) {
  return !!props.modelValue && parcelId(props.modelValue) === parcelId(record);
}

function select(record: any) {
  emit("update:modelValue", record);
}

/** Clicking anywhere in the row selects it, as tapping the card does in the app. */
const customRow = (record: any) => ({ onClick: () => select(record) });

const rowClassName = (record: any) =>
  isSelected(record) ? "claim-picker-row-selected cursor-pointer" : "cursor-pointer";

function load(page = 1) {
  return store.fetchShipments({ page, query: query.value });
}

function reload() {
  return load(1);
}

function onPageChange(page: number) {
  return load(page);
}

onMounted(() => {
  if (!store.shipments.length) load();
});
</script>

<style scoped>
:deep(.claim-picker-row-selected) > td {
  background-color: #fef2f2 !important;
}
</style>
