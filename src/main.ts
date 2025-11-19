import { createApp } from "vue";
import App from "./App.vue";
import emptyStatePlugin from "@/plugins/emptyState";
import registerGlobalComponents from "@/plugins/globalComponents";
import router from "./router/index";
import VueGtag from 'vue-gtag-next'
import Antd from "ant-design-vue";
import "ant-design-vue/dist/reset.css";
import "@/assets/main.css";
import pinia from './stores/index';
import { api } from './plugins/axios';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { useUserStore } from '@/stores/useUserStore';
import { APP_CONFIG } from '@/config';

const app = createApp(App);

// Register global components
registerGlobalComponents(app);

app.use(emptyStatePlugin);
app.use(pinia);
app.use(router);
app.use(Antd);

// Google Analytics (GA4) - after router
if (APP_CONFIG.analytics.enabled) {
  app.use(VueGtag, {
    property: {
      id: APP_CONFIG.analytics.measurementId,
    },
    appName: APP_CONFIG.name,
  });
}

const notification = useNotificationStore();
// Provide them under unique keys
app.provide('notification', notification);
app.provide('axios', api);

// Load user data on app startup
const userStore = useUserStore();
userStore.loadUser();

app.mount("#app");
