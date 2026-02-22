/** Tasks page — Kanban board with drag-and-drop between status columns. */

import { useState, type DragEvent } from 'react';
import { useTasks } from '../hooks/useTasks';
import TaskCard from '../components/TaskCard';
import CreateTaskForm from '../components/CreateTaskForm';
import type { Task } from '../types';
import {
    ListChecks, Loader2, Search, AlertCircle,
    Clock, CheckCircle2, LayoutGrid, List,
} from 'lucide-react';

type ViewMode = 'board' | 'list';

export default function TasksPage() {
    const {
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
    } = useTasks();

    const [viewMode, setViewMode] = useState<ViewMode>('board');
    const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

    const pendingTasks = tasks.filter((t) => t.status === 'pending');
    const completedTasks = tasks.filter((t) => t.status === 'completed');

    // Sort by priority within each column: high → medium → low
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    const sortByPriority = (a: Task, b: Task) =>
        (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1);

    const sortedPending = [...pendingTasks].sort(sortByPriority);
    const sortedCompleted = [...completedTasks].sort(sortByPriority);

    // Drag-and-drop handlers
    const handleDragOver = (e: DragEvent, column: string) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOverColumn(column);
    };

    const handleDragLeave = () => {
        setDragOverColumn(null);
    };

    const handleDrop = async (e: DragEvent, newStatus: 'pending' | 'completed') => {
        e.preventDefault();
        setDragOverColumn(null);
        const taskId = e.dataTransfer.getData('taskId');
        if (!taskId) return;

        const task = tasks.find((t) => t.id === taskId);
        if (task && task.status !== newStatus) {
            await updateTask(taskId, { status: newStatus });
        }
    };

    const renderColumn = (
        title: string,
        icon: React.ReactNode,
        columnTasks: Task[],
        status: 'pending' | 'completed',
        accentColor: string,
    ) => (
        <div
            className={`flex-1 min-w-[320px] flex flex-col rounded-2xl transition-all duration-200 ${dragOverColumn === status
                ? `ring-2 ring-${accentColor}-500/50 bg-${accentColor}-500/5`
                : 'bg-surface-900/30'
                }`}
            onDragOver={(e) => handleDragOver(e, status)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, status)}
        >
            {/* Column header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-800/50">
                <div className={`p-2 rounded-lg bg-${accentColor}-500/10`}>
                    {icon}
                </div>
                <div className="flex-1">
                    <h3 className="text-sm font-semibold text-surface-100">{title}</h3>
                    <p className="text-xs text-surface-400">{columnTasks.length} tasks</p>
                </div>
                <span className={`flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold bg-${accentColor}-500/10 text-${accentColor}-400`}>
                    {columnTasks.length}
                </span>
            </div>

            {/* Column body */}
            <div className="flex-1 p-3 space-y-2 overflow-y-auto max-h-[calc(100vh-320px)] min-h-[200px]">
                {columnTasks.length > 0 ? (
                    columnTasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onUpdate={updateTask}
                            onDelete={deleteTask}
                        />
                    ))
                ) : (
                    <div className={`flex flex-col items-center justify-center py-12 rounded-xl border-2 border-dashed transition-colors ${dragOverColumn === status
                        ? `border-${accentColor}-500/40 bg-${accentColor}-500/5`
                        : 'border-surface-700/30'
                        }`}>
                        <ListChecks className="w-8 h-8 text-surface-600 mb-2" />
                        <p className="text-surface-500 text-sm">
                            {search || statusFilter ? 'No matching tasks' : 'Drop tasks here'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Tasks</h1>
                    <p className="text-surface-400 text-sm mt-1">
                        {total} {total === 1 ? 'task' : 'tasks'} total · Drag cards between columns to change status
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {/* View toggle */}
                    <div className="flex items-center bg-surface-800/50 rounded-xl border border-surface-700/50 p-1">
                        <button
                            onClick={() => setViewMode('board')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'board'
                                ? 'bg-primary-500/20 text-primary-400'
                                : 'text-surface-400 hover:text-surface-200'
                                }`}
                            title="Board view"
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'list'
                                ? 'bg-primary-500/20 text-primary-400'
                                : 'text-surface-400 hover:text-surface-200'
                                }`}
                            title="List view"
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                    <CreateTaskForm onCreate={createTask} />
                </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search tasks..."
                        id="task-search"
                        className="input-field pl-12"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    id="task-status-filter"
                    className="input-field w-full sm:w-48 cursor-pointer"
                >
                    <option value="">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                </select>
            </div>

            {/* Error */}
            {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 animate-slide-down">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <p className="text-red-400 text-sm">{error}</p>
                </div>
            )}

            {/* Content */}
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-4">
                    <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
                    <p className="text-surface-400 text-sm">Loading tasks...</p>
                </div>
            ) : viewMode === 'board' ? (
                /* ─── KANBAN BOARD VIEW ─── */
                <div className="flex gap-4 overflow-x-auto pb-4">
                    {renderColumn(
                        'Pending',
                        <Clock className="w-5 h-5 text-amber-400" />,
                        sortedPending,
                        'pending',
                        'amber',
                    )}
                    {renderColumn(
                        'Completed',
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
                        sortedCompleted,
                        'completed',
                        'emerald',
                    )}
                </div>
            ) : (
                /* ─── LIST VIEW ─── */
                tasks.length > 0 ? (
                    <div className="grid gap-3">
                        {[...tasks].sort(sortByPriority).map((task) => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                onUpdate={updateTask}
                                onDelete={deleteTask}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 animate-fade-in">
                        <div className="inline-flex p-4 rounded-2xl bg-surface-800/30 mb-4">
                            <ListChecks className="w-12 h-12 text-surface-600" />
                        </div>
                        <h3 className="text-lg font-medium text-surface-300 mb-2">
                            {search || statusFilter ? 'No matching tasks' : 'No tasks yet'}
                        </h3>
                        <p className="text-surface-500 text-sm max-w-sm mx-auto">
                            {search || statusFilter
                                ? 'Try adjusting your search or filter.'
                                : 'Get started by creating your first task using the button above.'}
                        </p>
                    </div>
                )
            )}
        </div>
    );
}
