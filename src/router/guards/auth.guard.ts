/**
 * Authentication Route Guard
 * Protects routes that require authentication
 */

import type { RouteLocationNormalized, NavigationGuardNext } from 'vue-router';
import { useUserStore } from '@/stores/useUserStore';

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/register',
  '/about-us',
  '/services',
  '/branch',
  '/tracking',
  '/calculate-freight',
  '/download-app',
  '/news',
  '/promotion',
  '/parcel',
  '/privacy',
  '/user/customer/delete-account'
];

/**
 * Check if route is public (doesn't require authentication)
 */
const isPublicRoute = (path: string): boolean => {
  return PUBLIC_ROUTES.some(route => {
    if (route === path) return true;
    // Check if it's a dynamic route (e.g., /tracking/:id, /news/:id, /parcel/:id)
    if (path.startsWith('/tracking/') || path.startsWith('/news/') || path.startsWith('/parcel/')) return true;
    return false;
  });
};

/**
 * Authentication guard middleware
 */
export const authGuard = (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) => {
  const userStore = useUserStore();
  const requiresAuth = !isPublicRoute(to.path);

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
