import { createRouter, createWebHistory } from "vue-router";
import { useUserStore } from "@/stores/useUserStore.js";
import { userRoutes } from "@/router/routes/user.js";
import { clientRoutes } from "@/router/routes/client.js";

const routes = [...clientRoutes, ...userRoutes];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// router.beforeEach(async (to, from, next) => {
//   const userStore = useUserStore();
//   if (to.path !== "/login" && !userStore.token) {
//     next("/login");
//   } else {
//     next();
//   }
// });

export default router;
