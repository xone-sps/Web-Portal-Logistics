import { defineStore } from 'pinia';
import axios, { type AxiosError, type AxiosInstance } from 'axios';

// Define interfaces for better type safety
interface User {
  id: string | number;
  name: string;
  email?: string;
  phone?: string;
  [key: string]: any; // Allow for additional user properties
}

interface Permission {
  id: string | number;
  name: string;
  description?: string;
}

interface SignInData {
  phone: string;
  password: string;
}

interface SignInResponse {
  access_token: string;
  refresh_token: string;
  authUser: User;
  permissionRole: Permission[];
  /** Plain role names, e.g. ["generalcustomer"]. Used to gate features by role. */
  roleUser?: string[];
}

interface RefreshTokenResponse {
  access_token: string;
  refresh_token: string;
}

interface UserState {
  user: User | null;
  token: string;
  refreshToken: string;
  permissions: Permission[];
  roleUser: string[];
  isLoading: boolean;
  selectedProvince: { id: number; name: string } | null;
  selectedDistrict: { id: number; name: string } | null;
  selectedVillage: { id: number; name: string } | null;
}

// Read a JSON array out of localStorage without ever throwing. The store's state
// initializer runs before loadUser()'s try/catch can help, so a corrupt value here
// would stop the store being created at all and break every authenticated page.
const readStoredArray = (key: string): string[] => {
    try {
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

// Get base URL from environment or use default
const getBaseURL = (): string => {
  return import.meta.env.VITE_BASE_API_URL || 'http://localhost:3000/api';
};

// Create axios instance to avoid circular dependency
const createApiInstance = (): AxiosInstance => {
  const api = axios.create({
    baseURL: getBaseURL(),
  });
  
  return api;
};

export const useUserStore = defineStore('user', {
    state: (): UserState => ({
        user: null,
        token: localStorage.getItem('token') || '',
        refreshToken: localStorage.getItem('refresh_token') || '',
        permissions: [],
        roleUser: readStoredArray('role_user'),
        isLoading: false,
        selectedProvince: null,
        selectedDistrict: null,
        selectedVillage: null,
    }),
    getters: {
        // Check if user is authenticated by verifying token exists
        isAuthenticated: (state) => {
            return !!state.token && state.token.length > 0;
        },
        // Get current user info
        currentUser: (state) => state.user,
        // Check if user has specific permission
        hasPermission: (state) => (permission: string) => {
            return state.permissions.some((p: Permission) => p.name === permission);
        },
        // Shipment update request is gated to generalcustomer|vipcustomer by middleware.
        // A companycustomer gets a bare 403 with no `reason` to render, so the entry
        // point has to be hidden client-side instead.
        isCompanyAccount: (state) => state.roleUser.includes('companycustomer'),
    },
    actions: {
        // Create api instance for this store
        getApi(): AxiosInstance {
            const api = createApiInstance();
            if (this.token) {
                api.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
            }
            return api;
        },

        async signIn(data: SignInData) {
            this.isLoading = true;
            try {
                const api: AxiosInstance = this.getApi();
                const response = await api.post<SignInResponse>('/sign-in', {
                    tel: data.phone,
                    password: data.password,
                });

                if (response.data) {
                    const { access_token, refresh_token, authUser, permissionRole, roleUser } = response.data;

                    this.token = access_token;
                    this.refreshToken = refresh_token;
                    this.user = authUser;
                    this.permissions = permissionRole;
                    this.roleUser = Array.isArray(roleUser) ? roleUser : [];

                    // ✅ Save to localStorage
                    localStorage.setItem('token', access_token);
                    localStorage.setItem('refresh_token', refresh_token);
                    localStorage.setItem('user', JSON.stringify(authUser));
                    localStorage.setItem('permissions', JSON.stringify(permissionRole));
                    localStorage.setItem('role_user', JSON.stringify(this.roleUser));

                    // Note: API headers are set automatically via getApi() method
                }
            } catch (error) {
                const axiosError = error as AxiosError;
                throw axiosError;
            } finally {
                this.isLoading = false;
            }
        },

        async logout() {
            this.token = '';
            this.refreshToken = '';
            this.user = null;
            this.permissions = [];
            this.roleUser = [];

            // ✅ Clear storage
            localStorage.removeItem('token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');
            localStorage.removeItem('permissions');
            localStorage.removeItem('role_user');

            // Note: Authorization headers are managed automatically via getApi() method
        },

        // ✅ Restore user data from localStorage on app startup
        loadUser() {
            try {
                const token = localStorage.getItem('token');
                const refreshToken = localStorage.getItem('refresh_token');
                const user = localStorage.getItem('user');
                const permissions = localStorage.getItem('permissions');

                if (token && user) {
                    this.token = token;
                    this.refreshToken = refreshToken || '';
                    this.user = JSON.parse(user) as User;
                    this.permissions = JSON.parse(permissions || '[]') as Permission[];
                    this.roleUser = readStoredArray('role_user');

                    // Note: Token headers are set automatically via getApi() method
                }
            } catch (error) {
                console.error('Failed to load user data from localStorage:', error);
                this.logout(); // Clear corrupted data
            }
        },

        // ✅ Add refresh token action for axios interceptor
        async refreshTokenAction() {
            try {
                if (!this.refreshToken) {
                    this.logout();
                    return false;
                }

                const api: AxiosInstance = this.getApi();
                const response = await api.post<RefreshTokenResponse>('/refresh-token', {
                    refresh_token: this.refreshToken
                });

                if (response.data && response.data.access_token) {
                    const { access_token, refresh_token } = response.data;
                    
                    this.token = access_token;
                    this.refreshToken = refresh_token;
                    
                    localStorage.setItem('token', access_token);
                    localStorage.setItem('refresh_token', refresh_token);
                    
                    // Note: Headers are set automatically via getApi() method
                    
                    return true;
                }
                
                this.logout();
                return false;
            } catch (error) {
                console.error('Token refresh failed:', error);
                this.logout();
                return false;
            }
        },

        // Add method to fetch user profile
        async fetchUser() {
            this.isLoading = true;
            try {
                if (!this.token) {
                    throw new Error('No authentication token available');
                }

                const api: AxiosInstance = this.getApi();
                const response = await api.get<{ user: User }>('/user/profile');
                
                if (response.data && response.data.user) {
                    this.user = response.data.user;
                    localStorage.setItem('user', JSON.stringify(response.data.user));
                }
                
                return response.data;
            } catch (error) {
                console.error('Failed to fetch user profile:', error);
                throw error;
            } finally {
                this.isLoading = false;
            }
        },

        // Add method to update user profile
        async updateProfile(userData: Partial<User>) {
            this.isLoading = true;
            try {
                const api: AxiosInstance = this.getApi();
                const response = await api.put<{ user: User }>('/user/profile', userData);
                
                if (response.data && response.data.user) {
                    this.user = response.data.user;
                    localStorage.setItem('user', JSON.stringify(response.data.user));
                }
                
                return response.data;
            } catch (error) {
                console.error('Failed to update user profile:', error);
                throw error;
            } finally {
                this.isLoading = false;
            }
        },

        // Add loading state management
        setLoading(isLoading: boolean) {
            this.isLoading = isLoading;
        },

        // Location selection methods
        setSelectedProvince(province: { id: number; name: string }) {
            this.selectedProvince = province;
        },

        setSelectedDistrict(district: { id: number; name: string }) {
            this.selectedDistrict = district;
        },

        setSelectedVillage(village: { id: number; name: string }) {
            this.selectedVillage = village;
        },

        clearLocationSelections() {
            this.selectedProvince = null;
            this.selectedDistrict = null;
            this.selectedVillage = null;
        },
    },
});
