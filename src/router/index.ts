import { createRouter, createWebHistory } from "vue-router";
import { userRoutes } from "@/router/routes/user";
import { clientRoutes } from "@/router/routes/client";
import { authGuard } from "@/router/guards";

const routes = [...clientRoutes, ...userRoutes];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Global navigation guard for authentication
router.beforeEach(authGuard);

export default router;
