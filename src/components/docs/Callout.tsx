import { Info, AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

type CalloutType = "info" | "warning" | "success";

interface CalloutProps {
    type?: CalloutType;
    title?: string;
    children: React.ReactNode;
    className?: string;
}

const config = {
    info: {
        icon: Info,
        class: "callout-info",
        iconClass: "text-white/60",
    },
    warning: {
        icon: AlertTriangle,
        class: "callout-warning",
        iconClass: "text-amber-400",
    },
    success: {
        icon: CheckCircle2,
        class: "callout-success",
        iconClass: "text-primary",
    },
};

export function Callout({ type = "info", title, children, className }: CalloutProps) {
    const { icon: Icon, class: typeClass, iconClass } = config[type];

    return (
        <div className={cn("callout flex gap-4", typeClass, className)}>
            <div className="mt-0.5 shrink-0">
                <Icon className={cn("h-5 w-5", iconClass)} />
            </div>
            <div className="space-y-1 min-w-0">
                {title && (
                    <div className="mb-1 font-semibold text-white">
                        {title}
                    </div>
                )}
                <div className="text-base leading-relaxed text-white/75 [&_p]:mb-2 [&_p:last-child]:mb-0">
                    {children}
                </div>
            </div>
        </div>
    );
}
