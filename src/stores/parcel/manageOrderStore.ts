import { defineStore } from "pinia";
import { api } from "@/plugins/axios.ts";
import { notification } from "ant-design-vue";

export type ReceiverInfo = {
  full_name: string;
  phone_number: string;
  location: string;
  zone?: string;
};

export type Parcel = {
  id?: number;
  name?: string;
  detail?: string;
  category_id: number | string;
  size: string | null;  // Can be null for some parcel types
  dimension_length: number;
  weight: number;
  price: number;
  insurance_price: number | null;
  freight?: number;  // May not be required in update, calculated on backend
};

export type UpdatePreOrderPayload = {
  shipment_id: string;  // Use shipment_id instead of id
  receiver: ReceiverInfo;
  sender_branch_id: number | string;
  receive_branch_id: number | string;
  shipment_pay_type: string;
  payment_gateway: string;
  shipment_type: string;
  parcel_type: string;
  pieces: number;
  parcels: Parcel[];
};

export type ChangeDestinationPayload = {
  shipment_id: string;
  shipment_number?: string;
  receive_branch_id: number | string;
  receiver_name?: string;
  receiver_phone_number?: string;
  // Display-only fields, echoed back into the pending-request record.
  branch_name?: string;
  cod_amount?: number;
};

// "pending_review" = waiting for the destination branch to approve,
// "approved" = branch confirmed the change, "cancelled" = customer withdrew it.
export type ChangeDestinationStatus = "pending_review" | "approved" | "cancelled";

// A submitted change-destination request, keyed by shipment number so the
// tracking drawer can show its status on any page that opens the parcel.
export type ChangeDestinationRequest = {
  shipment_number: string;
  shipment_id: string;
  receive_branch_id: number | string;
  branch_name: string;
  receiver_name: string;
  receiver_phone_number: string;
  cod_amount: number;
  status: ChangeDestinationStatus;
  requested_at: string;
};

// UI-first stub: when true, requestChangeDestination resolves locally without
// calling the backend. Set to false once the API spec/endpoint is confirmed.
const CHANGE_DESTINATION_USE_MOCK = true;

// Mock-only persistence so a submitted request survives a page reload and the
// pending/approved states stay demoable. Drop this together with
// CHANGE_DESTINATION_USE_MOCK once the real endpoints exist — the server
// response becomes the source of truth then.
const CHANGE_DEST_STORAGE_KEY = "hal_change_destination_requests";

const readChangeDestRequests = (): Record<string, ChangeDestinationRequest> => {
  if (!CHANGE_DESTINATION_USE_MOCK) return {};
  try {
    const raw = localStorage.getItem(CHANGE_DEST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const writeChangeDestRequests = (
  requests: Record<string, ChangeDestinationRequest>
) => {
  if (!CHANGE_DESTINATION_USE_MOCK) return;
  try {
    localStorage.setItem(CHANGE_DEST_STORAGE_KEY, JSON.stringify(requests));
  } catch {
    // Storage full or unavailable — the in-memory state still drives the UI.
  }
};

export const useManageOrderStore = defineStore("manageOrderStore", {
  state: () => ({
    parcelCategories: [] as any[],
    originBranches: [] as any[],
    destinationBranches: [] as any[],
    provinces: [],
    districts: [],
    villages: [],
    packages: [],
    orderData: null,
    currentShipmentId: null as string | null,
    // Submitted change-destination requests, keyed by shipment number.
    changeDestinationRequests: readChangeDestRequests() as Record<
      string,
      ChangeDestinationRequest
    >,
    loading: false,
    receiverSearchCache: new Map() as Map<string, { data: any; timestamp: number }>,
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
    clearOrderData() {
      this.orderData = null;
      this.currentShipmentId = null;
    },
    
    clearReceiverSearchCache() {
      this.receiverSearchCache.clear();
    },
    async fetchOriginBranch() { 
      this.loading = true;
      try {
        const response = await api.get("v1/listing/branches");
        if (response.data && !response.data.error) {
          // Extra fields (code/address) let the branch picker render the
          // two-line "name / province, district · code" rows. Consumers that
          // only read label+value are unaffected.
          const options = response.data.map((item) => ({
            label: item.name, // Map "name" to "label"
            value: item.id.toString(), // Convert ID to string for consistency
            code: item.code || "",
            address: [item.province?.name, item.district?.name]
              .filter(Boolean)
              .join(", "),
          }));
          this.originBranches = options;
          this.destinationBranches = options;
        }
      } catch (error) {
        throw error;
      } finally {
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
      } catch (error) {
        throw error;
      } finally {
        this.loading = false;
      }
    },
    async fetchParcelCategory() {
      this.loading = true;
      try {
        const response = await api.get("customer/list-parcel-categories");
        if (response.data && !response.data.error) {
          this.parcelCategories = response.data.listParcelCategories.map(
            (item) => ({
              label: item.name, // Map "name" to "label"
              value: item.id.toString(), // Convert ID to string for consistency
            })
          );
        }
      } catch (error) {
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // ✅ Add cursor as a parameter and set a default value
    async calculateFreight({
      weight = "",
      dimensionLength = "",
      parcelSize = "",
      startBranchId = "",
      endBranchId = "",
      calculateType = "",
      shipmentPayType = "",
    } = {}) {
      this.loading = true;
      try {
        const params: Record<string, any> = {
          width: 0.1,
          height: 0.1,
          length: 0.1,
          weight: weight || null,
          dimension_length: dimensionLength || 1,
          size: parcelSize || null,
          start_branch_id: startBranchId ? Number(startBranchId) : 1,
          end_branch_id: endBranchId || null,
          start_province_id: null,
          end_province_id: null,
          calc_type: calculateType === "document" ? "document" : "parcel",
          freight_type:
            shipmentPayType === "destination_freight_fees"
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
      } catch (error) {
        console.error("Freight Calculation Error:", error.message);
        throw error;
      } finally {
        this.loading = false;
      }
    },
    // Create preorder
    async createOrder(orderData: any) {
      try {
        const response = await api.post(
          "/v1/auth/users/me/shipments/orders/store",
          orderData
        );
        if (response.data) {
          this.orderData = response.data;
          return response.data;
        }
      } catch (error) {
        throw error;
      } finally {
        this.loading = false;
      }
    },
    // Update preorder
    async updateOrder(orderData: UpdatePreOrderPayload) {
      this.loading = true;
      try {
        const response = await api.post(
          "/v1/auth/users/me/shipments/orders/update/pre-order",
          orderData
        );
        if (response.data) {
          this.orderData = response.data;
          return response.data;
        }
      } catch (error) {
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Read the pending/approved change request for a parcel, if any.
    // Returns null once a request has been cancelled.
    getChangeDestinationRequest(
      shipmentNumber: string | undefined | null
    ): ChangeDestinationRequest | null {
      if (!shipmentNumber) return null;
      const found = this.changeDestinationRequests[String(shipmentNumber)];
      return found && found.status !== "cancelled" ? found : null;
    },

    // Submit a customer request to change a parcel's destination branch.
    // NOTE: endpoint/payload are placeholders until the API spec is provided.
    // Flip CHANGE_DESTINATION_USE_MOCK to false once the backend is ready.
    async requestChangeDestination(payload: ChangeDestinationPayload) {
      this.loading = true;
      try {
        let result: any;
        if (CHANGE_DESTINATION_USE_MOCK) {
          // Simulate a successful submission so the UI flow can be exercised
          // before the backend endpoint exists.
          await new Promise((resolve) => setTimeout(resolve, 600));
          result = { ...payload, status: "pending_review" };
        } else {
          const response = await api.post(
            "/v1/auth/users/me/shipments/change-destination",
            payload
          );
          result = response.data;
        }

        const shipmentNumber = String(
          payload.shipment_number || payload.shipment_id
        );
        this.changeDestinationRequests = {
          ...this.changeDestinationRequests,
          [shipmentNumber]: {
            shipment_number: shipmentNumber,
            shipment_id: payload.shipment_id,
            receive_branch_id: payload.receive_branch_id,
            branch_name: payload.branch_name || "",
            receiver_name: payload.receiver_name || "",
            receiver_phone_number: payload.receiver_phone_number || "",
            cod_amount: Number(payload.cod_amount ?? 0),
            status: (result?.status as ChangeDestinationStatus) || "pending_review",
            requested_at: new Date().toISOString(),
          },
        };
        writeChangeDestRequests(this.changeDestinationRequests);

        this.orderData = result;
        return result;
      } catch (error) {
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // Withdraw a change-destination request that the branch has not approved yet.
    async cancelChangeDestination(shipmentNumber: string) {
      const key = String(shipmentNumber);
      const existing = this.changeDestinationRequests[key];
      if (!existing) return null;
      if (existing.status === "approved") {
        throw new Error("Cannot cancel an approved change-destination request");
      }

      this.loading = true;
      try {
        if (CHANGE_DESTINATION_USE_MOCK) {
          await new Promise((resolve) => setTimeout(resolve, 400));
        } else {
          await api.post(
            "/v1/auth/users/me/shipments/change-destination/cancel",
            { shipment_id: existing.shipment_id, shipment_number: key }
          );
        }

        // Drop the record entirely so the parcel becomes editable again.
        const next = { ...this.changeDestinationRequests };
        delete next[key];
        this.changeDestinationRequests = next;
        writeChangeDestRequests(this.changeDestinationRequests);
        return true;
      } catch (error) {
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async deleteParcel(data: any) {
      this.loading = true;
      try {
        const response = await api.post(
          "v1/auth/users/me/shipments/orders/cancel/pre-order",
          data
        );
        if (response.data) {
          return response;
        }
      } catch (error) {
        notification.error({
          message: "ຜິດພາດ!",
          description: error.data.message || "ກະລຸນາກວດຄືນຂໍ້ມູນຂອງທ່ານ",
          placement: "topRight",
          duration: 5,
        });
        throw error;
      } finally {
        this.loading = false;
      }
    },
    async deleteParcels(data: any) {
      this.loading = true;
      try {
        const response = await api.post(
          "v1/auth/users/me/shipments/orders/cancel/pre-order/all",
          data
        );
        if (response.data) {
          return response;
        }
      } catch (error) {
        notification.error({
          message: "ຜິດພາດ!",
          description: error.data.message || "ກະລຸນາກວດຄືນຂໍ້ມູນຂອງທ່ານ",
          placement: "topRight",
          duration: 5,
        });
        throw error;
      } finally {
        this.loading = false;
      }
    },
    async fetchPreOrderDetail(shipmentId: string) {
      if (!shipmentId) {
        throw new Error("Shipment ID is required");
      }

      // If we're already loading the same shipment, don't reload
      if (this.currentShipmentId === shipmentId && this.orderData) {
        return this.orderData;
      }

      this.loading = true;
      try {
        const response = await api.get(
          `v1/auth/users/me/shipments/orders/${shipmentId}/details`
        );
        if (response?.data) {
          // Clear previous data first
          this.orderData = null;
          this.currentShipmentId = shipmentId;
          // Store new data
          this.orderData = response.data;
          return response.data;
        }
        throw new Error("No data received from API");
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message ||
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
      } finally {
        this.loading = false;
      }
    },

    

    async searchReceiverByPhone(phoneNumber: string) {
      const cacheKey = phoneNumber;
      const cacheExpiry = 5 * 60 * 1000; // 5 minutes
      
      // Check cache first
      const cached = this.receiverSearchCache.get(cacheKey);
      if (cached && (Date.now() - cached.timestamp) < cacheExpiry) {
        return cached.data;
      }
      
      try {
        const response = await api.get("receiver-address/"+`${phoneNumber}`);
        console.log("API Response:", response);
        if (response.data && !response.data.error) {
          const data = response.data.data || [];
          // Cache the result
          this.receiverSearchCache.set(cacheKey, {
            data,
            timestamp: Date.now()
          });
          return data;
        }
        return [];
      } catch (error) {
        console.error("API error:", error);
        throw error;
      }
    },

    // Helper function to validate and build update preorder payload
    buildUpdatePreOrderPayload(params: {
      shipmentId: string;
      receiver: ReceiverInfo;
      startBranchId: number | string;
      endBranchId: number | string;
      shipmentPayType: string;
      parcelType: 'parcel' | 'envelope';
      parcels: Parcel[];
    }): UpdatePreOrderPayload {
      // Validate required fields
      if (!params.shipmentId || params.shipmentId.trim() === '') {
        throw new Error('shipmentId is required and cannot be empty');
      }

      // Validate and prepare parcels
      const validatedParcels = params.parcels.map((parcel, index) => {
        // Convert string values to numbers where needed
        const categoryId = typeof parcel.category_id === 'string' ? parseInt(parcel.category_id) : parcel.category_id;
        const dimensionLength = typeof parcel.dimension_length === 'string' ? parseInt(parcel.dimension_length) : parcel.dimension_length;
        const weight = typeof parcel.weight === 'string' ? parseInt(parcel.weight) : parcel.weight;
        const price = typeof parcel.price === 'string' ? parseInt(parcel.price) : parcel.price;
        
        // Validate required fields
        if (!categoryId || categoryId <= 0) {
          throw new Error(`Parcel ${index + 1}: category_id is required and must be greater than 0`);
        }
        
        if (!dimensionLength || dimensionLength <= 0) {
          throw new Error(`Parcel ${index + 1}: dimension_length is required and must be greater than 0`);
        }
        
        if (!weight || weight <= 0) {
          throw new Error(`Parcel ${index + 1}: weight is required and must be greater than 0`);
        }

        return {
          ...parcel,
          category_id: categoryId,
          dimension_length: dimensionLength,
          weight: weight,
          price: price || 0,
          // Remove freight from parcel as it may be calculated by backend
          freight: undefined,
        };
      });

      return {
        shipment_id: params.shipmentId.trim(),
        receiver: params.receiver,
        sender_branch_id: params.startBranchId,
        receive_branch_id: params.endBranchId,
        shipment_pay_type: params.shipmentPayType,
        payment_gateway: 'BCEL_ONE',
        shipment_type: 'express',
        parcel_type: params.parcelType,
        pieces: validatedParcels.length || 1,
        parcels: validatedParcels,
      };
    },

    // Helper function to validate parcel data before update
    validateParcelForUpdate(parcel: Partial<Parcel>): string[] {
      const errors: string[] = [];
      
      const categoryId = typeof parcel.category_id === 'string' ? parseInt(parcel.category_id) : parcel.category_id;
      if (!categoryId || categoryId <= 0) {
        errors.push('category_id ບໍ່ສາມາດວ່າງໄດ້.');
      }
      
      if (!parcel.dimension_length || parcel.dimension_length <= 0) {
        errors.push('dimension_length ບໍ່ສາມາດວ່າງໄດ້.');
      }
      
      if (!parcel.weight || parcel.weight <= 0) {
        errors.push('weight ບໍ່ສາມາດວ່າງໄດ້.');
      }
      
      return errors;
    },

    // Helper function to get category name by ID
    getCategoryNameById(categoryId: number | string): string {
      const category = this.parcelCategories.find(cat => 
        cat.value?.toString() === categoryId?.toString()
      );
      return category?.label || `Category ${categoryId}`;
    },

    // Helper function to get category object by ID
    getCategoryById(categoryId: number | string) {
      return this.parcelCategories.find(cat => 
        cat.value?.toString() === categoryId?.toString()
      );
    },
  },
});