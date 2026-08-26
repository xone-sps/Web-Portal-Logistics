import { defineStore } from "pinia";
import { internationalShipmentApi } from "@/api/modules/internationalShipment.api";
import type {
  CreateNotificationResult,
  PickUpBranchOption,
  PickUpBranchPayload,
  ReceiverDefault,
  ZoneCode,
} from "@/types/internationalShipment";

/**
 * The ແຈ້ງບິນ create screen.
 *
 * The receiver is NOT a free-text field: the backend ignores any `receiver_name` /
 * `receiver_tel` posted with the notification and reads the contact off the selected
 * receive address instead (INTEGRATION.md §2.2). So the screen edits an ADDRESS, and
 * what it shows as "ຜູ້ຮັບ" is a projection of that address — with the customer's own
 * contact as the fallback when the address has none.
 */
export const useInternationalCreateStore = defineStore("internationalCreateStore", {
  state: () => ({
    prefill: null as ReceiverDefault | null,
    loading: false,
    /** The `customer_pick_up_branch.id` currently selected — not the branch id. */
    selectedAddressId: null as number | null,
    savingAddress: false,
    submitting: false,
    /** Result of the last submit; drives the success panel. */
    result: null as CreateNotificationResult | null,
  }),

  getters: {
    addresses(state): PickUpBranchOption[] {
      return state.prefill?.pick_up_branches ?? [];
    },

    selectedAddress(state): PickUpBranchOption | null {
      const list = state.prefill?.pick_up_branches ?? [];
      return list.find((row) => row.id === state.selectedAddressId) ?? null;
    },

    /**
     * What the receiver card prints. An address with no contact of its own falls back
     * to the customer's own name/phone — the same rule the backend applies when it
     * creates the bills, so the card never promises a different receiver than the one
     * that gets saved.
     */
    receiverName(): string | null {
      const self = this as any;
      return self.selectedAddress?.receiver_name || self.prefill?.customer_name || null;
    },

    receiverTel(): string | null {
      const self = this as any;
      return self.selectedAddress?.receiver_tel || self.prefill?.customer_tel || null;
    },
  },

  actions: {
    /** §2.1 — call when the create screen opens. */
    async loadPrefill() {
      this.loading = true;
      try {
        this.prefill = await internationalShipmentApi.receiverDefault();
        const preselect =
          this.prefill?.default_pick_up_branch?.id ??
          this.prefill?.pick_up_branches?.[0]?.id ??
          null;
        // Keep an existing choice if the user already picked one this session.
        if (this.selectedAddressId == null) this.selectedAddressId = preselect;
      } finally {
        this.loading = false;
      }
    },

    selectAddress(id: number) {
      this.selectedAddressId = id;
    },

    /**
     * §2.5 — add a receive address, then select it.
     *
     * One address per branch per customer is a server-side unique rule: to store a
     * different receiver at a branch already saved, edit that address instead of
     * adding a second row.
     */
    async createAddress(payload: PickUpBranchPayload) {
      this.savingAddress = true;
      try {
        const created = await internationalShipmentApi.createPickUpBranch(payload);
        await this.loadPrefill();
        // Match on branch_id too: a pre-migration backend answers with `null` fields.
        const id =
          created?.id ??
          this.addresses.find((row) => row.branch_id === payload.branch_id)?.id ??
          null;
        if (id) this.selectedAddressId = id;
        return created;
      } finally {
        this.savingAddress = false;
      }
    },

    /** §2.5 — edit an address's contact. Only the keys sent are written. */
    async updateAddress(id: number, payload: Partial<PickUpBranchPayload>) {
      this.savingAddress = true;
      try {
        const updated = await internationalShipmentApi.updatePickUpBranch(id, payload);
        await this.loadPrefill();
        this.selectedAddressId = id;
        return updated;
      } finally {
        this.savingAddress = false;
      }
    },

    /**
     * §2.2 — submit. `groups` carries only the zones that actually have numbers;
     * an empty `tracking_numbers` array is a 422, not an ignored group.
     *
     * `destination_branch_id` is the BRANCH id of the selected address, while
     * `customer_pick_up_branch_id` is the address row's own id — two different
     * numbers, and swapping them silently routes the parcels to the wrong branch.
     */
    async submit(groups: { zone_code: ZoneCode; tracking_numbers: string[] }[]) {
      const address = this.selectedAddress;
      if (!address) throw new Error("no-receive-address");

      this.submitting = true;
      try {
        this.result = await internationalShipmentApi.createNotification({
          destination_branch_id: address.branch_id,
          customer_pick_up_branch_id: address.id,
          groups,
        });
        return this.result;
      } finally {
        this.submitting = false;
      }
    },

    /** Clears the success panel so the form can be used again. */
    resetResult() {
      this.result = null;
    },
  },
});
