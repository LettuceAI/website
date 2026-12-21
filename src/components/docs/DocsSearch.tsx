import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { searchDocs } from "@/lib/docs-search";
import { cn } from "@/lib/utils";

export function DocsSearch({ autoFocus = false, onDone }: { autoFocus?: boolean; onDone?: () => void }) {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();

    const results = useMemo(() => searchDocs(query), [query]);

    const handleSelect = (href: string) => {
        navigate(href);
        setQuery("");
        setIsOpen(false);
        setActiveIndex(0);
        onDone?.();

        const hash = href.split("#")[1];
        if (hash) {
            window.setTimeout(() => {
                document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
            }, 120);
        }
    };

    useEffect(() => {
        if (autoFocus) inputRef.current?.focus();
    }, [autoFocus]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "k") {
                event.preventDefault();
                inputRef.current?.focus();
            }
            if (event.key === "Escape") {
                setIsOpen(false);
                onDone?.();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onDone]);

    useEffect(() => {
        setActiveIndex(0);
    }, [query]);

    const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (!isOpen || results.length === 0) return;
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActiveIndex((index) => (index + 1) % results.length);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex((index) => (index - 1 + results.length) % results.length);
        } else if (event.key === "Enter") {
            event.preventDefault();
            handleSelect(results[activeIndex]?.targetHref ?? results[0].targetHref);
        }
    };

    return (
        <div className="relative w-full">
            <div className="group relative">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35 transition-colors group-focus-within:text-white/70" />
                <input
                    ref={inputRef}
                    type="text"
                    placeholder="Search the docs"
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleSearchKeyDown}
                    className="h-11 w-full rounded-lg bg-surface-card pl-10 pr-16 text-[15px] text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-white/30"
                    role="combobox"
                    aria-expanded={isOpen && query.trim().length > 0}
                    aria-controls="docs-search-results"
                    aria-autocomplete="list"
                />
                <kbd className="absolute right-3 top-1/2 hidden -translate-y-1/2 items-center rounded-md bg-surface-hover px-1.5 py-0.5 text-xs text-white/55 lg:inline-flex">
                    Ctrl K
                </kbd>
            </div>

            {isOpen && query.trim() && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute left-0 top-full z-50 mt-2 w-[min(32rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-surface-el shadow-2xl">
                        {results.length > 0 ? (
                            <ul id="docs-search-results" className="max-h-[70vh] overflow-y-auto p-1.5" role="listbox">
                                {results.map((item, index) => (
                                    <li key={item.href}>
                                        <button
                                            onClick={() => handleSelect(item.targetHref)}
                                            onMouseEnter={() => setActiveIndex(index)}
                                            className={cn("flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors", index === activeIndex && "bg-white/[0.06]")}
                                            role="option"
                                            aria-selected={index === activeIndex}
                                        >
                                            <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-white/45" />
                                            <span className="min-w-0 flex-1">
                                                <span className="flex items-baseline justify-between gap-3">
                                                    <span className="truncate font-medium text-white">{item.title}</span>
                                                    <span className="shrink-0 text-xs text-white/35">{item.section}</span>
                                                </span>
                                                <span className="mt-1 line-clamp-2 block text-sm leading-5 text-white/50">{item.snippet}</span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="px-4 py-6 text-center text-sm text-white/50">
                                Nothing matches <span className="font-medium text-white">“{query}”</span>
                            </p>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
