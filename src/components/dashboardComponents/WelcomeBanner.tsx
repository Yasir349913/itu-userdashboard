import { memo, useMemo } from "react";
import { getImageUrl } from "@/lib/utils";

interface WelcomeBannerProps {
    name: string;
    avatar?: string | null;
}

const WelcomeBanner = memo(function WelcomeBanner({ name, avatar }: WelcomeBannerProps) {
    const firstName = useMemo(() => name.split(" ")[0], [name]);

    return (
        <div className="rounded-2xl px-6 py-5 flex items-center justify-between gap-4 bg-gradient-to-br from-primary-navy via-primary-dark to-primary">
            {/* Left */}
            <div className="flex items-center gap-4">
                {avatar ? (
                    <img
                        src={getImageUrl(avatar) || ''}
                        alt={name}
                        width={48}
                        height={48}
                        className="w-12 h-12 rounded-full object-cover border-2 border-white/20"
                        onError={(e) => {
                            // Fallback to initials if image fails to load
                            e.currentTarget.style.display = 'none';
                        }}
                    />
                ) : (
                    <div className="w-12 h-12 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center text-white font-bold text-lg">
                        {name.charAt(0).toUpperCase()}
                    </div>
                )}

                <div>
                    <p className="text-[10px] font-mono tracking-widest text-primary-soft mb-1">
                        WELCOME BACK
                    </p>
                    <h2 className="text-xl font-semibold text-white leading-snug">
                        Good morning, {firstName} 👋
                    </h2>
                </div>
            </div>

            {/* CTA */}
            <button className="shrink-0 px-4 py-2 rounded-xl bg-primary-light text-primary-navy text-sm font-semibold hover:opacity-90 transition-opacity">
                View Activity →
            </button>
        </div>
    );
});

export default WelcomeBanner;