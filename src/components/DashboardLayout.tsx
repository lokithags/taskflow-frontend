/** Dashboard layout with sidebar navigation. */

import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
    LayoutDashboard,
    CheckSquare,
    User,
    LogOut,
    Menu,
    X,
    Zap,
} from 'lucide-react';

const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Tasks', path: '/dashboard/tasks', icon: CheckSquare },
    { label: 'Profile', path: '/dashboard/profile', icon: User },
];

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen flex bg-surface-950">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-surface-900/80 backdrop-blur-xl border-r border-surface-800/50 flex flex-col transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {/* Logo */}
                <div className="p-6 border-b border-surface-800/50">
                    <Link to="/dashboard" className="flex items-center gap-3 group" onClick={() => setSidebarOpen(false)}>
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:shadow-primary-500/40 transition-shadow">
                            <Zap className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-white">TaskFlow</h1>
                            <p className="text-xs text-surface-400">Task Manager</p>
                        </div>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-6 px-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive =
                            item.path === '/dashboard'
                                ? location.pathname === '/dashboard'
                                : location.pathname.startsWith(item.path);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                        ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
                                        : 'text-surface-400 hover:text-surface-100 hover:bg-surface-800/50'
                                    }`}
                            >
                                <Icon className="w-5 h-5" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* User section */}
                <div className="p-4 border-t border-surface-800/50">
                    <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl bg-surface-800/30">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-bold">
                            {user?.name?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-surface-100 truncate">{user?.name}</p>
                            <p className="text-xs text-surface-400 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        id="logout-button"
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-surface-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
                    >
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 flex flex-col min-h-screen">
                {/* Top bar (mobile) */}
                <header className="lg:hidden flex items-center justify-between p-4 border-b border-surface-800/50 bg-surface-900/50 backdrop-blur-xl">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="p-2 rounded-xl hover:bg-surface-800/50 transition-colors"
                        aria-label="Open menu"
                    >
                        <Menu className="w-6 h-6 text-surface-300" />
                    </button>
                    <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-primary-400" />
                        <span className="font-bold text-white">TaskFlow</span>
                    </div>
                    <div className="w-10" /> {/* Spacer */}
                </header>

                {/* Page content */}
                <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
