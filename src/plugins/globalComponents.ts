import type { App } from 'vue';
import ViewTracking from "@/components/modals/TrackingView.vue";
// Add other commonly used components here

export default function registerGlobalComponents(app: App) {
  // Register ViewTracking globally
  app.component('ViewTracking', ViewTracking);
  
  // Add more global components here as needed
  // app.component('ComponentName', ComponentName);
}
