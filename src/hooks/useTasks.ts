/** Custom hook for task CRUD operations with state management. */

import { useCallback, useEffect, useState } from 'react';
import { taskApi } from '../api/tasks';
import type { Task, TaskCreatePayload, TaskUpdatePayload } from '../types';

interface UseTasksReturn {
    tasks: Task[];
    total: number;
    isLoading: boolean;
    error: string | null;
    search: string;
    statusFilter: string;
    setSearch: (search: string) => void;
    setStatusFilter: (status: string) => void;
    createTask: (data: TaskCreatePayload) => Promise<void>;
    updateTask: (id: string, data: TaskUpdatePayload) => Promise<void>;
    deleteTask: (id: string) => Promise<void>;
    refresh: () => Promise<void>;
}

export function useTasks(): UseTasksReturn {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const fetchTasks = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const params: Record<string, string> = {};
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;

            const { data } = await taskApi.list(params);
            setTasks(data.tasks);
            setTotal(data.total);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to fetch tasks.');
        } finally {
            setIsLoading(false);
        }
    }, [search, statusFilter]);

    useEffect(() => {
        const debounce = setTimeout(fetchTasks, 300);
        return () => clearTimeout(debounce);
    }, [fetchTasks]);

    const createTask = async (data: TaskCreatePayload) => {
        await taskApi.create(data);
        await fetchTasks();
    };

    const updateTask = async (id: string, data: TaskUpdatePayload) => {
        await taskApi.update(id, data);
        await fetchTasks();
    };

    const deleteTask = async (id: string) => {
        await taskApi.delete(id);
        await fetchTasks();
    };

    return {
        tasks,
        total,
        isLoading,
        error,
        search,
        statusFilter,
        setSearch,
        setStatusFilter,
        createTask,
        updateTask,
        deleteTask,
        refresh: fetchTasks,
    };
}
