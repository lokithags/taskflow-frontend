/** Dashboard home page with stats overview. */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { taskApi } from '../api/tasks';
import type { Task } from '../types';
import {
    CheckCircle2,
    Clock,
    ListChecks,
    ArrowRight,
    Sparkles,
} from 'lucide-react';

export default function DashboardHome() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const { data } = await taskApi.list();
                setTasks(data.tasks);
            } catch {
                /* fail silently */
            } finally {
                setIsLoading(false);
            }
        };
        fetchTasks();
    }, []);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
    const pendingTasks = tasks.filter((t) => t.status === 'pending').length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const recentTasks = tasks.slice(0, 5);

    const greeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    const stats = [
        {
            label: 'Total Tasks',
            value: totalTasks,
            icon: ListChecks,
            color: 'from-primary-500 to-primary-600',
            bgColor: 'bg-primary-500/10',
            textColor: 'text-primary-400',
        },
        {
            label: 'Completed',
            value: completedTasks,
            icon: CheckCircle2,
            color: 'from-emerald-500 to-emerald-600',
            bgColor: 'bg-emerald-500/10',
            textColor: 'text-emerald-400',
        },
        {
            label: 'Pending',
            value: pendingTasks,
            icon: Clock,
            color: 'from-amber-500 to-amber-600',
            bgColor: 'bg-amber-500/10',
            textColor: 'text-amber-400',
        },
    ];

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                        {greeting()}, {user?.name?.split(' ')[0]}
                        <Sparkles className="w-6 h-6 text-amber-400" />
                    </h1>
                    <p className="text-surface-400 mt-1">Here's an overview of your tasks.</p>
                </div>
                <Link to="/dashboard/tasks" className="btn-primary flex items-center gap-2 self-start">
                    Go to Tasks
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                {stats.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={stat.label}
                            className="glass-card-hover p-6 animate-slide-up"
                            style={{ animationDelay: `${i * 100}ms` }}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                                    <Icon className={`w-6 h-6 ${stat.textColor}`} />
                                </div>
                            </div>
                            <p className="text-3xl font-bold text-white">{isLoading ? '—' : stat.value}</p>
                            <p className="text-surface-400 text-sm mt-1">{stat.label}</p>
                        </div>
                    );
                })}
            </div>

            {/* Progress bar */}
            <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-surface-300">Completion Rate</h3>
                    <span className="text-2xl font-bold gradient-text">{completionRate}%</span>
                </div>
                <div className="w-full h-3 bg-surface-700/50 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-primary-500 to-emerald-500 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${completionRate}%` }}
                    />
                </div>
                <p className="text-xs text-surface-400 mt-2">
                    {completedTasks} of {totalTasks} tasks completed
                </p>
            </div>

            {/* Recent tasks */}
            <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '400ms' }}>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Recent Tasks</h3>
                    <Link to="/dashboard/tasks" className="text-primary-400 hover:text-primary-300 text-sm transition-colors">
                        View all →
                    </Link>
                </div>

                {isLoading ? (
                    <div className="space-y-3">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="h-14 bg-surface-700/30 rounded-xl animate-pulse" />
                        ))}
                    </div>
                ) : recentTasks.length > 0 ? (
                    <div className="space-y-2">
                        {recentTasks.map((task) => (
                            <div
                                key={task.id}
                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-700/30 transition-colors"
                            >
                                {task.status === 'completed' ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                                ) : (
                                    <Clock className="w-5 h-5 text-amber-400 flex-shrink-0" />
                                )}
                                <span
                                    className={`text-sm flex-1 ${task.status === 'completed' ? 'text-surface-500 line-through' : 'text-surface-200'
                                        }`}
                                >
                                    {task.title}
                                </span>
                                <span className={task.status === 'completed' ? 'badge-completed' : 'badge-pending'}>
                                    {task.status}
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <ListChecks className="w-12 h-12 text-surface-600 mx-auto mb-3" />
                        <p className="text-surface-400 text-sm">No tasks yet. Create your first task!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
