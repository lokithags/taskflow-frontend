/** Register page with form validation. */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { Eye, EyeOff, UserPlus, Zap } from 'lucide-react';

const registerSchema = z
    .object({
        name: z.string().min(2, 'Name must be at least 2 characters').max(100),
        email: z.string().email('Invalid email address'),
        password: z.string().min(8, 'Password must be at least 8 characters').max(128),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    });

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const { register: registerUser } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [apiError, setApiError] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
        defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
    });

    const onSubmit = async (data: RegisterForm) => {
        setApiError('');
        try {
            await registerUser({
                name: data.name,
                email: data.email,
                password: data.password,
            });
        } catch (err: any) {
            setApiError(err.response?.data?.detail || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left panel — branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-900 via-surface-900 to-surface-950 items-center justify-center p-12 relative overflow-hidden">
                <div className="absolute top-10 -right-20 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-10 -left-20 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl" />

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
                        Start managing tasks<br />
                        <span className="gradient-text">like a pro.</span>
                    </h2>
                    <p className="text-surface-300 text-lg leading-relaxed">
                        Create your account and start organizing your workflow with secure,
                        cloud-backed task management.
                    </p>

                    <div className="mt-12 space-y-4">
                        {[
                            '🔒  Bank-grade encryption for your data',
                            '⚡  Lightning-fast async API',
                            '☁️  Cloud-native MongoDB Atlas storage',
                            '📱  Responsive design for all devices',
                        ].map((feature) => (
                            <div key={feature} className="flex items-center gap-3 text-surface-300">
                                <p className="text-sm">{feature}</p>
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

            {/* Right panel — register form */}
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

                    <h2 className="text-2xl font-bold text-white mb-2">Create your account</h2>
                    <p className="text-surface-400 mb-8">Join TaskFlow and boost your productivity.</p>

                    {apiError && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-slide-down">
                            {apiError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div>
                            <label htmlFor="register-name" className="block text-sm font-medium text-surface-300 mb-1.5">
                                Full Name
                            </label>
                            <input
                                id="register-name"
                                {...register('name')}
                                className={`input-field ${errors.name ? 'input-error' : ''}`}
                                placeholder="John Doe"
                                autoComplete="name"
                            />
                            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
                        </div>

                        <div>
                            <label htmlFor="register-email" className="block text-sm font-medium text-surface-300 mb-1.5">
                                Email
                            </label>
                            <input
                                id="register-email"
                                type="email"
                                {...register('email')}
                                className={`input-field ${errors.email ? 'input-error' : ''}`}
                                placeholder="you@example.com"
                                autoComplete="email"
                            />
                            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
                        </div>

                        <div>
                            <label htmlFor="register-password" className="block text-sm font-medium text-surface-300 mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="register-password"
                                    type={showPassword ? 'text' : 'password'}
                                    {...register('password')}
                                    className={`input-field pr-12 ${errors.password ? 'input-error' : ''}`}
                                    placeholder="Min. 8 characters"
                                    autoComplete="new-password"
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

                        <div>
                            <label htmlFor="register-confirm" className="block text-sm font-medium text-surface-300 mb-1.5">
                                Confirm Password
                            </label>
                            <input
                                id="register-confirm"
                                type="password"
                                {...register('confirmPassword')}
                                className={`input-field ${errors.confirmPassword ? 'input-error' : ''}`}
                                placeholder="Re-enter your password"
                                autoComplete="new-password"
                            />
                            {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword.message}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            id="register-submit"
                            className="btn-primary w-full flex items-center justify-center gap-2 py-3"
                        >
                            <UserPlus className="w-5 h-5" />
                            {isSubmitting ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>

                    <p className="text-center text-surface-400 text-sm mt-8">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
