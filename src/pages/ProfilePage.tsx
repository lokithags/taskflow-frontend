/** Profile page with editable fields and account info. */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { userApi } from '../api/users';
import { Save, User, Mail, Calendar, Shield, Edit3 } from 'lucide-react';

const profileSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Invalid email address'),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function ProfilePage() {
    const { user, refreshUser } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [apiError, setApiError] = useState('');
    const [success, setSuccess] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm<ProfileForm>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            name: user?.name || '',
            email: user?.email || '',
        },
    });

    const onSubmit = async (data: ProfileForm) => {
        setApiError('');
        setSuccess('');
        try {
            await userApi.updateProfile(data);
            await refreshUser();
            setSuccess('Profile updated successfully.');
            setIsEditing(false);
        } catch (err: any) {
            setApiError(err.response?.data?.detail || 'Failed to update profile.');
        }
    };

    const memberSince = user?.created_at
        ? new Date(user.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        })
        : 'N/A';

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Profile</h1>
                <p className="text-surface-400 text-sm mt-1">Manage your account information.</p>
            </div>

            {/* Avatar card */}
            <div className="glass-card p-8 text-center">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-400 via-primary-500 to-primary-700 flex items-center justify-center text-white text-3xl font-bold mx-auto shadow-2xl shadow-primary-500/20">
                    {user?.name?.charAt(0).toUpperCase() || '?'}
                </div>
                <h2 className="text-xl font-bold text-white mt-4">{user?.name}</h2>
                <p className="text-surface-400 text-sm">{user?.email}</p>
            </div>

            {/* Messages */}
            {apiError && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-slide-down">
                    {apiError}
                </div>
            )}
            {success && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm animate-slide-down">
                    {success}
                </div>
            )}

            {/* Profile details / edit form */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-white">Account Details</h3>
                    {!isEditing && (
                        <button
                            onClick={() => setIsEditing(true)}
                            id="edit-profile-button"
                            className="btn-secondary text-sm py-2 px-4 flex items-center gap-2"
                        >
                            <Edit3 className="w-4 h-4" />
                            Edit
                        </button>
                    )}
                </div>

                {isEditing ? (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div>
                            <label htmlFor="profile-name" className="block text-sm font-medium text-surface-300 mb-1.5">
                                Full Name
                            </label>
                            <input
                                id="profile-name"
                                {...register('name')}
                                className={`input-field ${errors.name ? 'input-error' : ''}`}
                            />
                            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
                        </div>
                        <div>
                            <label htmlFor="profile-email" className="block text-sm font-medium text-surface-300 mb-1.5">
                                Email
                            </label>
                            <input
                                id="profile-email"
                                type="email"
                                {...register('email')}
                                className={`input-field ${errors.email ? 'input-error' : ''}`}
                            />
                            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
                                <Save className="w-4 h-4" />
                                {isSubmitting ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsEditing(false);
                                    reset();
                                    setApiError('');
                                }}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-800/30">
                            <User className="w-5 h-5 text-primary-400" />
                            <div>
                                <p className="text-xs text-surface-400">Name</p>
                                <p className="text-sm font-medium text-surface-100">{user?.name}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-800/30">
                            <Mail className="w-5 h-5 text-primary-400" />
                            <div>
                                <p className="text-xs text-surface-400">Email</p>
                                <p className="text-sm font-medium text-surface-100">{user?.email}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-800/30">
                            <Calendar className="w-5 h-5 text-primary-400" />
                            <div>
                                <p className="text-xs text-surface-400">Member Since</p>
                                <p className="text-sm font-medium text-surface-100">{memberSince}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Security section */}
            <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                    <Shield className="w-5 h-5 text-primary-400" />
                    <h3 className="text-lg font-semibold text-white">Security</h3>
                </div>
                <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-surface-800/30">
                        <div>
                            <p className="text-sm font-medium text-surface-100">Password</p>
                            <p className="text-xs text-surface-400">Encrypted with bcrypt</p>
                        </div>
                        <span className="badge-completed">Active</span>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-surface-800/30">
                        <div>
                            <p className="text-sm font-medium text-surface-100">JWT Authentication</p>
                            <p className="text-xs text-surface-400">Session-based token with expiration</p>
                        </div>
                        <span className="badge-completed">Enabled</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
