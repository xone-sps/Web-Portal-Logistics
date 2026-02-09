import { defineStore } from 'pinia';
import { api } from "@/plugins/axios";
import { formatDate } from "@/utils/format";
import dayjs, { Dayjs } from "dayjs";

export const useInboundParcelStore = defineStore("inboundStore", {
  state: () => ({
    totalQty: 0,
    inboundList: [] as any[], // Filtered list array
    allInboundList: [] as any[], // Complete list from API
    loading: false,
    trackingEvent: [] as any[],
    shipmentInfo: {},
    query: "",
    count: 0,
    pagination: {
      nextPageUrl: null as string | null,
      prevPageUrl: null as string | null,
      cursor: "",
      currentPage: 1,
      pageSize: 50, // Default to 50
      totalItems: 0,
    },
    startDate: dayjs().subtract(3, "month") as Dayjs | null, // ✅ Initialize as Dayjs object
    endDate: dayjs() as Dayjs | null, // ✅ Initialize as Dayjs object
  }),
  actions: {
    // ✅ Add cursor as a parameter and set a default value
    async fetchInboundData({
      status = "",
      cursor = "",
      query = "",
      startDate = "",
      endDate = "",
      type = "receive",
      
    } = {}) {
      this.loading = true;
      try {
        const params: Record<string, any> = {
          type,
          q: query || this.query, // Use query if provided, otherwise use this.query
          status,
          start_date: formatDate(startDate),
          end_date: formatDate(endDate),
          use_cursor: true,
          cursor,
          limit: this.pagination.pageSize,
        };
        const response = await api.get("v1/auth/users/me/shipments/orders", {
          params,
        });
        if (response.data && !response.data.error) {
          const data = response.data;
          this.totalQty = data.per_page;
          this.allInboundList = data.data.reverse(); // Store complete data
          this.inboundList = this.allInboundList; // Initially show all data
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

    //Return parcel

      async fetchInboundDataReturnedSuccess({
      status = "",
      cursor = "",
      query = "",
      startDate = "",
      endDate = "",
      // type = "receive",
      sort_order = "desc",

    } = {}) {
      this.loading = true;
      try {
        const params: Record<string, any> = {
          // type,
          q: query || this.query, // Use query if provided, otherwise use this.query
          status,
          start_date: formatDate(startDate),
          end_date: formatDate(endDate),
          use_cursor: true,
          cursor,
          limit: this.pagination.pageSize,
          sort_order,
        };
        const response = await api.get("v1/auth/users/me/shipments/orders", {
          params,
        });
        if (response.data && !response.data.error) {
          const data = response.data;
          this.totalQty = data.per_page;
          // this.allInboundList = data.data.reverse(); // Store complete data
          this.allInboundList = data.data; // Store complete data
          this.inboundList = this.allInboundList; // Initially show all data
          // ✅ Update count from response
          this.count = data.total_qty || data.count || this.allInboundList.length;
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

     async fetchInboundDataReturnedCount({
      status = "",
      cursor = "",
      query = "",
      startDate = "",
      endDate = "",
      // type = "receive",
      sort_order = "desc",
      is_only_count = true,

    } = {}) {
      this.loading = true;
      try {
        const params: Record<string, any> = {
          // type,
          q: query || this.query, // Use query if provided, otherwise use this.query
          status,
          start_date: formatDate(startDate),
          end_date: formatDate(endDate),
          use_cursor: true,
          cursor,
          limit: this.pagination.pageSize,
          sort_order,
          is_only_count,
        };
        const response = await api.get("v1/auth/users/me/shipments/orders", {
          params,
        });
        if (response.data && !response.data.error) {
          const data = response.data;
          this.count = data.count;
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
        this.inboundList = this.allInboundList;
      } else if (parcelType === "cod") {
        this.inboundList = this.allInboundList.filter(item => item.total_price > 0);
      } else if (parcelType === "general") {
        this.inboundList = this.allInboundList.filter(item => item.total_price === 0);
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
 