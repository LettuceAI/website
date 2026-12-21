import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export function More({ to, children }: { to: string; children: ReactNode }) {
    return (
        <Link to={to} className="group inline-flex items-center gap-0.5 text-[15px] font-semibold text-white/85 transition-colors hover:text-white">
            {children}
            <ChevronRight strokeWidth={2.75} className="mt-px h-4 w-4 text-white/45 transition group-hover:translate-x-0.5 group-hover:text-white" />
        </Link>
    );
}
