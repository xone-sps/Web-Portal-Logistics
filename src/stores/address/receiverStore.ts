import { defineStore } from "pinia";
import { api } from "@/plugins/axios";
import { notification } from "ant-design-vue";

// Nested location relation the backend returns with each pick-up branch.
interface BranchRelation {
  id: number;
  name?: string;
  village?: {
    name?: string;
    district?: {
      name?: string;
      province?: { name?: string };
    };
  };
}

export interface ReceiverAddress {
  id?: number;
  name: string;
  tel: string;
  branch_id: number;
  branch?: BranchRelation;
  address_detail?: string;
  is_current?: number;
  created_at?: string;
  updated_at?: string;
}

// The backend only persists the destination branch and the receiver's
// name/phone; the branch relation supplies the rest of the location.
export interface CreateReceiverPayload {
  branch_id: number;
  name: string;
  tel: string;
}

export interface ReceiverListResponse {
  data: ReceiverAddress[];
  path: string;
  per_page: number;
  next_cursor: string | null;
  next_page_url: string | null;
  prev_cursor: string | null;
  prev_page_url: string | null;
}

export const useReceiverStore = defineStore("receiverStore", {
  state: () => ({
    receivers: [] as ReceiverAddress[], // Always ensure this is an array
    loading: false,
    pagination: {
      nextPageUrl: null as string | null,
      prevPageUrl: null as string | null,
      cursor: "",
      currentPage: 1,
      pageSize: 10,
      totalItems: 0,
      lastPage: 1,
    },
  }),

  actions: {
    // Get all receiver addresses with pagination
    async fetchReceivers(page: number = 1, limit: number = 10) {
      this.loading = true;
      try {
        const response = await api.get("/customer-pick-up-branch", {
          params: {
            page,
            limit,
          },
        });

        if (response.data && !response.data.error) {
          const data = response.data;
          // Handle the actual API response structure - data.data.data
          if (Array.isArray(data.data?.data)) {
            this.receivers = data.data.data;
            this.pagination = {
              nextPageUrl: data.data.next_page_url || null,
              prevPageUrl: data.data.prev_page_url || null,
              cursor: data.data.next_cursor || "",
              currentPage: data.data.current_page || page,
              pageSize: data.data.per_page || 10,
              totalItems: data.data.total || data.data.data.length,
              lastPage: data.data.last_page || 1,
            };
          } else if (Array.isArray(data.data)) {
            // Fallback for data.data structure
            this.receivers = data.data;
            this.pagination = {
              nextPageUrl: data.next_page_url || null,
              prevPageUrl: data.prev_page_url || null,
              cursor: data.next_cursor || "",
              currentPage: data.current_page || page,
              pageSize: data.per_page || 10,
              totalItems: data.total || data.data.length,
              lastPage: data.last_page || 1,
            };
          } else {
            // Fallback - ensure receivers is always an array
            this.receivers = [];
            this.pagination = {
              nextPageUrl: null,
              prevPageUrl: null,
              cursor: "",
              currentPage: 1,
              pageSize: 10,
              totalItems: 0,
              lastPage: 1,
            };
          }
        }
        return response.data;
      } catch (error: any) {
        console.error("Error fetching receivers:", error);
        // Ensure receivers is always an array even on error
        this.receivers = [];
        notification.error({
          message: "ຜິດພາດ!",
          description: "ບໍ່ສາມາດໂຫລດຂໍ້ມູນຜູ້ຮັບໄດ້",
          placement: "topRight",
          duration: 3,
        });
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Get single receiver address by ID
    async getReceiverById(id: number) {
      this.loading = true;
      try {
        const response = await api.get(`/customer-pick-up-branch/${id}`);
        if (response.data && !response.data.error) {
          return response.data.data;
        }
        return null;
      } catch (error: any) {
        console.error("Error fetching receiver:", error);
        notification.error({
          message: "ຜິດພາດ!",
          description: "ບໍ່ສາມາດໂຫລດຂໍ້ມູນຜູ້ຮັບໄດ້",
          placement: "topRight",
          duration: 3,
        });
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Create new receiver address
    async createReceiver(payload: CreateReceiverPayload) {
      this.loading = true;
      try {
        const response = await api.post("/customer-pick-up-branch", payload);
        if (response.data && !response.data.error) {
          notification.success({
            message: "ສຳເລັດ!",
            description: "ເພີ່ມຂໍ້ມູນຜູ້ຮັບສຳເລັດ",
            placement: "topRight",
            duration: 3,
          });
          // Refresh the list
          await this.fetchReceivers(this.pagination.currentPage);
          return response.data.data;
        }
      } catch (error: any) {
        console.error("Error creating receiver:", error);
        const errorMessage =
          error.response?.data?.message || "ບໍ່ສາມາດເພີ່ມຂໍ້ມູນຜູ້ຮັບໄດ້";
        notification.error({
          message: "ຜິດພາດ!",
          description: errorMessage,
          placement: "topRight",
          duration: 5,
        });
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Update receiver address
    async updateReceiver(id: number, payload: Partial<CreateReceiverPayload>) {
      this.loading = true;
      try {
        const response = await api.put(`/customer-pick-up-branch/${id}`, payload);
        if (response.data && !response.data.error) {
          notification.success({
            message: "ສຳເລັດ!",
            description: "ອັບເດດຂໍ້ມູນຜູ້ຮັບສຳເລັດ",
            placement: "topRight",
            duration: 3,
          });
          // Refresh the list
          await this.fetchReceivers(this.pagination.currentPage);
          return response.data.data;
        }
      } catch (error: any) {
        console.error("Error updating receiver:", error);
        const errorMessage =
          error.response?.data?.message || "ບໍ່ສາມາດອັບເດດຂໍ້ມູນຜູ້ຮັບໄດ້";
        notification.error({
          message: "ຜິດພາດ!",
          description: errorMessage,
          placement: "topRight",
          duration: 5,
        });
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Delete receiver address
    async deleteReceiver(id: number) {
      this.loading = true;
      try {
        const response = await api.delete(`/customer-pick-up-branch/${id}`);
        if (response.data && !response.data.error) {
          notification.success({
            message: "ສຳເລັດ!",
            description: "ລົບຂໍ້ມູນຜູ້ຮັບສຳເລັດ",
            placement: "topRight",
            duration: 3,
          });
          // Refresh the list
          await this.fetchReceivers(this.pagination.currentPage);
          return true;
        }
      } catch (error: any) {
        console.error("Error deleting receiver:", error);
        const errorMessage =
          error.response?.data?.message || "ບໍ່ສາມາດລົບຂໍ້ມູນຜູ້ຮັບໄດ້";
        notification.error({
          message: "ຜິດພາດ!",
          description: errorMessage,
          placement: "topRight",
          duration: 5,
        });
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Search receivers
    async searchReceivers(query: string, page: number = 1) {
      this.loading = true;
      try {
        const response = await api.get("/customer-pick-up-branch", {
          params: {
            search: query,
            page,
            limit: this.pagination.pageSize,
          },
        });

        if (response.data && !response.data.error) {
          const data = response.data;
          // Handle the actual API response structure - data.data.data
          if (Array.isArray(data.data?.data)) {
            this.receivers = data.data.data;
            this.pagination.currentPage = data.data.current_page || 1;
            this.pagination.totalItems = data.data.total || data.data.data.length;
            this.pagination.lastPage = data.data.last_page || 1;
          } else if (Array.isArray(data.data)) {
            // Fallback for data.data structure
            this.receivers = data.data;
            this.pagination.currentPage = data.current_page || 1;
            this.pagination.totalItems = data.total || data.data.length;
            this.pagination.lastPage = data.last_page || 1;
          } else {
            // Fallback - ensure receivers is always an array
            this.receivers = [];
            this.pagination.currentPage = 1;
            this.pagination.totalItems = 0;
            this.pagination.lastPage = 1;
          }
        }
        return response.data;
      } catch (error: any) {
        console.error("Error searching receivers:", error);
        // Ensure receivers is always an array even on error
        this.receivers = [];
        notification.error({
          message: "ຜິດພາດ!",
          description: "ບໍ່ສາມາດຄົ້ນຫາຂໍ້ມູນຜູ້ຮັບໄດ້",
          placement: "topRight",
          duration: 3,
        });
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Pagination helper
    async goToPage(page: number) {
      await this.fetchReceivers(page, this.pagination.pageSize);
    },

    // Clear data
    clearData() {
      this.receivers = [];
      this.pagination = {
        nextPageUrl: null,
        prevPageUrl: null,
        cursor: "",
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,
        lastPage: 1,
      };
    },
  },
});