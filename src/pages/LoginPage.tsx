/** Login page with form validation. */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { Eye, EyeOff, LogIn, Zap } from 'lucide-react';

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
    const { login } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [apiError, setApiError] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: '', password: '' },
    });

    const onSubmit = async (data: LoginForm) => {
        setApiError('');
        try {
            await login(data);
        } catch (err: any) {
            setApiError(err.response?.data?.detail || 'Login failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left panel — branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-900 via-surface-900 to-surface-950 items-center justify-center p-12 relative overflow-hidden">
                {/* Background decoration */}
                <div className="absolute top-20 -left-20 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-20 -right-20 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl" />

                <div className="relative z-10 max-w-lg">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-2xl shadow-primary-500/30">
                            <Zap className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white">TaskFlow</h1>
                            <p className="text-primary-300 text-sm">Smart Task Management</p>
                        </div>
                    </div>
                    <h2 className="text-4xl font-bold text-white leading-tight mb-6">
                        Organize your work,<br />
                        <span className="gradient-text">achieve your goals.</span>
                    </h2>
                    <p className="text-surface-300 text-lg leading-relaxed">
                        A production-ready task manager built with modern technologies.
                        Secure, fast, and beautifully crafted.
                    </p>

                    <div className="mt-12 grid grid-cols-3 gap-6">
                        {[
                            { label: 'Secure Auth', value: 'JWT + bcrypt' },
                            { label: 'Real-time', value: 'Fast API' },
                            { label: 'Cloud DB', value: 'MongoDB Atlas' },
                        ].map((stat) => (
                            <div key={stat.label} className="glass-card p-4 text-center">
                                <p className="text-primary-400 font-semibold text-sm">{stat.value}</p>
                                <p className="text-surface-400 text-xs mt-1">{stat.label}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-surface-700/30">
                        <p className="text-surface-400 text-sm text-center">
                            Built & Deployed by{' '}
                            <span className="gradient-text font-semibold">Lokitha GS</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Right panel — login form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-surface-950">
                <div className="w-full max-w-md animate-fade-in">
                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-10">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/20">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white">TaskFlow</h1>
                            <p className="text-primary-300 text-xs">Smart Task Management</p>
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold text-white mb-2">Welcome back</h2>
                    <p className="text-surface-400 mb-8">Sign in to continue to your dashboard.</p>

                    {apiError && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-slide-down">
                            {apiError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div>
                            <label htmlFor="login-email" className="block text-sm font-medium text-surface-300 mb-1.5">
                                Email
                            </label>
                            <input
                                id="login-email"
                                type="email"
                                {...register('email')}
                                className={`input-field ${errors.email ? 'input-error' : ''}`}
                                placeholder="you@example.com"
                                autoComplete="email"
                            />
                            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
                        </div>

                        <div>
                            <label htmlFor="login-password" className="block text-sm font-medium text-surface-300 mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    {...register('password')}
                                    className={`input-field pr-12 ${errors.password ? 'input-error' : ''}`}
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200 transition-colors"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            id="login-submit"
                            className="btn-primary w-full flex items-center justify-center gap-2 py-3"
                        >
                            <LogIn className="w-5 h-5" />
                            {isSubmitting ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <p className="text-center text-surface-400 text-sm mt-8">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                            Create one
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
