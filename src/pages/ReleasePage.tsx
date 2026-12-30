import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { SEO } from "@/components/common/SEO";
import { Band } from "@/components/landing/Band";
import { LiveChat } from "@/components/landing/LiveChat";
import { More } from "@/components/landing/More";
import { SceneImage } from "@/components/landing/SceneImage";
import { ReleaseHero } from "@/components/release/ReleaseHero";

interface Point {
    name: string;
    body: string;
}

const GROUPS: Point[] = [
    { name: "Who heard what", body: "Whisper to one of them and the others don't know. You can correct who heard a message from its menu." },
    { name: "Scene images", body: "Make a picture of the moment with the characters who are in the room." },
    { name: "Time and notes", body: "Groups can know what time it is and keep scheduled notes, with a default for each group." },
];

const FEELINGS: Point[] = [
    { name: "Six feelings", body: "Each one builds up and fades with the messages, at its own strength." },
    { name: "Their own words count", body: "Companions react to what they say themselves. In 2.x only your messages moved them." },
    { name: "A pause switch", body: "Stop relationship and emotion changes for a chat whenever you want to." },
];

const MEMORY: Point[] = [
    { name: "Long memories are kept", body: "2.x refused anything over 280 bytes. That limit is gone." },
    { name: "Edits are not copies", body: "A changed number, day or name is a new fact now, not a duplicate." },
    { name: "Pinned means pinned", body: "The model can no longer delete a memory you pinned." },
    { name: "You can take it back", body: "Bring skipped, deleted or cooled memories back from the activity log." },
];

const LOREBOOKS: Point[] = [
    { name: "Secondary keywords", body: "Fire an entry only when a second word is there too, or only when it is not. The same four conditions as SillyTavern." },
    { name: "Test before you play", body: "Type any text in the new trigger preview and see which entries it wakes up." },
    { name: "Personas bring theirs", body: "The lorebooks of your persona now work in group chats as well." },
];

const FIXED = [
    {
        name: "Sync",
        before: "It was not stable, and that is the one thing sync has to be.",
        now: "The engine and its screens are completely new. Connect two devices, approve it, done. You can also set up a new install by syncing from the device you already use.",
        href: "/docs/sync",
    },
    {
        name: "Local models",
        before: "Many newer models were missing, and the offloading and memory numbers were hard to make sense of.",
        now: "Newer models are supported, and you see how much memory a model takes on each graphics card before you download it.",
        href: "/docs/models",
    },
    {
        name: "Images",
        before: "Models with their own text encoders and some of the image services you connect with a key gave trouble.",
        now: "Both work properly. You can also paint an edit mask in the Playground and fix the trigger words of a LoRA.",
        href: "/docs/images",
    },
    {
        name: "Voice",
        before: "Your OpenRouter and NanoGPT accounts were only good for chat and images.",
        now: "They cover text to speech and speech to text too, with the key you already added.",
        href: "/docs/tts",
    },
];

const ALSO = [
    {
        name: "Chats",
        items: ["Choose the buttons and menu items on messages", "Delete a message and undo it", "HTML in messages", "AM/PM timestamps"],
    },
    {
        name: "Characters",
        items: ["Duplicate characters, personas and lorebooks", "Archive characters you are not using", "Persona intros the model never sees", "Review prompt updates before they replace yours"],
    },
    {
        name: "Memory",
        items: ["Eidos 2 and Eidos 2 Pro memory models", "Chapter summaries for very long chats", "Archive recall for older chapters", "Updates continue after a restart"],
    },
    {
        name: "Local models",
        items: ["DSpark next to DFlash and MTP", "Separate types for the K and V caches", "A message context window for each model", "Compare the speed of your models"],
    },
    {
        name: "App",
        items: ["Light or dark mode, accent and theme", "API keys in your system's credential store", "Updates download inside the app on Windows and macOS", "Page transitions on phones"],
    },
    {
        name: "Backups",
        items: ["Large libraries back up and restore", "The current step and progress on screen", "Choose where to save them on Android", "One button to move from 2.x"],
    },
];

const LANGUAGES = [
    "English", "Deutsch", "Español", "Français", "Italiano", "Português", "Nederlands", "Polski", "Norsk", "Ελληνικά", "Русский", "Türkçe",
    "日本語", "한국어", "简体中文", "繁體中文", "हिन्दी", "Bahasa Indonesia", "Tiếng Việt", "Filipino",
];
const NEW_LANGUAGES = ["Magyar", "Čeština", "Українська", "ไทย"];

const STEPS = [
    { name: "Make a backup in 2.x", body: "Do this first, and keep the file somewhere safe." },
    { name: "Update to 2.2.7 if yours is older than 2.2.0", body: "Open it once so it can bring your data up to date." },
    { name: "Install 3.0 and press Migrate data", body: "Keep the app open until it finishes. Your characters, chats, memories and media come with you." },
];

/** A full-width block that opens a chapter, in the site's own dark tones. */
function Panel({ children }: { children: ReactNode }) {
    return (
        <section className="bg-surface px-2 pt-2">
            <div className="overflow-hidden rounded-2xl bg-white/[0.05] text-white">
                <div className="relative mx-auto max-w-[1280px] px-6 sm:px-10">{children}</div>
            </div>
        </section>
    );
}

function Title({ children }: { children: ReactNode }) {
    return <h2 className="text-balance text-5xl font-bold leading-[0.98] tracking-[-0.045em] sm:text-7xl lg:text-8xl">{children}</h2>;
}

function Intro({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-16">
            <h2 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">{title}</h2>
            <div className="text-base leading-relaxed text-white/70 sm:text-lg">{children}</div>
        </div>
    );
}

function Points({ items }: { items: Point[] }) {
    return (
        <dl className="mt-10 grid gap-x-12 gap-y-8 sm:mt-12 md:grid-cols-3">
            {items.map((item) => (
                <div key={item.name}>
                    <dt className="text-xl font-semibold text-white">{item.name}</dt>
                    <dd className="mt-2 leading-relaxed text-white/65">{item.body}</dd>
                </div>
            ))}
        </dl>
    );
}

export function ReleasePage() {
    return (
        <>
            <SEO
                title="LettuceAI 3.0"
                description="LettuceAI 3.0 is a new app from an empty folder. Companions join group chats, feelings make sense, and Smart Creator, sync and local models were rebuilt."
                path="/3.0"
            />
            <main className="bg-surface">
                <ReleaseHero />

                <Panel>
                    <div className="py-14 sm:py-20">
                        <Title>Companions can join the group now</Title>
                        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70 sm:text-xl">
                            Each one keeps their own memories and their own feelings about you. Two companions can sit through the same
                            evening and come out of it with very different opinions of you.
                        </p>
                        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-5 lg:grid-cols-4">
                            {["The northern gate", "The harbour job", "Council of the crown", "Mireille's table"].map((name, index) => (
                                <img key={name} src={`/images/release/group-${index + 1}.webp`} width={560} height={747} alt={`${name}, a group chat in the app`} loading="lazy" className="h-auto w-full rounded-2xl" />
                            ))}
                        </div>
                    </div>
                </Panel>
                <Band>
                    <div className="relative">
                        <LiveChat
                            scene="band"
                            label="A group chat where a band is stuck at the roadside with a broken van"
                            className="h-[640px] rounded-2xl sm:h-[720px]"
                        />
                    </div>
                    <Points items={GROUPS} />
                    <div className="mt-8">
                        <More to="/docs/group-chats">About group chats</More>
                    </div>
                </Band>

                <Band>
                    <Intro title="You can see how they feel, and why">
                        <p>
                            Feelings build up and fade message by message, and every reply shows what it changed. Swipe, edit or
                            delete the last message and its effect is worked out again, so a reply you threw away leaves no mark.
                            Thymos, the model that reads the emotion, runs on your device.
                        </p>
                        <div className="mt-5">
                            <More to="/docs/companion-mode">About companions</More>
                        </div>
                    </Intro>
                    <div className="relative mt-10 overflow-hidden rounded-2xl px-3 pb-14 pt-3 sm:mt-14 sm:px-10 sm:pt-10">
                        <SceneImage scene="shore" />
                        <LiveChat
                            bare
                            scene="companion"
                            label="A chat with a companion, with her closeness, trust and feelings moving beside it"
                            className="relative h-[700px] md:h-[680px]"
                        />
                    </div>
                    <Points items={FEELINGS} />
                </Band>

                <Panel>
                    <div className="grid gap-12 pt-14 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-16">
                        <div className="lg:pb-20">
                            <Title>They remember it properly</Title>
                            <dl className="mt-10 grid gap-x-10 gap-y-7 sm:mt-14 sm:grid-cols-2">
                                {MEMORY.map((item) => (
                                    <div key={item.name}>
                                        <dt className="text-xl font-semibold leading-snug">{item.name}</dt>
                                        <dd className="mt-2 leading-relaxed text-white/65">{item.body}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                        <img
                            src="/images/release/memory.webp"
                            width={960}
                            height={1367}
                            alt="Saved memories with their kind and source, and a companion's closeness, trust and feelings"
                            loading="lazy"
                            className="-mb-10 h-auto w-full max-w-[480px] self-end rounded-[1.75rem] ring-1 ring-white/10 max-lg:mx-auto lg:-mb-16"
                        />
                    </div>
                </Panel>

                <Band>
                    <Intro title="Smart Creator is worth using now">
                        <p>
                            The old one was clunky, so we rebuilt it. You talk about the character and watch the draft take shape
                            beside the chat. See exactly what will change before anything is saved, go back to an earlier version,
                            and pick up later where you left off.
                        </p>
                        <div className="mt-5">
                            <More to="/docs/smart-creator">About Smart Creator</More>
                        </div>
                    </Intro>
                    <div className="relative mt-10 overflow-hidden rounded-2xl px-3 pb-12 pt-6 sm:mt-14 sm:px-10 sm:pb-20 sm:pt-16">
                        <SceneImage scene="hills" />
                        <div className="relative mx-auto max-w-[940px]">
                            <LiveChat
                                scene="creator"
                                label="The app writing a bass player from a short description"
                                className="h-[780px] rounded-xl sm:h-[640px]"
                                replayCorner="top"
                            />
                        </div>
                    </div>
                </Band>

                <Band>
                    <Intro title="Lorebooks that fire when you mean it">
                        <p>
                            An entry can now ask for more than one word before it speaks up, and you can check what fires before it
                            ever reaches a chat.
                        </p>
                        <div className="mt-5">
                            <More to="/docs/lorebooks">About lorebooks</More>
                        </div>
                    </Intro>
                    <div className="relative mt-10 overflow-hidden rounded-2xl px-3 pb-12 pt-6 sm:mt-14 sm:px-10 sm:pb-20 sm:pt-16">
                        <SceneImage scene="valley" />
                        <div className="relative mx-auto max-w-[940px]">
                            <LiveChat
                                scene="lorebook"
                                label="A chat where lorebook entries light up when their keywords come up"
                                className="h-[780px] rounded-xl sm:h-[640px]"
                                replayCorner="top"
                            />
                        </div>
                    </div>
                    <Points items={LOREBOOKS} />
                </Band>

                <Band>
                    <h2 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">The things that annoyed you</h2>
                    <div className="mt-10 grid gap-3 sm:mt-14 lg:grid-cols-2">
                        {FIXED.map((item) => (
                            <article key={item.name} className="flex flex-col rounded-2xl bg-white/[0.05] p-6 sm:p-9">
                                <h3 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{item.name}</h3>
                                <p className="mt-6 text-sm font-semibold text-white/50">In 2.x</p>
                                <p className="mt-1 leading-relaxed text-white/60">{item.before}</p>
                                <p className="mt-5 text-sm font-semibold text-white">In 3.0</p>
                                <p className="mb-6 mt-1 text-lg leading-relaxed text-white/90">{item.now}</p>
                                <div className="mt-auto">
                                    <More to={item.href}>Read the guide</More>
                                </div>
                            </article>
                        ))}
                    </div>
                </Band>

                <Band>
                    <Intro title="And everything else that is new">
                        <p>The smaller things you will run into over the first few days.</p>
                        <div className="mt-5">
                            <More to="/changelog">Full changelog</More>
                        </div>
                    </Intro>
                    <div className="mt-10 grid gap-x-12 gap-y-12 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
                        {ALSO.map((group) => (
                            <div key={group.name}>
                                <h3 className="text-xl font-semibold text-white">{group.name}</h3>
                                <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
                                    {group.items.map((item) => (
                                        <li key={item} className="py-3 leading-snug text-white/70">
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </Band>

                <Band>
                    <h2 className="sr-only">24 languages</h2>
                    <p className="flex flex-wrap gap-x-5 gap-y-1 text-3xl font-bold leading-[1.25] tracking-tight text-white/30 sm:gap-x-8 sm:text-5xl sm:leading-[1.25]">
                        {NEW_LANGUAGES.map((name) => (
                            <span key={name} className="text-white">
                                {name}
                            </span>
                        ))}
                        {LANGUAGES.map((name) => (
                            <span key={name}>{name}</span>
                        ))}
                    </p>
                    <p className="mt-8 text-lg text-white/70">24 languages, and the first four are new in 3.0.</p>
                </Band>

                <Band>
                    <div className="rounded-2xl bg-[#d3f03c] p-7 text-[#003e20] sm:p-12">
                        <h2 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">Coming from 2.x?</h2>
                        <ol className="mt-10 grid gap-x-12 gap-y-8 lg:grid-cols-3">
                            {STEPS.map((step, index) => (
                                <li key={step.name}>
                                    <span className="text-5xl font-bold tracking-tight">{index + 1}</span>
                                    <h3 className="mt-3 text-xl font-semibold leading-snug">{step.name}</h3>
                                    <p className="mt-2 leading-relaxed text-[#003e20]/80">{step.body}</p>
                                </li>
                            ))}
                        </ol>
                        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4">
                            <Link to="/download" className="inline-flex h-12 items-center rounded-xl bg-[#003e20] px-7 text-[15px] font-semibold text-white transition-opacity hover:opacity-85">
                                Download 3.0
                            </Link>
                            <Link to="/changelog" className="text-[15px] font-semibold underline decoration-[#003e20]/40 underline-offset-4 hover:decoration-[#003e20]">
                                Full changelog
                            </Link>
                        </div>
                    </div>
                </Band>
            </main>
        </>
    );
}
