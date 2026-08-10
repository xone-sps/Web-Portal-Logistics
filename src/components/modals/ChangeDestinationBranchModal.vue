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

    <!-- Step 1: Edit form -->
    <div v-if="step === 'form'">
      <a-alert
        type="warning"
        show-icon
        class="!mb-4 warning-sm"
        :message="t('changeDestination.warning')"
      />

      <a-form layout="vertical" ref="formRef" :model="form" :rules="rules">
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
        <a-form-item :label="t('changeDestination.receiverPhone')" name="receiverPhone">
          <a-input-group compact>
            <a-form-item-rest>
              <a-select v-model:value="prefixPhone" style="width: 80px">
                <a-select-option value="020">020</a-select-option>
                <a-select-option value="030">030</a-select-option>
              </a-select>
            </a-form-item-rest>
            <a-input
              v-model:value="form.receiverPhone"
              :maxlength="8"
              style="width: calc(100% - 80px)"
              :placeholder="t('changeDestination.receiverPhone')"
              type="number"
              @input="onPhoneInput"
            />
          </a-input-group>
        </a-form-item>
        <a-form-item :label="t('changeDestination.receiverName')" name="receiverName">
          <a-input v-model:value="form.receiverName" />
        </a-form-item>

        <a-form-item :label="t('changeDestination.currentDestination')">
          <a-input :value="currentDestinationName" disabled />
        </a-form-item>

        <a-form-item :label="t('changeDestination.newDestination')" name="destinationBranchId">
          <a-select
            v-model:value="form.destinationBranchId"
            :options="branchOptions"
            :placeholder="t('changeDestination.searchBranch')"
            show-search
            :filter-option="filterBranch"
            :loading="manageOrderStore.loading"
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

        <div class="flex justify-between items-center bg-gray-50 rounded px-3 py-2 !mb-4">
          <span class="text-sm text-gray-500">{{ t('changeDestination.codAmount') }}</span>
          <span class="text-sm font-semibold">₭ {{ codAmount.toLocaleString() }}</span>
        </div>
      </a-form>

      <div class="flex justify-end">
        <a-button type="primary" class="!bg-red-500 !border-red-500" @click="goToReview">
          {{ t('changeDestination.next') }}
        </a-button>
      </div>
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
      <div class="border border-red-200 rounded px-3 py-3 !mb-4">
        <div class="flex justify-between py-1">
          <span class="text-sm text-gray-500">{{ t('changeDestination.newDestination') }}</span>
          <span class="text-sm font-semibold text-red-500">{{ selectedBranchName }}</span>
        </div>
        <div class="flex justify-between py-1">
          <span class="text-sm text-gray-500">{{ t('changeDestination.receiverName') }}</span>
          <span class="text-sm font-semibold">{{ form.receiverName || '-' }}</span>
        </div>
        <div class="flex justify-between py-1">
          <span class="text-sm text-gray-500">{{ t('changeDestination.receiverPhone') }}</span>
          <span class="text-sm font-semibold">{{ fullPhone || '-' }}</span>
        </div>
        <div class="flex justify-between py-1">
          <span class="text-sm text-gray-500">{{ t('changeDestination.codAmount') }}</span>
          <span class="text-sm font-semibold">₭ {{ codAmount.toLocaleString() }}</span>
        </div>
      </div>

      <div class="flex justify-between">
        <a-button @click="step = 'form'">{{ t('changeDestination.back') }}</a-button>
        <a-button
          type="primary"
          class="!bg-red-500 !border-red-500"
          :loading="manageOrderStore.loading"
          @click="handleConfirm"
        >
          {{ t('changeDestination.confirmSubmit') }}
        </a-button>
      </div>
    </div>

    <!-- Step 3: Success -->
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
        <div class="flex justify-between py-1">
          <span class="text-sm text-gray-500">{{ t('changeDestination.receiverName') }}</span>
          <span class="text-sm font-semibold">{{ form.receiverName || '-' }}</span>
        </div>
        <div class="flex justify-between py-1">
          <span class="text-sm text-gray-500">{{ t('changeDestination.receiverPhone') }}</span>
          <span class="text-sm font-semibold">{{ fullPhone || '-' }}</span>
        </div>
        <div class="flex justify-between py-1">
          <span class="text-sm text-gray-500">{{ t('changeDestination.newDestination') }}</span>
          <span class="text-sm font-semibold text-red-500">{{ selectedBranchName }}</span>
        </div>
        <div class="flex justify-between py-1">
          <span class="text-sm text-gray-500">{{ t('changeDestination.codAmount') }}</span>
          <span class="text-sm font-semibold">₭ {{ codAmount.toLocaleString() }}</span>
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
import { useManageOrderStore } from "@/stores/parcel/manageOrderStore";

const { t } = useI18n();
const manageOrderStore = useManageOrderStore();

const props = defineProps<{
  modelValue: boolean;
  parcel: Record<string, any> | null;
}>();

const emit = defineEmits(["update:modelValue", "success"]);

type Step = "form" | "review" | "success";
const step = ref<Step>("form");
const stepIndex = computed(() => (step.value === "form" ? 0 : step.value === "review" ? 1 : 2));

const formRef = ref();
const prefixPhone = ref<string>("020");
const form = reactive({
  receiverPhone: "",
  receiverName: "",
  destinationBranchId: undefined as string | undefined,
});

// Keep only digits (matches the phone input pattern used elsewhere).
const onPhoneInput = (e: any) => {
  form.receiverPhone = String(e?.target?.value ?? "").replace(/\D/g, "");
};

// Full number: prefix + 8-digit local part.
const fullPhone = computed(() =>
  form.receiverPhone ? `${prefixPhone.value}${form.receiverPhone}` : ""
);

// Split an existing number into prefix (020/030) + local part.
const initPhone = (raw: string | undefined) => {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (digits.startsWith("030")) {
    prefixPhone.value = "030";
    form.receiverPhone = digits.slice(3, 11);
  } else if (digits.startsWith("020")) {
    prefixPhone.value = "020";
    form.receiverPhone = digits.slice(3, 11);
  } else {
    prefixPhone.value = "020";
    form.receiverPhone = digits.slice(-8);
  }
};

const rules = {
  destinationBranchId: [
    { required: true, message: () => t("changeDestination.errRequired") },
    {
      validator: (_rule: any, value: string) => {
        if (value && currentBranchId.value && String(value) === String(currentBranchId.value)) {
          return Promise.reject(t("changeDestination.errSameBranch"));
        }
        return Promise.resolve();
      },
    },
  ],
};

const shipmentNumber = computed(
  () => props.parcel?.shipment_number || props.parcel?.bill_number || "-"
);
const codAmount = computed(() => Number(props.parcel?.total_price ?? 0));
const currentDestinationName = computed(
  () => props.parcel?.destination_branch || props.parcel?.end_branch?.name || "-"
);
const currentBranchId = computed(
  () => props.parcel?.end_branch_id ?? props.parcel?.end_branch?.id ?? null
);

const branchOptions = computed(() => manageOrderStore.destinationBranches || []);
const selectedBranchName = computed(() => {
  const found = branchOptions.value.find(
    (b: any) => String(b.value) === String(form.destinationBranchId)
  );
  return found?.label || "-";
});

// Match on branch name, address and branch code so either can be typed.
const filterBranch = (input: string, option: any) => {
  const q = input.trim().toLowerCase();
  if (!q) return true;
  return [option?.label, option?.address, option?.code]
    .filter(Boolean)
    .some((field: string) => String(field).toLowerCase().includes(q));
};

const goToReview = async () => {
  try {
    await formRef.value?.validate();
    step.value = "review";
  } catch {
    // validation errors shown inline
  }
};

const handleConfirm = async () => {
  try {
    await manageOrderStore.requestChangeDestination({
      shipment_id: String(props.parcel?.shipment_id ?? props.parcel?.id ?? shipmentNumber.value),
      shipment_number: shipmentNumber.value,
      receive_branch_id: form.destinationBranchId as string,
      receiver_name: form.receiverName,
      receiver_phone_number: fullPhone.value,
      branch_name: selectedBranchName.value,
      cod_amount: codAmount.value,
    });
    step.value = "success";
    emit("success");
  } catch (error) {
    notification.error({
      message: t("common.error"),
      description: t("changeDestination.submitFailed"),
      placement: "topRight",
    });
  }
};

const resetState = () => {
  step.value = "form";
  initPhone(props.parcel?.receiver_phone_number);
  form.receiverName = props.parcel?.receiver_name || "";
  form.destinationBranchId = undefined;
};

const handleCancel = () => emit("update:modelValue", false);
const handleClose = () => emit("update:modelValue", false);

watch(
  () => props.modelValue,
  async (open) => {
    if (open) {
      resetState();
      if (!manageOrderStore.destinationBranches.length) {
        await manageOrderStore.fetchOriginBranch();
      }
    }
  }
);
</script>

<style scoped>
.warning-sm :deep(.ant-alert-message) {
  font-size: 12px;
  line-height: 1.4;
}
/* Two-line branch rows need a taller option than the antd default */
.branch-select :deep(.ant-select-item-option-content) {
  white-space: normal;
}
.warning-sm :deep(.ant-alert-icon) {
  margin-inline-end: 8px !important;
  margin-right: 8px !important;
}
</style>
