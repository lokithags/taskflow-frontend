/** Auth API service. */

import apiClient from './client';
import type { LoginPayload, RegisterPayload, TokenResponse } from '../types';

export const authApi = {
    register(data: RegisterPayload) {
        return apiClient.post<TokenResponse>('/auth/register', data);
    },

    login(data: LoginPayload) {
        return apiClient.post<TokenResponse>('/auth/login', data);
    },
};
