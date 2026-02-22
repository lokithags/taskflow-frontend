/** Create task form with priority selection. */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { TaskCreatePayload } from '../types';
import { Plus, X } from 'lucide-react';

const createSchema = z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
    description: z.string().max(2000, 'Description too long').optional().default(''),
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
});

type CreateForm = z.infer<typeof createSchema>;

interface CreateTaskFormProps {
    onCreate: (data: TaskCreatePayload) => Promise<void>;
}

export default function CreateTaskForm({ onCreate }: CreateTaskFormProps) {
    const [isOpen, setIsOpen] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm<CreateForm>({
        resolver: zodResolver(createSchema),
        defaultValues: { title: '', description: '', priority: 'medium' },
    });

    const onSubmit = async (data: CreateForm) => {
        await onCreate({
            title: data.title,
            description: data.description || '',
            status: 'pending',
            priority: data.priority,
        });
        reset();
        setIsOpen(false);
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                id="create-task-button"
                className="btn-primary flex items-center gap-2"
            >
                <Plus className="w-5 h-5" />
                New Task
            </button>
        );
    }

    return (
        <div className="glass-card p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Create New Task</h3>
                <button
                    onClick={() => { setIsOpen(false); reset(); }}
                    className="p-2 rounded-lg hover:bg-surface-700/50 text-surface-400 hover:text-surface-200 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                    <label htmlFor="task-title" className="block text-sm font-medium text-surface-300 mb-1.5">Title</label>
                    <input
                        id="task-title"
                        {...register('title')}
                        className={`input-field ${errors.title ? 'input-error' : ''}`}
                        placeholder="What needs to be done?"
                        autoFocus
                    />
                    {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
                </div>

                <div>
                    <label htmlFor="task-description" className="block text-sm font-medium text-surface-300 mb-1.5">Description</label>
                    <textarea
                        id="task-description"
                        {...register('description')}
                        className={`input-field resize-none ${errors.description ? 'input-error' : ''}`}
                        rows={3}
                        placeholder="Add details (optional)"
                    />
                    {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
                </div>

                <div>
                    <label htmlFor="task-priority" className="block text-sm font-medium text-surface-300 mb-1.5">Priority</label>
                    <div className="grid grid-cols-3 gap-2">
                        {(['low', 'medium', 'high'] as const).map((p) => (
                            <label
                                key={p}
                                className="relative flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border cursor-pointer transition-all
                                    has-[:checked]:border-primary-500/50 has-[:checked]:bg-primary-500/10 has-[:checked]:text-primary-300
                                    border-surface-600/50 text-surface-400 hover:border-surface-500/50 hover:text-surface-300"
                            >
                                <input
                                    type="radio"
                                    value={p}
                                    {...register('priority')}
                                    className="absolute opacity-0 w-full h-full cursor-pointer"
                                />
                                <span className="text-sm font-medium capitalize">{p === 'low' ? '🟢 Low' : p === 'medium' ? '🟡 Medium' : '🔴 High'}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="flex gap-3 pt-2">
                    <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        {isSubmitting ? 'Creating...' : 'Create Task'}
                    </button>
                    <button
                        type="button"
                        onClick={() => { setIsOpen(false); reset(); }}
                        className="btn-secondary"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}
