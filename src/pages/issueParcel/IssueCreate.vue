<template>
  <div class="px-3">
    <a-card v-if="submitted">
      <a-result status="success" :title="t('issue.successTitle')" :sub-title="t('issue.successDesc')">
        <template #extra>
          <div class="mx-auto max-w-xl">
            <div class="!mb-4 flex flex-col gap-2 text-left">
              <ParcelSummaryCard
                v-for="draft in submittedDrafts"
                :key="draft.key"
                :parcel="draft.eligibility"
              />
            </div>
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
          <div class="ml-auto flex gap-3">
            <!-- Adding another bill starts here; the drafts already made are kept. -->
            <a-button v-if="drafts.length" @click="step = 2">
              {{ t('issue.backToReview') }}
            </a-button>
            <a-button
              type="primary"
              class="!bg-red-500 !px-10"
              :loading="store.checkingEligibility"
              @click="goNextFromPicker"
            >
              {{ t('issue.next') }}
            </a-button>
          </div>
        </div>
      </a-card>

      <!-- Step 2 — the claim for ONE bill -->
      <div v-show="step === 1" class="flex flex-col gap-3 lg:flex-row">
        <a-card class="flex-1">
          <h3 class="!mb-4 text-base font-semibold">{{ t('issue.issueDetail') }}</h3>

          <div class="!mb-5">
            <p class="!mb-2 font-medium">
              {{ t('issue.kindLabel') }} <span class="text-red-500">*</span>
            </p>
            <!-- A kind outside this bill's filing window is greyed out up front, rather
                 than accepted and then refused by the server at submit. -->
            <a-radio-group v-model:value="form.claim_kind" class="!flex !flex-col !gap-2">
              <a-radio
                v-for="kind in config.claimKinds"
                :key="kind.value"
                :value="kind.value"
                :disabled="!isKindOpen(kind.value)"
              >
                {{ kind.label }}
                <span v-if="kindOpensOn(kind.value)" class="!ml-1 text-xs text-gray-400">
                  ({{ t('issue.kindOpensOn', { date: formatDate(kindOpensOn(kind.value), 'DD/MM/YYYY') }) }})
                </span>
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

          <div class="!mb-2">
            <p class="!mb-2 font-medium">
              {{ t('issue.uploadLabel') }} <span class="text-red-500">*</span>
            </p>
            <ClaimImageUploader v-model="form.images" />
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
            <ParcelSummaryCard :parcel="currentEligibility" />

            <!-- Someone already filed for this bill. Said, not enforced: a declined
                 claim may be refiled, and the server is what refuses. -->
            <a-alert
              v-if="coverageNotice"
              type="warning"
              show-icon
              class="!mt-3"
              :message="coverageNotice"
            />
            <p v-if="currentEligibility?.filing_window?.closes_on" class="!mt-3 text-xs text-gray-500">
              {{ t('issue.windowClosesOn', { date: formatDate(currentEligibility.filing_window.closes_on, 'DD/MM/YYYY') }) }}
            </p>

            <div class="mt-4 flex gap-3">
              <a-button block @click="cancelBillForm">{{ t('common.back') }}</a-button>
              <a-button type="primary" block class="!bg-red-500" @click="saveDraft">
                {{ t('issue.next') }}
              </a-button>
            </div>
          </a-card>
        </div>
      </div>

      <!-- Step 3 — review every bill, then contact + payout once for the claim -->
      <div v-show="step === 2" class="flex flex-col gap-3">
        <a-card>
          <div class="!mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 class="text-base font-semibold">
              {{ t('issue.billsInClaim', { count: drafts.length }) }}
            </h3>
            <a-button class="!border-red-400 !text-red-500" @click="addAnotherBill">
              <PlusOutlined class="!mr-1" />
              {{ t('issue.addAnotherBill') }}
            </a-button>
          </div>

          <div class="flex flex-col gap-3">
            <div
              v-for="(draft, index) in drafts"
              :key="draft.key"
              class="rounded-lg border p-3"
              :class="draftErrors[index]?.length ? 'border-red-400 bg-red-50' : 'border-gray-200'"
            >
              <ParcelSummaryCard :parcel="draft.eligibility" class="!mb-3">
                <template #extra>
                  <div class="flex shrink-0 gap-1">
                    <a-button size="small" @click="editDraft(index)">
                      <EditOutlined />
                      {{ t('issue.editBill') }}
                    </a-button>
                    <a-button size="small" danger @click="removeDraft(index)">
                      <DeleteOutlined />
                    </a-button>
                  </div>
                </template>
              </ParcelSummaryCard>

              <div class="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                <div class="flex justify-between gap-3">
                  <span class="text-gray-500">{{ t('issue.kindLabel') }}</span>
                  <span class="font-semibold">{{ kindLabel(draft.claim_kind) }}</span>
                </div>
                <div class="flex justify-between gap-3">
                  <span class="text-gray-500">{{ t('issue.claimedAmount') }}</span>
                  <span class="font-semibold">
                    {{ formatClaimAmount(draft.claimed_amount) }} {{ t('issue.kip') }}
                  </span>
                </div>
                <div class="flex justify-between gap-3 sm:col-span-2">
                  <span class="shrink-0 text-gray-500">{{ t('issue.descriptionLabel') }}</span>
                  <span class="text-right font-semibold">{{ draft.description }}</span>
                </div>
              </div>

              <div class="mt-3 flex flex-wrap gap-2">
                <img
                  v-for="url in previewUrls[index] ?? []"
                  :key="url"
                  :src="url"
                  class="h-20 w-20 rounded-md border border-gray-200 object-cover"
                  alt="preview"
                />
              </div>

              <!-- Server errors for THIS bill: with three bills a single toast leaves
                   the user guessing which one to fix. -->
              <ul v-if="draftErrors[index]?.length" class="mt-3 list-disc pl-5 text-sm text-red-600">
                <li v-for="error in draftErrors[index]" :key="error">{{ error }}</li>
              </ul>
            </div>
          </div>

          <div
            v-if="drafts.length > 1"
            class="mt-4 flex justify-between border-t border-gray-100 pt-3 font-semibold"
          >
            <span>{{ t('issue.totalClaimed') }}</span>
            <span>{{ totalClaimedText }} {{ t('issue.kip') }}</span>
          </div>
        </a-card>

        <!-- Asked once for the whole claim, however many bills it holds: one claim
             pays one account. -->
        <a-card>
          <h3 class="!mb-4 text-base font-semibold">{{ t('issue.contactAndPayout') }}</h3>

          <div class="!mb-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p class="!mb-2 font-medium">
                {{ t('issue.contactNumber') }} <span class="text-red-500">*</span>
              </p>
              <a-input
                v-model:value="contact.number"
                :placeholder="t('issue.contactNumberPlaceholder')"
              />
            </div>
            <div>
              <p class="!mb-2 font-medium">{{ t('issue.contactName') }}</p>
              <a-input
                v-model:value="contact.name"
                :placeholder="t('issue.contactNamePlaceholder')"
              />
            </div>
          </div>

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

          <div class="mt-6 flex justify-end gap-3">
            <a-button
              type="primary"
              class="!bg-red-500 !px-8"
              :loading="store.submitting || compressing"
              :disabled="!drafts.length"
              @click="submit"
            >
              {{ t('issue.confirmAndSubmit') }}
            </a-button>
          </div>
        </a-card>
      </div>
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
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import { useClaimStore } from "@/stores/claim/claimStore";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import { usePayoutAccountStore } from "@/stores/claim/payoutAccountStore";
import { useUserStore } from "@/stores/useUserStore";
import { MAX_DESCRIPTION } from "@/constants/claim";
import { fitAllUnderCeiling } from "@/utils/imageCompress";
import { formatDate } from "@/utils/format";
import {
  errorMessageOf,
  fieldErrorsOf,
  formatClaimAmount,
  isValidClaimedAmount,
  sumClaimAmounts,
} from "@/utils/claim";
import EmptyState from "@/components/EmptyState.vue";
import ParcelPickerTable from "./components/ParcelPickerTable.vue";
import ParcelSummaryCard from "./components/ParcelSummaryCard.vue";
import ClaimImageUploader from "./components/ClaimImageUploader.vue";
import PayoutAccountForm from "./components/PayoutAccountForm.vue";
import LoadingBlock from "./components/LoadingBlock.vue";
import { billNumber, type ParcelLike } from "./components/parcelDisplay";
import type { ClaimableShipment, CreateClaimParcel, PayoutAccount } from "@/types/claim";

/**
 * One bill's part of the claim, kept until the single submit.
 *
 * `eligibility` is that bill's own lookup result: its `id` is the `shipment_id`
 * posted for this entry. It is never re-fetched at submit — that could file the
 * claim against an answer the user never saw (§5).
 */
interface ClaimDraft {
  key: number;
  eligibility: ClaimableShipment;
  claim_kind: string;
  claimed_amount: string;
  description: string;
  images: File[];
}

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
const submittedDrafts = ref<ClaimDraft[]>([]);
const createdId = ref<number | null>(null);
const compressing = ref(false);
const addAccountOpen = ref(false);

// --- Drafts ------------------------------------------------------------------
const drafts = ref<ClaimDraft[]>([]);
/** Index of the draft being edited in step 2; `null` while adding a new bill. */
const editingIndex = ref<number | null>(null);
/** Server errors per draft index, shown on that bill's card. */
const draftErrors = ref<Record<number, string[]>>({});
let nextDraftKey = 1;

/** The lookup result for the bill currently open in step 2. */
const currentEligibility = ref<ClaimableShipment | null>(null);

const form = reactive({
  claim_kind: "",
  claimed_amount: "",
  description: "",
  images: [] as File[],
});

const contact = reactive({
  number: userStore.user?.userTel || userStore.user?.phone || userStore.user?.tel || "",
  name: "",
});

function resetForm() {
  form.claim_kind = "";
  form.claimed_amount = "";
  form.description = "";
  form.images = [];
}

// --- Filing window (§4.5) ----------------------------------------------------
// Decided per bill from its lookup, never computed from the bill date here.
function isKindOpen(kind: string) {
  const filingWindow = currentEligibility.value?.filing_window;
  // No window published → nothing to grey out; the server still checks at submit.
  return filingWindow?.kinds?.[kind]?.open ?? true;
}

function kindOpensOn(kind: string): string | null {
  const entry = currentEligibility.value?.filing_window?.kinds?.[kind];
  return entry && !entry.open ? entry.opens_on : null;
}

function firstOpenKind() {
  return config.claimKinds.find((kind) => isKindOpen(kind.value))?.value ?? "";
}

// --- Already-claimed notice (§4.7) -------------------------------------------
const coverageNotice = computed(() => {
  const coverage = currentEligibility.value?.claim;
  const label = config.coverageLabel(coverage?.state);
  // No label from config → stay silent rather than print a raw code.
  return coverage && label ? t("issue.alreadyClaimed", { label }) : "";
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

function kindLabel(kind: string) {
  return config.kindLabels[kind] || kind || "-";
}

const totalClaimedText = computed(() =>
  formatClaimAmount(sumClaimAmounts(drafts.value.map((draft) => draft.claimed_amount)))
);

// --- Review previews ---------------------------------------------------------
const previewUrls = ref<string[][]>([]);

function releasePreviews() {
  previewUrls.value.flat().forEach((url) => URL.revokeObjectURL(url));
  previewUrls.value = [];
}

watch(
  () => [step.value, drafts.value] as const,
  ([current]) => {
    releasePreviews();
    if (current === 2) {
      previewUrls.value = drafts.value.map((draft) =>
        draft.images.map((file) => URL.createObjectURL(file))
      );
    }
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

  // The server refuses a bill twice in one claim; catch it before the lookup.
  const duplicate = drafts.value.findIndex(
    (draft, index) =>
      index !== editingIndex.value &&
      draft.eligibility.shipment_number.toUpperCase() === number.toUpperCase()
  );
  if (duplicate !== -1) {
    message.warning(t("issue.billAlreadyAdded"));
    return;
  }

  try {
    const eligibility = await store.checkEligibility(number);
    if (!eligibility) {
      message.error(t("issue.notFound"));
      return;
    }
    await ensureFormDefaults();

    const sameBill = currentEligibility.value?.id === eligibility.id;
    currentEligibility.value = eligibility;
    if (!sameBill && editingIndex.value === null) resetForm();
    if (!form.claim_kind || !isKindOpen(form.claim_kind)) form.claim_kind = firstOpenKind();

    if (coverageNotice.value) message.warning(coverageNotice.value);
    step.value = 1;
  } catch (error: any) {
    // 403 (not a party), 404 (no such bill) and 400 (window closed for every kind)
    // all carry a localised message.
    message.error(errorMessageOf(error, t("issue.fileTooLarge")) || t("issue.loadError"));
  }
}

async function ensureFormDefaults() {
  await config.load();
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

/** Leaves the bill form: back to review when there are drafts, else to the picker. */
function cancelBillForm() {
  editingIndex.value = null;
  step.value = drafts.value.length ? 2 : 0;
}

function onAccountSaved() {
  addAccountOpen.value = false;
  // The server makes a new account the default; follow it.
  if (payout.defaultAccount) selectedAccountKey.value = accountKey(payout.defaultAccount);
}

// --- Step 2 → 3: keep this bill as a draft -----------------------------------
function saveDraft() {
  if (!currentEligibility.value) {
    step.value = 0;
    return;
  }
  if (!form.claim_kind) {
    message.warning(t("issue.validate.selectKind"));
    return;
  }
  if (!isKindOpen(form.claim_kind)) {
    message.warning(t("issue.validate.kindClosed"));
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

  const draft: ClaimDraft = {
    key: editingIndex.value !== null ? drafts.value[editingIndex.value].key : nextDraftKey++,
    eligibility: currentEligibility.value,
    claim_kind: form.claim_kind,
    claimed_amount: form.claimed_amount.trim(),
    description: form.description.trim(),
    images: [...form.images],
  };

  if (editingIndex.value !== null) {
    drafts.value.splice(editingIndex.value, 1, draft);
    delete draftErrors.value[editingIndex.value];
  } else {
    drafts.value.push(draft);
  }

  editingIndex.value = null;
  step.value = 2;
}

function editDraft(index: number) {
  const draft = drafts.value[index];
  editingIndex.value = index;
  currentEligibility.value = draft.eligibility;
  form.claim_kind = draft.claim_kind;
  form.claimed_amount = draft.claimed_amount;
  form.description = draft.description;
  form.images = [...draft.images];
  step.value = 1;
}

function removeDraft(index: number) {
  drafts.value.splice(index, 1);
  // Errors are keyed by index; after a removal they no longer line up.
  draftErrors.value = {};
  if (!drafts.value.length) step.value = 0;
}

function addAnotherBill() {
  editingIndex.value = null;
  currentEligibility.value = null;
  pickedParcel.value = null;
  manualBill.value = "";
  resetForm();
  step.value = 0;
}

// --- Submit ------------------------------------------------------------------
/**
 * Routes a failed submit's errors to the bill they belong to.
 *
 * 422 keys arrive as `parcels.N.field`; a 400 names the offending bill inside its
 * message. Whatever cannot be pinned to a bill is returned for a general toast.
 */
function assignErrors(error: any): string[] {
  const perDraft: Record<number, string[]> = {};
  const general: string[] = [];

  for (const [field, text] of Object.entries(fieldErrorsOf(error?.response?.data))) {
    const match = /^parcels\.(\d+)\./.exec(field);
    if (match) (perDraft[Number(match[1])] ??= []).push(text);
    else general.push(text);
  }

  if (!general.length && !Object.keys(perDraft).length) {
    const text = errorMessageOf(error, t("issue.fileTooLarge"));
    if (text) {
      const index = drafts.value.findIndex((draft) =>
        text.includes(draft.eligibility.shipment_number)
      );
      if (index !== -1) perDraft[index] = [text];
      general.push(text);
    }
  }

  draftErrors.value = perDraft;
  if (Object.keys(perDraft).length && !general.length) general.push(t("issue.fixBillErrors"));
  return general;
}

async function submit() {
  const account = selectedAccount.value;
  if (!drafts.value.length) {
    step.value = 0;
    return;
  }
  if (!contact.number.trim()) {
    message.warning(t("issue.validate.contactNumber"));
    return;
  }
  if (!account) {
    message.warning(t("issue.validate.payout"));
    return;
  }

  const ceiling = config.maxFileBytes;
  if (!ceiling) {
    // Uploading without knowing nginx's limit ends in a 413 served as HTML, which
    // leaves the user with "failed" and no reason. Better to stop here.
    message.warning(t("issue.uploadUnavailable"));
    return;
  }

  draftErrors.value = {};
  const parcels: CreateClaimParcel[] = [];
  compressing.value = true;
  try {
    for (const [index, draft] of drafts.value.entries()) {
      const images = await fitAllUnderCeiling(draft.images, ceiling);
      if (!images) {
        // One photo could not be shrunk far enough. Sending the rest would silently
        // drop evidence — so stop, and say WHICH bill's photo it was.
        const bill = draft.eligibility.shipment_number;
        draftErrors.value = { [index]: [t("issue.compressFailedBill", { bill })] };
        message.error(t("issue.compressFailedBill", { bill }));
        return;
      }
      parcels.push({
        shipment_id: draft.eligibility.id,
        claim_kind: draft.claim_kind,
        // Sent exactly as typed — never round-tripped through a float.
        claimed_amount: draft.claimed_amount,
        description: draft.description,
        images,
      });
    }
  } finally {
    compressing.value = false;
  }

  try {
    const created = await store.create({
      contact_number: contact.number.trim(),
      contact_name: contact.name.trim() || undefined,
      parcels,
      payee_name: account.account_name,
      payee_bank: account.bank_name,
      payee_account_no: account.account_number,
    });
    message.success(t("issue.submitSuccess"));
    createdId.value = created?.id ?? null;
    submittedDrafts.value = [...drafts.value];
    submitted.value = true;
    releasePreviews();
  } catch (error: any) {
    // All-or-nothing: nothing was created, so the drafts stay for the user to fix.
    const general = assignErrors(error);
    message.error(general[0] || t("issue.submitError"));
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
