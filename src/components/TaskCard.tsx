/** Task card component with inline editing, clickable status, priority, and drag support. */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Task, TaskPriority, TaskUpdatePayload } from '../types';
import { CheckCircle2, Circle, Edit3, Save, Trash2, X, GripVertical, Flag } from 'lucide-react';

const updateSchema = z.object({
    title: z.string().min(1, 'Title is required').max(200),
    description: z.string().max(2000).optional(),
    priority: z.enum(['low', 'medium', 'high']),
});

type UpdateForm = z.infer<typeof updateSchema>;

const priorityConfig: Record<TaskPriority, { label: string; color: string; bg: string; border: string }> = {
    high: { label: 'High', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
    medium: { label: 'Medium', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    low: { label: 'Low', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
};

interface TaskCardProps {
    task: Task;
    onUpdate: (id: string, data: TaskUpdatePayload) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}

export default function TaskCard({ task, onUpdate, onDelete }: TaskCardProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isTogglingStatus, setIsTogglingStatus] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm<UpdateForm>({
        resolver: zodResolver(updateSchema),
        defaultValues: {
            title: task.title,
            description: task.description,
            priority: task.priority,
        },
    });

    const handleToggleStatus = async () => {
        setIsTogglingStatus(true);
        try {
            await onUpdate(task.id, {
                status: task.status === 'pending' ? 'completed' : 'pending',
            });
        } finally {
            setIsTogglingStatus(false);
        }
    };

    const cyclePriority = async () => {
        const cycle: TaskPriority[] = ['low', 'medium', 'high'];
        const currentIdx = cycle.indexOf(task.priority);
        const nextPriority = cycle[(currentIdx + 1) % cycle.length]!;
        await onUpdate(task.id, { priority: nextPriority });
    };

    const handleSave = async (data: UpdateForm) => {
        await onUpdate(task.id, data);
        setIsEditing(false);
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await onDelete(task.id);
        } finally {
            setIsDeleting(false);
        }
    };

    const createdDate = new Date(task.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });

    const prio = priorityConfig[task.priority] || priorityConfig.medium;

    return (
        <div
            className="glass-card-hover p-4 animate-scale-in group cursor-grab active:cursor-grabbing"
            id={`task-card-${task.id}`}
            draggable
            onDragStart={(e) => {
                e.dataTransfer.setData('taskId', task.id);
                e.dataTransfer.effectAllowed = 'move';
                (e.currentTarget as HTMLElement).style.opacity = '0.5';
            }}
            onDragEnd={(e) => {
                (e.currentTarget as HTMLElement).style.opacity = '1';
            }}
        >
            {isEditing ? (
                <form onSubmit={handleSubmit(handleSave)} className="space-y-3">
                    <input
                        {...register('title')}
                        className="input-field text-sm"
                        placeholder="Task title"
                        autoFocus
                    />
                    {errors.title && <p className="text-red-400 text-xs">{errors.title.message}</p>}
                    <textarea
                        {...register('description')}
                        className="input-field text-sm resize-none"
                        rows={2}
                        placeholder="Description (optional)"
                    />
                    <div>
                        <label className="block text-xs font-medium text-surface-400 mb-1">Priority</label>
                        <select {...register('priority')} className="input-field text-sm py-2">
                            <option value="low">🟢 Low</option>
                            <option value="medium">🟡 Medium</option>
                            <option value="high">🔴 High</option>
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <button type="submit" disabled={isSubmitting} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5">
                            <Save className="w-3.5 h-3.5" />
                            Save
                        </button>
                        <button
                            type="button"
                            onClick={() => { setIsEditing(false); reset(); }}
                            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
                        >
                            <X className="w-3.5 h-3.5" />
                            Cancel
                        </button>
                    </div>
                </form>
            ) : (
                <div className="flex items-start gap-2.5">
                    {/* Drag handle */}
                    <div className="flex-shrink-0 mt-0.5 opacity-0 group-hover:opacity-40 transition-opacity">
                        <GripVertical className="w-4 h-4 text-surface-400" />
                    </div>

                    {/* Status toggle */}
                    <button
                        onClick={handleToggleStatus}
                        disabled={isTogglingStatus}
                        className="flex-shrink-0 mt-0.5 transition-transform hover:scale-125"
                        aria-label="Toggle status"
                        title={`Click to mark as ${task.status === 'pending' ? 'completed' : 'pending'}`}
                    >
                        {task.status === 'completed' ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                            <Circle className="w-5 h-5 text-surface-500 hover:text-primary-400 transition-colors" />
                        )}
                    </button>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <h3
                            className={`text-sm font-medium leading-tight transition-colors ${task.status === 'completed'
                                ? 'text-surface-500 line-through'
                                : 'text-surface-100'
                                }`}
                        >
                            {task.title}
                        </h3>
                        {task.description && (
                            <p className="text-xs text-surface-400 mt-1 line-clamp-2">{task.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                            {/* Clickable priority badge */}
                            <button
                                onClick={cyclePriority}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${prio.bg} ${prio.color} ${prio.border} border hover:brightness-125 transition-all`}
                                title="Click to cycle priority"
                            >
                                <Flag className="w-3 h-3" />
                                {prio.label}
                            </button>
                            <span className="text-xs text-surface-500">{createdDate}</span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button
                            onClick={() => setIsEditing(true)}
                            className="p-1.5 rounded-lg hover:bg-surface-700/50 text-surface-400 hover:text-primary-400 transition-colors"
                            aria-label="Edit task"
                        >
                            <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-surface-400 hover:text-red-400 transition-colors"
                            aria-label="Delete task"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
