import { defineStore } from "pinia";
import { claimApi } from "@/api/modules/claim.api";
import { STORAGE_KEY } from "@/locales";
import type { Claim, ClaimConfig, ClaimListItem, ClaimOption } from "@/types/claim";

/** Anything with an internal status — a claim, a list row, or one bill of a claim. */
type StatusCarrier = { status: string; info_request?: string | null };

/**
 * `/claims/config` — the single source of truth for claim enums, labels and limits.
 *
 * Four front-ends render the same claim to customers, branches and staff. If each one
 * keeps its own copy of the status names or the upload ceiling, they drift, so
 * nothing in this store may be replaced by a hardcoded fallback.
 *
 * The payload is localised, so the cache is keyed by the locale it was fetched with
 * and refetched when the user switches language.
 */
export const useClaimConfigStore = defineStore("claimConfigStore", {
  state: () => ({
    config: null as ClaimConfig | null,
    loading: false,
    /** The locale the cached config was fetched for. */
    loadedLocale: "" as string,
    /** False after a failed load — screens then refuse to guess. */
    available: true,
  }),

  getters: {
    claimKinds(state): ClaimOption[] {
      return state.config?.claim_kind ?? [];
    },

    /** customer term → localised label. */
    termLabels(state): Record<string, string> {
      const list = state.config?.statuses?.customer ?? [];
      return Object.fromEntries(list.map((item) => [item.value, item.label]));
    },

    /** event action → localised label, for timeline rows. */
    actionLabels(state): Record<string, string> {
      const list = state.config?.actions ?? [];
      return Object.fromEntries(list.map((item) => [item.value, item.label]));
    },

    /** outcome value → localised label. */
    outcomeLabels(state): Record<string, string> {
      const list = state.config?.outcomes ?? [];
      return Object.fromEntries(list.map((item) => [item.value, item.label]));
    },

    /** claim_kind value → localised label. */
    kindLabels(state): Record<string, string> {
      const list = state.config?.claim_kind ?? [];
      return Object.fromEntries(list.map((item) => [item.value, item.label]));
    },

    /**
     * The upload ceiling nginx actually enforces. `null` means "not known yet" — and
     * an unknown ceiling must block uploading, not be guessed high: guessing high
     * ends in a 413 that arrives as HTML with nothing to show the user.
     */
    maxFileBytes(state): number | null {
      const value = state.config?.intake?.max_file_bytes;
      return typeof value === "number" && value > 0 ? value : null;
    },

    acceptedImageTypes(state): string[] {
      return state.config?.intake?.accepted_image_types ?? ["jpg", "jpeg", "png"];
    },
  },

  actions: {
    /** Loads once per locale. Pass `force` after a language switch. */
    async load({ force = false } = {}) {
      const locale = localStorage.getItem(STORAGE_KEY) || "lo";
      if (!force && this.config && this.loadedLocale === locale) return this.config;
      if (this.loading) return this.config;

      this.loading = true;
      try {
        this.config = await claimApi.config();
        this.loadedLocale = locale;
        this.available = !!this.config;
      } catch {
        // No config means no safe defaults — screens show an explanation instead.
        this.available = false;
        this.config = null;
      } finally {
        this.loading = false;
      }
      return this.config;
    },

    /**
     * Translates an internal status into the term the customer is allowed to see.
     *
     * `pending` means two opposite things: waiting on us, or waiting on the customer
     * when `info_request` carries what staff asked for. The rule itself is published
     * by the backend rather than assumed here.
     */
    customerTerm(claim: StatusCarrier | null | undefined): string | null {
      if (!claim || !this.config) return null;

      const rule = this.config.statuses.action_required_when;
      if (rule && claim.status === rule.status) {
        const field = (claim as any)[rule.and_field_present];
        if (field) return "action_required";
      }
      return this.config.statuses.mapping?.[claim.status] ?? null;
    },

    /** Localised label for a claim's status, or null when config is missing. */
    statusLabel(claim: StatusCarrier | null | undefined): string | null {
      const term = this.customerTerm(claim);
      if (!term) return null;
      return this.termLabels[term] ?? null;
    },

    /**
     * Whether the claimant may still withdraw.
     *
     * Read from config every time: hardcoding the window means the button stays
     * visible on the day the server narrows the rule, and the user gets refused after
     * clicking. An empty list is treated as "no" — silence is not permission.
     */
    canCancel(claim: Claim | ClaimListItem | null | undefined): boolean {
      const allowed = this.config?.statuses?.claimant_cancellable;
      if (!claim || !Array.isArray(allowed) || !allowed.length) return false;
      if (!allowed.includes(claim.status)) return false;
      // A customer withdraws the whole claim or nothing: once ANY bill has been
      // settled, rejected or cancelled the server answers 400, so hide the button.
      const tally = claim.parcels;
      if (tally && tally.open < tally.total) return false;
      return true;
    },

    /**
     * Label for an already-filed claim's `state` from the eligibility lookup. That
     * value is already a customer term. `null` when config has no label for it — the
     * caller then says nothing rather than show a raw code (§4.7).
     */
    coverageLabel(state: string | null | undefined): string | null {
      if (!state) return null;
      return this.termLabels[state] ?? null;
    },

    /** True when the claim is blocked waiting for documents from the customer. */
    needsClaimantAction(claim: Claim | ClaimListItem | null | undefined): boolean {
      return this.customerTerm(claim) === "action_required";
    },
  },
});
