import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { More } from "@/components/landing/More";
import { formatChangelogDate, getAllChangelogEntries, type ChangelogEntry, type ChangelogItem, type ChangelogSection } from "@/lib/changelog";

const releasesUrl = "https://github.com/LettuceAI/app/releases";

function isHighlights(title: string) {
    return /highlight/i.test(title);
}

/** "Android 1.5.1 & Desktop 1.2.1" becomes "1.5.1 / 1.2.1"; one shared version stays single. */
function shortVersion(version: string): string {
    const parts = version
        .replace(/Android\s+|Desktop\s+/gi, "")
        .split("&")
        .map((part) => part.trim())
        .filter(Boolean);
    return [...new Set(parts)].join(" / ");
}

/** Titles repeat the version ("2.2.3 — Companion fixes"); the version is shown beside them already. */
function displayTitle(title: string): string {
    return title.replace(/^\s*v?\d+(\.\d+)+\s*[—–-]\s*/, "");
}

function Quote({ item }: { item: ChangelogItem }) {
    return <blockquote className="border-l-2 border-white/15 pl-4 text-white/70" dangerouslySetInnerHTML={{ __html: item.html }} />;
}

/** Highlight bullets read "**Title** — detail"; the card shows the title on its own line, so the joining dash goes. */
function cardHtml(html: string): string {
    return html.replace(/^(\s*<strong>[\s\S]*?<\/strong>)\s*[—–:-]\s*/, "$1 ");
}

function Highlights({ section }: { section: ChangelogSection }) {
    const bullets = section.items.filter((item) => item.kind === "bullet");
    const quotes = section.items.filter((item) => item.kind === "quote");
    return (
        <div className="mt-10">
            {quotes.length > 0 && (
                <div className="mb-5 space-y-3">
                    {quotes.map((item, index) => (
                        <Quote key={index} item={item} />
                    ))}
                </div>
            )}
            <div className="grid gap-2 sm:grid-cols-2">
                {bullets.map((item, index) => (
                    <div
                        key={index}
                        className="rounded-lg bg-surface-card p-6 text-base leading-relaxed text-white/70 [&_strong]:mb-1.5 [&_strong]:block [&_strong]:text-lg [&_strong]:font-semibold [&_strong]:text-white"
                        dangerouslySetInnerHTML={{ __html: cardHtml(item.html) }}
                    />
                ))}
            </div>
        </div>
    );
}

function Section({ section }: { section: ChangelogSection }) {
    const blocks: ReactNode[] = [];
    let bullets: ChangelogItem[] = [];
    const flush = () => {
        if (bullets.length === 0) return;
        blocks.push(
            <ul key={`b-${blocks.length}`} className="list-outside list-disc space-y-3 pl-5 marker:text-white/25">
                {bullets.map((item, index) => (
                    <li key={index} dangerouslySetInnerHTML={{ __html: item.html }} />
                ))}
            </ul>,
        );
        bullets = [];
    };
    section.items.forEach((item, index) => {
        if (item.kind === "quote") {
            flush();
            blocks.push(<Quote key={`q-${index}`} item={item} />);
        } else {
            bullets.push(item);
        }
    });
    flush();
    return (
        <section className="mt-12">
            <h3 className="text-2xl font-bold tracking-tight text-white">{section.title}</h3>
            <div className="mt-4 space-y-3 text-[17px] leading-relaxed text-white/75 [&_code]:rounded [&_code]:bg-white/[0.06] [&_code]:px-1 [&_code]:text-[15px] [&_strong]:font-semibold [&_strong]:text-white">
                {blocks}
            </div>
        </section>
    );
}

function Release({ entry, latest }: { entry: ChangelogEntry; latest: boolean }) {
    const highlights = entry.sections.find((section) => isHighlights(section.title));
    const rest = entry.sections.filter((section) => !isHighlights(section.title));
    return (
        <article id={`v-${entry.slug}`} className="scroll-mt-28 border-t border-white/10 py-16 first-of-type:border-t-0 first-of-type:pt-0 sm:py-20">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-white/60">
                <span className="text-lg font-bold tabular-nums text-white">{shortVersion(entry.version)}</span>
                {latest && <span className="rounded-md bg-primary/15 px-2 py-0.5 text-sm font-semibold text-primary">Latest</span>}
                <time dateTime={entry.date}>{formatChangelogDate(entry.date)}</time>
                {entry.platforms.length > 0 && <span>{entry.platforms.join(" and ")}</span>}
            </div>
            <h2 className="mt-3 text-balance text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">{displayTitle(entry.title)}</h2>
            {entry.tagline && <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/70 sm:text-lg">{entry.tagline}</p>}
            {entry.intro.length > 0 && (
                <div className="mt-6 max-w-3xl space-y-3 text-[17px] leading-relaxed text-white/75">
                    {entry.intro.map((item, index) => (item.kind === "quote" ? <Quote key={index} item={item} /> : <p key={index} dangerouslySetInnerHTML={{ __html: item.html }} />))}
                </div>
            )}
            {highlights && <Highlights section={highlights} />}
            <div className="max-w-3xl">
                {rest.map((section, index) => (
                    <Section key={index} section={section} />
                ))}
            </div>
            {entry.githubUrl && (
                <a href={entry.githubUrl} target="_blank" rel="noopener noreferrer" className="mt-12 inline-flex items-center gap-1.5 text-[15px] font-semibold text-white/85 transition-colors hover:text-white">
                    Downloads and full notes on GitHub
                    <ArrowUpRight className="h-4 w-4" />
                </a>
            )}
        </article>
    );
}

function byYear(entries: ChangelogEntry[]) {
    const groups: [string, ChangelogEntry[]][] = [];
    for (const entry of entries) {
        const year = (entry.date || "0000").slice(0, 4);
        const last = groups[groups.length - 1];
        if (last && last[0] === year) last[1].push(entry);
        else groups.push([year, [entry]]);
    }
    return groups;
}

function shortDate(date: string) {
    return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function Index({ entries, active }: { entries: ChangelogEntry[]; active: string }) {
    const groups = useMemo(() => byYear(entries), [entries]);
    return (
        <nav aria-label="Releases" className="sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto pb-8 [scrollbar-width:none]">
            {groups.map(([year, list]) => (
                <div key={year} className="mb-8">
                    <p className="mb-2 px-3 text-[15px] font-semibold text-white">{year}</p>
                    <ul>
                        {list.map((entry) => {
                            const current = entry.slug === active;
                            return (
                                <li key={entry.slug}>
                                    <a
                                        href={`#v-${entry.slug}`}
                                        aria-current={current ? "location" : undefined}
                                        className={`flex items-baseline justify-between gap-3 rounded-lg px-3 py-1.5 text-[15px] transition-colors ${current ? "bg-surface-hover text-white" : "text-white/60 hover:text-white"}`}
                                    >
                                        <span className="font-medium tabular-nums">{shortVersion(entry.version)}</span>
                                        <span className="shrink-0 text-sm text-white/45">{shortDate(entry.date)}</span>
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );
}

function MobileIndex({ entries }: { entries: ChangelogEntry[] }) {
    return (
        <details className="group mb-14 lg:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg bg-surface-card px-5 py-4 [&::-webkit-details-marker]:hidden">
                <span className="font-medium text-white">Jump to a release</span>
                <span className="flex items-center gap-2 text-sm text-white/45">
                    {entries.length} releases
                    <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                </span>
            </summary>
            <ul className="mt-2 grid max-h-[60vh] grid-cols-2 gap-1 overflow-y-auto rounded-lg bg-surface-card p-2 sm:grid-cols-3">
                {entries.map((entry) => (
                    <li key={entry.slug}>
                        <a href={`#v-${entry.slug}`} className="block rounded-lg px-3 py-2 transition-colors hover:bg-white/[0.05]">
                            <span className="block text-sm font-medium tabular-nums text-white/85">{shortVersion(entry.version)}</span>
                            <span className="block text-sm text-white/50">{formatChangelogDate(entry.date)}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </details>
    );
}

export function ChangelogPage() {
    const entries = getAllChangelogEntries();
    const [active, setActive] = useState(entries[0]?.slug ?? "");

    useEffect(() => {
        if (entries.length === 0) return;
        const observer = new IntersectionObserver(
            (observed) => {
                const visible = observed.filter((item) => item.isIntersecting);
                if (visible.length === 0) return;
                const top = visible.reduce((a, b) => (a.boundingClientRect.top < b.boundingClientRect.top ? a : b));
                setActive(top.target.id.replace(/^v-/, ""));
            },
            { rootMargin: "-120px 0px -55% 0px", threshold: 0 },
        );
        document.querySelectorAll<HTMLElement>("article[id^='v-']").forEach((element) => observer.observe(element));
        return () => observer.disconnect();
    }, [entries]);

    const latest = entries[0];

    return (
        <>
            <SEO
                title="Changelog"
                description="Every LettuceAI release, newest first: new features, improvements and fixes for Android and desktop."
                path="/changelog"
                jsonLd={{
                    "@context": "https://schema.org",
                    "@type": "WebPage",
                    name: "LettuceAI Changelog",
                    url: "https://lettuceai.app/changelog",
                    description: "Every LettuceAI release, newest first: new features, improvements and fixes for Android and desktop.",
                    isPartOf: { "@type": "WebSite", name: "LettuceAI", url: "https://lettuceai.app" },
                }}
            />
            <main className="min-h-screen bg-surface">
                <section className="mx-auto max-w-[1280px] px-6 pb-20 pt-32 sm:px-10 sm:pb-24 sm:pt-40">
                    <PageHeader
                        title="Changelog"
                        lead={`Every release of LettuceAI, newest first.${latest ? ` The latest is ${shortVersion(latest.version)}, from ${formatChangelogDate(latest.date)}.` : ""}`}
                    >
                        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
                            <More to="/download">Download the latest version</More>
                            <a href={releasesUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[15px] font-semibold text-white/85 hover:text-white">
                                All releases on GitHub
                                <ArrowUpRight className="h-4 w-4 text-white/45" />
                            </a>
                        </div>
                    </PageHeader>
                </section>

                <div className="mx-auto max-w-[1280px] px-6 pb-24 sm:px-10 lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-16">
                    <aside className="hidden lg:block">
                        <Index entries={entries} active={active} />
                    </aside>
                    <div className="min-w-0">
                        <MobileIndex entries={entries} />
                        {entries.map((entry, index) => (
                            <Release key={entry.slug} entry={entry} latest={index === 0} />
                        ))}
                    </div>
                </div>
            </main>
        </>
    );
}
