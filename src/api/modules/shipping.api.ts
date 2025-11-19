/**
 * Shipping Demand API Module
 */

import { api } from '@/plugins/axios';

export interface ShippingDemandStats {
  total_freight: number;
  qty: number;
}

export interface ShippingDemandData {
  in_bound: {
    processing: ShippingDemandStats;
    arrived: ShippingDemandStats;
    delivered: ShippingDemandStats;
  };
  out_bound: {
    processing: ShippingDemandStats;
    arrived: ShippingDemandStats;
    delivered: ShippingDemandStats;
  };
  return_order: {
    pending_return: ShippingDemandStats;
    returning: ShippingDemandStats;
    arrived_return_origin: ShippingDemandStats;
    returned: ShippingDemandStats;
  };
}

export const shippingApi = {
  /**
   * Fetch shipping demand statistics
   */
  getShippingDemand: async (): Promise<ShippingDemandData> => {
    try {
      const response = await api.get<ShippingDemandData>('list-shipment-demand');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch shipping demand:', error);
      throw error;
    }
  }
};
