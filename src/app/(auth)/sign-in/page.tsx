'use client'
import React, { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import SignInForm from '@/components/authComponents/SignInForm';
import { useAuthStore } from '@/store/auth.store';

const Page = () => {
    const router = useRouter();
    const { isAuthenticated, user } = useAuthStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted && isAuthenticated && user) {
            // If already authenticated, redirect to dashboard
            router.push('/dashboard');
        }
    }, [mounted, isAuthenticated, user, router]);

    // Don't show sign-in form if user is authenticated
    if (mounted && isAuthenticated && user) {
        return (
            <div className="relative p-6 bg-white z-1 sm:p-0">
                <div className="relative flex flex-col justify-center items-center w-full h-screen">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[rgb(var(--primary))] mx-auto"></div>
                        <p className="mt-4 text-[rgb(var(--text-muted))]">Redirecting to dashboard...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative p-6 bg-white z-1 sm:p-0">
            <div className="relative flex flex-col justify-center w-full h-screen lg:flex-row sm:p-0">
                {/* Login form */}
                <Suspense fallback={<div className="flex items-center justify-center w-full h-screen"><div className="text-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[rgb(var(--primary))] mx-auto"></div></div></div>}>
                    <SignInForm />
                </Suspense>
            </div>
        </div>
    );
};

export default Page;