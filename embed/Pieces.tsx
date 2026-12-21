import { useEffect, useRef, useState } from "react";
import { ListGroup, useTheme } from "@lettuceai/crisp";
import type { ApiClient } from "@app/api/client";
import { CHAT_DEFAULTS, ChatAppearanceProvider, themeFromPreferences } from "@app/entities/preferences";
import { BondTile, Feelings } from "@app/features/conversations/companion/presentation";
import { MemoryRow } from "@app/features/conversations/memory/MemoryItems";
import { ReplySteps, Turn } from "@app/features/creator/CreatorChat";
import { EntryRow } from "@app/features/library/lorebook-editor/EntryRow";
import { Chat } from "./Chat";
import { bondDefaults, creatorSteps, creatorTurn, lorebook, memories, moods } from "./piece-data";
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

export function CreatorScene() {
    useAppTheme();
    const [shown, setShown] = useState(still ? creatorSteps : 1);
    const ref = usePlay(
        async ({ wait, stopped }) => {
            for (let count = 2; count <= creatorSteps; count += 1) {
                await wait(count === 4 ? 2600 : 1500);
                if (stopped()) return;
                setShown(count);
            }
        },
        () => setShown(1),
    );
    const turn = creatorTurn(shown);
    return (
        <ChatAppearanceProvider value={CHAT_DEFAULTS}>
            <div ref={ref} inert className="flex h-full flex-col justify-end overflow-hidden">
                <div className="flex min-h-full shrink-0 flex-col gap-3"><Turn api={api} turn={turn} canAct live={null} onChanges={noop} onRegenerate={noop} steps={<ReplySteps api={api} turn={turn} canAct onUseAvatar={noop} onEditImage={noop} />} /></div>
            </div>
        </ChatAppearanceProvider>
    );
}

export function LorebookScene() {
    useAppTheme();
    const ref = useReportedHeight();
    return (
        <div ref={ref} inert className="space-y-2.5">
            {lorebook.map((entry) => (
                <EntryRow key={entry.id} entry={entry} handle={null} onOpen={noop} onToggle={noop} />
            ))}
        </div>
    );
}
