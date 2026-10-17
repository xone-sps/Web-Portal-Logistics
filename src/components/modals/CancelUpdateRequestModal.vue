<template>
  <a-modal
    :open="modelValue"
    :title="t('changeDestination.cancelConfirmTitle')"
    :footer="null"
    :width="440"
    :mask-closable="false"
    @cancel="handleClose"
  >
    <!-- Reading which PIN step this account needs -->
    <div v-if="step === 'loading'" class="py-8 text-center">
      <a-spin />
    </div>

    <!-- Could not read the PIN step: never guess, so never send the cancel -->
    <div v-else-if="step === 'unavailable'" class="py-2">
      <a-alert type="error" show-icon :message="loadError" />
      <a-button block class="!mt-4" @click="handleClose">
        {{ t('changeDestination.close') }}
      </a-button>
    </div>

    <div v-else-if="step === 'confirm'">
      <div class="flex justify-between items-center bg-gray-50 rounded px-3 py-2 !mb-4">
        <span class="text-sm text-gray-500">{{ t('changeDestination.shipmentNumber') }}</span>
        <span class="text-sm font-semibold">{{ shipmentNumber }}</span>
      </div>

      <!-- A refusal from the server (already decided, branch started acting, …) -->
      <a-alert
        v-if="refusalMessage"
        type="error"
        show-icon
        class="!mb-4 warning-sm"
        :message="refusalMessage"
      />

      <!-- PIN step: who withdrew the request (shared shop logins) -->
      <div v-if="pinMode" class="border border-gray-200 rounded px-3 py-3">
        <p class="text-sm font-semibold text-gray-700 !mb-1">
          {{ pinMode === 'create' ? t('changeDestination.pinCreateTitle') : t('changeDestination.pinTitle') }}
        </p>
        <p class="text-xs text-gray-500 !mb-3">
          {{ pinMode === 'create' ? t('changeDestination.cancelPinCreateDesc') : t('changeDestination.cancelPinDesc') }}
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
          <a-button :disabled="busy" @click="closePin">
            {{ t('changeDestination.back') }}
          </a-button>
          <a-button
            type="primary"
            danger
            :loading="busy"
            :disabled="busy || !pinReady"
            @click="confirmPin"
          >
            {{ pinMode === 'create' ? t('changeDestination.cancelPinCreateAndConfirm') : t('changeDestination.cancelButton') }}
          </a-button>
        </div>
      </div>

      <template v-else>
        <p class="text-sm text-gray-600 !mb-4">{{ t('changeDestination.cancelConfirmDesc') }}</p>
        <div class="flex justify-between">
          <a-button :disabled="busy" @click="handleClose">
            {{ t('changeDestination.back') }}
          </a-button>
          <a-button type="primary" danger :loading="busy" :disabled="busy" @click="handleConfirm">
            {{ t('changeDestination.cancelButton') }}
          </a-button>
        </div>
      </template>
    </div>

    <!-- Done -->
    <div v-else class="py-4 text-center">
      <CheckCircleFilled class="!text-green-500" style="font-size: 56px" />
      <h3 class="text-lg font-semibold !mt-4">{{ t('changeDestination.cancelSuccessTitle') }}</h3>
      <p class="text-gray-500 !mt-1 !mb-5">{{ t('changeDestination.cancelSuccessDesc') }}</p>
      <a-button block type="primary" class="!bg-red-500 !border-red-500" @click="handleClose">
        {{ t('changeDestination.ok') }}
      </a-button>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { CheckCircleFilled } from "@ant-design/icons-vue";
import { useUpdateRequestStore } from "@/stores/parcel/updateRequestStore";
import {
  readApiRefusal,
  isValidPin,
  isPinInvalidReason,
  isPinRequiredReason,
  pinStepFor,
  type PinStep,
} from "@/utils/updateRequest";

/**
 * Withdraw a pending update request: confirm → (PIN) → done.
 *
 * Contract: backend docs/SHIPMENT_UPDATE_REQUEST_API.md §1.5 and
 * docs/SHIPMENT_UPDATE_REQUEST_PIN_PORTAL_HANDOFF.md — the cancel takes the same `pin`
 * header as create. The PIN step is read fresh from eligibility on open; if that read
 * fails the dialog refuses to continue rather than send a cancel without a PIN.
 */
const { t } = useI18n();
const store = useUpdateRequestStore();

const props = defineProps<{
  modelValue: boolean;
  shipmentNumber: string;
}>();

// cancelled(request) = withdrawn · refresh = refused, the request may have moved on
// (approved/rejected meanwhile), so the caller should re-read it.
const emit = defineEmits(["update:modelValue", "cancelled", "refresh"]);

type Step = "loading" | "unavailable" | "confirm" | "done";
const step = ref<Step>("loading");
const loadError = ref("");
const refusalMessage = ref("");
// The PIN step the server asked for when the dialog opened.
const pinStep = ref<PinStep>("none");

const pinMode = ref<"enter" | "create" | null>(null);
const pinValue = ref("");
const pinConfirmValue = ref("");
const pinError = ref("");
const creatingPin = ref(false);
// Bumped whenever the dialog opens, closes or the PIN panel is backed out of, so an
// answer that arrives late cannot act on a dialog the customer already left.
let attempt = 0;

const busy = computed(() => creatingPin.value || store.cancelling);

const digitsOnly = (v: unknown) => String(v ?? "").replace(/\D/g, "").slice(0, 6);
// Digits only, on screen AND in the value (same reason as ChangeDestinationBranchModal).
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
const resetPin = () => {
  clearPinInputs();
  pinError.value = "";
  pinMode.value = null;
};
// Backing out of the PIN panel sends nothing.
const closePin = () => {
  attempt += 1;
  resetPin();
};

const open = async () => {
  const mine = ++attempt;
  resetPin();
  refusalMessage.value = "";
  loadError.value = "";
  step.value = "loading";
  try {
    const hasPin = await store.fetchHasPin(props.shipmentNumber);
    if (mine !== attempt) return;
    pinStep.value = pinStepFor(hasPin);
    step.value = "confirm";
  } catch (error: any) {
    if (mine !== attempt) return;
    loadError.value =
      error?.response?.status === 404
        ? t("changeDestination.notEligible")
        : t("changeDestination.cancelFailed");
    step.value = "unavailable";
  }
};

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) open();
    else {
      attempt += 1;
      clearPinInputs();
    }
  },
  { immediate: true }
);

const handleClose = () => {
  attempt += 1;
  clearPinInputs();
  emit("update:modelValue", false);
};

const handleConfirm = async () => {
  refusalMessage.value = "";
  if (pinStep.value === "none") {
    await sendCancel();
    return;
  }
  openPin(pinStep.value);
};

const confirmPin = async () => {
  if (busy.value) return;
  pinError.value = "";
  const pin = pinValue.value;
  const mine = attempt;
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
      pinStep.value = "enter";
    } catch (error: any) {
      if (mine !== attempt) return;
      // 400 = the account already has a PIN (set elsewhere meanwhile): ask for it.
      if (error?.response?.status === 400) {
        pinStep.value = "enter";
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

  if (mine !== attempt) return;
  clearPinInputs();
  await sendCancel(pin);
};

const sendCancel = async (pin?: string) => {
  const mine = attempt;
  const number = props.shipmentNumber;
  try {
    const cancelled = await store.cancel(number, pin);
    // The request IS withdrawn, so the caller always hears it; the dialog only moves
    // on if it is still the attempt that sent it (not closed, not reopened for a bill).
    emit("cancelled", cancelled);
    if (mine !== attempt) return;
    resetPin();
    step.value = "done";
  } catch (error: any) {
    if (mine !== attempt) return;
    const refusal = readApiRefusal(error);

    // Wrong PIN: ask again.
    if (refusal.kind === "reason" && isPinInvalidReason(refusal.reason)) {
      openPin("enter", refusal.message || t("changeDestination.pinWrong"));
      return;
    }
    // No PIN on the account: create one, then the cancel is retried with it.
    if (refusal.kind === "reason" && isPinRequiredReason(refusal.reason)) {
      pinStep.value = "create";
      store.setHasPin(false);
      openPin("create", refusal.message);
      return;
    }
    resetPin();
    // The message is already localized by the server (not_pending, approval_attempted, …).
    refusalMessage.value =
      refusal.kind === "reason" && refusal.message
        ? refusal.message
        : t("changeDestination.cancelFailed");
    if (refusal.kind === "reason") emit("refresh");
  }
};
</script>
