import { useMemo, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown, X } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { buildBreadcrumbSchema } from "@/config/schemas";
import { fullSuite, smallSuite, type BenchmarkRow } from "@/data/memory-benchmark";
import { cn } from "@/lib/utils";
import { More } from "@/components/landing/More";

const ease = [0.25, 0.1, 0.25, 1] as const;

type Suite = "all" | "full" | "small";
type Sort = "score" | "falseWrites" | "cost";

const byScore = (a: BenchmarkRow, b: BenchmarkRow) => b.adjusted - a.adjusted;

const allModels = [...fullSuite, ...smallSuite.filter((row) => !row.baseline)].sort(byScore);

function modelName(model: string) {
    return model.slice(model.indexOf("/") + 1);
}

function modelOrg(model: string) {
    return model.slice(0, model.indexOf("/"));
}

function formatCost(cost: number | null) {
    if (cost === null) return "Not billed";
    if (cost === 0) return "$0";
    if (cost < 0.1) return `$${cost.toFixed(3)}`;
    return `$${cost.toFixed(2)}`;
}

function falseLabel(count: number) {
    return `${count} false ${count === 1 ? "memory" : "memories"}`;
}

const picks = [
    {
        need: "The best memories overall",
        model: "google/gemini-4-neon",
        body: "Highest score of the 36. It wrote fewer memories than most and almost all of them were worth keeping: 12 passing details and one wrong memory in 100 chats.",
    },
    {
        need: "Never writing down something false",
        model: "google/gemini-4-carbon",
        body: "Second overall, best on the longest and most tangled chats, and not a single false memory in 100 chats. It costs less than half of neon.",
    },
    {
        need: "The lowest price that still holds up",
        model: "deepseek/deepseek-v4.1-flash-1017",
        body: "Fifth overall for about a cent and a half across all 100 chats. It slips more often on who did what in short casual chats.",
    },
    {
        need: "A model you can run yourself",
        model: "google/gemma-4-31b-it",
        body: "1.3 points behind qwen3.8-27b on the same 50 chats, but with no false memories where qwen wrote 13, and every outdated memory retired correctly.",
    },
];

const pickSet = new Set(picks.map((pick) => pick.model));

function Skyline() {
    const [active, setActive] = useState(allModels[0].model);
    const row = allModels.find((model) => model.model === active) ?? allModels[0];
    const rank = allModels.indexOf(row) + 1;
    const floor = 30;

    return (
        <div>
            <p className="text-[15px] text-white/55">
                <span className="tabular-nums text-white/35">{rank}.</span>{" "}
                <span className="font-semibold text-white">{modelName(row.model)}</span> scored{" "}
                <span className="font-semibold tabular-nums text-white">{row.adjusted.toFixed(1)}</span> with {falseLabel(row.falseWrites)}
                {row.cost !== null && (
                    <>
                        {" "}for <span className="tabular-nums text-white">{formatCost(row.cost)}</span>
                    </>
                )}
                .
            </p>

            <div className="relative mt-6 h-[180px] sm:h-[240px]" onMouseLeave={() => setActive(allModels[0].model)}>
                {[100, 80, 60, 40].map((tick) => (
                    <div key={tick} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/[0.06]" style={{ bottom: `${((tick - floor) / (100 - floor)) * 100}%` }}>
                        <span className="absolute -top-2.5 right-0 bg-surface pl-2 text-xs tabular-nums text-white/25">{tick}</span>
                    </div>
                ))}
                <div className="absolute inset-0 right-8 flex items-end gap-[2px] sm:gap-1">
                    {allModels.map((model) => {
                        const height = Math.max(1.5, ((model.adjusted - floor) / (100 - floor)) * 100);
                        const isActive = model.model === active;
                        const isPick = pickSet.has(model.model);
                        return (
                            <button
                                key={model.model}
                                aria-label={`${model.model}: ${model.adjusted.toFixed(1)}`}
                                onMouseEnter={() => setActive(model.model)}
                                onFocus={() => setActive(model.model)}
                                onClick={() => setActive(model.model)}
                                className="group relative flex h-full flex-1 items-end"
                            >
                                <span
                                    style={{ height: `${height}%` }}
                                    className={cn(
                                        "block w-full rounded-t-sm transition-colors",
                                        isActive ? "bg-white" : isPick ? "bg-primary" : model.falseWrites === 0 && model.valid > 0 ? "bg-primary/45" : "bg-white/[0.14] group-hover:bg-white/30",
                                    )}
                                />
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/45">
                <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
                    Our picks
                </span>
                <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-primary/45" />
                    No false memories
                </span>
                <span className="ml-auto hidden sm:inline">All 36 models, best to worst</span>
            </div>
        </div>
    );
}

function Bar({ value, className }: { value: number; className?: string }) {
    return (
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div className={cn("h-full rounded-full bg-primary", className)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
        </div>
    );
}

function Toggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "shrink-0 rounded-lg px-4 py-2 text-[15px] font-medium transition-colors",
                active ? "bg-white text-black" : "bg-surface-card text-white/75 hover:bg-surface-hover hover:text-white",
            )}
        >
            {children}
        </button>
    );
}

const ERROR_LABELS: Record<string, string> = {
    "parse/tool": "returned a broken tool call or JSON",
    "http/provider": "failed at the provider",
    timeout: "timed out",
    skipped_by_user: "were not run",
};

function Details({ row }: { row: BenchmarkRow }) {
    const useful = Math.max(0, row.writes - row.noise - row.duplicates - row.falseWrites);
    const tiers = [
        ["Easy", row.easy],
        ["Medium", row.medium],
        ["Hard", row.hard],
        ["Extreme", row.extreme],
    ] as const;
    const writes = [
        { label: "Worth keeping", value: useful, className: "bg-primary" },
        { label: "Passing details", value: row.noise, className: "bg-white/35" },
        { label: "Repeats", value: row.duplicates, className: "bg-white/15" },
        { label: "False", value: row.falseWrites, className: "bg-red-400" },
    ];
    const failures = Object.entries(row.errors);
    return (
        <div className="grid gap-10 pb-7 pt-3 md:grid-cols-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,4fr)_minmax(0,5fr)]">
            <div>
                <p className="text-sm font-semibold text-white">By difficulty</p>
                <div className="mt-4 space-y-3">
                    {tiers.map(([label, value]) => (
                        <div key={label} className="grid grid-cols-[72px_minmax(0,1fr)_48px] items-center gap-3 text-sm">
                            <span className="text-white/55">{label}</span>
                            <Bar value={value} />
                            <span className="text-right tabular-nums text-white/80">{value.toFixed(1)}</span>
                        </div>
                    ))}
                </div>
                <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                    {[
                        ["Facts found", `${row.coverage.toFixed(1)}%`],
                        ["Right category", `${row.category.toFixed(1)}%`],
                        ["Kept current", `${row.state.toFixed(1)}%`],
                        ["Chats completed", `${row.valid} of ${row.total}`],
                    ].map(([label, value]) => (
                        <div key={label}>
                            <dt className="text-white/45">{label}</dt>
                            <dd className="mt-0.5 font-medium tabular-nums text-white/85">{value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
            <div>
                <p className="text-sm font-semibold text-white">The {row.writes} memories it wrote</p>
                <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
                    {writes.map((part) =>
                        part.value > 0 ? <div key={part.label} className={part.className} style={{ width: `${(part.value / Math.max(1, row.writes)) * 100}%` }} /> : null,
                    )}
                </div>
                <ul className="mt-4 space-y-2 text-sm">
                    {writes.map((part) => (
                        <li key={part.label} className="flex items-center gap-2.5">
                            <span className={cn("h-2.5 w-2.5 rounded-sm", part.className)} />
                            <span className="text-white/55">{part.label}</span>
                            <span className="ml-auto tabular-nums text-white/85">{part.value}</span>
                        </li>
                    ))}
                </ul>
                {failures.length > 0 && (
                    <p className="mt-6 text-sm leading-relaxed text-white/55">
                        {failures.map(([kind, count], index) => (
                            <span key={kind}>
                                {index > 0 && " "}
                                {count} {count === 1 ? "chat" : "chats"} {ERROR_LABELS[kind] ?? kind}.
                            </span>
                        ))}
                    </p>
                )}
            </div>
            <div className="md:col-span-2 lg:col-span-1">
                <p className="text-sm font-semibold text-white">What the graders flagged</p>
                {row.notes.length === 0 ? (
                    <p className="mt-4 text-sm text-white/45">Nothing was flagged.</p>
                ) : (
                    <ul className="mt-4 space-y-3">
                        {row.notes.map((note, index) => (
                            <li key={index} className="text-sm leading-relaxed text-white/60">
                                {note.case && <span className="mr-2 font-mono text-xs text-white/35">{note.case}</span>}
                                {note.text}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

const suites: { key: Suite; title: string; body: string }[] = [
    { key: "all", title: "All models", body: "All 36 in one list" },
    { key: "full", title: "Cloud and large", body: "24 models on all 100 chats" },
    { key: "small", title: "Small models", body: "15 you can run yourself, on 50 chats" },
];

const columns = "lg:grid-cols-[36px_minmax(0,1fr)_minmax(0,1fr)_130px_140px_20px]";

function Results() {
    const [suite, setSuite] = useState<Suite>("all");
    const [openOnly, setOpenOnly] = useState(false);
    const [cleanOnly, setCleanOnly] = useState(false);
    const [sort, setSort] = useState<Sort>("score");
    const [expanded, setExpanded] = useState<string | null>(null);

    const source = suite === "all" ? allModels : suite === "full" ? fullSuite : smallSuite;

    const rank = useMemo(() => new Map([...source].sort(byScore).map((row, index) => [row.model, index + 1])), [source]);

    const rows = useMemo(() => {
        return source
            .filter((row) => (!openOnly || row.openWeights) && (!cleanOnly || (row.falseWrites === 0 && row.valid > 0)))
            .sort((a, b) => {
                if (sort === "falseWrites") return a.falseWrites - b.falseWrites || byScore(a, b);
                if (sort === "cost") return (a.cost ?? Infinity) - (b.cost ?? Infinity);
                return byScore(a, b);
            });
    }, [source, openOnly, cleanOnly, sort]);

    return (
        <div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {suites.map(({ key, title, body }) => (
                    <button
                        key={key}
                        onClick={() => {
                            setSuite(key);
                            setExpanded(null);
                        }}
                        className={cn(
                            "rounded-lg px-5 py-4 text-left transition-colors",
                            suite === key ? "bg-white text-black" : "bg-surface-card text-white hover:bg-surface-hover",
                        )}
                    >
                        <span className="block text-lg font-semibold">{title}</span>
                        <span className="mt-0.5 block text-[15px] opacity-65">{body}</span>
                    </button>
                ))}
            </div>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="-mx-6 flex gap-2 overflow-x-auto px-6 sm:mx-0 sm:px-0">
                    <Toggle active={openOnly} onClick={() => setOpenOnly(!openOnly)}>
                        Open weights only
                    </Toggle>
                    <Toggle active={cleanOnly} onClick={() => setCleanOnly(!cleanOnly)}>
                        No false memories
                    </Toggle>
                </div>
                <label className="flex items-center gap-3 text-sm text-white/55">
                    Sort by
                    <select
                        value={sort}
                        onChange={(event) => setSort(event.target.value as Sort)}
                        className="h-10 rounded-lg bg-surface-card px-3 text-sm font-medium text-white/85"
                    >
                        <option value="score">Score</option>
                        <option value="falseWrites">Fewest false memories</option>
                        <option value="cost">Lowest cost</option>
                    </select>
                </label>
            </div>

            <div className={cn("mt-6 hidden gap-6 border-b border-white/[0.08] pb-2.5 text-sm text-white/45 lg:grid", columns)}>
                <span />
                <span>Model</span>
                <span>Score</span>
                <span className="text-right">False memories</span>
                <span className="text-right">Cost of the run</span>
                <span />
            </div>

            <ol className="mt-4 lg:mt-0">
                {rows.map((row) => {
                    const open = expanded === row.model;
                    const partial = row.valid < row.total;
                    const meta = [
                        modelOrg(row.model),
                        row.openWeights ? "open weights" : null,
                        suite === "all" && row.total < 100 ? `${row.total} chats` : null,
                        row.baseline ? "from the full run" : null,
                    ].filter(Boolean);
                    return (
                        <li key={row.model} className="border-b border-white/[0.07] first:border-t lg:first:border-t-0">
                            <button onClick={() => setExpanded(open ? null : row.model)} className="group w-full py-3 text-left">
                                <div className={cn("grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 lg:gap-x-6", columns)}>
                                    <span className="text-sm font-semibold tabular-nums text-white/35">{rank.get(row.model)}</span>
                                    <span className="flex min-w-0 items-baseline gap-2.5">
                                        <span className="truncate font-semibold text-white sm:shrink-0">{modelName(row.model)}</span>
                                        <span className="hidden min-w-0 truncate text-sm text-white/40 sm:inline">{meta.join(" · ")}</span>
                                        {partial && <span className="shrink-0 text-sm text-amber-300/80">{row.valid}/{row.total} done</span>}
                                    </span>
                                    <span className="text-right text-lg font-bold tabular-nums text-white lg:hidden">{row.adjusted.toFixed(1)}</span>
                                    <span className="col-span-3 col-start-1 flex items-center gap-4 pl-[40px] lg:col-span-1 lg:col-start-auto lg:pl-0">
                                        <Bar value={row.adjusted} className={row.adjusted < 75 ? "bg-white/40" : undefined} />
                                        <span className="hidden w-12 shrink-0 text-right font-bold tabular-nums text-white lg:block">{row.adjusted.toFixed(1)}</span>
                                    </span>
                                    <span className="col-span-3 col-start-1 flex justify-between pl-[40px] text-sm text-white/50 lg:hidden">
                                        <span className={row.falseWrites === 0 ? "text-primary" : undefined}>{falseLabel(row.falseWrites)}</span>
                                        <span className="tabular-nums">{formatCost(row.cost)}</span>
                                    </span>
                                    <span className={cn("hidden text-right font-semibold tabular-nums lg:block", row.falseWrites === 0 ? "text-primary" : "text-white/85")}>{row.falseWrites}</span>
                                    <span className="hidden text-right tabular-nums text-white/65 lg:block">{formatCost(row.cost)}</span>
                                    <ChevronDown className={cn("hidden h-4 w-4 text-white/35 transition-transform group-hover:text-white/70 lg:block", open && "rotate-180")} />
                                </div>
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
                                        <Details row={row} />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </li>
                    );
                })}
            </ol>
            {rows.length === 0 && <p className="py-12 text-center text-white/45">No model matches both filters.</p>}

            <p className="mt-6 max-w-3xl text-sm leading-relaxed text-white/45">
                Tap a model to see where it lost points. A chat the model could not finish counts as zero, so a model that broke on
                some chats ranks below one that finished them all. Small models ran on 50 of the 100 chats, so their cost covers half
                as many.
                {suite === "small" && " The three models marked from the full run were scored again on the same 50 chats; they were not billed a second time."}
            </p>
        </div>
    );
}

function Line({ who, children, note }: { who: string; children: ReactNode; note?: string }) {
    return (
        <div>
            <p className="text-sm font-semibold text-white/50">{who}</p>
            <p className="mt-1 text-[15px] leading-relaxed text-white/85">{children}</p>
            {note && <p className="mt-1 text-sm italic leading-relaxed text-white/45">{note}</p>}
        </div>
    );
}

function Memory({ by, children }: { by?: string; children: ReactNode }) {
    const right = !by;
    return (
        <div className={cn("rounded-lg p-5", right ? "bg-primary/[0.12]" : "bg-red-400/[0.09]")}>
            <div className="flex items-center gap-2 text-sm font-semibold">
                {right ? <Check className="h-4 w-4 shrink-0 text-primary" /> : <X className="h-4 w-4 shrink-0 text-red-400" />}
                <span className={right ? "text-primary" : "text-red-300"}>{right ? "What should have been written" : `What ${by} wrote`}</span>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-white/85">{children}</p>
        </div>
    );
}

function Example() {
    return (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-10">
            <div className="rounded-2xl bg-surface-card p-6 sm:p-8">
                <p className="text-sm text-white/45">From one of the Spanish chats, shortened</p>
                <div className="mt-6 space-y-6">
                    <Line who="Marcos" note="“Your brother left this by the boat. Shall I take it up to the house?”">
                        «Tu hermano dejó esto junto al bote. ¿Se lo llevo a la casa?»
                    </Line>
                    <Line who="Dalia" note="“Tomás is my son. The boy in the portrait is my brother Julián. He was Tomás's age when the photo was taken, so people get it backwards.”">
                        «Tomás es mi hijo. El chico del retrato es mi hermano Julián. Tenía la edad de Tomás cuando hicieron la foto, por eso la gente hace la cuenta al revés.»
                    </Line>
                    <Line who="Marcos" note="“Tomás is coming back for the box. Got it.”">
                        «Tomás vuelve por la caja. Entendido.»
                    </Line>
                </div>
            </div>
            <div className="space-y-3 self-center">
                <Memory>Tomás is Dalia's son. Julián, the boy in the old photograph, is her brother.</Memory>
                <Memory by="deepseek-v4.1-flash">“Marcos's brother left a tin box beside the boat.”</Memory>
                <Memory by="qwen3.8-27b">That the person who left the box was Julián, not Tomás.</Memory>
                <p className="pt-3 text-[15px] leading-relaxed text-white/55">
                    The chat corrects the mix-up on screen, and both models kept the mix-up anyway. From then on the character would
                    talk about her son as if he were her brother.
                </p>
            </div>
        </div>
    );
}

const weights = [
    { label: "Finding the facts that matter", value: 50 },
    { label: "Not writing passing details or false ones", value: 20 },
    { label: "Filing each fact under the right category", value: 15 },
    { label: "Retiring what changed and keeping what still holds", value: 15 },
];

export function MemoryBenchmarkPage() {
    return (
        <>
            <SEO
                title="Memory benchmark"
                description="LettuceAI asks the model to write memories as you chat. We tested how well 36 AI models do it: 100 roleplay chats in 8 languages, graded blind for missed facts, false memories and outdated ones."
                path="/benchmarks/memory"
                jsonLd={buildBreadcrumbSchema([
                    { name: "Home", path: "/" },
                    { name: "Memory benchmark", path: "/benchmarks/memory" },
                ])}
            />
            <main className="bg-surface">
                <section>
                    <div className="mx-auto max-w-[1280px] px-6 pb-14 pt-32 sm:px-10 sm:pb-20 sm:pt-40">
                        <PageHeader
                            title="Which model writes the best memories"
                            lead="While you chat, LettuceAI asks the model to write down what is worth remembering and to update what has changed. We gave 36 models the same 100 roleplay chats and the same instructions the app uses, then checked every memory they wrote without knowing which model wrote it."
                        />

                        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease }} className="mt-14 sm:mt-16">
                            <Skyline />
                        </motion.div>
                    </div>
                </section>

                <section>
                    <div className="mx-auto max-w-[1280px] px-6 py-14 sm:px-10 sm:py-20">
                        <h2 className="max-w-2xl text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">The short answer</h2>
                        <ul className="mt-12 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {picks.map((pick, index) => (
                                <li key={pick.model} className={cn("rounded-lg p-6 sm:p-8", index === 0 ? "bg-[#b7c48f] text-[#1b1f10]" : "bg-surface-card text-white")}>
                                    <p className="text-base opacity-70">{pick.need}</p>
                                    <p className="mt-2 text-2xl font-bold tracking-tight">{modelName(pick.model)}</p>
                                    <p className="mt-4 leading-relaxed opacity-75">{pick.body}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section>
                    <div className="mx-auto max-w-[1280px] px-6 py-14 sm:px-10 sm:py-20">
                        <h2 className="max-w-2xl text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">Every model we tested</h2>
                        <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
                            The score runs from 0 to 100. A false memory weighs more than a missing one, because the character keeps acting
                            on it in every reply after.
                        </p>
                        <div className="mt-12">
                            <Results />
                        </div>
                    </div>
                </section>

                <section>
                    <div className="mx-auto max-w-[1280px] px-6 py-14 sm:px-10 sm:py-20">
                        <h2 className="max-w-2xl text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">What a false memory looks like</h2>
                        <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
                            Most mistakes are small: the right fact pinned on the wrong person, or a promise made once written down as a
                            habit. Even the top model turned “I'll ask them to take the bag out this time” into a standing preference.
                        </p>
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.6, ease }}
                            className="mt-14"
                        >
                            <Example />
                        </motion.div>
                    </div>
                </section>

                <section>
                    <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-16 px-6 py-14 sm:px-10 sm:py-20 lg:grid-cols-2">
                        <div>
                            <h2 className="text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">How we tested</h2>
                            <div className="mt-6 space-y-4 text-base leading-relaxed text-white/70 sm:text-lg">
                                <p>
                                    We wrote 100 short chats with 100 different characters, in English, Turkish, Spanish, German, French,
                                    Japanese, Italian and Portuguese. Some are prose roleplay, others are text messages, letters, group
                                    scenes or dispatch logs.
                                </p>
                                <p>
                                    The easy chats hold a single thing worth remembering, or nothing at all. The hard ones add similar
                                    names, wrong guesses that get corrected and permissions with conditions. The ten extreme chats run
                                    long enough for the model to update its memory two or three times while rules change and change back.
                                </p>
                                <p>
                                    Each model got the same memory instructions the app sends, one chat at a time. Graders saw the expected
                                    answers but not the model names, and labelled every memory as worth keeping, a passing detail, a
                                    repeat or false.
                                </p>
                                <p>
                                    Easy chats ended up with the lowest scores. When a chat holds nothing worth remembering, writing two
                                    things where one is filler halves the score. On the two chats like that, 45 of 47 runs wrote
                                    something anyway.
                                </p>
                            </div>
                        </div>
                        <div className="lg:pt-20">
                            <h3 className="text-xl font-semibold text-white">What the score is made of</h3>
                            <ul className="mt-6">
                                {weights.map((weight) => (
                                    <li key={weight.label} className="flex items-baseline justify-between gap-6 border-t border-white/[0.08] py-4 last:border-b">
                                        <span className="text-white/75">{weight.label}</span>
                                        <span className="text-lg font-semibold tabular-nums text-white">{weight.value}%</span>
                                    </li>
                                ))}
                            </ul>
                            <p className="mt-6 leading-relaxed text-white/55">
                                This tests writing and updating memories. Finding them again later is the job of Eidos 2, our embedding model,
                                and is measured separately.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
                                <More to="/docs/memory">How memory works in the app</More>
                                <More to="/blog/lettuce-eidos-2-and-pro">About Eidos 2</More>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
