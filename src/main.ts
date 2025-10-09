import { createApp } from "vue";
import App from "./App.vue";
import emptyStatePlugin from "@/plugins/emptyState.js";
import registerGlobalComponents from "@/plugins/globalComponents.js";
import router from "./router/index.js";
import VueGtag from 'vue-gtag-next'
import Antd from "ant-design-vue";
import "ant-design-vue/dist/reset.css";
import "@/assets/main.css";
import pinia from './stores/index.js';
import {api} from './plugins/axios.js';
import { useNotificationStore } from '@/stores/useNotificationStore.js';
import { useUserStore } from '@/stores/useUserStore.js';


const app = createApp(App);

// ✅ Google Analytics (GA4)
app.use(
  VueGtag,
  {
    property: {
      id: "G-ZLQJDYMTVQ", // ← your actual Measurement ID
    },
    appName: "HAL Express", // optional but recommended
    pageTrackerScreenviewEnabled: true,
  },
  router // 👈 must pass router here for page tracking
);

// Register global components
registerGlobalComponents(app);

app.use(emptyStatePlugin);
app.use(pinia);
app.use(router);
app.use(Antd);

const notification = useNotificationStore();
// Provide them under unique keys
app.provide('notification', notification);
app.provide('axios', api);
// ✅ Load user data on app startup
const userStore = useUserStore();
userStore.loadUser();

app.mount("#app");
