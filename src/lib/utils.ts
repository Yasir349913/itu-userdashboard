import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: any) {
    return twMerge(clsx(inputs));
}

/**
 * Get the full URL for a profile image
 * @param imagePath - The image path from the backend (can be relative or absolute)
 * @returns Full URL to the image
 */
export function getImageUrl(imagePath?: string | null): string | undefined {
    if (!imagePath) return undefined;

    // If it's already a full URL, return it as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        return imagePath;
    }

    // Otherwise, prepend the backend base URL (without /api/v1/)
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

    // Remove leading slash if present to avoid double slashes
    const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;

    return `${baseUrl}${cleanPath}`;
}
