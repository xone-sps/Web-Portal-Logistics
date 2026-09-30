/**
 * Authentication Route Guard
 * Protects routes that require authentication
 */

import type { RouteLocationNormalized, NavigationGuardNext } from 'vue-router';
import { useUserStore } from '@/stores/useUserStore';

/**
 * Authentication guard middleware
 *
 * A route requires auth when it (or any of its matched ancestors) declares
 * `meta.requiresAuth: true`. This is the single source of truth — public routes
 * (marketing pages, login, and the public `/parcel/:trackingNumber` tracking view)
 * simply omit the flag. The previous implementation whitelisted whole path prefixes
 * (e.g. `/parcel/`), which accidentally exposed every authenticated `/parcel/*`
 * management page.
 */
export const authGuard = (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) => {
  const userStore = useUserStore();
  const requiresAuth = to.matched.some(record => record.meta?.requiresAuth === true);

  if (requiresAuth && !userStore.token) {
    // Redirect to login if authentication is required but user is not logged in
    next({
      path: '/login',
      query: { redirect: to.fullPath } // Save the intended destination
    });
  } else if (to.path === '/login' && userStore.token) {
    // Redirect to dashboard if user is already logged in
    next('/dashboard');
  } else {
    // Allow navigation
    next();
  }
};
