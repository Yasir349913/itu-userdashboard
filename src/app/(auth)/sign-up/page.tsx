'use client'
import React from 'react';
import SingUpForm from '@/components/authComponents/SingUpForm';

const Page = () => {
    return (
        <div className="relative p-6 bg-white z-1 sm:p-0">
            <div className="relative flex flex-col justify-center w-full h-screen lg:flex-row sm:p-0">
                {/* Login form */}
                <SingUpForm />
            </div>
        </div>
    );
};

export default Page;