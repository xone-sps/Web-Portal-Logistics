import { ref, computed } from 'vue'
import { api } from '@/plugins/axios'
import { notification } from 'ant-design-vue'
import { useUserStore } from '@/stores/useUserStore'
import { i18n } from '@/locales'

// Global translator so status text / notifications follow the selected language.
const t = (key: string) => i18n.global.t(key)

// Types
export interface TrackingEvent {
  delivery_state: number
  date: string
  place: string
  message: string
  delivery_state_name?: string
}

export interface ShipmentInfo {
  bill_number: string
  from_branch: string
  from_branch_code: string
  from_branch_prefix: string
  destination_branch: string
  destination_branch_code: string
  destination_branch_prefix: string
  pickup_date: string
  delivery_date?: string
  parcel_category_name: string
  parcel_name?: string
  sender_phone_number: string
  sender_name: string
  receiver_phone_number: string
  receiver_name: string
  total_weight: number
  weight_unit: string
  item_count: number
  total_dimension_length: number
  volume_unit: string
  total_price: number | null
  total_freight: number | null
  status: string
  shipment_pay_type?: string
  freight_currency?: string
}

export interface TrackingResponse {
  shipment_info: ShipmentInfo
  tracking_events: TrackingEvent[]
}

// Phone search response - returns array of parcels
export interface PhoneSearchResponse {
  phone_search: true
  results: TrackingResponse[]
  data: any[]
}

// Composable function
export function useTracking() {
  const loading = ref(false)
  const shipmentInfo = ref<ShipmentInfo | null>(null)
  const parcelList = ref<TrackingResponse[]>([]) // For phone search results
  const trackingEvents = ref<TrackingEvent[]>([])
  const error = ref<string | null>(null)
  
  // Modal state for ViewTracking component
  const openTracking = ref(false)

  // Main tracking API function
  async function fetchTracking(trackingNumber: string): Promise<TrackingResponse | PhoneSearchResponse | null> {
    if (!trackingNumber.trim()) {
      notification.warning({
        message: t('parcel.noticeTitle'),
        description: t('parcel.enterTrackingNumber'),
        placement: "topRight",
        duration: 3,
      })
      return null
    }

    try {
      loading.value = true
      error.value = null
      
      const trimmedTrackingNumber = trackingNumber.trim()
      
      // Check if input is a phone number (contains only digits)
      const isPhoneNumber = /^\d+$/.test(trimmedTrackingNumber)
      
      console.log("Input:", trimmedTrackingNumber)
      console.log("Is phone number:", isPhoneNumber)
      
      let response
      if (isPhoneNumber) {
        // Check if user is logged in for phone search
        const userStore = useUserStore()
        if (!userStore.isAuthenticated) {
          notification.warning({
            message: t('parcel.noticeTitle'),
            description: t('parcel.loginToSearchPhone'),
            placement: "topRight",
            duration: 3,
          })
          return null
        }

        console.log("Calling phone API")
        response = await api.get(`/v1/auth/users/me/shipments/orders`, {
          params: {
            q: trimmedTrackingNumber,
            limit: "15",
            sort_order: "desc",
            use_cursor: "true",
            phone_search: "true"
          }
        })
        console.log("Phone tracking response:", response.data.data);

        // Transform phone search response to match tracking format
        if (response.data?.data && response.data.data.length > 0) {
          // Fetch detailed tracking for each shipment in parallel
          const trackingPromises = response.data.data.map(async (item: any) => {
            // Map step to delivery_state for fallback
            const stepToState: Record<string, number> = {
              'pending': 1,
              'accept': 2,
              'packing': 3,
              'on_the_way': 4,
              'delivered': 5,
              'success': 6
            }
            const fallbackDeliveryState = stepToState[item.step?.toLowerCase()] || 1

            // Try to fetch detailed tracking events
            let detailedTrackingEvents: TrackingEvent[] = []
            try {
              if (item.shipment_number) {
                const trackingResponse = await api.get(`/v1/orders/tracking/${item.shipment_number}`)
                if (trackingResponse.data?.tracking_events && trackingResponse.data.tracking_events.length > 0) {
                  detailedTrackingEvents = trackingResponse.data.tracking_events
                }
              }
            } catch (err) {
              console.log(`Could not fetch detailed tracking for ${item.shipment_number}:`, err)
            }

            // Use detailed tracking events if available, otherwise use fallback
            const trackingEvents = detailedTrackingEvents.length > 0
              ? detailedTrackingEvents
              : [{
                  delivery_state: fallbackDeliveryState,
                  delivery_state_name: item.name || '',
                  date: item.end_date_actual || item.start_date_actual || '',
                  place: item.end_branch?.name || '',
                  message: item.label_status?.value || item.name || ''
                }]

            return {
              shipment_info: {
                bill_number: item.shipment_number,
                from_branch: item.start_branch?.name || '',
                from_branch_code: item.start_branch?.code || '',
                from_branch_prefix: item.start_province?.prefix || item.start_branch?.prefix || '',
                destination_branch: item.end_branch?.name || '',
                destination_branch_code: item.end_branch?.code || '',
                destination_branch_prefix: item.end_province?.prefix || item.end_branch?.prefix || '',
                pickup_date: item.start_date_actual || item.start_date_expected || '',
                delivery_date: item.end_date_actual || item.end_date_expected || '',
                parcel_category_name: item.parcel?.parcel_category?.name || '',
                parcel_name: item.parcel?.name || '',
                sender_phone_number: item.sender_customer?.tel || '',
                sender_name: `${item.sender_customer?.name || ''} ${item.sender_customer?.surname || ''}`.trim(),
                receiver_phone_number: item.receiver_customer?.tel || '',
                receiver_name: `${item.receiver_customer?.name || ''} ${item.receiver_customer?.surname || ''}`.trim(),
                total_weight: item.parcel?.weight || 0,
                weight_unit: item.parcel?.weight_unit || 'kg',
                item_count: item.pieces || 1,
                total_dimension_length: item.parcel?.dimension_length || 0,
                volume_unit: item.parcel?.volume_unit || 'm^3',
                total_price: item.total_price || 0,
                total_freight: item.total_freight || 0,
                status: item.label_status?.value || item.name || '',
                shipment_pay_type: item.shipment_pay_type || '',
                freight_currency: 'LAK'
              },
              tracking_events: trackingEvents
            }
          })

          const transformedList = await Promise.all(trackingPromises)

          // Update parcelList ref
          parcelList.value = transformedList

          // Return the list for phone search
          const phoneSearchResult: PhoneSearchResponse = {
            phone_search: true,
            results: transformedList,
            data: response.data.data
          }
          return phoneSearchResult
        }
      } else {
        console.log("Calling tracking API")
        response = await api.get(`/v1/orders/tracking/${trimmedTrackingNumber}`)
      }
      console.log("Tracking response:", response.data)
      if (response.data) {
        // Update reactive state
        shipmentInfo.value = response.data.shipment_info || null
        trackingEvents.value = response.data.tracking_events || []
        return response.data
      }
      
      return null;
    } catch (err: any) {
      error.value = err.response?.data?.message || t('parcel.searchFailed')

      if (err.response?.status === 404) {
        notification.error({
          message: t('parcel.notFoundTitle'),
          description: t('parcel.notFoundInSystem'),
          placement: "topRight",
          duration: 5,
        })
      } else {
        notification.error({
          message: t('common.error'),
          description: err.response?.data?.message || t('parcel.searchFailed'),
          placement: "topRight",
          duration: 5,
        })
      }
      
      throw err
    } finally {
      loading.value = false
    }
  }

  // Helper function to get the latest tracking event
  function getLatestEvent(): TrackingEvent | null {
    if (trackingEvents.value.length === 0) return null
    return trackingEvents.value[trackingEvents.value.length - 1]
  }

  // Helper function to format date
  function formatDate(dateString: string): string {
    if (!dateString) return ""
    
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).replace(',', ' |')
    } catch {
      return dateString
    }
  }

  // Helper function to get status color from delivery state
  function getStatusColor(deliveryState: number | string): string {
    // Handle string status (Lao text)
    if (typeof deliveryState === 'string') {
      switch (deliveryState) {
        case "Success":
        case "Delivered":
        case "ຈັດສົ່ງສຳເລັດ":
        case "ສຳເລັດ":
        case "ສຳເລັດແລ້ວ":
        case "ພັດສະດຸຮອດປາຍທາງ":
          return "bg-green-100 text-green-600"
        case "On the way":
        case "ກຳລັງຈັດສົ່ງ":
        case "ກຳລັງດຳເນີນການ":
          return "bg-blue-50 text-blue-600"
        case "Packing":
        case "ພັດສະດຸຮອດສາຂາ":
          return "bg-orange-50 text-orange-500"
        case "Accept":
        case "ຮັບພັດສະດຸແລ້ວ":
        case "ຮັບແລ້ວ":
          return "bg-yellow-50 text-yellow-600"
        case "ລໍຖ້າ":
        case "ລໍ້ຖ້າ":
          return "bg-gray-50 text-gray-600"
        default:
          return "bg-gray-50 text-gray-600"
      }
    }
    
    // Handle numeric delivery state
    switch (deliveryState) {
      case 7: // Success
        return "bg-red-500 text-white"
      case 6: // Success
        return "bg-green-100 text-green-600"
      case 5: // Delivered
        return "bg-green-100 text-green-600"
      case 4: // Out for delivery
        return "bg-blue-50 text-blue-600"
      case 3: // Packing/In transit
        return "bg-orange-50 text-orange-500"
      case 2: // Accept/Picked up
        return "bg-yellow-50 text-yellow-600"
      case 1: // Pending
        return "bg-gray-50 text-gray-600"
      default:
        return "bg-gray-50 text-gray-600"
    }
  }

  // Helper function to get status text from delivery state
  function getStatusText(deliveryState: number | string): string {
    // Handle string status (Lao text or backend label)
    if (typeof deliveryState === 'string') {
      switch (deliveryState) {
        case "Success":
        case "ສຳເລັດ":
          return t('parcel.statusSuccess')
        case "Delivered":
          return t('parcel.statusArrivedDest')
        case "On the way":
          return t('parcel.statusOnTheWay')
        case "Packing":
          return t('parcel.statusAtBranch')
        case "Accept":
          return t('parcel.statusAccepted')
        default:
          return deliveryState
      }
    }

    // Handle numeric delivery state
    switch (deliveryState) {
      case 7: // Abnormal
        return t('parcel.statusAbnormal')
      case 6: // Success
        return t('parcel.statusSuccess')
      case 5: // Delivered - arrived at destination
        return t('parcel.statusArrivedDest')
      case 4: // On the way
        return t('parcel.statusOnTheWay')
      case 3: // Packing
        return t('parcel.statusAtBranch')
      case 2: // Accept
        return t('parcel.statusAccepted')
      case 1:
        return t('parcel.statusPending')
      default:
        return t('parcel.statusUnknown')
    }
  }

  // Helper function to get progress percentage from delivery state
  function getProgressFromState(deliveryState: number | string): number {
    // Handle string status (Lao text)
    if (typeof deliveryState === 'string') {
      switch (deliveryState) {
        case "Success":
        case "ຈັດສົ່ງສຳເລັດ":
        case "ສຳເລັດ":
        case "ສຳເລັດແລ້ວ":
          return 100
        case "Delivered":
        case "ພັດສະດຸຮອດປາຍທາງ":
          return 100
        case "On the way":
        case "ກຳລັງຈັດສົ່ງ":
          return 70
        case "Packing":
        case "ພັດສະດຸຮອດສາຂາ":
          return 50
        case "Accept":
        case "ຮັບພັດສະດຸແລ້ວ":
        case "ຮັບແລ້ວ":
          return 30
        case "ລໍຖ້າ":
        case "ລໍ້ຖ້າ":
          return 20
        default:
          return 0
      }
    }
    
    // Handle numeric delivery state
    switch (deliveryState) {
      case 6: // Success - completed
        return 100
      case 5: // Delivered - arrived at destination
        return 100
      case 4: // On the way
        return 70
      case 3: // Packing
        return 50
      case 2: // Accept
        return 30
      case 1: // Pending
        return 20
      default:
        return 0
    }
  }

  // Reset function to clear all data
  function reset() {
    shipmentInfo.value = null
    trackingEvents.value = []
    parcelList.value = []
    error.value = null
    loading.value = false
    openTracking.value = false
  }

  // Method to close tracking modal
  function closeTracking() {
    openTracking.value = false
  }

  // Method to show tracking modal (if data already loaded)
  function showTracking() {
    openTracking.value = true
  }

  // --- Prev/Next navigation across the list of parcels shown in a table ---
  const navList = ref<any[]>([])
  const currentTrackingNumber = ref<string>("")

  const currentNavIndex = computed(() =>
    navList.value.findIndex(
      (r: any) => (r?.shipment_number || r?.bill_number) === currentTrackingNumber.value
    )
  )
  const hasPrev = computed(() => currentNavIndex.value > 0)
  const hasNext = computed(
    () => currentNavIndex.value >= 0 && currentNavIndex.value < navList.value.length - 1
  )

  // Open the drawer for a tracking number and remember the list for prev/next nav.
  async function openTrackingWithNav(trackingNumber: string, list: any[] = []) {
    if (!trackingNumber) return
    navList.value = Array.isArray(list) ? list : []
    currentTrackingNumber.value = trackingNumber
    await fetchTracking(trackingNumber)
    openTracking.value = true
  }

  async function goPrevTracking() {
    if (!hasPrev.value) return
    const item = navList.value[currentNavIndex.value - 1]
    const num = item?.shipment_number || item?.bill_number
    if (!num) return
    currentTrackingNumber.value = num
    await fetchTracking(num)
  }

  async function goNextTracking() {
    if (!hasNext.value) return
    const item = navList.value[currentNavIndex.value + 1]
    const num = item?.shipment_number || item?.bill_number
    if (!num) return
    currentTrackingNumber.value = num
    await fetchTracking(num)
  }

  return {
    // State
    loading,
    shipmentInfo,
    trackingEvents,
    parcelList,
    error,
    openTracking,

    // Prev/next navigation
    hasPrev,
    hasNext,
    currentTrackingNumber,
    openTrackingWithNav,
    goPrevTracking,
    goNextTracking,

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
  }
}
