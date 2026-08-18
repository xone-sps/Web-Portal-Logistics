<template>
  <div class="px-3">
    <a-card v-if="submitted">
      <a-result status="success" :title="t('issue.successTitle')" :sub-title="t('issue.successDesc')">
        <template #extra>
          <div class="mx-auto max-w-xl">
            <ParcelSummaryCard :parcel="store.eligibility" class="!mb-4 text-left" />
            <div class="flex justify-center gap-3">
              <a-button @click="goList">{{ t('issue.backToList') }}</a-button>
              <a-button
                v-if="createdId !== null"
                type="primary"
                class="!bg-red-500"
                @click="goDetail"
              >
                {{ t('issue.trackStatus') }}
              </a-button>
            </div>
          </div>
        </template>
      </a-result>
    </a-card>

    <template v-else>
      <a-alert
        v-if="!config.available && !config.loading"
        type="error"
        show-icon
        class="!mb-3"
        :message="t('issue.configUnavailable')"
      />

      <a-card class="!mb-3">
        <a-steps :current="step" size="small">
          <a-step :title="t('issue.step.selectParcel')" />
          <a-step :title="t('issue.step.detail')" />
          <a-step :title="t('issue.step.confirm')" />
        </a-steps>
      </a-card>

      <!-- Step 1 — pick a bill, or type one in -->
      <a-card v-show="step === 0">
        <p class="!mb-3 text-gray-500">{{ t('issue.selectParcelHint') }}</p>

        <ParcelPickerTable v-model="pickedParcel" :scroll-y="380" />

        <div class="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4">
          <span class="text-sm text-gray-500">{{ t('issue.useBillNumber') }}</span>
          <a-input
            v-model:value="manualBill"
            :placeholder="t('issue.billPlaceholder')"
            style="width: 300px"
            @press-enter="goNextFromPicker"
          />
          <a-button
            type="primary"
            class="!ml-auto !bg-red-500 !px-10"
            :loading="store.checkingEligibility"
            @click="goNextFromPicker"
          >
            {{ t('issue.next') }}
          </a-button>
        </div>
      </a-card>

      <!-- Step 2 — the claim itself -->
      <div v-show="step === 1" class="flex flex-col gap-3 lg:flex-row">
        <a-card class="flex-1">
          <h3 class="!mb-4 text-base font-semibold">{{ t('issue.issueDetail') }}</h3>

          <div class="!mb-5">
            <p class="!mb-2 font-medium">
              {{ t('issue.kindLabel') }} <span class="text-red-500">*</span>
            </p>
            <a-radio-group v-model:value="form.claim_kind">
              <a-radio v-for="kind in config.claimKinds" :key="kind.value" :value="kind.value">
                {{ kind.label }}
              </a-radio>
            </a-radio-group>
          </div>

          <div class="!mb-5 max-w-xs">
            <p class="!mb-2 font-medium">
              {{ t('issue.claimedAmount') }} <span class="text-red-500">*</span>
            </p>
            <a-input
              v-model:value="form.claimed_amount"
              :placeholder="t('issue.claimedAmountPlaceholder')"
              :suffix="t('issue.kip')"
            />
          </div>

          <div class="!mb-5">
            <p class="!mb-2 font-medium">
              {{ t('issue.descriptionLabel') }} <span class="text-red-500">*</span>
            </p>
            <a-textarea
              v-model:value="form.description"
              :rows="5"
              :maxlength="MAX_DESCRIPTION"
              show-count
              :placeholder="t('issue.descriptionPlaceholder')"
            />
          </div>

          <div class="!mb-5">
            <p class="!mb-2 font-medium">
              {{ t('issue.uploadLabel') }} <span class="text-red-500">*</span>
            </p>
            <ClaimImageUploader v-model="form.images" />
          </div>

          <div class="!mb-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p class="!mb-2 font-medium">
                {{ t('issue.contactNumber') }} <span class="text-red-500">*</span>
              </p>
              <a-input
                v-model:value="form.contact_number"
                :placeholder="t('issue.contactNumberPlaceholder')"
              />
            </div>
            <div>
              <p class="!mb-2 font-medium">{{ t('issue.contactName') }}</p>
              <a-input
                v-model:value="form.contact_name"
                :placeholder="t('issue.contactNamePlaceholder')"
              />
            </div>
          </div>

          <!-- Payout account: required for a customer, because the person filing the
               claim is the one who knows where the money should go. -->
          <div class="!mb-2">
            <div class="!mb-2 flex items-center justify-between">
              <p class="font-medium">
                {{ t('issue.payout.select') }} <span class="text-red-500">*</span>
              </p>
              <a-button type="link" class="!px-0 !text-red-500" @click="addAccountOpen = true">
                <PlusOutlined class="!mr-1" />
                {{ t('issue.payout.add') }}
              </a-button>
            </div>

            <LoadingBlock v-if="payout.loading" :min-height="140" size="default" />

            <template v-else>
              <a-radio-group v-model:value="selectedAccountKey" class="!flex !w-full !flex-col !gap-2">
                <label
                  v-for="account in payout.accounts"
                  :key="accountKey(account)"
                  class="flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2.5"
                  :class="selectedAccountKey === accountKey(account)
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-200 bg-white'"
                >
                  <a-radio :value="accountKey(account)" class="!mt-0.5" />
                  <span class="min-w-0">
                    <span class="block font-semibold">
                      {{ account.bank_name }} · {{ account.account_number }}
                    </span>
                    <span class="block text-sm text-gray-500">{{ account.account_name }}</span>
                    <span class="mt-1 flex gap-1">
                      <a-tag v-if="account.is_default" color="red">
                        {{ t('issue.payout.isDefault') }}
                      </a-tag>
                      <a-tag v-if="account.source === 'cod'">{{ t('issue.payout.cod') }}</a-tag>
                    </span>
                  </span>
                </label>
              </a-radio-group>

              <EmptyState
                v-if="!payout.accounts.length"
                :image-src="''"
                :message="t('issue.payout.empty')"
              />
            </template>
          </div>
        </a-card>

        <div class="w-full lg:w-96">
          <a-card class="lg:sticky lg:top-4">
            <div class="!mb-3 flex items-center justify-between">
              <h3 class="text-base font-semibold">{{ t('issue.selectedParcel') }}</h3>
              <a-button type="link" class="!px-0 !text-red-500" @click="backToPicker">
                {{ t('issue.changeParcel') }}
              </a-button>
            </div>
            <ParcelSummaryCard :parcel="store.eligibility" />
            <div class="mt-4 flex gap-3">
              <a-button block @click="backToPicker">{{ t('common.back') }}</a-button>
              <a-button type="primary" block class="!bg-red-500" @click="goConfirm">
                {{ t('issue.next') }}
              </a-button>
            </div>
          </a-card>
        </div>
      </div>

      <!-- Step 3 — review -->
      <a-card v-show="step === 2">
        <h3 class="!mb-4 text-base font-semibold">{{ t('issue.step.confirm') }}</h3>

        <p class="!mb-2 font-medium text-gray-600">{{ t('issue.billInfo') }}</p>
        <ParcelSummaryCard :parcel="store.eligibility" class="!mb-5" />

        <p class="!mb-2 font-medium text-gray-600">{{ t('issue.issueDetail') }}</p>
        <div class="!mb-5 rounded-lg border border-gray-200">
          <div class="flex justify-between border-b border-gray-100 px-4 py-3">
            <span class="text-gray-500">{{ t('issue.kindLabel') }}</span>
            <span class="font-semibold">{{ selectedKindLabel }}</span>
          </div>
          <div class="flex justify-between border-b border-gray-100 px-4 py-3">
            <span class="text-gray-500">{{ t('issue.claimedAmount') }}</span>
            <span class="font-semibold">
              {{ formatClaimAmount(form.claimed_amount) }} {{ t('issue.kip') }}
            </span>
          </div>
          <div class="flex justify-between gap-6 border-b border-gray-100 px-4 py-3">
            <span class="shrink-0 text-gray-500">{{ t('issue.descriptionLabel') }}</span>
            <span class="text-right font-semibold">{{ form.description }}</span>
          </div>
          <div class="flex justify-between px-4 py-3">
            <span class="text-gray-500">{{ t('issue.contactNumber') }}</span>
            <span class="font-semibold">
              {{ joinDot(form.contact_number, form.contact_name) }}
            </span>
          </div>
        </div>

        <p class="!mb-2 font-medium text-gray-600">{{ t('issue.payee') }}</p>
        <div class="!mb-5 rounded-lg border border-gray-200 px-4 py-3">
          <p class="font-semibold">
            {{ selectedAccount?.bank_name }} · {{ selectedAccount?.account_number }}
          </p>
          <p class="text-gray-500">{{ selectedAccount?.account_name }}</p>
        </div>

        <p class="!mb-2 font-medium text-gray-600">{{ t('issue.images') }}</p>
        <div class="!mb-6 flex flex-wrap gap-3">
          <img
            v-for="url in previewUrls"
            :key="url"
            :src="url"
            class="h-28 w-28 rounded-lg border border-gray-200 object-cover"
            alt="preview"
          />
        </div>

        <div class="flex justify-end gap-3">
          <a-button class="!px-8" @click="step = 1">{{ t('issue.back') }}</a-button>
          <a-button
            type="primary"
            class="!bg-red-500 !px-8"
            :loading="store.submitting || compressing"
            @click="submit"
          >
            {{ t('issue.confirmAndSubmit') }}
          </a-button>
        </div>
      </a-card>
    </template>

    <a-modal
      v-model:open="addAccountOpen"
      :title="t('issue.payout.add')"
      :footer="null"
      :width="620"
    >
      <PayoutAccountForm @saved="onAccountSaved" />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { PlusOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import { useClaimStore } from "@/stores/claim/claimStore";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import { usePayoutAccountStore } from "@/stores/claim/payoutAccountStore";
import { useUserStore } from "@/stores/useUserStore";
import { MAX_DESCRIPTION } from "@/constants/claim";
import { fitAllUnderCeiling } from "@/utils/imageCompress";
import { errorMessageOf, fieldErrorsOf, formatClaimAmount, isValidClaimedAmount } from "@/utils/claim";
import EmptyState from "@/components/EmptyState.vue";
import ParcelPickerTable from "./components/ParcelPickerTable.vue";
import ParcelSummaryCard from "./components/ParcelSummaryCard.vue";
import ClaimImageUploader from "./components/ClaimImageUploader.vue";
import PayoutAccountForm from "./components/PayoutAccountForm.vue";
import LoadingBlock from "./components/LoadingBlock.vue";
import { billNumber, joinDot, type ParcelLike } from "./components/parcelDisplay";
import type { PayoutAccount } from "@/types/claim";

const { t } = useI18n();
const router = useRouter();
const store = useClaimStore();
const config = useClaimConfigStore();
const payout = usePayoutAccountStore();
const userStore = useUserStore();

const step = ref(0);
const pickedParcel = ref<ParcelLike>(null);
const manualBill = ref("");
const submitted = ref(false);
const createdId = ref<number | null>(null);
const compressing = ref(false);
const addAccountOpen = ref(false);

const form = reactive({
  claim_kind: "",
  claimed_amount: "",
  description: "",
  images: [] as File[],
  contact_number:
    userStore.user?.userTel || userStore.user?.phone || userStore.user?.tel || "",
  contact_name: "",
});

// --- Payout account ----------------------------------------------------------
// The COD-derived account has a null id, so it needs a composite key to be
// selectable alongside saved accounts.
const selectedAccountKey = ref<string>("");

function accountKey(account: PayoutAccount) {
  return `${account.source}:${account.id ?? account.account_number}`;
}

const selectedAccount = computed(
  () => payout.accounts.find((account) => accountKey(account) === selectedAccountKey.value) ?? null
);

const selectedKindLabel = computed(
  () => config.kindLabels[form.claim_kind] || form.claim_kind || "-"
);

// --- Step 3 previews ---------------------------------------------------------
const previewUrls = ref<string[]>([]);

function releasePreviews() {
  previewUrls.value.forEach((url) => URL.revokeObjectURL(url));
  previewUrls.value = [];
}

watch(
  () => [step.value, form.images] as const,
  ([current]) => {
    releasePreviews();
    if (current === 2) previewUrls.value = form.images.map((file) => URL.createObjectURL(file));
  },
  { deep: true }
);

onBeforeUnmount(releasePreviews);

// --- Step 1 → 2: the eligibility gate ----------------------------------------
/**
 * Runs before the form opens so nobody fills five fields only to be told the bill is
 * not theirs. It is also the only place a usable `shipment_id` comes from — the
 * picker row's id is not what the create endpoint wants.
 */
async function goNextFromPicker() {
  const number = manualBill.value.trim() || billNumber(pickedParcel.value);
  if (!number) {
    message.warning(t("issue.validate.selectParcel"));
    return;
  }

  try {
    await store.checkEligibility(number);
    if (!store.eligibility) {
      message.error(t("issue.notFound"));
      return;
    }
    await ensureFormDefaults();
    step.value = 1;
  } catch (error: any) {
    // 403 (not a party to this bill) and 404 both carry a localised message.
    message.error(errorMessageOf(error, t("issue.fileTooLarge")) || t("issue.loadError"));
  }
}

async function ensureFormDefaults() {
  await config.load();
  if (!form.claim_kind && config.claimKinds.length) {
    form.claim_kind = config.claimKinds[0].value;
  }
  if (!payout.accounts.length) {
    try {
      await payout.fetch();
    } catch {
      // An empty picker plus the "add account" button is a usable state.
    }
  }
  if (!selectedAccountKey.value && payout.defaultAccount) {
    selectedAccountKey.value = accountKey(payout.defaultAccount);
  }
}

function backToPicker() {
  step.value = 0;
}

function onAccountSaved() {
  addAccountOpen.value = false;
  // The server makes a new account the default; follow it.
  if (payout.defaultAccount) selectedAccountKey.value = accountKey(payout.defaultAccount);
}

// --- Step 2 → 3 --------------------------------------------------------------
function goConfirm() {
  if (!form.claim_kind) {
    message.warning(t("issue.validate.selectKind"));
    return;
  }
  if (!isValidClaimedAmount(form.claimed_amount)) {
    message.warning(t("issue.validate.amount"));
    return;
  }
  if (!form.description.trim()) {
    message.warning(t("issue.validate.description"));
    return;
  }
  if (!form.images.length) {
    message.warning(t("issue.validate.images"));
    return;
  }
  if (!form.contact_number.trim()) {
    message.warning(t("issue.validate.contactNumber"));
    return;
  }
  if (!selectedAccount.value) {
    message.warning(t("issue.validate.payout"));
    return;
  }
  step.value = 2;
}

// --- Submit ------------------------------------------------------------------
async function submit() {
  const shipmentId = store.eligibility?.id;
  const account = selectedAccount.value;
  if (!shipmentId || !account) {
    step.value = 0;
    return;
  }

  const ceiling = config.maxFileBytes;
  if (!ceiling) {
    // Uploading without knowing nginx's limit ends in a 413 served as HTML, which
    // leaves the user with "failed" and no reason. Better to stop here.
    message.warning(t("issue.uploadUnavailable"));
    return;
  }

  compressing.value = true;
  let images: File[] | null = null;
  try {
    images = await fitAllUnderCeiling(form.images, ceiling);
  } finally {
    compressing.value = false;
  }
  if (!images) {
    // One photo could not be shrunk far enough. Sending the rest would silently drop
    // evidence — and it tends to be the photo that showed the damage.
    message.error(t("issue.compressFailed"));
    return;
  }

  try {
    const created = await store.create({
      shipment_id: shipmentId,
      contact_number: form.contact_number.trim(),
      contact_name: form.contact_name.trim() || undefined,
      claim_kind: form.claim_kind,
      // Sent exactly as typed — never round-tripped through a float.
      claimed_amount: form.claimed_amount.trim(),
      description: form.description.trim(),
      images,
      payee_name: account.account_name,
      payee_bank: account.bank_name,
      payee_account_no: account.account_number,
    });
    message.success(t("issue.submitSuccess"));
    createdId.value = created?.id ?? null;
    submitted.value = true;
    releasePreviews();
  } catch (error: any) {
    const fields = Object.values(fieldErrorsOf(error?.response?.data));
    message.error(
      fields[0] ||
        errorMessageOf(error, t("issue.fileTooLarge")) ||
        t("issue.submitError")
    );
  }
}

function goList() {
  router.push({ name: "issue-list" });
}

function goDetail() {
  if (createdId.value == null) {
    goList();
    return;
  }
  router.push({ name: "issue-detail", params: { id: createdId.value } });
}

config.load();
</script>
