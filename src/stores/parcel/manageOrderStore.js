import { defineStore } from 'pinia';
import { api } from "@/plugins/axios.js";
import { notification } from "ant-design-vue";
export const useManageOrderStore = defineStore("manageOrderStore", {
    state: () => ({
        parcelCategories: [],
        originBranches: [],
        destinationBranches: [],
        provinces: [],
        districts: [],
        villages: [],
        packages: [],
        orderData: null,
        currentShipmentId: null,
        loading: false,
        pagination: {
            nextPageUrl: null,
            prevPageUrl: null,
            cursor: "",
            currentPage: 1, // ✅ Add currentPage
            pageSize: 50, // ✅ Add pageSize
            totalItems: 0,
        },
    }),
    actions: {
        clearOrderData() {
            this.orderData = null;
            this.currentShipmentId = null;
        },
        async fetchOriginBranch() {
            this.loading = true;
            try {
                const response = await api.get("v1/listing/branches");
                if (response.data && !response.data.error) {
                    this.originBranches = response.data.map((item) => ({
                        label: item.name, // Map "name" to "label"
                        value: item.id.toString(), // Convert ID to string for consistency
                    }));
                    this.destinationBranches = response.data.map((item) => ({
                        label: item.name, // Map "name" to "label"
                        value: item.id.toString(), // Convert ID to string for consistency
                    }));
                }
            }
            catch (error) {
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        async fetchFilterBranch() {
            this.loading = true;
            try {
                const response = await api.get("filter-branch");
                if (response.data && !response.data.error) {
                    (this.provinces = response.data.provinces),
                        (this.districts = response.data.districts);
                    this.villages = response.data.villages;
                }
            }
            catch (error) {
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        async fetchParcelCategory() {
            this.loading = true;
            try {
                const response = await api.get("customer/list-parcel-categories");
                if (response.data && !response.data.error) {
                    this.parcelCategories = response.data.listParcelCategories.map((item) => ({
                        label: item.name, // Map "name" to "label"
                        value: item.id.toString(), // Convert ID to string for consistency
                    }));
                }
            }
            catch (error) {
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        // ✅ Add cursor as a parameter and set a default value
        async calculateFreight({ weight = "", dimensionLength = "", parcelSize = "", startBranchId = "", endBranchId = "", calculateType = "", shipmentPayType = "", } = {}) {
            this.loading = true;
            try {
                const params = {
                    width: 0.1,
                    height: 0.1,
                    length: 0.1,
                    weight: weight || null,
                    dimension_length: dimensionLength || null,
                    size: parcelSize || null,
                    start_branch_id: startBranchId || null,
                    end_branch_id: endBranchId || null,
                    start_province_id: null,
                    end_province_id: null,
                    calc_type: calculateType === "document" ? "document" : "parcel",
                    freight_type: shipmentPayType === "destination_freight_fees"
                        ? "destination"
                        : shipmentPayType === "origin_freight_fees_cod"
                            ? "destination"
                            : shipmentPayType === "destination_freight_fees_cod"
                                ? "destination"
                                : "origin",
                };
                const response = await api.get("v1/calculate/freight/branches", {
                    params,
                });
                if (response.data && !response.data.error) {
                    //show data
                    this.packages = response.data;
                    return response.data;
                }
            }
            catch (error) {
                console.error("Freight Calculation Error:", error.message);
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        // Create preorder
        async createOrder(orderData) {
            try {
                const response = await api.post("/v1/auth/users/me/shipments/orders/store", orderData);
                if (response.data) {
                    this.orderData = response.data;
                    return response.data;
                }
            }
            catch (error) {
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        // Update preorder
        async updateOrder(orderData) {
            console.log("Updating order with data:", orderData);
            try {
                const response = await api.post("/v1/auth/users/me/shipments/orders/update/pre-order", orderData);
                if (response.data) {
                    this.orderData = response.data;
                    return response.data;
                }
            }
            catch (error) {
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        async deleteParcel(data) {
            this.loading = true;
            try {
                const response = await api.post("v1/auth/users/me/shipments/orders/cancel/pre-order", data);
                if (response.data) {
                    return response;
                }
            }
            catch (error) {
                notification.error({
                    message: "ຜິດພາດ!",
                    description: error.data?.message || "ກະລຸນາກວດຄືນຂໍ້ມູນຂອງທ່ານ",
                    placement: "topRight",
                    duration: 5,
                });
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        async deleteParcels(data) {
            this.loading = true;
            try {
                const response = await api.post("v1/auth/users/me/shipments/orders/cancel/pre-order/all", data);
                if (response.data) {
                    return response;
                }
            }
            catch (error) {
                notification.error({
                    message: "ຜິດພາດ!",
                    description: error.data?.message || "ກະລຸນາກວດຄືນຂໍ້ມູນຂອງທ່ານ",
                    placement: "topRight",
                    duration: 5,
                });
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        async fetchPreOrderDetail(shipmentId) {
            if (!shipmentId) {
                throw new Error("Shipment ID is required");
            }
            // If we're already loading the same shipment, don't reload
            if (this.currentShipmentId === shipmentId && this.orderData) {
                return this.orderData;
            }
            this.loading = true;
            try {
                console.log("Fetching details for shipment:", shipmentId);
                const response = await api.get(`v1/auth/users/me/shipments/orders/${shipmentId}/details`);
                console.log("API Response:", response);
                if (response?.data) {
                    // Clear previous data first
                    this.orderData = null;
                    this.currentShipmentId = shipmentId;
                    // Store new data
                    this.orderData = response.data;
                    return response.data;
                }
                throw new Error("No data received from API");
            }
            catch (error) {
                console.error("Error fetching preorder detail:", error);
                const errorMessage = error.response?.data?.message ||
                    error.message ||
                    "Failed to fetch order details";
                notification.error({
                    message: "ຜິດພາດ!",
                    description: errorMessage,
                    placement: "topRight",
                    duration: 3,
                });
                // Clear data on error
                this.clearOrderData();
                throw error;
            }
            finally {
                this.loading = false;
            }
        },
        async searchReceiverByPhone(phoneNumber) {
            try {
                const params = {
                    status: "pending",
                    limit: 50,
                    phone_search: true,
                    q: phoneNumber,
                };
                const response = await api.get("v1/auth/users/me/shipments/orders", {
                    params,
                });
                if (response.data && !response.data.error) {
                    return response.data.data || [];
                }
                return [];
            }
            catch (error) {
                console.error("API error:", error);
                throw error;
            }
        },
    },
});
