<template>
  <a-tag :color="color" class="!m-0 !rounded-full !px-3 !py-0.5">{{ label }}</a-tag>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import { TERM_COLOR } from "@/constants/claim";
import type { Claim, ClaimItem, ClaimListItem } from "@/types/claim";

/**
 * Renders a claim's status the only way a customer is allowed to see it: mapped from
 * the internal status through `/claims/config`. The raw `status` field is never shown.
 * Also used per bill (`ClaimItem`) — items map through the same table.
 */
const props = defineProps<{ claim: Claim | ClaimListItem | ClaimItem | null | undefined }>();

const { t } = useI18n();
const config = useClaimConfigStore();

const term = computed(() => config.customerTerm(props.claim));

const color = computed(() => (term.value && TERM_COLOR[term.value]) || "default");

const label = computed(() => {
  // Server label first; the local `term.*` strings only cover the window before
  // config has answered. An unmapped term renders neutrally rather than guessing.
  const fromConfig = config.statusLabel(props.claim);
  if (fromConfig) return fromConfig;
  if (!term.value) return t("issue.term.unknown");
  const key = `issue.term.${term.value}`;
  const local = t(key);
  return local === key ? t("issue.term.unknown") : local;
});
</script>
