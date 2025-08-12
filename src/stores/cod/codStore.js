import { defineStore } from "pinia";
import { ref } from "vue";
import { api } from "@/plugins/axios";
import dayjs from "dayjs";
import { notification } from "ant-design-vue";
import { formatDate } from "@/utils/format";
export const useCodStore = defineStore("codStore", {
    state: () => ({
        totalQty: 0,
        codSummary: 0,
        codFee: 0,
        transferFee: 0,
        cod_fee_percent: 0,
        codList: [], // COD list array
        loading: false,
        codListStatus: [],
        estimate_receive_date: "",
        successCOD: {},
        codDetail: {},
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
        async fetchCodData(cursor = "") {
            // @ts-ignore - Suppress TypeScript errors for Pinia store context
            this.loading = true;
            try {
                const response = await api.get("/summarize/cod/owner/list", {
                    params: {
                        use_cursor: true,
                        cursor,
                        per_page: this.pagination.pageSize,
                        current_page: this.pagination.currentPage,
                        start_date: formatDate(this.startDate)
                            ? formatDate(this.startDate)
                            : null,
                        end_date: formatDate(this.endDate)
                            ? formatDate(this.endDate)
                            : null,
                    },
                });
                if (response.data && !response.data.error) {
                    const data = response.data.data;
                    this.totalQty = data.total_qty;
                    this.codSummary = data.total_price;
                    this.codFee = data.cod_fee;
                    this.transferFee = data.transfer_fee;
                    this.cod_fee_percent = data.cod_fee_percent;
                    this.estimate_receive_date = data.estimate_receive_date;
                    this.codList = data.data;
                    // ✅ Update Pagination State
                    this.pagination.nextPageUrl = data.next_page_url || null;
                    this.pagination.prevPageUrl = data.prev_page_url || null;
                    this.pagination.cursor = cursor;
                    this.pagination.totalItems = data.total_qty; // ✅ S
                }
            }
            catch (error) {
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        async fetchCodStatusData({ status = "", cursor = "" } = {}) {
            this.loading = true;
            // Clear existing data when switching status or starting fresh
            if (!cursor) {
                this.codListStatus = [];
                this.pagination.cursor = "";
                this.pagination.currentPage = 1;
            }
            try {
                const response = await api.get("/cod/owner/list", {
                    params: {
                        status: status,
                        start_date: formatDate(this.startDate)
                            ? formatDate(this.startDate)
                            : null,
                        end_date: formatDate(this.endDate)
                            ? formatDate(this.endDate)
                            : null,
                        use_cursor: true,
                        cursor,
                        per_page: this.pagination.pageSize,
                        current_page: this.pagination.currentPage,
                    },
                });
                if (response.data && !response.data.error) {
                    const data = response.data.data;
                    // this.totalQty = data.total_qty;
                    // this.codSummary = data.total_price;
                    // this.codFee = data.cod_fee;
                    // this.transferFee = data.transfer_fee;
                    // this.cod_fee_percent = data.cod_fee_percent;
                    this.codListStatus = data?.data || [];
                    // ✅ Update Pagination State
                    this.pagination.nextPageUrl = data?.next_page_url || null;
                    this.pagination.prevPageUrl = data?.prev_page_url || null;
                    this.pagination.cursor = cursor;
                    this.pagination.totalItems = data?.total_qty || 0;
                }
            }
            catch (error) {
                console.error("Error fetching COD status data:", error);
                this.codListStatus = [];
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        generateRandomId() {
            const timestamp = Date.now(); // Current timestamp in milliseconds
            const randomPart = Math.floor(Math.random() * 1000); // Random number between 0 and 999
            return parseInt(`${timestamp}${randomPart}`); // Combine timestamp and random part
        },
        async confirmCOD() {
            const randomId = ref(this.generateRandomId().toString());
            this.loading = true;
            try {
                const response = await api.post("confirm/cod/owner", {
                    request_id: randomId.value,
                });
                if (response.data && !response.data.error) {
                    this.successCOD = response.data;
                }
            }
            catch (error) {
                notification.error({
                    message: "ຜິດພາດ!",
                    description: error.response.data.message,
                    placement: "topRight",
                    duration: 10, // Auto close in 5 seconds
                });
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        async fetchCodDetail(id, { cursor = "" } = {}) {
            this.loading = true;
            try {
                const response = await api.get(`/cod/owner/list/${id}`, {
                    params: {
                        use_cursor: true,
                        cursor,
                        per_page: 50,
                        current_page: this.pagination.currentPage,
                    },
                }); // Use template literals for cleaner concatenation
                if (response.data && !response.data.error) {
                    const data = response.data;
                    this.codDetail = data.data;
                    console.log("codDetail", this.codDetail);
                }
            }
            catch (error) {
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        async viewDetails(id, router) {
            // Navigate to the "cod-detail" route with the correct id
            router.push({ name: "cod-detail", params: { id } });
            // Fetch details using the correct id
            await this.fetchCodDetail(id);
        },
        async searchQuery() {
            if (this.startDate != null && this.endDate != null) {
                this.fetchCodStatusData({ status: "success" });
            }
        },
        async clearSearch() {
            this.startDate = null;
            this.endDate = null;
        },
        // ✅ Next Page
        // async fetchNextPage() {
        //     if (this.pagination.nextPageUrl) {
        //         const pattern = 'cursor=';
        //         const cursor = this.pagination.nextPageUrl.slice(
        //             this.pagination.nextPageUrl.indexOf(pattern) + pattern.length
        //         );
        //         this.pagination.currentPage++; // ✅ Increment page number
        //         await this.fetchCodData(cursor);
        //     }
        // },
        //
        // // ✅ Previous Page
        // async fetchPreviousPage() {
        //     if (this.pagination.prevPageUrl) {
        //         const pattern = 'cursor=';
        //         const cursor = this.pagination.prevPageUrl.slice(
        //             this.pagination.prevPageUrl.indexOf(pattern) + pattern.length
        //         );
        //         this.pagination.currentPage--; // ✅ Decrement page number
        //         await this.fetchCodData(cursor);
        //     }
        // },
    },
});
