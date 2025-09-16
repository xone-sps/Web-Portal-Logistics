# Global ViewTracking Component & useTracking Composable

## Overview
The `ViewTracking` component is now registered globally, and the `useTracking` composable provides reusable tracking functionality across all pages.

## Benefits
✅ **No imports needed**: `ViewTracking` is available in all components  
✅ **Consistent logic**: Same tracking behavior across all pages  
✅ **Cleaner code**: No repetitive tracking state management  
✅ **Easy maintenance**: Single source of truth for tracking functionality  

## Usage

### 1. In your component script:
```vue
<script setup lang="ts">
import { useTracking } from "@/composables/useTracking";
import { useOutboundParcelStore } from "@/stores/parcel/outboundStore";

// Get tracking state from composable
const { openTracking, shipmentInfo, trackingEvents } = useTracking();
const outboundStore = useOutboundParcelStore();

// Create local tracking event handler that integrates with your existing store
const openTrackingEvent = async (trackingNumber: string) => {
  try {
    if (trackingNumber) {
      await outboundStore.fetchTrackingParcel(trackingNumber);
      // Update composable state with store data
      shipmentInfo.value = outboundStore.shipmentInfo;
      trackingEvents.value = outboundStore.trackingEvent;
      openTracking.value = true;
    } else {
      notification.warning({
        message: "Missing Data",
        description: "Tracking number not found",
        placement: "topRight",
        duration: 3,
      });
    }
  } catch (error) {
    notification.error({
      message: "Error!",
      description: "Cannot fetch tracking data",
      placement: "topRight",
      duration: 3,
    });
  }
};
</script>
```

### 2. In your template:
```vue
<template>
  <!-- Your page content -->
  <a-button @click="openTrackingEvent('HAL123456')">
    View Tracking
  </a-button>

  <!-- Global ViewTracking component (no import needed) -->
  <ViewTracking 
    v-model="openTracking" 
    title="ລາຍລະອຽດພັດສະດຸ"
    :parcel-data="shipmentInfo"
    :tracking-events="trackingEvents"
  />
</template>
```

## Available Methods & State

### State:
- `openTracking`: Boolean - Modal visibility state
- `shipmentInfo`: Object - Current shipment information
- `trackingEvents`: Array - List of tracking events
- `loading`: Boolean - Data fetching state
- `error`: String - Error message if any

### Methods:
- `closeTracking()`: Close the tracking modal
- `showTracking()`: Open modal with existing data
- `fetchTracking(trackingNumber)`: Fetch tracking data without opening modal
- `reset()`: Clear all tracking data and close modal

### Local Methods (you implement):
- `openTrackingEvent(trackingNumber)`: Your custom function that fetches data and opens modal

## Complete Example

```vue
<template>
  <div>
    <a-button 
      @click="openTrackingEvent(record.shipment_number)"
      :loading="loading"
    >
      <EyeOutlined /> View Details
    </a-button>

    <!-- Global component - no import needed -->
    <ViewTracking 
      v-model="openTracking" 
      title="Package Tracking Details"
      :parcel-data="shipmentInfo"
      :tracking-events="trackingEvents"
    />
  </div>
</template>

<script setup lang="ts">
import { useTracking } from "@/composables/useTracking";

const { 
  openTracking, 
  openTrackingEvent, 
  shipmentInfo, 
  trackingEvents,
  loading 
} = useTracking();
</script>
```

## Migration from Old Pattern

### Before (repetitive):
```vue
<script setup>
import ViewTracking from "@/components/modals/TrackingView.vue";

const openTracking = ref(false);

const openTrackingEvent = async (number) => {
  try {
    await store.fetchTrackingParcel(number);
    openTracking.value = true;
  } catch (error) {
    // Handle error...
  }
};
</script>
```

### After (clean):
```vue
<script setup>
// ViewTracking is global - no import needed
import { useTracking } from "@/composables/useTracking";

const { openTracking, openTrackingEvent, shipmentInfo, trackingEvents } = useTracking();
</script>
```

## Files Updated
- ✅ `/src/main.ts` - Global component registration
- ✅ `/src/plugins/globalComponents.ts` - Component plugin
- ✅ `/src/composables/useTracking.ts` - Enhanced with modal state
- ✅ `/src/pages/selfDelivery/DeliveryMoreParcel.vue` - Updated to use composable
- ✅ `/src/pages/selfDelivery/MyParcel.vue` - Updated to use composable
