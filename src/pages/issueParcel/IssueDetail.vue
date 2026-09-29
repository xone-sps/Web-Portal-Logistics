<template>
  <div class="px-3">
    <!-- Three exclusive states. The spinner is its own block rather than an <a-spin>
         wrapped around the content: while `claim` is null there is no content box to
         centre against, so the indicator would sit at the very top. -->
    <a-card v-if="store.detailLoading">
      <LoadingBlock :min-height="360" />
    </a-card>

    <template v-else>
      <div v-if="claim" class="flex flex-col gap-3 lg:flex-row">
        <!-- Left: what happened, in order -->
        <div class="w-full lg:w-[420px] lg:shrink-0">
          <a-card class="!mb-3">
            <div class="!mb-4 flex items-center justify-between">
              <h3 class="text-base font-semibold">{{ t('issue.currentStatus') }}</h3>
              <ClaimStatusTag :claim="claim" />
            </div>
            <!-- One tag cannot say "paid one bill, declined another": the outcome and
                 the per-bill tally carry that (§4.2). -->
            <ClaimOutcomeLine :claim="claim" class="!-mt-2 !mb-4" />
            <ClaimTimeline :events="claim.events" :show-bill="isMultiBill" />
          </a-card>
        </div>

        <!-- Right: the claim itself -->
        <div class="min-w-0 flex-1">
          <!-- Staff asked for something. This is the one block on the page the
               customer has to act on, so it leads. -->
          <a-card v-if="config.needsClaimantAction(claim)" class="!mb-3 !border-orange-300 !bg-orange-50">
            <h3 class="!mb-2 text-base font-semibold text-orange-700">
              {{ t('issue.infoRequestTitle') }}
            </h3>
            <p class="!mb-3 text-gray-700">{{ claim.info_request }}</p>
            <a-button type="primary" class="!bg-red-500" @click="uploadOpen = true">
              <UploadOutlined class="!mr-1" />
              {{ t('issue.sendDocuments') }}
            </a-button>
          </a-card>

          <a-card v-if="!items.length && claim.rejection_reason" class="!mb-3 !border-red-300 !bg-red-50">
            <h3 class="!mb-2 text-base font-semibold text-red-600">
              {{ t('issue.rejectedReason') }}
            </h3>
            <p class="text-gray-700">{{ claim.rejection_reason }}</p>
          </a-card>

          <a-card class="!mb-3">
            <h3 class="!mb-3 text-base font-semibold">{{ t('issue.billInfo') }}</h3>
            <div class="flex justify-between border-b border-gray-100 py-2">
              <span class="text-gray-500">{{ t('issue.claimNo') }}</span>
              <span class="font-semibold">{{ claim.claim_no }}</span>
            </div>
            <div class="flex justify-between border-b border-gray-100 py-2">
              <span class="text-gray-500">{{ t('issue.billNumber') }}</span>
              <span class="font-semibold">{{ billsText }}</span>
            </div>
            <div class="flex justify-between py-2" :class="{ 'border-b border-gray-100': isMultiBill }">
              <span class="text-gray-500">{{ t('issue.column.date') }}</span>
              <span class="font-semibold">
                {{ formatDate(claim.created_at, 'DD/MM/YYYY HH:mm') }}
              </span>
            </div>
            <!-- Claim-level amounts are the sum over every bill. -->
            <template v-if="isMultiBill">
              <div class="flex justify-between border-b border-gray-100 py-2">
                <span class="text-gray-500">{{ t('issue.totalClaimed') }}</span>
                <span class="font-semibold">
                  {{ formatClaimAmount(claim.claimed_amount) }} {{ t('issue.kip') }}
                </span>
              </div>
              <div v-if="claim.amount" class="flex justify-between py-2">
                <span class="text-gray-500">{{ t('issue.totalApproved') }}</span>
                <span class="font-semibold text-green-600">
                  {{ formatClaimAmount(claim.amount) }} {{ t('issue.kip') }}
                </span>
              </div>
            </template>
          </a-card>

          <!-- items[] is the source of truth for the claim's content. Each bill has
               its own kind, amounts, status and rejection reason. -->
          <ClaimItemCard
            v-for="item in items"
            :key="item.id"
            :claim-id="claim.id"
            :item="item"
            class="!mb-3"
          />

          <!-- Older responses carry no items: fall back to the single-bill mirror. -->
          <a-card v-if="!items.length" class="!mb-3">
            <h3 class="!mb-3 text-base font-semibold">{{ t('issue.issueDetail') }}</h3>
            <div class="flex justify-between border-b border-gray-100 py-2">
              <span class="text-gray-500">{{ t('issue.kindLabel') }}</span>
              <span class="font-semibold">{{ kindLabel }}</span>
            </div>
            <div class="flex justify-between border-b border-gray-100 py-2">
              <span class="text-gray-500">{{ t('issue.requestedAmount') }}</span>
              <span class="font-semibold">
                {{ formatClaimAmount(claim.claimed_amount) }} {{ t('issue.kip') }}
              </span>
            </div>
            <!-- What we assessed is a different number from what was asked for, and
                 stays empty until staff have valued the damage. -->
            <div v-if="claim.amount" class="flex justify-between border-b border-gray-100 py-2">
              <span class="text-gray-500">{{ t('issue.approvedAmount') }}</span>
              <span class="font-semibold text-green-600">
                {{ formatClaimAmount(claim.amount) }} {{ t('issue.kip') }}
              </span>
            </div>
            <div class="flex justify-between gap-6 py-2">
              <span class="shrink-0 text-gray-500">{{ t('issue.descriptionLabel') }}</span>
              <span class="text-right font-semibold">{{ claim.description || '-' }}</span>
            </div>
          </a-card>

          <a-card v-if="claim.payee" class="!mb-3">
            <h3 class="!mb-3 text-base font-semibold">{{ t('issue.payee') }}</h3>
            <p class="font-semibold">
              {{ joinDot(claim.payee.bank, claim.payee.account_no) }}
            </p>
            <p class="text-gray-500">{{ claim.payee.name }}</p>
          </a-card>

          <a-card v-if="claim.attachments?.length" class="!mb-3">
            <h3 class="!mb-3 text-base font-semibold">
              {{ items.length ? t('issue.caseDocuments') : t('issue.images') }}
            </h3>
            <div class="flex flex-wrap gap-3">
              <ClaimAttachmentImage
                v-for="attachment in claim.attachments"
                :key="attachment.id"
                :claim-id="claim.id"
                :attachment="attachment"
              />
            </div>
          </a-card>

          <a-card>
            <div class="flex flex-wrap justify-end gap-3">
              <a-button v-if="config.canCancel(claim)" danger class="!px-6" @click="cancelOpen = true">
                {{ t('issue.cancel.action') }}
              </a-button>
              <a-button class="!px-6" @click="uploadOpen = true">
                <UploadOutlined class="!mr-1" />
                {{ t('issue.sendDocuments') }}
              </a-button>
              <a-button type="primary" class="!bg-gray-800 !px-6" @click="contactStaff">
                <CustomerServiceOutlined class="!mr-1" />
                {{ t('issue.contactStaff') }}
              </a-button>
            </div>
          </a-card>
        </div>
      </div>

      <a-card v-else>
        <EmptyState :image-src="''" :message="t('issue.notFound')" />
      </a-card>
    </template>

    <CancelClaimModal v-model:open="cancelOpen" :claim-id="claimId" @cancelled="reload" />

    <!-- Extra documents. Uploading as the customer clears a pending info_request
         server-side, so the claim is refetched rather than patched locally. -->
    <a-modal
      v-model:open="uploadOpen"
      :title="t('issue.sendDocuments')"
      :confirm-loading="store.uploadingAttachment"
      :ok-text="t('issue.sendDocuments')"
      :cancel-text="t('common.cancel')"
      @ok="sendDocuments"
    >
      <p class="!mb-2 font-medium">{{ t('issue.attachmentKind') }}</p>
      <a-select v-model:value="attachmentKind" class="!mb-4 !w-full">
        <a-select-option v-for="kind in CUSTOMER_ATTACHMENT_KINDS" :key="kind" :value="kind">
          {{ t(`issue.kind.${kind}`) }}
        </a-select-option>
      </a-select>

      <!-- On a multi-bill claim, pin the files to the bill staff asked about;
           otherwise they pile up at case level. -->
      <template v-if="isMultiBill">
        <p class="!mb-2 font-medium">{{ t('issue.attachTo') }}</p>
        <a-select v-model:value="attachmentItemId" class="!mb-4 !w-full">
          <a-select-option :value="CASE_LEVEL">{{ t('issue.attachToCase') }}</a-select-option>
          <a-select-option v-for="item in items" :key="item.id" :value="item.id">
            {{ item.shipment?.shipment_number || item.id }}
          </a-select-option>
        </a-select>
      </template>

      <p class="!mb-2 font-medium">{{ t('issue.uploadLabel') }}</p>
      <ClaimImageUploader v-model="attachmentFiles" />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { CustomerServiceOutlined, UploadOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import { useClaimStore } from "@/stores/claim/claimStore";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import { CUSTOMER_ATTACHMENT_KINDS } from "@/constants/claim";
import { formatDate } from "@/utils/format";
import { errorMessageOf, formatClaimAmount } from "@/utils/claim";
import { fitAllUnderCeiling } from "@/utils/imageCompress";
import EmptyState from "@/components/EmptyState.vue";
import ClaimStatusTag from "./components/ClaimStatusTag.vue";
import ClaimTimeline from "./components/ClaimTimeline.vue";
import ClaimItemCard from "./components/ClaimItemCard.vue";
import ClaimOutcomeLine from "./components/ClaimOutcomeLine.vue";
import ClaimAttachmentImage from "./components/ClaimAttachmentImage.vue";
import ClaimImageUploader from "./components/ClaimImageUploader.vue";
import CancelClaimModal from "./components/CancelClaimModal.vue";
import LoadingBlock from "./components/LoadingBlock.vue";
import { joinDot } from "./components/parcelDisplay";
import { claimBillsText } from "@/utils/claim";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useClaimStore();
const config = useClaimConfigStore();

const cancelOpen = ref(false);
const uploadOpen = ref(false);
const attachmentKind = ref<string>(CUSTOMER_ATTACHMENT_KINDS[0]);
const attachmentFiles = ref<File[]>([]);
/** Select value for "the whole case" — a-select cannot hold `null` as an option. */
const CASE_LEVEL = 0;
const attachmentItemId = ref<number>(CASE_LEVEL);

const claimId = computed(() => (route.params.id as string) ?? null);
const claim = computed(() => store.detail);

const items = computed(() => claim.value?.items ?? []);
const isMultiBill = computed(
  () => items.value.length > 1 || (claim.value?.parcels?.total ?? 0) > 1
);

const billsText = computed(() =>
  claim.value ? claimBillsText(claim.value, (count) => t("issue.moreBills", { count })) : "-"
);

const kindLabel = computed(() => {
  const kind = claim.value?.claim_kind;
  return kind ? config.kindLabels[kind] || kind : "-";
});

async function reload() {
  if (!claimId.value) return;
  try {
    await store.fetchDetail(claimId.value);
  } catch (error: any) {
    // 403 and 404 are the same thing to a customer: not their claim.
    message.error(errorMessageOf(error, t("issue.fileTooLarge")) || t("issue.notFound"));
  }
}

async function sendDocuments() {
  if (!claimId.value) return;
  if (!attachmentFiles.value.length) {
    message.warning(t("issue.validate.images"));
    return;
  }

  const ceiling = config.maxFileBytes;
  if (!ceiling) {
    message.warning(t("issue.uploadUnavailable"));
    return;
  }
  const images = await fitAllUnderCeiling(attachmentFiles.value, ceiling);
  if (!images) {
    message.error(t("issue.compressFailed"));
    return;
  }

  try {
    await store.addAttachments(
      claimId.value,
      attachmentKind.value,
      images,
      attachmentItemId.value === CASE_LEVEL ? null : attachmentItemId.value
    );
    message.success(t("common.success"));
    attachmentFiles.value = [];
    attachmentItemId.value = CASE_LEVEL;
    uploadOpen.value = false;
  } catch (error: any) {
    message.error(
      errorMessageOf(error, t("issue.fileTooLarge")) || t("issue.attachmentFailed")
    );
  }
}

/**
 * The app dials the call centre. On the web there is no dialer to hand off to, so
 * this points at the branch directory, which carries the service numbers.
 */
function contactStaff() {
  router.push({ name: "search-branch" });
}

onMounted(() => {
  config.load();
  reload();
});
watch(claimId, reload);
</script>
