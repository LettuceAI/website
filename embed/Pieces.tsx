import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { Composer, ListGroup, useTheme } from "@lettuceai/crisp";
import type { LorebookEntryView } from "@app/api/generated/bindings";
import type { ApiClient } from "@app/api/client";
import { CHAT_DEFAULTS, ChatAppearanceProvider, themeFromPreferences } from "@app/entities/preferences";
import { BondTile, Feelings } from "@app/features/conversations/companion/presentation";
import { MemoryRow } from "@app/features/conversations/memory/MemoryItems";
import { ReplySteps, Turn } from "@app/features/creator/CreatorChat";
import { EntryRow } from "@app/features/library/lorebook-editor/EntryRow";
import { MessageRow } from "@app/features/conversations/components/MessageRow";
import { Chat } from "./Chat";
import { bondDefaults, creatorRequest, creatorSteps, creatorTurn, lorebook, lorebookCast, lorebookLines, lorebookMessage, memories, moods } from "./piece-data";
import { still, usePlay } from "./play";
import { scenes } from "./scenes";

const noop = () => {};
const api = {} as ApiClient;

function useAppTheme() {
    const { setTheme } = useTheme();
    useEffect(() => setTheme(themeFromPreferences({}, true)), [setTheme]);
}

/** Tells the page how tall a still list is, so its frame fits it at any width. */
function useReportedHeight() {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const observer = new ResizeObserver(() => window.parent.postMessage({ height: Math.ceil(node.getBoundingClientRect().height) }, window.location.origin));
        observer.observe(node);
        return () => observer.disconnect();
    }, []);
    return ref;
}

/** The memory list as the app shows it, newest on top. */
export function MemoryScene() {
    useAppTheme();
    const ref = useReportedHeight();
    return (
        <div ref={ref} inert className="p-px">
            <ListGroup>
                {memories.map((item) => (
                    <MemoryRow key={item.id} item={item} onOpen={noop} />
                ))}
            </ListGroup>
        </div>
    );
}

/** A companion chat next to the companion's own state, which moves as each message lands. */
export function CompanionScene() {
    const [step, setStep] = useState(still ? moods.length - 1 : 0);
    const mood = moods[step] ?? moods[0]!;
    const frame = "overflow-hidden rounded-2xl bg-surface ring-1 ring-white/10";
    return (
        <div className="grid h-full grid-rows-[minmax(0,1fr)_auto] gap-3 md:grid-cols-[minmax(0,1fr)_340px] md:grid-rows-1 md:items-center md:gap-5">
            <div className={`${frame} h-full min-h-0`}>
                <Chat scene={scenes.noor!} onStep={setStep} />
            </div>
            <div inert className={`${frame} p-3 max-md:grid max-md:grid-cols-2 max-md:gap-2 md:space-y-3`}>
                {(["closeness", "trust", "affection"] as const).map((axis) => (
                    <div key={axis} className="max-md:nth-[3]:hidden">
                        <BondTile axis={axis} value={mood[axis]} reference={bondDefaults[axis]} narrow />
                    </div>
                ))}
                <div className="max-md:hidden">
                    <Feelings values={mood.feelings} fading={[]} limit={4} />
                </div>
            </div>
        </div>
    );
}

/** The creator as a chat: the request is typed into the composer, then the reply and its tool calls land above it. */
export function CreatorScene() {
    useAppTheme();
    const { t } = useTranslation("creator");
    const [draft, setDraft] = useState("");
    const [shown, setShown] = useState(still ? creatorSteps : 0);
    const ref = usePlay(
        async ({ wait, stopped }) => {
            await wait(900);
            for (let end = 1; end <= creatorRequest.length; end += 1) {
                if (stopped()) return;
                setDraft(creatorRequest.slice(0, end));
                await wait(28);
            }
            await wait(600);
            if (stopped()) return;
            setDraft("");
            setShown(1);
            for (let count = 2; count <= creatorSteps; count += 1) {
                await wait(count === 4 ? 2600 : 1500);
                if (stopped()) return;
                setShown(count);
            }
        },
        () => {
            setDraft("");
            setShown(0);
        },
    );
    const turn = shown > 0 ? creatorTurn(shown) : null;
    return (
        <ChatAppearanceProvider value={CHAT_DEFAULTS}>
            <div ref={ref} inert className="@container flex h-full flex-col overflow-hidden bg-surface">
                <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col justify-end gap-3 overflow-hidden px-4 pt-4 @lg:px-6">
                    {turn && (
                        <Turn api={api} turn={turn} canAct live={null} onChanges={noop} onRegenerate={noop} steps={<ReplySteps api={api} turn={turn} canAct onUseAvatar={noop} onEditImage={noop} />} />
                    )}
                </div>
                <div className="mx-auto w-full max-w-2xl shrink-0 px-3 pb-3 pt-3 @lg:px-5 @lg:pb-5">
                    <Composer value={draft} onChange={noop} onSend={noop} onContinue={noop} onAttach={noop} sending={shown > 0 && shown < creatorSteps} onStop={noop} placeholder={t("placeholder")} />
                </div>
            </div>
        </ChatAppearanceProvider>
    );
}

const matches = (entry: LorebookEntryView, text: string) =>
    entry.enabled && (entry.always_active || entry.keywords.some((keyword) => text.toLowerCase().includes(keyword.toLowerCase())));

/** A message arrives above the lorebook, and the entries whose keywords it uses come in while the rest wait. */
export function LorebookScene() {
    useAppTheme();
    const { t } = useTranslation("lorebook-preview");
    const [step, setStep] = useState(still ? lorebookLines.length - 1 : 0);
    const ref = usePlay(
        async ({ wait, stopped }) => {
            for (let next = 1; next < lorebookLines.length * 2; next += 1) {
                await wait(4200);
                if (stopped()) return;
                setStep(next % lorebookLines.length);
            }
        },
        () => setStep(0),
    );
    const line = lorebookLines[step]!;
    const active = lorebook.filter((entry) => matches(entry, line.text));
    const message = lorebookMessage(line, step);
    return (
        <ChatAppearanceProvider value={CHAT_DEFAULTS}>
            <div ref={ref} inert className="@container h-full overflow-hidden bg-surface">
                <div className="flex h-full flex-col @3xl:flex-row">
                    <div className="shrink-0 px-3 pb-4 pt-4 @lg:px-6 @lg:pb-5 @lg:pt-6 @3xl:flex @3xl:w-[42%] @3xl:flex-col @3xl:justify-center @3xl:p-8">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div key={message.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                                <MessageRow
                                    message={message}
                                    group="only"
                                    participants={lorebookCast}
                                    locale="en"
                                    query=""
                                    dimmed={false}
                                    held={false}
                                    latest={false}
                                    onMenu={noop}
                                    onVariant={noop}
                                    conversationId="demo"
                                    onSceneImage={noop}
                                />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                    <div className="flex min-h-0 flex-1 flex-col @3xl:justify-center @3xl:border-l @3xl:border-line">
                        <div className="mx-3 flex items-center border-t border-line pb-3 pt-4 text-xs font-medium text-accent @lg:mx-6 @3xl:border-t-0 @3xl:pt-0">
                            {t("sectionCount", { label: t("comesIn"), count: active.length })}
                        </div>
                        <div className="min-h-0 space-y-2.5 overflow-hidden px-3 pb-3 pt-0.5 @lg:px-6 @lg:pb-6 @3xl:pb-1">
                            {lorebook.map((entry) => {
                                const on = active.includes(entry);
                                return (
                                    <div key={entry.id} className={`rounded-2xl transition-[opacity,box-shadow] duration-500 ${on ? "opacity-100 ring-1 ring-accent/60" : "opacity-35"}`}>
                                        <EntryRow entry={entry} handle={null} onOpen={noop} onToggle={noop} />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </ChatAppearanceProvider>
    );
}
