import { defineStore } from "pinia";
import { internationalShipmentApi } from "@/api/modules/internationalShipment.api";
import type { BillCounts, BillRow } from "@/types/internationalShipment";
import type { BillTabKey } from "@/constants/internationalShipment";

/**
 * The flat bill list (INTEGRATION.md §2.4b) — one row per reported number.
 *
 * Deliberately NOT the notification tree of §2.3: that one nests bills inside a "Re…"
 * grouping record, which reads well as a phone card but badly as a table. Every field
 * the table renders is already inlined on the row, so there is no per-row follow-up.
 *
 * Two numbers that look interchangeable and are not:
 *  - `total` is the size of the set the CURRENT tab is paging through → pagination.
 *  - `counts` always describes the whole search result → tab badges.
 * Driving the badges off `total` makes them jump every time the tab changes.
 */
export const useInternationalBillStore = defineStore("internationalBillStore", {
  state: () => ({
    rows: [] as BillRow[],
    counts: { all: 0, pending: 0, created_bill: 0, failed: 0 } as BillCounts,
    loading: false,
    tab: "all" as BillTabKey,
    search: "",
    currentPage: 1,
    lastPage: 1,
    perPage: 20,
    total: 0,
  }),

  actions: {
    async fetch(page?: number) {
      const target = page ?? this.currentPage;
      this.loading = true;
      try {
        const result = await internationalShipmentApi.bills({
          page: target,
          per_page: this.perPage,
          // "all" is the ABSENCE of the param; sending status=all is a 422.
          ...(this.tab === "all" ? {} : { status: this.tab }),
          ...(this.search ? { search: this.search } : {}),
        });
        this.rows = result.rows;
        this.counts = result.counts;
        this.currentPage = result.current_page;
        this.lastPage = result.last_page;
        this.perPage = result.per_page;
        this.total = result.total;
      } finally {
        this.loading = false;
      }
    },

    /** Any filter change restarts at page 1 — staying on page 3 of a smaller set
     *  shows an empty table that looks like "no records". */
    setTab(tab: BillTabKey) {
      this.tab = tab;
      return this.fetch(1);
    },

    setSearch(term: string) {
      this.search = term.trim();
      return this.fetch(1);
    },

    goToPage(page: number) {
      return this.fetch(page);
    },

    reset() {
      this.rows = [];
      this.tab = "all";
      this.search = "";
      this.currentPage = 1;
    },
  },
});
