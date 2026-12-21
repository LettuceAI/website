import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Download, Loader2, Upload, X } from "lucide-react";
import { stringifyUEC } from "unified-entity-card";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { Band } from "@/components/landing/Band";
import { converterSchema } from "@/config/schemas";
import { extractCharaFromPng, type PngCharaError, type PngCharaResult } from "@/lib/png-parser";
import { convertCharaToUEC } from "@/lib/chara-to-uec";
import { convertUECToChara } from "@/lib/uec-to-chara";
import { embedCharaInPng } from "@/lib/png-writer";
import { cn } from "@/lib/utils";
import { More } from "@/components/landing/More";


type CardVersion = "v2" | "v3";
type CardFile = "png" | "json";

type Entry =
    | { id: string; file: File; state: "reading" }
    | { id: string; file: File; state: "failed"; error: string }
    | { id: string; file: File; state: "card"; card: PngCharaResult }
    | { id: string; file: File; state: "uec"; uec: Record<string, unknown> };

type Output = { ok: true; blob: Blob; fileName: string; warnings: string[] } | { ok: false; error: string };

function safeName(name: string) {
    return (
        name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") || "character"
    );
}

function saveBlob(blob: Blob, fileName: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
}

function buildOutput(entry: Entry, version: CardVersion, kind: CardFile): Output | null {
    if (entry.state === "card") {
        const result = convertCharaToUEC(entry.card.data, entry.card.imageDataUrl);
        if (!result.ok) return { ok: false, error: result.error };
        return {
            ok: true,
            blob: new Blob([stringifyUEC(result.uec)], { type: "application/json" }),
            fileName: `${safeName(result.uec.payload.name)}.uec`,
            warnings: result.warnings,
        };
    }
    if (entry.state === "uec") {
        const result = convertUECToChara(entry.uec, version);
        if (!result.ok) return { ok: false, error: result.error };
        const json = JSON.stringify(result.charaCard, null, 2);
        const name = safeName(result.charaCard.data.name);
        return kind === "png"
            ? { ok: true, blob: embedCharaInPng(json, result.avatarDataUrl), fileName: `${name}.png`, warnings: result.warnings }
            : { ok: true, blob: new Blob([json], { type: "application/json" }), fileName: `${name}.json`, warnings: result.warnings };
    }
    return null;
}

function describe(entry: Entry) {
    if (entry.state === "card") {
        const raw = entry.card.data;
        const data = raw.data && typeof raw.data === "object" ? (raw.data as Record<string, unknown>) : raw;
        return {
            name: (data.name as string) || entry.file.name,
            creator: (data.creator as string) || null,
            from: `Character card ${entry.card.spec.replace("chara_card_", "")}`,
            image: entry.card.imageDataUrl,
        };
    }
    if (entry.state === "uec") {
        const payload = entry.uec.payload as Record<string, unknown> | undefined;
        const version = (entry.uec.schema as Record<string, unknown>)?.version ?? "?";
        return {
            name: (payload?.name as string) || (payload?.title as string) || entry.file.name,
            creator: (payload?.creator as string) || null,
            from: `LettuceAI file, UEC v${version}`,
            image: null,
        };
    }
    return { name: entry.file.name, creator: null, from: null, image: null };
}

async function readEntry(file: File): Promise<Entry> {
    const id = crypto.randomUUID();
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "uec" || ext === "json") {
        try {
            const parsed = JSON.parse(await file.text());
            if (!parsed.schema || typeof parsed.schema !== "object" || parsed.schema.name !== "UEC") {
                return { id, file, state: "failed", error: "This is not a LettuceAI (UEC) file." };
            }
            if (parsed.kind !== "character") {
                return { id, file, state: "failed", error: `Only characters can be converted. This file holds a ${parsed.kind}.` };
            }
            return { id, file, state: "uec", uec: parsed };
        } catch {
            return { id, file, state: "failed", error: "The file could not be read as JSON." };
        }
    }
    const result = await extractCharaFromPng(file);
    if (!result.ok) return { id, file, state: "failed", error: (result as PngCharaError).error };
    return { id, file, state: "card", card: result };
}

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
    return (
        <div className="inline-flex rounded-lg bg-surface p-1">
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    onClick={() => onChange(option.value)}
                    className={cn(
                        "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
                        value === option.value ? "bg-surface-hover text-white" : "text-white/60 hover:text-white",
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

function Row({ entry, output, onRemove }: { entry: Entry; output: Output | null; onRemove: () => void }) {
    const [showNotes, setShowNotes] = useState(false);
    const info = describe(entry);
    const error = entry.state === "failed" ? entry.error : output && !output.ok ? output.error : null;
    const warnings = output?.ok ? [...new Set(output.warnings)] : [];

    return (
        <li className="border-b border-white/[0.07] py-4 last:border-b-0">
            <div className="flex items-center gap-4">
                {info.image ? (
                    <img src={info.image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                ) : (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-hover text-lg font-semibold text-white/50">
                        {info.name.charAt(0).toUpperCase()}
                    </span>
                )}
                <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">{info.name}</p>
                    <p className="mt-0.5 truncate text-sm text-white/45">
                        {entry.state === "reading" ? "Reading…" : error ? <span className="text-red-300">{error}</span> : [info.from, info.creator && `by ${info.creator}`].filter(Boolean).join(", ")}
                    </p>
                </div>
                {entry.state === "reading" && <Loader2 className="h-4 w-4 animate-spin text-white/40" />}
                {output?.ok && (
                    <button
                        type="button"
                        onClick={() => saveBlob(output.blob, output.fileName)}
                        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-surface-hover px-4 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                    >
                        <Download className="h-4 w-4" />
                        <span className="hidden sm:inline">{output.fileName.slice(output.fileName.lastIndexOf("."))}</span>
                    </button>
                )}
                <button type="button" onClick={onRemove} aria-label={`Remove ${info.name}`} className="shrink-0 rounded-lg p-2 text-white/35 transition-colors hover:text-white/80">
                    <X className="h-4 w-4" />
                </button>
            </div>
            {warnings.length > 0 && (
                <div className="ml-16 mt-2">
                    <button type="button" onClick={() => setShowNotes(!showNotes)} className="text-sm text-amber-300/80 hover:text-amber-200">
                        {warnings.length} {warnings.length === 1 ? "thing does" : "things do"} not carry over exactly
                    </button>
                    {showNotes && (
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-white/65 marker:text-white/25">
                            {warnings.map((warning) => (
                                <li key={warning}>{warning}</li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </li>
    );
}

function Converter() {
    const [entries, setEntries] = useState<Entry[]>([]);
    const [version, setVersion] = useState<CardVersion>("v2");
    const [kind, setKind] = useState<CardFile>("png");
    const [dragging, setDragging] = useState(false);
    const input = useRef<HTMLInputElement>(null);

    const add = useCallback((list: FileList | File[]) => {
        const files = Array.from(list).filter((file) => {
            const ext = file.name.split(".").pop()?.toLowerCase();
            return file.type.startsWith("image/png") || ext === "png" || ext === "uec" || ext === "json";
        });
        const pending: Entry[] = files.map((file) => ({ id: crypto.randomUUID(), file, state: "reading" }));
        setEntries((prev) => [...prev, ...pending]);
        pending.forEach(async (placeholder) => {
            const entry = await readEntry(placeholder.file);
            setEntries((prev) => prev.map((item) => (item.id === placeholder.id ? { ...entry, id: placeholder.id } : item)));
        });
    }, []);

    const outputs = useMemo(() => new Map(entries.map((entry) => [entry.id, buildOutput(entry, version, kind)])), [entries, version, kind]);
    const ready = entries.filter((entry) => outputs.get(entry.id)?.ok);
    const hasUec = entries.some((entry) => entry.state === "uec");

    return (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
            <div>
                <div
                    onDragOver={(event) => {
                        event.preventDefault();
                        setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(event) => {
                        event.preventDefault();
                        setDragging(false);
                        if (event.dataTransfer.files.length > 0) add(event.dataTransfer.files);
                    }}
                    onClick={() => input.current?.click()}
                    className={cn(
                        "flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed text-center transition-colors",
                        dragging ? "border-primary/60 bg-primary/[0.08]" : "border-white/20 bg-surface-card hover:bg-surface-hover",
                        entries.length > 0 ? "px-6 py-8" : "h-full px-6 py-16 sm:py-24",
                    )}
                >
                    <Upload className={cn("h-6 w-6", dragging ? "text-primary" : "text-white/50")} />
                    <p className="mt-4 text-lg font-semibold text-white">{entries.length > 0 ? "Add more files" : "Drop character files here"}</p>
                    <p className="mt-1 text-[15px] text-white/50">PNG character cards, .uec or .json. Several at once is fine.</p>
                    <span className="mt-5 inline-flex h-10 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-white">Choose files</span>
                    <input
                        ref={input}
                        type="file"
                        accept="image/png,.png,.uec,.json"
                        multiple
                        className="hidden"
                        onChange={(event) => {
                            if (event.target.files?.length) add(event.target.files);
                            event.target.value = "";
                        }}
                    />
                </div>

                <AnimatePresence initial={false}>
                    {entries.length > 0 && (
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mt-8">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                                <p className="text-[15px] text-white/60">
                                    {entries.length} {entries.length === 1 ? "file" : "files"}
                                    {ready.length > 0 && ready.length < entries.length && `, ${ready.length} ready`}
                                </p>
                                <div className="flex items-center gap-2">
                                    <button type="button" onClick={() => setEntries([])} className="h-10 rounded-xl px-4 text-sm font-medium text-white/50 transition-colors hover:text-white">
                                        Clear
                                    </button>
                                    {ready.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                ready.forEach((entry) => {
                                                    const output = outputs.get(entry.id);
                                                    if (output?.ok) saveBlob(output.blob, output.fileName);
                                                })
                                            }
                                            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary/85"
                                        >
                                            <Download className="h-4 w-4" />
                                            Download all
                                        </button>
                                    )}
                                </div>
                            </div>
                            <ul>
                                {entries.map((entry) => (
                                    <Row key={entry.id} entry={entry} output={outputs.get(entry.id) ?? null} onRemove={() => setEntries((prev) => prev.filter((item) => item.id !== entry.id))} />
                                ))}
                            </ul>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <aside className="space-y-8 rounded-2xl bg-surface-card p-6 sm:p-8">
                <div>
                    <h2 className="text-xl font-semibold text-white">PNG card to LettuceAI</h2>
                    <p className="mt-2 leading-relaxed text-white/65">
                        A character card becomes a .uec file you can import in the app. The picture comes along as the avatar.
                    </p>
                </div>
                <div className={cn("border-t border-white/10 pt-8 transition-opacity", entries.length > 0 && !hasUec && "opacity-50")}>
                    <h2 className="text-xl font-semibold text-white">LettuceAI to card</h2>
                    <p className="mt-2 leading-relaxed text-white/65">A .uec file becomes a character card for other apps.</p>
                    <div className="mt-5 space-y-4">
                        <Setting label="Save as">
                            <Segmented
                                value={kind}
                                onChange={setKind}
                                options={[
                                    { value: "png", label: "PNG image" },
                                    { value: "json", label: "JSON" },
                                ]}
                            />
                        </Setting>
                        <Setting label="Card version">
                            <Segmented
                                value={version}
                                onChange={setVersion}
                                options={[
                                    { value: "v2", label: "v2" },
                                    { value: "v3", label: "v3" },
                                ]}
                            />
                        </Setting>
                    </div>
                    <p className="mt-4 text-[15px] leading-relaxed text-white/55">v2 is read almost everywhere. Pick v3 if the app you use supports it.</p>
                </div>
                <p className="border-t border-white/10 pt-8 text-[15px] leading-relaxed text-white/65">
                    Your files are converted in this browser tab. Nothing is uploaded.
                </p>
            </aside>
        </div>
    );
}

function Setting({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[15px] text-white/70">{label}</span>
            {children}
        </div>
    );
}

export function ConvertPage() {
    return (
        <>
            <SEO
                title="Convert character cards"
                description="Convert PNG character cards (Chara Card v2 and v3) to LettuceAI's UEC format, or UEC back to a character card. Runs in your browser, nothing is uploaded."
                path="/convert"
                jsonLd={converterSchema}
            />
            <main className="bg-surface">
                <section className="mx-auto max-w-[1280px] px-6 pb-14 pt-32 sm:px-10 sm:pb-20 sm:pt-40">
                    <PageHeader
                        title="Convert character cards"
                        lead="Bring a PNG character card into LettuceAI, or take one of your characters to another app. Drop the files below and download the result."
                    />
                    <div className="mt-14">
                        <Converter />
                    </div>
                </section>

                <Band>
                    <div className="grid grid-cols-1 gap-x-12 gap-y-10 border-t border-white/10 pt-12 lg:grid-cols-3">
                        <div>
                            <h3 className="text-2xl font-bold tracking-tight text-white">What it reads</h3>
                            <p className="mt-2 leading-relaxed text-white/65">
                                PNG cards with Chara Card v2 or v3 data inside, the kind most character sites share. And LettuceAI's
                                own .uec files, version 1 or 2.
                            </p>
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold tracking-tight text-white">What it writes</h3>
                            <p className="mt-2 leading-relaxed text-white/65">
                                UEC v2 for LettuceAI, or Chara Card v2 and v3 as JSON or as a PNG with the card inside. Anything that has no
                                place in the other format is listed under the file before you download it.
                            </p>
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold tracking-tight text-white">You may not need it</h3>
                            <p className="mt-2 leading-relaxed text-white/65">The app imports PNG cards directly. This page is for moving many cards at once, or going the other way.</p>
                            <div className="mt-5 flex flex-col gap-3">
                                <More to="/docs/characters">Importing characters</More>
                                <a
                                    href="https://github.com/LettuceAI/Unified-Entity-Cards"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[15px] font-semibold text-white/85 hover:text-white"
                                >
                                    The UEC format
                                    <ArrowUpRight className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
                    </div>
                </Band>
            </main>
        </>
    );
}
