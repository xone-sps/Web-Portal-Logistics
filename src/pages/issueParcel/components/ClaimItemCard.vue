<template>
  <a-card :class="{ '!border-red-300': item.rejection_reason }">
    <div class="!mb-3 flex flex-wrap items-center justify-between gap-2">
      <h3 class="text-base font-semibold">
        {{ t('issue.billNumber') }}: {{ item.shipment?.shipment_number || '-' }}
      </h3>
      <!-- Each bill has its own status, mapped through the same config table. -->
      <ClaimStatusTag :claim="item" />
    </div>

    <div class="flex justify-between border-b border-gray-100 py-2">
      <span class="text-gray-500">{{ t('issue.kindLabel') }}</span>
      <span class="font-semibold">{{ kindLabel }}</span>
    </div>
    <div class="flex justify-between border-b border-gray-100 py-2">
      <span class="text-gray-500">{{ t('issue.requestedAmount') }}</span>
      <span class="font-semibold">
        {{ formatClaimAmount(item.claimed_amount) }} {{ t('issue.kip') }}
      </span>
    </div>
    <!-- What we assessed is a different number from what was asked for, and stays
         empty until staff have valued the damage. -->
    <div v-if="item.amount" class="flex justify-between border-b border-gray-100 py-2">
      <span class="text-gray-500">{{ t('issue.approvedAmount') }}</span>
      <span class="font-semibold text-green-600">
        {{ formatClaimAmount(item.amount) }} {{ t('issue.kip') }}
      </span>
    </div>
    <div class="flex justify-between gap-6 py-2">
      <span class="shrink-0 text-gray-500">{{ t('issue.descriptionLabel') }}</span>
      <span class="text-right font-semibold">{{ item.description || '-' }}</span>
    </div>

    <div v-if="item.rejection_reason" class="mt-2 rounded-lg bg-red-50 px-3 py-2">
      <p class="text-sm font-semibold text-red-600">{{ t('issue.rejectedReason') }}</p>
      <p class="text-gray-700">{{ item.rejection_reason }}</p>
    </div>

    <div v-if="item.attachments?.length" class="mt-3 flex flex-wrap gap-3">
      <!-- Item files are fetched through the CLAIM's attachment path. -->
      <ClaimAttachmentImage
        v-for="attachment in item.attachments"
        :key="attachment.id"
        :claim-id="claimId"
        :attachment="attachment"
      />
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import { formatClaimAmount } from "@/utils/claim";
import ClaimStatusTag from "./ClaimStatusTag.vue";
import ClaimAttachmentImage from "./ClaimAttachmentImage.vue";
import type { ClaimItem } from "@/types/claim";

/** One bill of a claim, rendered from `items[]` (§3.8). */
const props = defineProps<{ claimId: number; item: ClaimItem }>();

const { t } = useI18n();
const config = useClaimConfigStore();

const kindLabel = computed(
  () => config.kindLabels[props.item.claim_kind] || props.item.claim_kind || "-"
);
</script>
