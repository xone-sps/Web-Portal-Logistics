<template>
  <div>
    <div class="!mb-4 max-w-md">
      <p class="!mb-2 font-medium">
        {{ t('issue.payout.bankName') }} <span class="text-red-500">*</span>
      </p>
      <a-input v-model:value="form.bank_name" :placeholder="t('issue.payout.bankNamePlaceholder')" />
    </div>

    <div class="!mb-4 max-w-md">
      <p class="!mb-2 font-medium">
        {{ t('issue.payout.accountNumber') }} <span class="text-red-500">*</span>
      </p>
      <a-input
        v-model:value="form.account_number"
        :placeholder="t('issue.payout.accountNumberPlaceholder')"
      />
    </div>

    <div class="!mb-4 max-w-md">
      <p class="!mb-2 font-medium">
        {{ t('issue.payout.accountName') }} <span class="text-red-500">*</span>
      </p>
      <a-input
        v-model:value="form.account_name"
        :placeholder="t('issue.payout.accountNamePlaceholder')"
      />
    </div>

    <div class="!mb-4">
      <p class="!mb-2 font-medium">
        {{ t('issue.payout.passbook') }} <span class="text-red-500">*</span>
      </p>
      <div class="flex items-start gap-3">
        <div
          v-if="objectUrl"
          class="relative h-36 w-56 overflow-hidden rounded-lg border border-gray-200"
        >
          <img :src="objectUrl" alt="passbook" class="h-full w-full object-cover" />
          <button
            type="button"
            class="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gray-800 text-white shadow"
            @click="clearFile"
          >
            <CloseOutlined class="text-xs" />
          </button>
        </div>
        <label
          v-else
          class="flex h-36 w-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-gray-400 hover:border-red-400 hover:text-red-400"
        >
          <FileImageOutlined class="text-2xl" />
          <input type="file" :accept="acceptAttr" class="hidden" @change="onPickFile" />
        </label>
      </div>
      <p class="mt-2 text-xs text-gray-400">
        {{ t('issue.uploadHint', { types: acceptedTypes.join(', ') }) }}
      </p>
    </div>

    <p class="!mb-4 text-xs text-gray-400">{{ t('issue.payout.newDefault') }}</p>

    <a-button
      type="primary"
      class="!bg-red-500 !px-10"
      :loading="store.saving"
      @click="submit"
    >
      {{ t('issue.payout.add') }}
    </a-button>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { CloseOutlined, FileImageOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import { usePayoutAccountStore } from "@/stores/claim/payoutAccountStore";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import { fitUnderCeiling } from "@/utils/imageCompress";
import {
  acceptAttribute,
  errorMessageOf,
  fieldErrorsOf,
  hasAcceptedExtension,
} from "@/utils/claim";

/**
 * Adds a payout account.
 *
 * The passbook photo is optional server-side because staff also use this endpoint
 * when taking a claim over the phone. For a customer it is required at the UI, as in
 * the app: staff check the account name against this photo before paying out.
 */
const emit = defineEmits<{ (e: "saved"): void }>();

const { t } = useI18n();
const store = usePayoutAccountStore();
const config = useClaimConfigStore();

const form = reactive({
  bank_name: "",
  account_number: "",
  account_name: "",
});

const acceptedTypes = computed(() => config.acceptedImageTypes);
const acceptAttr = computed(() => acceptAttribute(acceptedTypes.value));

const file = ref<File | null>(null);
const objectUrl = ref("");

function releaseUrl() {
  if (objectUrl.value) {
    URL.revokeObjectURL(objectUrl.value);
    objectUrl.value = "";
  }
}

function onPickFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const picked = input.files?.[0];
  input.value = "";
  if (!picked) return;
  // Extension, not `file.type`: the backend rule is `mimes:jpg,jpeg,png`, and a webp
  // or heic is still "image/*" to the browser.
  if (!hasAcceptedExtension(picked, acceptedTypes.value)) {
    message.error(t("issue.validate.imageType", { types: acceptedTypes.value.join(", ") }));
    return;
  }
  releaseUrl();
  file.value = picked;
  objectUrl.value = URL.createObjectURL(picked);
}

function clearFile() {
  releaseUrl();
  file.value = null;
}

function validate(): boolean {
  if (!form.bank_name.trim()) {
    message.warning(t("issue.validate.bankName"));
    return false;
  }
  if (!form.account_number.trim()) {
    message.warning(t("issue.validate.accountNumber"));
    return false;
  }
  // Server rule: digits, spaces and dashes only.
  if (!/^[0-9 \-]+$/.test(form.account_number.trim())) {
    message.warning(t("issue.validate.accountNumberFormat"));
    return false;
  }
  if (!form.account_name.trim()) {
    message.warning(t("issue.validate.accountName"));
    return false;
  }
  if (!file.value) {
    message.warning(t("issue.validate.passbook"));
    return false;
  }
  return true;
}

async function submit() {
  if (!validate()) return;

  const ceiling = config.maxFileBytes;
  if (!ceiling) {
    // Without the real ceiling an upload can only end in an unparseable 413.
    message.warning(t("issue.uploadUnavailable"));
    return;
  }

  const fitted = await fitUnderCeiling(file.value as File, ceiling);
  if (!fitted) {
    message.error(t("issue.compressFailed"));
    return;
  }

  try {
    await store.create({
      bank_name: form.bank_name.trim(),
      account_name: form.account_name.trim(),
      // Kept as a string: a leading zero in an account number is meaningful.
      account_number: form.account_number.trim(),
      passbook_image: fitted,
    });
    message.success(t("issue.payout.addSuccess"));
    form.bank_name = "";
    form.account_number = "";
    form.account_name = "";
    clearFile();
    emit("saved");
  } catch (error: any) {
    const fields = Object.values(fieldErrorsOf(error?.response?.data));
    message.error(
      fields[0] || errorMessageOf(error, t("issue.fileTooLarge")) || t("issue.submitError")
    );
  }
}

onBeforeUnmount(releaseUrl);
</script>
