<template>
  <div class="px-3">
    <div class="flex flex-col gap-3 lg:flex-row">
      <a-card class="flex-1">
        <h3 class="!mb-4 text-base font-semibold">{{ t('issue.payout.add') }}</h3>
        <PayoutAccountForm @saved="store.fetch()" />
      </a-card>

      <div class="w-full lg:w-[420px]">
        <a-card class="lg:sticky lg:top-4">
          <h3 class="!mb-3 text-base font-semibold">{{ t('issue.payout.title') }}</h3>

          <LoadingBlock v-if="store.loading" :min-height="200" />

          <template v-else>
            <div
              v-for="account in store.accounts"
              :key="`${account.source}:${account.id ?? account.account_number}`"
              class="!mb-3 rounded-lg border border-gray-200 p-4"
              :class="{ '!border-red-300 !bg-red-50': account.is_default }"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <p class="font-semibold">{{ account.bank_name }}</p>
                  <p class="!mt-1 text-lg font-bold tracking-wide">
                    {{ account.account_number }}
                  </p>
                  <p class="text-gray-600">{{ account.account_name }}</p>
                </div>
                <div class="flex shrink-0 flex-col items-end gap-1">
                  <a-tag v-if="account.is_default" color="red">
                    {{ t('issue.payout.isDefault') }}
                  </a-tag>
                  <a-tag v-if="account.source === 'cod'">{{ t('issue.payout.cod') }}</a-tag>
                </div>
              </div>

              <!-- The COD account mirrors the customer's COD payout settings. Editing
                   it here would quietly redirect that money, so it is read-only. -->
              <p v-if="account.source === 'cod'" class="!mt-2 text-xs text-gray-500">
                {{ t('issue.payout.readOnly') }}
              </p>
            </div>

            <EmptyState
              v-if="!store.accounts.length"
              :image-src="''"
              :message="t('issue.payout.empty')"
            />
          </template>
        </a-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { message } from "ant-design-vue";
import { usePayoutAccountStore } from "@/stores/claim/payoutAccountStore";
import { useClaimConfigStore } from "@/stores/claim/claimConfigStore";
import { errorMessageOf } from "@/utils/claim";
import EmptyState from "@/components/EmptyState.vue";
import PayoutAccountForm from "./components/PayoutAccountForm.vue";
import LoadingBlock from "./components/LoadingBlock.vue";

const { t } = useI18n();
const store = usePayoutAccountStore();
const config = useClaimConfigStore();

onMounted(async () => {
  // The form needs the upload ceiling before it can accept a passbook photo.
  config.load();
  try {
    await store.fetch();
  } catch (error: any) {
    message.error(errorMessageOf(error, t("issue.fileTooLarge")) || t("issue.loadError"));
  }
});
</script>
