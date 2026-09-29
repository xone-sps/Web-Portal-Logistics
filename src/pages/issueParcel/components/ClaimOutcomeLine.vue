<template>
  <div v-if="outcomeLabel || tallyText" class="flex flex-wrap items-center gap-x-2 text-sm">
    <span v-if="outcomeLabel" class="font-semibold" :class="outcomeClass">{{ outcomeLabel }}</span>
    <span v-if="outcomeLabel && tallyText" class="text-gray-300">·</span>
    <span v-if="tallyText" class="text-gray-500">{{ tallyText }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import type { Claim, ClaimListItem } from "@/types/claim";

/**
 * The line under a claim's status tag: its overall outcome and, for a multi-bill
 * claim, how many bills are paid. A claim can pay one bill, decline another and
 * still have a third open, which one tag cannot say (§4.2).
 */
const props = defineProps<{ claim: Claim | ClaimListItem | null | undefined }>();

const { t } = useI18n();
const config = useClaimConfigStore();

const outcomeLabel = computed(() => {
  const outcome = props.claim?.outcome;
  // Label from config only; an outcome without one renders nothing.
  return outcome ? config.outcomeLabels[outcome] ?? "" : "";
});

const outcomeClass = computed(() => {
  switch (props.claim?.outcome) {
    case "settled":
      return "text-green-600";
    case "rejected":
    case "cancelled":
      return "text-red-600";
    default:
      return "text-orange-500";
  }
});

const tallyText = computed(() => {
  const tally = props.claim?.parcels;
  if (!tally || tally.total <= 1) return "";
  return t("issue.paidTally", { settled: tally.settled, total: tally.total });
});
</script>
