import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import { FaDiscord, FaGithub } from "react-icons/fa";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { Band } from "@/components/landing/Band";
import { buildFaqSchema } from "@/config/schemas";
import { faqCategories, type FAQ } from "@/config/faq";
import { links } from "@/config/links";
import { cn } from "@/lib/utils";

const ease = [0.25, 0.1, 0.25, 1] as const;

function slug(text: string) {
    return text
        .toLowerCase()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
}

function Question({ faq, open, onToggle }: { faq: FAQ; open: boolean; onToggle: () => void }) {
    return (
        <li className="border-b border-white/10 first:border-t">
            <button type="button" onClick={onToggle} aria-expanded={open} className="group flex w-full items-start justify-between gap-6 py-5 text-left">
                <span className={cn("text-lg font-semibold transition-colors", open ? "text-white" : "text-white/85 group-hover:text-white")}>{faq.question}</span>
                <ChevronDown className={cn("mt-1 h-5 w-5 shrink-0 text-white/45 transition-transform", open && "rotate-180 text-white/70")} />
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease }}
                        className="overflow-hidden"
                    >
                        <p className="max-w-3xl pb-6 text-[17px] leading-relaxed text-white/70">{faq.answer}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </li>
    );
}

export function FAQPage() {
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState<string | null>(null);

    const groups = useMemo(() => {
        const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
        return faqCategories
            .map((category) => ({
                ...category,
                faqs: category.faqs.filter((faq) => {
                    const text = `${faq.question} ${faq.answer}`.toLowerCase();
                    return terms.every((term) => text.includes(term));
                }),
            }))
            .filter((category) => category.faqs.length > 0);
    }, [query]);

    const searching = query.trim().length > 0;

    return (
        <>
            <SEO
                title="FAQ"
                description="Answers about LettuceAI: setup, API keys, providers and models, memory, privacy and more."
                path="/faq"
                jsonLd={buildFaqSchema(faqCategories.flatMap((category) => category.faqs))}
            />
            <main className="bg-surface">
                <section className="mx-auto max-w-[1280px] px-6 pb-14 pt-32 sm:px-10 sm:pb-20 sm:pt-40">
                    <PageHeader
                        title="Questions and answers"
                        lead="What people usually ask before and after installing LettuceAI. If your question is not here, ask on Discord."
                    />

                    <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
                        <aside className="lg:sticky lg:top-28 lg:self-start">
                            <label className="relative block">
                                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                                <input
                                    type="search"
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder="Search"
                                    aria-label="Search the questions"
                                    className="h-12 w-full rounded-lg bg-surface-card pl-10 pr-3 text-base text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-white/30"
                                />
                            </label>
                            <nav className="mt-6 hidden lg:block">
                                <ul className="space-y-1">
                                    {faqCategories.map((category) => {
                                        const visible = groups.some((group) => group.category === category.category);
                                        return (
                                            <li key={category.category}>
                                                <a
                                                    href={`#${slug(category.category)}`}
                                                    className={cn(
                                                        "block rounded-lg px-3 py-2 text-[15px] transition-colors",
                                                        visible ? "text-white/65 hover:bg-surface-hover hover:text-white" : "pointer-events-none text-white/20",
                                                    )}
                                                >
                                                    {category.category}
                                                </a>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </nav>
                        </aside>

                        <div className="space-y-16">
                            {groups.map((group) => (
                                <div key={group.category} id={slug(group.category)} className="scroll-mt-28">
                                    <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{group.category}</h2>
                                    <ul className="mt-6">
                                        {group.faqs.map((faq) => (
                                            <Question
                                                key={faq.question}
                                                faq={faq}
                                                open={searching || open === faq.question}
                                                onToggle={() => setOpen(open === faq.question ? null : faq.question)}
                                            />
                                        ))}
                                    </ul>
                                </div>
                            ))}
                            {groups.length === 0 && <p className="text-lg text-white/50">Nothing matches “{query.trim()}”. Try fewer words, or ask on Discord.</p>}
                        </div>
                    </div>
                </section>

                <Band>
                    <div className="grid items-end gap-x-16 gap-y-8 rounded-2xl bg-[#b7c48f] p-6 text-[#1b1f10] sm:p-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
                        <div>
                            <h2 className="text-3xl font-bold leading-[1.1] tracking-tight sm:text-5xl">Still stuck?</h2>
                            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#1b1f10]/80 sm:text-lg">
                                Ask on Discord, where the people who build the app answer too. Found a bug? Open an issue on GitHub.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2 lg:justify-end">
                            <a
                                href={links.discord}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#1b1f10] px-6 text-base font-semibold text-white transition-colors hover:bg-[#1b1f10]/85"
                            >
                                <FaDiscord className="h-5 w-5" />
                                Join the Discord
                            </a>
                            <a
                                href={`${links.githubRepo}/issues`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#1b1f10]/10 px-6 text-base font-semibold transition-colors hover:bg-[#1b1f10]/20"
                            >
                                <FaGithub className="h-5 w-5" />
                                Open an issue
                            </a>
                        </div>
                    </div>
                </Band>
            </main>
        </>
    );
}
