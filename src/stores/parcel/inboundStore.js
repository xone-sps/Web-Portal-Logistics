import { defineStore } from 'pinia';
import { api } from "@/plugins/axios.js";
import { formatDate } from "@/utils/format.js";
import dayjs from "dayjs";
export const useInboundParcelStore = defineStore("inboundStore", {
    state: () => ({
        totalQty: 0,
        inboundList: [], // COD list array
        loading: false,
        trackingEvent: [],
        shipmentInfo: {},
        query: "",
        pagination: {
            nextPageUrl: null,
            prevPageUrl: null,
            cursor: "",
            currentPage: 1, // ✅ Add currentPage
            pageSize: 50, // ✅ Add pageSize
            totalItems: 0,
        },
        startDate: dayjs().subtract(3, "month"), // ✅ Initialize as Dayjs object
        endDate: dayjs(), // ✅ Initialize as Dayjs object
    }),
    actions: {
        // ✅ Add cursor as a parameter and set a default value
        async fetchInboundData({ status = "", cursor = "", query = "", startDate = "", endDate = "", type = "receive", } = {}) {
            this.loading = true;
            try {
                const params = {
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
                    this.inboundList = data.data;
                    // ✅ Update Pagination State
                    this.pagination.nextPageUrl = data.next_page_url || null;
                    this.pagination.prevPageUrl = data.prev_page_url || null;
                    this.pagination.cursor = data.next_cursor;
                    this.pagination.totalItems = data.total_qty;
                }
            }
            catch (error) {
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        async fetchTrackingParcel(trackingId) {
            this.loading = true;
            try {
                const response = await api.get("v1/orders/tracking/" + trackingId);
                if (response.data && !response.data.error) {
                    this.shipmentInfo = response.data.shipment_info;
                    this.trackingEvent = response.data.tracking_events;
                }
            }
            catch (error) {
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
    },
});
