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
    // Fetch count first (fast), then data (slower) for inbound
    async fetchInboundDataWithCount({
      status = "",
      cursor = "",
      query = "",
      startDate = "",
      endDate = "",
      type = "receive",
    } = {}) {
      this.loading = true;
      this.inboundList = [];
      this.totalQty = 0;

      const baseParams: Record<string, any> = {
        q: query || this.query,
        status,
        start_date: formatDate(startDate),
        end_date: formatDate(endDate),
        use_cursor: true,
        cursor,
        type,
      };
      // Only add type if provided
      // if (type) {
      //   baseParams.type = type;
      // }

      try {
        // Call count first (fast) - shows count immediately
        const countResponse = await api.get("v1/auth/users/me/shipments/orders", {
          params: { ...baseParams, is_only_count: true },
        });
        if (countResponse.data && !countResponse.data.error) {
          this.totalQty = countResponse.data.count || 0;
        }

        // Then call data (slower) - table shows loading while fetching
        const dataResponse = await api.get("v1/auth/users/me/shipments/orders", {
          params: { ...baseParams, limit: this.pagination.pageSize },
        });
        if (dataResponse.data && !dataResponse.data.error) {
          const data = dataResponse.data;
          // Use Object.freeze to skip Vue reactivity for better performance
          const frozenData = (data.data || []).map((item: any) => Object.freeze(item));
          this.inboundList = frozenData;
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
    async fetchInboundData({
      status = "",
      cursor = "",
      query = "",
      startDate = "",
      endDate = "",
      type = "",
    } = {}) {
      this.loading = true;
      this.inboundList = [];
      try {
        const params: Record<string, any> = {
          q: query || this.query,
          status,
          start_date: formatDate(startDate),
          end_date: formatDate(endDate),
          use_cursor: true,
          cursor,
          limit: this.pagination.pageSize,
        };
        // Only add type if provided
        if (type) {
          params.type = type;
        }
        const response = await api.get("v1/auth/users/me/shipments/orders", {
          params,
        });
        if (response.data && !response.data.error) {
          const data = response.data;
          // Use Object.freeze to skip Vue reactivity for better performance
          const frozenData = (data.data || []).map((item: any) => Object.freeze(item));
          this.inboundList = frozenData;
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

    // Return parcel - Fetch count first (fast), then data (slower)
    async fetchInboundReturnWithCount({
      status = "",
      cursor = "",
      query = "",
      startDate = "",
      endDate = "",
      sort_order = "desc",
    } = {}) {
      this.loading = true;
      this.inboundList = [];
      this.count = 0;

      const baseParams: Record<string, any> = {
        q: query || this.query,
        status,
        start_date: formatDate(startDate),
        end_date: formatDate(endDate),
        use_cursor: true,
        cursor,
        sort_order,
      };

      try {
        // Call count first (fast) - shows count immediately
        const countResponse = await api.get("v1/auth/users/me/shipments/orders", {
          params: { ...baseParams, is_only_count: true },
        });
        if (countResponse.data && !countResponse.data.error) {
          this.count = countResponse.data.count || 0;
        }

        // Then call data (slower) - table shows loading while fetching
        const dataResponse = await api.get("v1/auth/users/me/shipments/orders", {
          params: { ...baseParams, limit: this.pagination.pageSize },
        });
        if (dataResponse.data && !dataResponse.data.error) {
          const data = dataResponse.data;
          // Use Object.freeze to skip Vue reactivity for better performance
          const frozenData = (data.data || []).map((item: any) => Object.freeze(item));
          this.allInboundList = frozenData;
          this.inboundList = frozenData;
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

    // Return parcel - Fetch only data (for pagination)
    async fetchInboundDataReturn({
      status = "",
      cursor = "",
      query = "",
      startDate = "",
      endDate = "",
      sort_order = "desc",
    } = {}) {
      this.loading = true;
      this.inboundList = [];
      try {
        const params: Record<string, any> = {
          q: query || this.query,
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
          // Use Object.freeze to skip Vue reactivity for better performance
          const frozenData = (data.data || []).map((item: any) => Object.freeze(item));
          this.allInboundList = frozenData;
          this.inboundList = frozenData;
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
 