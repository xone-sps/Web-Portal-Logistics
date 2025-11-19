/**
 * User Profile API Module
 */

import { api } from '@/plugins/axios';
import type { UserProfile } from '@/types/UserProfile';
import dayjs from 'dayjs';
import type { AxiosError } from 'axios';

export const userApi = {
  /**
   * Fetch user profile data
   */
  getProfile: async (): Promise<UserProfile> => {
    try {
      const response = await api.get<UserProfile>('/user-info');
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.error('Failed to fetch user profile:', axiosError.message);
      throw axiosError;
    }
  },

  /**
   * Update user profile
   */
  updateProfile: async (userInfo: Partial<UserProfile>): Promise<void> => {
    const url = '/edit-profile';

    // Prepare the form data
    const formData = new FormData();
    formData.append('_method', 'PUT'); // Laravel-specific method override
    formData.append('name', userInfo.name || '');
    formData.append('surname', userInfo.surname || '');
    formData.append('dob', userInfo.dob ? dayjs(userInfo.dob).format('YYYY-MM-DD') : '');
    formData.append('gender', userInfo.gender || '');
    formData.append('province_id', userInfo.province_id?.toString() || '');
    formData.append('district_id', userInfo.district_id?.toString() || '');
    formData.append('village_id', userInfo.village_id?.toString() || '');

    // Add the profile picture if provided
    if (userInfo.profile_picture_path) {
      formData.append('profile_picture', userInfo.profile_picture_path as File);
    }

    try {
      await api.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    } catch (error) {
      const axiosError = error as AxiosError;
      console.error('Failed to update user info:', axiosError.message);
      throw axiosError;
    }
  }
};
