<template>
  <a-modal
    :open="modelValue"
    :title="t('changeDestination.title')"
    :footer="null"
    :width="560"
    :mask-closable="false"
    @cancel="handleCancel"
  >
    <!-- Steps header -->
    <a-steps :current="stepIndex" size="small" class="!mb-5">
      <a-step :title="t('changeDestination.newDestination')" />
      <a-step :title="t('changeDestination.reviewTitle')" />
      <a-step :title="t('changeDestination.successTitle')" />
    </a-steps>

    <!-- Loading the eligibility seed -->
    <div v-if="store.loading" class="py-8 text-center">
      <a-spin />
    </div>

    <!-- The server refused before we even started -->
    <div v-else-if="!current" class="py-4">
      <a-alert
        type="error"
        show-icon
        :message="store.eligibility?.message || t('changeDestination.notEligible')"
      />
      <a-button block class="!mt-4" @click="handleCancel">
        {{ t('changeDestination.close') }}
      </a-button>
    </div>

    <!-- Step 1: Edit form -->
    <div v-else-if="step === 'form'">
      <a-alert
        type="warning"
        show-icon
        class="!mb-4 warning-sm"
        :message="t('changeDestination.warning')"
      />

      <!-- A domain refusal from a previous submit attempt -->
      <a-alert
        v-if="refusalMessage"
        type="error"
        show-icon
        closable
        class="!mb-4 warning-sm"
        :message="refusalMessage"
        @close="refusalMessage = ''"
      />

      <a-form layout="vertical" ref="formRef" :model="form">
        <p class="text-sm font-semibold text-gray-700 !mb-2">
          {{ t('changeDestination.shipmentInfo') }}
        </p>
        <div class="flex justify-between items-center bg-gray-50 rounded px-3 py-2 !mb-4">
          <span class="text-sm text-gray-500">{{ t('changeDestination.shipmentNumber') }}</span>
          <span class="text-sm font-semibold">{{ shipmentNumber }}</span>
        </div>

        <p class="text-sm font-semibold text-gray-700 !mb-2">
          {{ t('changeDestination.receiverInfo') }}
        </p>
        <a-form-item
          :label="t('changeDestination.receiverPhone')"
          :validate-status="fieldErrors.receiver_tel ? 'error' : ''"
          :help="fieldErrors.receiver_tel"
        >
          <!-- Bare subscriber number: the server strips trunk prefixes itself and
               rejects anything longer than 8 digits, so never prepend 020/030. -->
          <a-input
            v-model:value="form.receiverTel"
            :maxlength="8"
            :placeholder="t('changeDestination.receiverPhoneHint')"
            @input="onPhoneInput"
          />
        </a-form-item>

        <a-form-item
          :label="t('changeDestination.receiverName')"
          :validate-status="fieldErrors.receiver_name ? 'error' : ''"
          :help="fieldErrors.receiver_name"
        >
          <a-input v-model:value="form.receiverName" :maxlength="255" />
        </a-form-item>

        <a-form-item :label="t('changeDestination.currentDestination')">
          <a-input :value="current.end_branch?.name || '-'" disabled />
        </a-form-item>

        <!-- Optional: a receiver-name-only or COD-only correction is valid -->
        <a-form-item
          :label="t('changeDestination.newDestination')"
          :validate-status="fieldErrors.end_branch_id ? 'error' : ''"
          :help="fieldErrors.end_branch_id || t('changeDestination.branchOptional')"
        >
          <a-select
            v-model:value="form.endBranchId"
            :options="store.branches"
            :placeholder="t('changeDestination.searchBranch')"
            show-search
            :filter-option="filterBranch"
            :loading="store.branchesLoading"
            :listHeight="288"
            allow-clear
            option-label-prop="label"
            class="w-full branch-select"
          >
            <template #suffixIcon><SearchOutlined /></template>
            <!-- Two-line row: branch name over "province, district · code" -->
            <template #option="{ label, address, code }">
              <div class="py-1">
                <div class="text-sm font-medium text-gray-800">{{ label }}</div>
                <div class="text-xs text-gray-500">
                  <span v-if="address">{{ address }}</span>
                  <span v-if="address && code" class="!mx-1">·</span>
                  <span v-if="code">{{ code }}</span>
                </div>
              </div>
            </template>
          </a-select>
        </a-form-item>

        <a-form-item
          v-if="codApplicable"
          :label="t('changeDestination.codAmount')"
          :validate-status="fieldErrors.cod_amount ? 'error' : ''"
          :help="fieldErrors.cod_amount"
        >
          <a-input-number
            v-model:value="form.codAmount"
            :min="0"
            :max="1000000000"
            :step="1000"
            class="!w-full"
            :formatter="(v: any) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')"
            :parser="(v: any) => v.replace(/,/g, '')"
            addon-after="₭"
          />
        </a-form-item>

        <a-form-item
          :label="t('changeDestination.remark')"
          :validate-status="fieldErrors.remark ? 'error' : ''"
          :help="fieldErrors.remark"
        >
          <a-textarea
            v-model:value="form.remark"
            :rows="2"
            :maxlength="1000"
            show-count
            :placeholder="t('changeDestination.remarkHint')"
          />
        </a-form-item>
      </a-form>

      <div class="flex justify-end">
        <a-button
          type="primary"
          class="!bg-red-500 !border-red-500"
          :disabled="!hasAnyChange"
          @click="goToReview"
        >
          {{ t('changeDestination.next') }}
        </a-button>
      </div>
      <p v-if="!hasAnyChange" class="text-xs text-gray-400 text-right !mt-2">
        {{ t('changeDestination.errRequired') }}
      </p>
    </div>

    <!-- Step 2: Review -->
    <div v-else-if="step === 'review'">
      <p class="text-sm font-semibold text-gray-700 !mb-2">
        {{ t('changeDestination.shipmentInfo') }}
      </p>
      <div class="flex justify-between items-center bg-gray-50 rounded px-3 py-2 !mb-4">
        <span class="text-sm text-gray-500">{{ t('changeDestination.shipmentNumber') }}</span>
        <span class="text-sm font-semibold">{{ shipmentNumber }}</span>
      </div>

      <p class="text-sm font-semibold text-gray-700 !mb-2">
        {{ t('changeDestination.newDestInfo') }}
      </p>
      <a-alert
        type="warning"
        show-icon
        class="!mb-4 !pr-2 warning-sm"
        :message="t('changeDestination.reviewWarning')"
      />

      <!-- Only the fields that actually change -->
      <div class="border border-red-200 rounded px-3 py-3 !mb-4">
        <div v-for="row in changedRows" :key="row.label" class="flex justify-between py-1 gap-3">
          <span class="text-sm text-gray-500 shrink-0">{{ row.label }}</span>
          <span class="text-sm text-right">
            <span class="text-gray-400 line-through !mr-2">{{ row.from }}</span>
            <span class="font-semibold text-red-500">{{ row.to }}</span>
          </span>
        </div>
        <div v-if="form.remark" class="flex justify-between py-1 gap-3 border-t border-gray-100 !mt-2 !pt-2">
          <span class="text-sm text-gray-500 shrink-0">{{ t('changeDestination.remark') }}</span>
          <span class="text-sm text-right">{{ form.remark }}</span>
        </div>
      </div>

      <!-- PIN step: who confirmed the request (shared shop logins) -->
      <div v-if="pinMode" class="border border-gray-200 rounded px-3 py-3">
        <p class="text-sm font-semibold text-gray-700 !mb-1">
          {{ pinMode === 'create' ? t('changeDestination.pinCreateTitle') : t('changeDestination.pinTitle') }}
        </p>
        <p class="text-xs text-gray-500 !mb-3">
          {{ pinMode === 'create' ? t('changeDestination.pinCreateDesc') : t('changeDestination.pinDesc') }}
        </p>
        <a-alert
          v-if="pinError"
          type="error"
          show-icon
          class="!mb-3 warning-sm"
          :message="pinError"
        />
        <a-form layout="vertical">
          <!-- autocomplete="new-password": browsers ignore "off" on password fields and
               would offer the saved LOGIN password here. -->
          <a-form-item :label="t('changeDestination.pinLabel')" class="!mb-3">
            <a-input-password
              v-model:value="pinValue"
              :maxlength="6"
              inputmode="numeric"
              autocomplete="new-password"
              @change="cleanPinField"
              @pressEnter="confirmPin"
            />
          </a-form-item>
          <a-form-item
            v-if="pinMode === 'create'"
            :label="t('changeDestination.pinConfirmLabel')"
            class="!mb-3"
          >
            <a-input-password
              v-model:value="pinConfirmValue"
              :maxlength="6"
              inputmode="numeric"
              autocomplete="new-password"
              @change="cleanPinField"
              @pressEnter="confirmPin"
            />
          </a-form-item>
        </a-form>
        <p class="text-xs text-gray-400 !mb-3">{{ t('changeDestination.pinForgotHint') }}</p>
        <div class="flex justify-between">
          <a-button :disabled="pinBusy" @click="closePin">
            {{ t('changeDestination.back') }}
          </a-button>
          <a-button
            type="primary"
            class="!bg-red-500 !border-red-500"
            :loading="pinBusy"
            :disabled="pinBusy || !pinReady"
            @click="confirmPin"
          >
            {{ pinMode === 'create' ? t('changeDestination.pinCreateAndSubmit') : t('changeDestination.confirmSubmit') }}
          </a-button>
        </div>
      </div>

      <div v-else class="flex justify-between">
        <a-button :disabled="store.submitting" @click="step = 'form'">
          {{ t('changeDestination.back') }}
        </a-button>
        <a-button
          type="primary"
          class="!bg-red-500 !border-red-500"
          :loading="store.submitting"
          :disabled="store.submitting"
          @click="handleConfirm"
        >
          {{ t('changeDestination.confirmSubmit') }}
        </a-button>
      </div>
    </div>

    <!-- Step 3: Success — filed, NOT applied -->
    <div v-else class="py-4">
      <div class="text-center">
        <CheckCircleFilled class="!text-green-500" style="font-size: 56px" />
        <h3 class="text-lg font-semibold !mt-4">{{ t('changeDestination.successTitle') }}</h3>
        <p class="text-gray-500 !mt-1">{{ t('changeDestination.successDesc') }}</p>
      </div>

      <p class="text-sm font-semibold text-gray-700 !mt-5 !mb-2">
        {{ t('changeDestination.newDestInfo') }}
      </p>
      <div class="border border-gray-200 rounded px-3 py-3 !mb-5">
        <div v-for="row in changedRows" :key="row.label" class="flex justify-between py-1 gap-3">
          <span class="text-sm text-gray-500 shrink-0">{{ row.label }}</span>
          <span class="text-sm font-semibold text-right">{{ row.to }}</span>
        </div>
      </div>

      <a-button block type="primary" class="!bg-red-500 !border-red-500" @click="handleClose">
        {{ t('changeDestination.close') }}
      </a-button>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { notification } from "ant-design-vue";
import { CheckCircleFilled, SearchOutlined } from "@ant-design/icons-vue";
import { useUpdateRequestStore } from "@/stores/parcel/updateRequestStore";
import {
  readApiRefusal,
  isStaleBranchReason,
  isValidPin,
  isPinInvalidReason,
  isPinRequiredReason,
  pinStepFor,
  type CreateUpdateRequestPayload,
} from "@/utils/updateRequest";

const { t } = useI18n();
const store = useUpdateRequestStore();

const props = defineProps<{
  modelValue: boolean;
  parcel: Record<string, any> | null;
}>();

const emit = defineEmits(["update:modelValue", "success"]);

type Step = "form" | "review" | "success";
const step = ref<Step>("form");
const stepIndex = computed(() => (step.value === "form" ? 0 : step.value === "review" ? 1 : 2));

const formRef = ref();
const refusalMessage = ref("");
const fieldErrors = reactive<Record<string, string>>({});

const form = reactive({
  receiverName: "",
  receiverTel: "",
  endBranchId: undefined as number | undefined,
  codAmount: null as number | null,
  remark: "",
});

const shipmentNumber = computed((): string =>
  String(props.parcel?.bill_number || props.parcel?.shipment_number || "")
);

// Seed and diff base — `current` is ABSENT on any refusal, never null.
const current = computed(() => store.eligibility?.current ?? null);

// COD may only be changed on a shipment that already carries COD.
const codApplicable = computed(() => Number(current.value?.cod_amount ?? 0) > 0);

// Keep digits only; the server accepts 6–8 digits after normalisation.
const onPhoneInput = (e: any) => {
  form.receiverTel = String(e?.target?.value ?? "").replace(/\D/g, "");
};

const norm = (v: unknown) => String(v ?? "").trim();

const nameChanged = computed(() => norm(form.receiverName) !== norm(current.value?.receiver_name));
const telChanged = computed(() => norm(form.receiverTel) !== norm(current.value?.receiver_tel));
const branchChanged = computed(
  () => form.endBranchId != null && Number(form.endBranchId) !== Number(current.value?.end_branch?.id)
);
const codChanged = computed(
  () =>
    codApplicable.value &&
    form.codAmount != null &&
    Number(form.codAmount) !== Number(current.value?.cod_amount)
);

// The server's own rule: at least one field must actually differ. A remark alone is
// not a change — it would come back as `no_change`.
const hasAnyChange = computed(
  () => nameChanged.value || telChanged.value || branchChanged.value || codChanged.value
);

const selectedBranchName = computed(() => {
  const found = store.branches.find((b: any) => Number(b.value) === Number(form.endBranchId));
  return found?.label || "-";
});

const fmt = (n: unknown) => Number(n ?? 0).toLocaleString();

// Old → new rows, only for what actually changes.
const changedRows = computed(() => {
  const rows: { label: string; from: string; to: string }[] = [];
  if (nameChanged.value) {
    rows.push({
      label: t("changeDestination.receiverName"),
      from: current.value?.receiver_name || "-",
      to: form.receiverName || "-",
    });
  }
  if (telChanged.value) {
    rows.push({
      label: t("changeDestination.receiverPhone"),
      from: current.value?.receiver_tel || "-",
      to: form.receiverTel || "-",
    });
  }
  if (branchChanged.value) {
    rows.push({
      label: t("changeDestination.newDestination"),
      from: current.value?.end_branch?.name || "-",
      to: selectedBranchName.value,
    });
  }
  if (codChanged.value) {
    rows.push({
      label: t("changeDestination.codAmount"),
      from: `₭ ${fmt(current.value?.cod_amount)}`,
      to: `₭ ${fmt(form.codAmount)}`,
    });
  }
  return rows;
});

const filterBranch = (input: string, option: any) => {
  const q = input.trim().toLowerCase();
  if (!q) return true;
  return [option?.label, option?.address, option?.code]
    .filter(Boolean)
    .some((field: string) => String(field).toLowerCase().includes(q));
};

const clearErrors = () => {
  refusalMessage.value = "";
  Object.keys(fieldErrors).forEach((k) => delete fieldErrors[k]);
};

const goToReview = () => {
  clearErrors();
  if (!hasAnyChange.value) return;
  step.value = "review";
};

// --- PIN step -------------------------------------------------------------------
// Contract: backend docs/SHIPMENT_UPDATE_REQUEST_PIN_PORTAL_HANDOFF.md. The PIN lives
// only in these two refs while it is typed and is wiped as soon as it is sent.
const pinMode = ref<"enter" | "create" | null>(null);
const pinValue = ref("");
const pinConfirmValue = ref("");
const pinError = ref("");
const creatingPin = ref(false);
// Bumped whenever the PIN panel closes (Back, modal closed, reopened), so a create/pin
// that answers late cannot go on to submit — least of all another bill's form.
let pinAttempt = 0;

const digitsOnly = (v: unknown) => String(v ?? "").replace(/\D/g, "").slice(0, 6);
// Digits only, on screen AND in the value. Cleaning the bound value alone leaves a typed
// letter (e.g. Lao from the number row) visible: the cleaned value equals the old one,
// so antd never rewrites the <input>. Hence the direct write on the element too.
const cleanPinField = (e: Event) => {
  const el = e?.target as HTMLInputElement | null;
  if (!el) return;
  const clean = digitsOnly(el.value);
  if (el.value !== clean) el.value = clean;
};
watch(pinValue, (v) => {
  const clean = digitsOnly(v);
  if (clean !== v) pinValue.value = clean;
});
watch(pinConfirmValue, (v) => {
  const clean = digitsOnly(v);
  if (clean !== v) pinConfirmValue.value = clean;
});
const pinBusy = computed(() => creatingPin.value || store.submitting);
const pinReady = computed(
  () =>
    isValidPin(pinValue.value) &&
    (pinMode.value !== "create" || isValidPin(pinConfirmValue.value))
);

const clearPinInputs = () => {
  pinValue.value = "";
  pinConfirmValue.value = "";
};
const openPin = (mode: "enter" | "create", message = "") => {
  clearPinInputs();
  pinError.value = message;
  pinMode.value = mode;
};
// Backing out sends nothing and shows no error.
const closePin = () => {
  pinAttempt += 1;
  clearPinInputs();
  pinError.value = "";
  pinMode.value = null;
};

// Send the whole form: the server diffs it and ignores anything equal to the current
// value. `null` means "not requested" — it can never clear a field.
const buildPayload = (): CreateUpdateRequestPayload => ({
  receiver_name: nameChanged.value ? form.receiverName || null : null,
  receiver_tel: telChanged.value ? form.receiverTel || null : null,
  end_branch_id: branchChanged.value ? Number(form.endBranchId) : null,
  cod_amount: codChanged.value ? Number(form.codAmount) : null,
  remark: form.remark || null,
});

const handleConfirm = async () => {
  clearErrors();
  // has_pin null/absent = PIN step off on the server: no step, no header.
  const mode = pinStepFor(store.eligibility?.has_pin);
  if (mode === "none") {
    await submitRequest();
    return;
  }
  openPin(mode);
};

const confirmPin = async () => {
  if (pinBusy.value) return;
  pinError.value = "";
  const pin = pinValue.value;
  // Bind what the customer reviewed now: the continuation below runs after an await.
  const attempt = pinAttempt;
  const number = shipmentNumber.value;
  const payload = buildPayload();
  if (!isValidPin(pin)) {
    pinError.value = t("changeDestination.pinInvalidFormat");
    return;
  }

  if (pinMode.value === "create") {
    if (pin !== pinConfirmValue.value) {
      pinError.value = t("changeDestination.pinMismatch");
      return;
    }
    creatingPin.value = true;
    try {
      await store.createPin(pin, pinConfirmValue.value);
    } catch (error: any) {
      if (attempt !== pinAttempt) return;
      // 400 = the account already has a PIN (set elsewhere meanwhile): ask for it.
      if (error?.response?.status === 400) {
        store.setHasPin(true);
        openPin("enter", t("changeDestination.pinAlreadyExists"));
        return;
      }
      const refusal = readApiRefusal(error);
      const fieldMsg =
        refusal.kind === "fields" ? Object.values(refusal.errors)[0]?.[0] : undefined;
      clearPinInputs();
      pinError.value = fieldMsg || t("changeDestination.pinCreateFailed");
      return;
    } finally {
      creatingPin.value = false;
    }
  }

  // Closed or backed out while the PIN was being created: send nothing.
  if (attempt !== pinAttempt) return;

  clearPinInputs();
  await submitRequest(pin, number, payload);
};

const submitRequest = async (
  pin?: string,
  number: string = shipmentNumber.value,
  payload: CreateUpdateRequestPayload = buildPayload()
) => {
  try {
    await store.submit(number, payload, pin);
    closePin();
    step.value = "success";
    emit("success");
  } catch (error: any) {
    const refusal = readApiRefusal(error);

    // Wrong PIN: ask again on the same bill, keep the form as typed.
    if (refusal.kind === "reason" && isPinInvalidReason(refusal.reason)) {
      openPin("enter", refusal.message || t("changeDestination.pinWrong"));
      return;
    }
    // No PIN on the account: create one, then the submit is retried with it.
    if (refusal.kind === "reason" && isPinRequiredReason(refusal.reason)) {
      store.setHasPin(false);
      openPin("create", refusal.message);
      return;
    }
    closePin();

    if (refusal.kind === "fields") {
      Object.entries(refusal.errors).forEach(([key, msgs]) => {
        fieldErrors[key] = Array.isArray(msgs) ? msgs[0] : String(msgs);
      });
      step.value = "form";
      return;
    }

    if (refusal.kind === "reason") {
      // The message is already localized by the server; branch on the code only.
      refusalMessage.value = refusal.message || t("changeDestination.submitFailed");
      step.value = "form";

      // The picker and the submit are separate requests, so a branch can go stale in
      // the gap. Re-fetch the list and make the user pick again.
      if (isStaleBranchReason(refusal.reason)) {
        form.endBranchId = undefined;
        try {
          await store.fetchSelectableBranches(shipmentNumber.value);
        } catch {
          // The refusal message is already shown; a failed re-fetch just leaves the
          // picker empty instead of surfacing an uncaught rejection.
        }
      }

      // A request already exists — re-read it so the drawer stops offering the button.
      if (refusal.reason === "already_requested") {
        await store.refreshRequest(shipmentNumber.value);
        emit("success");
        emit("update:modelValue", false);
      }
      return;
    }

    notification.error({
      message: t("common.error"),
      description: t("changeDestination.submitFailed"),
      placement: "topRight",
    });
    step.value = "form";
  }
};

const resetState = () => {
  step.value = "form";
  clearErrors();
  closePin();
  const c = current.value;
  // Seed from eligibility, never from the tracking payload: what the form shows is what
  // the server diffs the submission against.
  form.receiverName = c?.receiver_name || "";
  form.receiverTel = c?.receiver_tel || "";
  form.endBranchId = undefined;
  form.codAmount = c?.cod_amount ?? null;
  form.remark = "";
};

const handleCancel = () => emit("update:modelValue", false);
const handleClose = () => emit("update:modelValue", false);

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) {
      // Never leave a typed PIN behind in a closed modal.
      closePin();
      return;
    }
    const num = shipmentNumber.value;
    if (!num) {
      emit("update:modelValue", false);
      return;
    }
    // The drawer already loaded these, but re-read so a stale eligibility snapshot
    // cannot seed the form with values the server has since changed.
    await store.loadFor(num);
    if (!store.eligibility?.can_update) {
      resetState();
      return;
    }
    resetState();
    try {
      await store.fetchSelectableBranches(num);
    } catch {
      // Non-404 failure (5xx/timeout): the picker stays empty rather than crashing.
      notification.error({
        message: t("common.error"),
        description: t("common.unexpectedError"),
        placement: "topRight",
      });
    }
  }
);
</script>

<style scoped>
/* Two-line branch rows need a taller option than the antd default */
.branch-select :deep(.ant-select-item-option-content) {
  white-space: normal;
}
.warning-sm :deep(.ant-alert-message) {
  font-size: 12px;
  line-height: 1.4;
}
.warning-sm :deep(.ant-alert-icon) {
  margin-inline-end: 8px !important;
  margin-right: 8px !important;
}
</style>
