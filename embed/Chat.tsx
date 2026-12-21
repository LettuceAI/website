import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Composer, useTheme } from "@lettuceai/crisp";
import type { ParticipantView, TimelineMessage } from "@app/api/generated/bindings";
import { CHAT_DEFAULTS, ChatAppearanceProvider, themeFromPreferences } from "@app/entities/preferences";
import { ChatHeader } from "@app/features/conversations/components/ChatHeader";
import { MessageRow } from "@app/features/conversations/components/MessageRow";
import { ParticipantsBar } from "@app/features/conversations/components/ParticipantsBar";
import { PendingReply, StreamingReply } from "@app/features/conversations/components/StreamingReply";
import { GenerationStore } from "@app/features/conversations/data/generation-store";
import { groupOf } from "@app/features/conversations/data/messages";
import { still, usePlay } from "./play";
import type { Line, Scene } from "./scenes";

const noop = (): void => {};
const search = { open: false, text: "", query: "", hits: [], index: 0, current: null, start: noop, stop: noop, setText: noop, step: noop };

function messageOf(line: Line, index: number, at: number): TimelineMessage {
    return {
        id: `m${index}`,
        role: line.who === "you" ? "user" : "assistant",
        author_participant_id: line.who,
        parts: [{ type: "text", text: line.text }],
        reasoning: null,
        created_at: at,
        effective_time: at,
        candidate_index: null,
        candidate_count: 1,
        pinned: false,
        scene_image: null,
    };
}

export function Chat({ scene, onStep = noop }: { scene: Scene; onStep?: (arrived: number) => void }) {
    const { t } = useTranslation("conversations");
    const { setTheme } = useTheme();
    const [store] = useState(() => new GenerationStore());
    const [lines, setLines] = useState<readonly Line[]>(still ? [...scene.before, ...scene.live] : scene.before);
    const [draft, setDraft] = useState("");
    const [speaking, setSpeaking] = useState<{ who: string; started: boolean } | null>(null);
    const [phone, setPhone] = useState(window.innerWidth < 560);
    const [start] = useState(() => Date.now());
    const pace = scene.pace ?? 1;

    const ref = usePlay(
        async ({ wait, stopped }) => {
            await wait(1400 * pace);
            for (const [index, line] of scene.live.entries()) {
                if (stopped()) return;
                if (line.who === "you") {
                    for (let end = 1; end <= line.text.length && !stopped(); end += 1) {
                        setDraft(line.text.slice(0, end));
                        await wait(45 * pace);
                    }
                    await wait(700 * pace);
                    if (stopped()) return;
                    setDraft("");
                } else {
                    store.begin(null, null);
                    setSpeaking({ who: line.who, started: false });
                    await wait(1500 * pace);
                    if (stopped()) return;
                    setSpeaking({ who: line.who, started: true });
                    for (const word of line.text.match(/\S+\s*/g) ?? []) {
                        if (stopped()) return;
                        store.appendDelta(word, null);
                        await wait(115 * pace);
                    }
                    if (stopped()) return;
                    setSpeaking(null);
                    store.clear();
                }
                setLines((current) => [...current, line]);
                onStep(index + 1);
                await wait(1600 * pace);
            }
        },
        () => {
            store.clear();
            setSpeaking(null);
            setDraft("");
            setLines(scene.before);
            onStep(0);
        },
    );

    useEffect(() => setTheme(themeFromPreferences({}, true)), [setTheme]);
    useEffect(() => {
        const root = ref.current;
        if (!root) return;
        const observer = new ResizeObserver(() => setPhone(root.clientWidth < 560));
        observer.observe(root);
        return () => observer.disconnect();
    }, [ref]);

    const participants = useMemo<ParticipantView[]>(
        () =>
            Object.entries(scene.cast).map(([id, person]) => ({
                id,
                role: id === "you" ? "user" : "character",
                name: person.name,
                character_id: id === "you" ? null : id,
                avatar: { asset_id: id, url: person.face },
            })),
        [scene],
    );
    const characters = participants.filter((person) => person.role === "character");
    const messages = useMemo(() => lines.map((line, index) => messageOf(line, index, start - Math.max(0, scene.before.length - index) * 120_000)), [lines, scene, start]);
    const speaker = speaking ? scene.cast[speaking.who] : undefined;
    const author = speaker ? { name: speaker.name, avatar: speaker.face } : undefined;

    return (
        <ChatAppearanceProvider value={CHAT_DEFAULTS}>
            <div ref={ref} inert className="@container flex h-full flex-col overflow-hidden bg-surface">
                <ChatHeader
                    name={scene.title}
                    avatar={characters[0]?.avatar?.url ?? null}
                    {...(scene.group ? { faces: characters.map((person) => ({ name: person.name, src: person.avatar?.url ?? null })) } : {})}
                    phone={phone}
                    memory={{ count: scene.memories, busy: false }}
                    search={search}
                    onBack={noop}
                    onOptions={noop}
                    onMemory={noop}
                />
                <div className={`flex min-h-0 flex-1 flex-col justify-end overflow-hidden ${scene.group ? "pb-24" : "pb-6"} ${phone ? "px-3" : "px-6"}`}>
                    <div className="flex min-h-full shrink-0 flex-col">
                    {messages.map((message, index) => (
                        <motion.div key={message.id} layout="position" transition={{ duration: 0.25 }} className="shrink-0">
                            <MessageRow
                                message={message}
                                group={groupOf(messages, index)}
                                participants={participants}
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
                    ))}
                    {speaking && (
                        <div className="shrink-0">
                            {speaking.started ? <StreamingReply store={store} author={author} group="only" /> : <PendingReply author={author} group="only" />}
                        </div>
                    )}
                    </div>
                </div>
                <div className="relative shrink-0 px-3 pb-2.5 pt-2 @xl:px-6">
                    {scene.group && (
                        <div className="absolute inset-x-3 bottom-full z-10 @xl:inset-x-6"><ParticipantsBar
                            members={characters.map((person) => ({ id: person.id, characterId: person.id, name: person.name, avatar: person.avatar?.url ?? null, muted: false }))}
                            draft={draft}
                            setDraft={noop}
                            disabled={false}
                            director={null}
                            onSelect={noop}
                            onToggleMute={noop}
                        /></div>
                    )}
                    <Composer
                        value={draft}
                        onChange={noop}
                        onSend={noop}
                        onContinue={noop}
                        onAttach={noop}
                        sending={speaking !== null}
                        onStop={noop}
                        placeholder={t("composer.placeholder", { name: scene.title })}
                    />
                </div>
            </div>
        </ChatAppearanceProvider>
    );
}

