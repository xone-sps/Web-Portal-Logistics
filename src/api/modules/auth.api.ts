/**
 * Authentication API Module
 */

import { api } from '@/plugins/axios';
import type { UserProfile } from '@/types/UserProfile';
import type { AxiosError } from 'axios';

export interface ChangePasswordData {
  phone: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  authUser: UserProfile;
  permissionRole: any[];
}

export const authApi = {
  /**
   * Change user password
   */
  changePassword: async (data: ChangePasswordData): Promise<LoginResponse> => {
    try {
      const response = await api.post<LoginResponse>('/change-password', {
        tel: data.phone,
        password: data.password,
      });

      if (response.data) {
        const { access_token, refresh_token, authUser, permissionRole } = response.data;

        // Save to localStorage
        localStorage.setItem('token', access_token);
        localStorage.setItem('refresh_token', refresh_token);
        localStorage.setItem('user', JSON.stringify(authUser));
        localStorage.setItem('permissions', JSON.stringify(permissionRole));

        // Set api header
        api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      }

      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.error('Failed to change password:', axiosError.message);
      throw axiosError;
    }
  }
};
