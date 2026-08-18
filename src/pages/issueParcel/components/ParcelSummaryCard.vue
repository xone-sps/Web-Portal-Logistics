<template>
  <div
    class="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-3"
    :class="{ 'border-red-400 bg-red-50': highlighted }"
  >
    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gray-100">
      <InboxOutlined class="text-lg text-gray-500" />
    </div>
    <div class="min-w-0 flex-1">
      <p class="truncate font-semibold text-gray-800">
        {{ t('issue.from') }} {{ senderName(parcel) || '-' }}
        <span v-if="senderTel(parcel)" class="font-normal text-gray-500">
          · {{ senderTel(parcel) }}
        </span>
      </p>
      <p class="truncate text-sm text-gray-500">
        {{ joinDot(parcelTypeName(parcel), billNumber(parcel)) || '-' }}
      </p>
      <p v-if="receiverName(parcel)" class="truncate text-sm text-gray-500">
        {{ t('issue.receiver') }}: {{ joinDot(receiverName(parcel), receiverTel(parcel)) }}
      </p>
    </div>
    <slot name="extra" />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { InboxOutlined } from "@ant-design/icons-vue";
import {
  billNumber,
  joinDot,
  parcelTypeName,
  receiverName,
  receiverTel,
  senderName,
  senderTel,
  type ParcelLike,
} from "./parcelDisplay";

defineProps<{
  parcel: ParcelLike;
  /** Red border + tint, matching the selected state in the design. */
  highlighted?: boolean;
}>();

const { t } = useI18n();
</script>
