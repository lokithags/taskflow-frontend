/** Task API service. */

import apiClient from './client';
import type { Task, TaskCreatePayload, TaskListResponse, TaskUpdatePayload } from '../types';

export const taskApi = {
    list(params?: { search?: string; status?: string }) {
        return apiClient.get<TaskListResponse>('/tasks', { params });
    },

    create(data: TaskCreatePayload) {
        return apiClient.post<Task>('/tasks', data);
    },

    update(taskId: string, data: TaskUpdatePayload) {
        return apiClient.put<Task>(`/tasks/${taskId}`, data);
    },

    delete(taskId: string) {
        return apiClient.delete(`/tasks/${taskId}`);
    },
};
