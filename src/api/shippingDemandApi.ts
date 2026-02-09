import { api } from '../plugins/axios';

export interface ShippingDemandStats {
  total_freight: number;
  qty: number;
}

export interface ShippingDemandData {
  in_bound: {
    processing: ShippingDemandStats;
    arrived_destination: ShippingDemandStats;
    success: ShippingDemandStats;
  };
  out_bound: {
    processing: ShippingDemandStats;
    arrived_destination: ShippingDemandStats;
    success: ShippingDemandStats;
  };
  reject: {
    processing: ShippingDemandStats;
    arrived_origin: ShippingDemandStats;
    success: ShippingDemandStats;
  };
}

export interface ShippingDemandResponse {
  data: ShippingDemandData;
}

export class ShippingDemandApi {
  /**
   * Fetch customer shipping demand statistics
   * @param startDate - Start date in YYYY-MM-DD format
   * @param endDate - End date in YYYY-MM-DD format
   * @returns Promise<ShippingDemandResponse>
   */
  static async getCustomerShippingDemand(
    startDate: string,
    endDate: string
  ): Promise<ShippingDemandResponse> {
    try {
      const response = await api.get('/customer-shipping-demand', {
        params: {
          start_date: startDate,
          end_date: endDate,
        },
        timeout: 60000,
      });

      return response.data;
    } catch (error) {
      console.error('Shipping Demand API Error:', error);
      throw error;
    }
  }
}