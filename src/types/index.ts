/** Shared TypeScript types for the application. */

export type TaskStatus = 'pending' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface User {
    id: string;
    name: string;
    email: string;
    created_at: string;
}

export interface Task {
    id: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    owner_id: string;
    created_at: string;
}

export interface TaskListResponse {
    tasks: Task[];
    total: number;
}

export interface TokenResponse {
    access_token: string;
    token_type: string;
}

export interface ApiError {
    detail: string;
}

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface TaskCreatePayload {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
}

export interface TaskUpdatePayload {
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
}

export interface UserUpdatePayload {
    name?: string;
    email?: string;
}
