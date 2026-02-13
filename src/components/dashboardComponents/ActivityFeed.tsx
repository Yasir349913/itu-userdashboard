import { memo } from "react";

interface ActivityItem {
    label: string;
    time: string;
    icon: string;
}

interface ActivityFeedProps {
    items: ActivityItem[];
}

const ActivityFeed = memo(function ActivityFeed({ items }: ActivityFeedProps) {
    return (
        <div className="bg-white rounded-2xl p-5 border border-snow-soft shadow-sm flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-mono tracking-widest text-primary">
                    RECENT ACTIVITY
                </p>
                <button className="text-xs text-primary hover:text-primary-dark transition-colors font-medium">
                    See all
                </button>
            </div>

            {/* Items */}
            <div className="flex flex-col divide-y divide-snow">
                {items.map((item, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-3 py-2.5 px-1.5 rounded-xl hover:bg-snow transition-colors cursor-default"
                    >
                        <div className="w-8 h-8 rounded-xl bg-snow flex items-center justify-center text-sm shrink-0">
                            {item.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm text-primary-navy truncate">{item.label}</p>
                            <p className="text-[10px] font-mono text-primary-soft mt-0.5">
                                {item.time}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
});

export default ActivityFeed;