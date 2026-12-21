import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PanelLeftOpen, Search, X } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { DocsSearch } from "@/components/docs/DocsSearch";
import { DocsSidebar } from "@/components/docs/DocsSidebar";
import { DocsPagination } from "@/components/docs/DocsPagination";
import { TableOfContents } from "@/components/docs/TableOfContents";
import { allDocsItems } from "@/config/docs-nav";

export function DocsLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searching, setSearching] = useState(false);
    const location = useLocation();
    const current = allDocsItems.find((item) => item.href === location.pathname);

    return (
        <div className="min-h-screen bg-surface pt-16">
            <Navbar docs />

            <div className="sticky top-16 z-40 border-b border-white/[0.06] bg-surface/95 backdrop-blur-md lg:hidden">
                {searching ? (
                    <div className="flex h-14 items-center gap-2 px-4 sm:px-6">
                        <div className="flex-1">
                            <DocsSearch autoFocus onDone={() => setSearching(false)} />
                        </div>
                        <button
                            type="button"
                            onClick={() => setSearching(false)}
                            aria-label="Close search"
                            className="flex h-10 w-10 items-center justify-center rounded-xl text-white/60 hover:bg-white/[0.05] hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                ) : (
                    <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
                        <button type="button" onClick={() => setSidebarOpen(true)} className="flex min-w-0 items-center gap-2.5 text-[15px] text-white/60 hover:text-white">
                            <PanelLeftOpen className="h-5 w-5 shrink-0" />
                            <span className="truncate">
                                <span className="text-white/40">Docs</span>
                                {current && current.href !== "/docs" && <span className="text-white/85"> / {current.title}</span>}
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setSearching(true)}
                            aria-label="Search the docs"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white/60 hover:bg-white/[0.05] hover:text-white"
                        >
                            <Search className="h-5 w-5" />
                        </button>
                    </div>
                )}
            </div>

            <div className="mx-auto flex max-w-[1440px] gap-10 px-4 sm:px-6 lg:px-8 xl:gap-14">
                <DocsSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

                <main className="min-w-0 flex-1 px-2 pb-24 pt-10 sm:px-4 lg:px-0 lg:pt-14">
                    <div className="mx-auto max-w-[780px]">
                        <Outlet />
                        <DocsPagination />
                    </div>
                </main>

                <aside className="no-scrollbar sticky top-16 hidden h-[calc(100vh-4rem)] w-56 shrink-0 overflow-y-auto pb-12 pt-14 xl:block">
                    <TableOfContents key={location.pathname} />
                </aside>
            </div>
        </div>
    );
}
