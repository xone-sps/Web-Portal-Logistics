import { ref } from 'vue';
import { api } from '@/plugins/axios';
import { notification } from 'ant-design-vue';
// Composable function
export function useTracking() {
    const loading = ref(false);
    const shipmentInfo = ref(null);
    const trackingEvents = ref([]);
    const error = ref(null);
    // Modal state for ViewTracking component
    const openTracking = ref(false);
    // Main tracking API function
    async function fetchTracking(trackingNumber) {
        if (!trackingNumber.trim()) {
            notification.warning({
                message: "ແຈ້ງເຕືອນ!",
                description: "ກະລຸນາປ້ອນເລກພັດສະດຸ ຫຼື ເບີໂທ",
                placement: "topRight",
                duration: 3,
            });
            return null;
        }
        try {
            loading.value = true;
            error.value = null;
            const response = await api.get(`/v1/orders/tracking/${trackingNumber.trim()}`);
            if (response.data) {
                // Update reactive state
                shipmentInfo.value = response.data.shipment_info || null;
                trackingEvents.value = response.data.tracking_events || [];
                return response.data;
            }
            return null;
        }
        catch (err) {
            error.value = err.response?.data?.message || "ບໍ່ສາມາດຄົ້ນຫາພັດສະດຸໄດ້";
            if (err.response?.status === 404) {
                notification.error({
                    message: "ບໍ່ພົບຂໍ້ມູນ!",
                    description: "ບໍ່ພົບເລກພັດສະດຸນີ້ໃນລະບົບ",
                    placement: "topRight",
                    duration: 5,
                });
            }
            else {
                notification.error({
                    message: "ຜິດພາດ!",
                    description: err.response?.data?.message || "ບໍ່ສາມາດຄົ້ນຫາພັດສະດຸໄດ້",
                    placement: "topRight",
                    duration: 5,
                });
            }
            throw err;
        }
        finally {
            loading.value = false;
        }
    }
    // Helper function to get the latest tracking event
    function getLatestEvent() {
        if (trackingEvents.value.length === 0)
            return null;
        return trackingEvents.value[trackingEvents.value.length - 1];
    }
    // Helper function to format date
    function formatDate(dateString) {
        if (!dateString)
            return "";
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }).replace(',', ' |');
        }
        catch {
            return dateString;
        }
    }
    // Helper function to get status color from delivery state
    function getStatusColor(deliveryState) {
        // Handle string status (Lao text)
        if (typeof deliveryState === 'string') {
            switch (deliveryState) {
                case "ຈັດສົ່ງສຳເລັດ":
                case "ສຳເລັດ":
                case "ສຳເລັດແລ້ວ":
                    return "bg-green-100 text-green-600";
                case "ກໍາລັງດໍາເນີນການ":
                case "ກຳລັງຈັດສົ່ງ":
                case "ກຳລັງດຳເນີນການ":
                    return "bg-orange-50 text-orange-500";
                case "ລໍຖ້າ":
                case "ລໍ້ຖ້າ":
                    return "bg-yellow-50 text-yellow-600";
                case "ຮັບພັດສະດຸແລ້ວ":
                case "ຮັບແລ້ວ":
                    return "bg-blue-50 text-blue-600";
                default:
                    return "bg-gray-50 text-gray-600";
            }
        }
        // Handle numeric delivery state
        switch (deliveryState) {
            case 5: // Delivered
                return "bg-green-100 text-green-600";
            case 4: // Out for delivery
                return "bg-blue-50 text-blue-600";
            case 3: // Packing/In transit
                return "bg-orange-50 text-orange-500";
            case 2: // Accept/Picked up
                return "bg-yellow-50 text-yellow-600";
            case 1: // Pending
                return "bg-gray-50 text-gray-600";
            default:
                return "bg-gray-50 text-gray-600";
        }
    }
    // Helper function to get status text from delivery state
    function getStatusText(deliveryState) {
        // Handle string status (Lao text)
        if (typeof deliveryState === 'string') {
            switch (deliveryState) {
                case "ກໍາລັງດໍາເນີນການ":
                case "ກຳລັງດຳເນີນການ":
                    return "ກຳລັງຈັດສົ່ງ";
                case "ສຳເລັດ":
                    return "ສຳເລັດແລ້ວ";
                default:
                    return deliveryState;
            }
        }
        // Handle numeric delivery state
        switch (deliveryState) {
            case 5:
                return "ສຳເລັດແລ້ວ";
            case 4:
                return "ກຳລັງຈັດສົ່ງ";
            case 3:
                return "ກຳລັງຈັດສົ່ງ";
            case 2:
                return "ຮັບພັດສະດຸແລ້ວ";
            case 1:
                return "ລໍຖ້າ";
            default:
                return "ບໍ່ຮູ້ສະຖານະ";
        }
    }
    // Helper function to get progress percentage from delivery state
    function getProgressFromState(deliveryState) {
        // Handle string status (Lao text)
        if (typeof deliveryState === 'string') {
            switch (deliveryState) {
                case "ຈັດສົ່ງສຳເລັດ":
                case "ສຳເລັດ":
                case "ສຳເລັດແລ້ວ":
                    return 100;
                case "ກໍາລັງດໍາເນີນການ":
                case "ກຳລັງຈັດສົ່ງ":
                case "ກຳລັງດຳເນີນການ":
                    return 70;
                case "ຮັບພັດສະດຸແລ້ວ":
                case "ຮັບແລ້ວ":
                    return 40;
                case "ລໍຖ້າ":
                case "ລໍ້ຖ້າ":
                    return 20;
                default:
                    return 10;
            }
        }
        // Handle numeric delivery state
        switch (deliveryState) {
            case 5: // Delivered
                return 100;
            case 4: // Out for delivery
                return 80;
            case 3: // Packing/In transit
                return 60;
            case 2: // Accept/Picked up
                return 40;
            case 1: // Pending
                return 20;
            default:
                return 10;
        }
    }
    // Reset function to clear all data
    function reset() {
        shipmentInfo.value = null;
        trackingEvents.value = [];
        error.value = null;
        loading.value = false;
        openTracking.value = false;
    }
    // Method to close tracking modal
    function closeTracking() {
        openTracking.value = false;
    }
    // Method to show tracking modal (if data already loaded)
    function showTracking() {
        openTracking.value = true;
    }
    return {
        // State
        loading,
        shipmentInfo,
        trackingEvents,
        error,
        openTracking,
        // Methods
        fetchTracking,
        closeTracking,
        showTracking,
        getLatestEvent,
        formatDate,
        getStatusColor,
        getStatusText,
        getProgressFromState,
        reset
    };
}
