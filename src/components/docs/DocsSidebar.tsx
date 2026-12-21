import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import { docsNav } from "@/config/docs-nav";
import { DocsSearch } from "./DocsSearch";
import { cn } from "@/lib/utils";

interface DocsSidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

function Sections({ onNavigate }: { onNavigate?: () => void }) {
    return (
        <div className="space-y-7">
            {docsNav.map((section) => (
                <div key={section.title}>
                    <p className="mb-1.5 px-3 text-[15px] font-semibold text-white">{section.title}</p>
                    <ul>
                        {section.items.map((item) => (
                            <li key={item.href}>
                                <NavLink
                                    to={item.href}
                                    end={item.href === "/docs"}
                                    onClick={onNavigate}
                                    className={({ isActive }) =>
                                        cn(
                                            "block rounded-lg px-3 py-[7px] text-[15px] leading-snug transition-colors",
                                            isActive ? "bg-surface-hover font-medium text-white" : "text-white/60 hover:text-white",
                                        )
                                    }
                                >
                                    {item.title}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

export function DocsSidebar({ isOpen, onClose }: DocsSidebarProps) {
    useEffect(() => {
        if (!isOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, [isOpen]);

    return (
        <>
            <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 flex-col lg:flex">
                <div className="pb-4 pt-10">
                    <DocsSearch />
                </div>
                <div className="no-scrollbar -mx-1 flex-1 overflow-y-auto px-1 pb-12 pt-2">
                    <Sections />
                </div>
            </aside>

            <div className={cn("fixed inset-0 z-[60] lg:hidden", isOpen ? "pointer-events-auto" : "pointer-events-none")}>
                <div className={cn("absolute inset-0 bg-black/70 transition-opacity duration-300", isOpen ? "opacity-100" : "opacity-0")} onClick={onClose} />
                <aside
                    className={cn(
                        "no-scrollbar absolute inset-y-0 left-0 w-[86%] max-w-80 overflow-y-auto border-r border-white/[0.08] bg-surface px-3 pb-10 transition-transform duration-300",
                        isOpen ? "translate-x-0" : "-translate-x-full",
                    )}
                >
                    <div className="sticky top-0 z-10 -mx-3 mb-4 flex h-16 items-center justify-between border-b border-white/[0.06] bg-surface px-6">
                        <span className="text-[17px] font-semibold text-white">Contents</span>
                        <button type="button" onClick={onClose} aria-label="Close the contents" className="-mr-2 flex h-10 w-10 items-center justify-center rounded-xl text-white/60 hover:bg-white/[0.05] hover:text-white">
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                    <Sections onNavigate={onClose} />
                </aside>
            </div>
        </>
    );
}
