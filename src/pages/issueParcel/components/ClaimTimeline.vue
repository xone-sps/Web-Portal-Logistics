<template>
  <div>
    <div v-for="(row, index) in rows" :key="row.id" class="flex gap-3">
      <div class="w-24 shrink-0 pt-1 text-right text-xs leading-5 text-gray-500">
        <div>{{ formatDate(row.created_at, 'DD/MM/YYYY') }}</div>
        <div>{{ formatDate(row.created_at, 'HH:mm:ss') }}</div>
      </div>

      <div class="flex flex-col items-center">
        <span
          class="flex h-8 w-8 items-center justify-center rounded-full"
          :class="index === 0 ? STEP_DOT_CLASS[row.step] : 'bg-gray-100 text-gray-400'"
        >
          <component :is="ICONS[row.step]" />
        </span>
        <span v-if="index < rows.length - 1" class="w-px flex-1 bg-gray-200"></span>
      </div>

      <div class="flex-1 pb-6">
        <p
          class="font-semibold"
          :class="index === 0 ? headClass(row.step) : 'text-gray-600'"
        >
          {{ row.label }}
        </p>
        <!-- With several bills, a row without its bill number is unreadable. -->
        <p v-if="showBill && row.shipment_number" class="text-xs text-gray-400">
          {{ t('issue.billNumber') }}: {{ row.shipment_number }}
        </p>
        <!-- The reason a staff member typed. On a rejection this is the line the
             customer reads most closely, so it is never truncated. -->
        <p v-if="row.reason" class="mt-0.5 text-sm text-gray-500">{{ row.reason }}</p>
      </div>
    </div>

    <p v-if="!rows.length" class="text-sm text-gray-400">{{ t('issue.historyEmpty') }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import {
  CheckCircleFilled,
  ClockCircleOutlined,
  CloseCircleFilled,
  FileTextOutlined,
  InboxOutlined,
  SearchOutlined,
  WalletOutlined,
} from "@ant-design/icons-vue";
import { formatDate } from "@/utils/format";
import { ACTION_TO_STEP, STEP_DOT_CLASS, type TimelineStep } from "@/constants/claim";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import type { ClaimEvent } from "@/types/claim";

/**
 * The customer-facing timeline: 15 raw actions reduced to at most 7 visible steps.
 *
 * Rows are newest-first. Three shaping rules, all ported from the app so the two
 * clients tell the same story:
 *  - an action with no step mapping is dropped (`dispute` is us arguing with a
 *    branch, `sync` is the ERP poller talking to itself, `cancel` has no row);
 *  - consecutive events landing on the same step collapse to the latest one — three
 *    internal sign-off rounds are one event to someone waiting for money;
 *  - the row's wording comes from `config.actions`, not from this app.
 */
const props = defineProps<{
  events: ClaimEvent[] | undefined | null;
  /** Multi-bill claim: label rows with their bill and keep bills' steps apart. */
  showBill?: boolean;
}>();

const { t } = useI18n();
const config = useClaimConfigStore();

const ICONS: Record<TimelineStep, any> = {
  awaiting: ClockCircleOutlined,
  accepted: InboxOutlined,
  checking: SearchOutlined,
  evaluating: FileTextOutlined,
  processing: WalletOutlined,
  compensated: CheckCircleFilled,
  rejected: CloseCircleFilled,
};

const rows = computed(() => {
  const events = [...(props.events ?? [])].sort((a, b) => a.id - b.id);

  type Row = {
    id: number;
    step: TimelineStep;
    label: string;
    reason?: string | null;
    shipment_number?: string | null;
    item?: number | null;
    created_at: string;
  };
  const collapsed: Row[] = [];
  for (const event of events) {
    const step = ACTION_TO_STEP[event.action];
    if (!step) continue;

    const label = config.actionLabels[event.action] || fallbackLabel(step);
    const row: Row = {
      id: event.id,
      step,
      label,
      reason: event.reason,
      shipment_number: event.shipment_number,
      item: event.claim_item_id ?? null,
      created_at: event.created_at,
    };
    const previous = collapsed[collapsed.length - 1];
    // Same step in a row → keep only the latest, with its reason. On a multi-bill
    // claim only when it is the same bill: "bill A rejected" must not swallow
    // "bill B rejected".
    if (previous && previous.step === step && (!props.showBill || previous.item === row.item)) {
      collapsed[collapsed.length - 1] = row;
      continue;
    }
    collapsed.push(row);
  }

  return collapsed.reverse();
});

/** Used only until `/claims/config` answers. */
function fallbackLabel(step: TimelineStep) {
  return t(`issue.timelineStep.${step}`);
}

function headClass(step: TimelineStep) {
  if (step === "rejected") return "text-red-600";
  return step === "awaiting" ? "text-gray-700" : "text-green-600";
}
</script>
