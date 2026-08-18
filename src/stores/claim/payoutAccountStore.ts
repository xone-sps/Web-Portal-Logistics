import { defineStore } from "pinia";
import { claimApi } from "@/api/modules/claim.api";
import type { CreatePayoutAccountPayload, PayoutAccount } from "@/types/claim";

/**
 * ບັນຊີຮັບເງິນຄ່າຊົດເຊີຍ — where a claim payout is sent.
 *
 * Two kinds come back from one endpoint:
 *  - `source: "cod"` is derived from the customer's COD settings and is READ-ONLY
 *    here; editing it would silently redirect their COD money. Its `id` is null
 *    because it is not a row in the claim tables.
 *  - `source: "saved"` is claim-specific and can be added.
 */
export const usePayoutAccountStore = defineStore("payoutAccountStore", {
  state: () => ({
    accounts: [] as PayoutAccount[],
    loading: false,
    saving: false,
  }),

  getters: {
    /** The account a fresh claim should start with. */
    defaultAccount(state): PayoutAccount | null {
      return state.accounts.find((account) => account.is_default) ?? state.accounts[0] ?? null;
    },

    hasAny(state): boolean {
      return state.accounts.length > 0;
    },
  },

  actions: {
    async fetch() {
      this.loading = true;
      try {
        this.accounts = await claimApi.payoutAccounts();
        return this.accounts;
      } finally {
        this.loading = false;
      }
    },

    /** The server makes the new account the default and clears the previous one. */
    async create(payload: CreatePayoutAccountPayload) {
      this.saving = true;
      try {
        const created = await claimApi.createPayoutAccount(payload);
        await this.fetch();
        return created;
      } finally {
        this.saving = false;
      }
    },
  },
});
