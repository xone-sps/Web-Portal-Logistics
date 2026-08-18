<template>
  <a-modal
    :open="open"
    :title="t('issue.cancel.title')"
    :confirm-loading="store.cancelling"
    :ok-text="t('issue.cancel.confirm')"
    :cancel-text="t('common.cancel')"
    :ok-button-props="{ danger: true }"
    @ok="submit"
    @cancel="close"
  >
    <p class="mb-3 text-sm text-gray-500">{{ t('issue.cancel.hint') }}</p>

    <a-radio-group v-model:value="reasonKey" class="!flex !w-full !flex-col !gap-2">
      <label
        v-for="key in CANCEL_REASON_KEYS"
        :key="key"
        class="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5"
        :class="reasonKey === key ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white'"
      >
        <a-radio :value="key" />
        <span>{{ t(key) }}</span>
      </label>
    </a-radio-group>

    <a-textarea
      v-if="isOther"
      v-model:value="note"
      class="!mt-3"
      :rows="3"
      :maxlength="MAX_CANCEL_REASON"
      show-count
      :placeholder="t('issue.cancel.notePlaceholder')"
    />
  </a-modal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { message } from "ant-design-vue";
import { CANCEL_REASON_KEYS, MAX_CANCEL_REASON } from "@/constants/claim";
import { useClaimStore } from "@/stores/claim/claimStore";
import { errorMessageOf } from "@/utils/claim";

/**
 * Withdraws a claim.
 *
 * The endpoint takes free text, not a code — the wording belongs to the client — so
 * the three presets are sent as their translated LABEL, and "other" sends what the
 * user typed.
 *
 * A 400 here means the cancellation window closed while the page was open (an
 * assessment started). That is not a bug and not something to retry: the server's
 * message explains it and is shown as-is.
 */
const props = defineProps<{ open: boolean; claimId: number | string | null }>();
const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "cancelled"): void;
}>();

const { t } = useI18n();
const store = useClaimStore();

const reasonKey = ref<string>(CANCEL_REASON_KEYS[0]);
const note = ref("");

const isOther = computed(() => reasonKey.value === "issue.cancelReason.other");

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      reasonKey.value = CANCEL_REASON_KEYS[0];
      note.value = "";
    }
  }
);

function close() {
  emit("update:open", false);
}

async function submit() {
  if (!props.claimId) return;

  const reason = isOther.value ? note.value.trim() : t(reasonKey.value);
  if (!reason) {
    message.warning(t("issue.validate.cancelReason"));
    return;
  }

  try {
    await store.cancel(props.claimId, reason.slice(0, MAX_CANCEL_REASON));
    message.success(t("issue.cancel.success"));
    emit("cancelled");
    close();
  } catch (error: any) {
    message.error(errorMessageOf(error, t("issue.fileTooLarge")) || t("issue.submitError"));
  }
}
</script>
