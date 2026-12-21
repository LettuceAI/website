import { Link, useLocation } from "react-router-dom";
import { allDocsItems } from "@/config/docs-nav";
import { cn } from "@/lib/utils";

export function DocsPagination() {
    const location = useLocation();
    const index = allDocsItems.findIndex((item) => item.href === location.pathname);
    if (index === -1) return null;

    const prev = index > 0 ? allDocsItems[index - 1] : null;
    const next = index < allDocsItems.length - 1 ? allDocsItems[index + 1] : null;

    return (
        <nav className="mt-20 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
                { item: prev, label: "Previous" },
                { item: next, label: "Next" },
            ].map(({ item, label }) =>
                item ? (
                    <Link
                        key={label}
                        to={item.href}
                        className={cn(
                            "rounded-lg bg-surface-card p-6 transition-colors hover:bg-surface-hover",
                            label === "Next" && "sm:text-right",
                        )}
                    >
                        <span className="text-[15px] text-white/55">{label}</span>
                        <span className="mt-1 block text-lg font-semibold text-white">{item.title}</span>
                    </Link>
                ) : (
                    <div key={label} className="hidden sm:block" />
                ),
            )}
        </nav>
    );
}
