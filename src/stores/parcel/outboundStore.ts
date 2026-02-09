import { defineStore } from "pinia";
import { formatDate } from "@/utils/format";
import { api } from "@/plugins/axios";
import dayjs, { Dayjs } from "dayjs";

export const useOutboundParcelStore = defineStore("outboundStore", {
  state: () => ({
    totalQty: 0,
    outboundList: [] as any[], // Filtered list array
    allOutboundList: [] as any[], // Complete list from API
    loading: false,
    trackingEvent: [] as any[],
    shipmentInfo: {},
    query: "",
    pagination: {
      nextPageUrl: null as string | null,
      prevPageUrl: null as string | null,
      cursor: "",
      currentPage: 1,
      pageSize: 50, // Default to 50
      totalItems: 0,
    },
  }),
  actions: {
    // ✅ Add cursor as a parameter and set a default value
    async fetchOutboundData({
      status = "",
      cursor = "",
      query = "",
      startDate = "",
      endDate = "",
    } = {}) {
      this.loading = true;
      try {
        const params: Record<string, any> = {
          q: query || this.query, // Use query if provided, otherwise use this.query
          start_date: formatDate(startDate),
          end_date: formatDate(endDate),
          use_cursor: true,
          cursor,
          status: status,
          limit: this.pagination.pageSize,
          sort_order: "asc",
        };

        const response = await api.get("v1/auth/users/me/shipments/orders", {
          params,
        });
        if (response.data && !response.data.error) {
          const data = response.data;
          this.totalQty = data.per_page;
            // this.allOutboundList = data.data;
                      this.allOutboundList = data.data.reverse(); // Store complete data
            this.outboundList = data.data;      
          // ✅ Update Pagination State
          this.pagination.nextPageUrl = data.next_page_url || null;
          this.pagination.prevPageUrl = data.prev_page_url || null;
          this.pagination.cursor = data.next_cursor;
          this.pagination.totalItems = data.total_qty;
        }
      } catch (error) {
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Frontend filtering by parcel type
    filterByParcelType(parcelType: string) {
      if (parcelType === "all") {
        this.outboundList = this.allOutboundList;
      } else if (parcelType === "cod") {
        this.outboundList = this.allOutboundList.filter(item => item.total_price > 0);
      } else if (parcelType === "general") {
        this.outboundList = this.allOutboundList.filter(item => item.total_price === 0);
      }
    },

    async fetchTrackingParcel(trackingId: string) {
      this.loading = true;
      try {
        const response = await api.get("v1/orders/tracking/" + trackingId);
        if (response.data && !response.data.error) {
          this.shipmentInfo = response.data.shipment_info;
          this.trackingEvent = response.data.tracking_events;
        }
      } catch (error) {
        throw error;
      } finally {
        this.loading = false;
      }
    },
  },
});
