import { defineStore } from "pinia";
import { formatDate } from "@/utils/format";
import { api } from "@/plugins/axios";
import dayjs, { Dayjs } from "dayjs";

export const useOutboundParcelStore = defineStore("outboundStore", {
  state: () => ({
    totalQty: 0,
    outboundList: [] as any[],
    allOutboundList: [] as any[],
    loading: false,
    trackingEvent: [] as any[],
    shipmentInfo: {},
    query: "",
    pagination: {
      nextPageUrl: null as string | null,
      prevPageUrl: null as string | null,
      cursor: "",
      currentPage: 1,
      pageSize: 50,
      totalItems: 0,
    },
    startDate: dayjs().subtract(2, "day") as Dayjs | null,
    endDate: dayjs() as Dayjs | null,
  }),
  actions: {
    // Fetch count first (fast), then data (slower)
    async fetchOutboundDataWithCount({
      status = "",
      cursor = "",
      query = "",
      startDate = "",
      endDate = "",
      parcelType = "all",
    } = {}) {
      this.loading = true;
      this.outboundList = [];
      this.totalQty = 0;

      const baseParams: Record<string, any> = {
        q: query || this.query,
        start_date: formatDate(startDate),
        end_date: formatDate(endDate),
        use_cursor: true,
        cursor,
        status: status,
      };
      // if (parcelType && parcelType !== "all") {
      //   baseParams.parcel_type = parcelType;
      // }

      try {
        // Call count first (fast) - shows count immediately
        const countResponse = await api.get("v1/auth/users/me/shipments/orders", {
          params: { ...baseParams, sort_order: "asc", is_only_count: true },
        });
        if (countResponse.data && !countResponse.data.error) {
          this.totalQty = countResponse.data.count || 0;
        }

        // Then call data (slower) - table shows loading while fetching
        const dataResponse = await api.get("v1/auth/users/me/shipments/orders", {
          params: { ...baseParams, limit: this.pagination.pageSize, sort_order: "asc" },
        });
        if (dataResponse.data && !dataResponse.data.error) {
          const data = dataResponse.data;
          // Use Object.freeze to skip Vue reactivity for better performance
          const frozenData = (data.data || []).map((item: any) => Object.freeze(item));
          this.outboundList = frozenData;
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

    // Fetch only data (for pagination)
    async fetchOutboundData({
      status = "",
      cursor = "",
      query = "",
      startDate = "",
      endDate = "",
      parcelType = "all",
    } = {}) {
      this.loading = true;
      this.outboundList = [];
      try {
        const params: Record<string, any> = {
          q: query || this.query,
          start_date: formatDate(startDate),
          end_date: formatDate(endDate),
          use_cursor: true,
          cursor,
          status: status,
          limit: this.pagination.pageSize,
          sort_order: "desc",
        };
        if (parcelType && parcelType !== "all") {
          params.parcel_type = parcelType;
        }

        const response = await api.get("v1/auth/users/me/shipments/orders", {
          params,
        });
        if (response.data && !response.data.error) {
          const data = response.data;
          // Use Object.freeze to skip Vue reactivity for better performance
          const frozenData = (data.data || []).map((item: any) => Object.freeze(item));
          this.outboundList = frozenData;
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
    // filterByParcelType(parcelType: string) {
    //   if (parcelType === "all") {
    //     this.outboundList = this.allOutboundList;
    //   } else if (parcelType === "cod") {
    //     this.outboundList = this.allOutboundList.filter(item => item.total_price > 0);
    //   } else if (parcelType === "general") {
    //     this.outboundList = this.allOutboundList.filter(item => item.total_price === 0);
    //   }
    // },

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
