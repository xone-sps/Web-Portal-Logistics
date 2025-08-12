export interface TrackingEvent {
    delivery_state: number;
    date: string;
    place: string;
    message: string;
    delivery_state_name?: string;
}
export interface ShipmentInfo {
    bill_number: string;
    from_branch: string;
    from_branch_code: string;
    from_branch_prefix: string;
    destination_branch: string;
    destination_branch_code: string;
    destination_branch_prefix: string;
    pickup_date: string;
    delivery_date?: string;
    parcel_category_name: string;
    parcel_name?: string;
    sender_phone_number: string;
    sender_name: string;
    receiver_phone_number: string;
    receiver_name: string;
    total_weight: number;
    weight_unit: string;
    item_count: number;
    total_dimension_length: number;
    volume_unit: string;
    total_price: number | null;
    total_freight: number | null;
    status: string;
    shipment_pay_type?: string;
    freight_currency?: string;
}
export interface TrackingResponse {
    shipment_info: ShipmentInfo;
    tracking_events: TrackingEvent[];
}
export declare function useTracking(): {
    loading: import("vue").Ref<boolean, boolean>;
    shipmentInfo: import("vue").Ref<{
        bill_number: string;
        from_branch: string;
        from_branch_code: string;
        from_branch_prefix: string;
        destination_branch: string;
        destination_branch_code: string;
        destination_branch_prefix: string;
        pickup_date: string;
        delivery_date?: string | undefined;
        parcel_category_name: string;
        parcel_name?: string | undefined;
        sender_phone_number: string;
        sender_name: string;
        receiver_phone_number: string;
        receiver_name: string;
        total_weight: number;
        weight_unit: string;
        item_count: number;
        total_dimension_length: number;
        volume_unit: string;
        total_price: number | null;
        total_freight: number | null;
        status: string;
        shipment_pay_type?: string | undefined;
        freight_currency?: string | undefined;
    } | null, ShipmentInfo | {
        bill_number: string;
        from_branch: string;
        from_branch_code: string;
        from_branch_prefix: string;
        destination_branch: string;
        destination_branch_code: string;
        destination_branch_prefix: string;
        pickup_date: string;
        delivery_date?: string | undefined;
        parcel_category_name: string;
        parcel_name?: string | undefined;
        sender_phone_number: string;
        sender_name: string;
        receiver_phone_number: string;
        receiver_name: string;
        total_weight: number;
        weight_unit: string;
        item_count: number;
        total_dimension_length: number;
        volume_unit: string;
        total_price: number | null;
        total_freight: number | null;
        status: string;
        shipment_pay_type?: string | undefined;
        freight_currency?: string | undefined;
    } | null>;
    trackingEvents: import("vue").Ref<{
        delivery_state: number;
        date: string;
        place: string;
        message: string;
        delivery_state_name?: string | undefined;
    }[], TrackingEvent[] | {
        delivery_state: number;
        date: string;
        place: string;
        message: string;
        delivery_state_name?: string | undefined;
    }[]>;
    error: import("vue").Ref<string | null, string | null>;
    openTracking: import("vue").Ref<boolean, boolean>;
    fetchTracking: (trackingNumber: string) => Promise<TrackingResponse | null>;
    closeTracking: () => void;
    showTracking: () => void;
    getLatestEvent: () => TrackingEvent | null;
    formatDate: (dateString: string) => string;
    getStatusColor: (deliveryState: number | string) => string;
    getStatusText: (deliveryState: number | string) => string;
    getProgressFromState: (deliveryState: number | string) => number;
    reset: () => void;
};
