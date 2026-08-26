import { defineStore } from "pinia";
import { internationalShipmentApi } from "@/api/modules/internationalShipment.api";
import type { NotificationDetail, NotificationListItem } from "@/types/internationalShipment";

/**
 * Submission history (INTEGRATION.md §2.3) and its detail (§2.4) — the "ລາຍການບິນ
 * ທີ່ແຈ້ງ" screen, one card per submission with its per-zone counts.
 *
 * The endpoint returns a plain array, not a paginator: there is no page to follow.
 */
export const useInternationalNotificationStore = defineStore(
  "internationalNotificationStore",
  {
    state: () => ({
      list: [] as NotificationListItem[],
      listLoading: false,
      detail: null as NotificationDetail | null,
      detailLoading: false,
    }),

    actions: {
      async fetchList() {
        this.listLoading = true;
        try {
          this.list = await internationalShipmentApi.notifications();
        } finally {
          this.listLoading = false;
        }
      },

      /** 404 means the submission is not the caller's — let it surface as an error. */
      async fetchDetail(id: number | string) {
        this.detailLoading = true;
        this.detail = null;
        try {
          this.detail = await internationalShipmentApi.notification(id);
        } finally {
          this.detailLoading = false;
        }
      },
    },
  }
);
