/** User API service. */

import apiClient from './client';
import type { User, UserUpdatePayload } from '../types';

export const userApi = {
    getProfile() {
        return apiClient.get<User>('/users/me');
    },

    updateProfile(data: UserUpdatePayload) {
        return apiClient.put<User>('/users/me', data);
    },
};
