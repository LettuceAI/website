import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { LiveChat } from "./LiveChat";
import { More } from "./More";

const ease = [0.25, 0.1, 0.25, 1] as const;

const ALSO = [
    { name: "Image generation", href: "/docs/images" },
    { name: "Text to speech", href: "/docs/tts" },
    { name: "Speech input", href: "/docs/speech-recognition" },
    { name: "Personas", href: "/docs/personas" },
    { name: "Reply helper", href: "/docs/help-me-reply" },
    { name: "Branches", href: "/docs/branching" },
    { name: "Character cards", href: "/docs/characters" },
    { name: "Device sync", href: "/docs/sync" },
    { name: "Backups", href: "/docs/backup-restore" },
] as const;

const reveal = {
    initial: { opacity: 0, y: 40 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.7, ease },
} as const;

function GroupChats() {
    return (
        <motion.div {...reveal} className="grid items-center gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-14">
            <div>
                <h2 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">Put them all in one room</h2>
                <p className="mt-5 text-base leading-relaxed text-white/60 sm:text-lg">
                    Group chats hold several characters in one scene, each with their own personality and memory.
                    Mention one to have them answer, or let them take turns.
                </p>
                <div className="mt-6">
                    <More to="/docs/group-chats">About group chats</More>
                </div>
            </div>
            <div className="relative pb-12">
                <LiveChat
                    scene="band"
                    label="A group chat where a band is stuck at the roadside with a broken van"
                    className="h-[640px] rounded-2xl sm:h-[720px]"
                />
            </div>
        </motion.div>
    );
}

function Memory() {
    return (
        <motion.div {...reveal} className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
            <LiveChat
                bare
                fixed
                scene="memory"
                label="Facts the app saved from a detective story, each marked with its kind"
                className="h-[820px] max-lg:order-last sm:h-[660px]"
            />
            <div className="flex flex-col justify-center">
                <h2 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
                    It remembers what happened hundreds of messages ago
                </h2>
                <p className="mt-5 text-base leading-relaxed text-white/60 sm:text-lg">
                    The app writes down what matters as you play, and before every reply it brings back the parts that apply.
                </p>
                <p className="mt-4 text-base leading-relaxed text-white/60 sm:text-lg">
                    The search runs on Eidos 2, an embedding model we trained for roleplay. It runs on your device, works in 15
                    languages and takes up only 126 MB. On a desktop you can switch to the larger Eidos 2 Pro.
                </p>
                <div className="mt-6">
                    <More to="/blog/lettuce-eidos-2-and-pro">About Eidos 2</More>
                </div>
            </div>
        </motion.div>
    );
}

function Companions() {
    return (
        <motion.div {...reveal} className="rounded-2xl bg-surface-card p-2">
            <div className="grid gap-4 p-6 sm:p-9 lg:grid-cols-2 lg:gap-16">
                <h2 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl">
                    Companions change with what you say
                </h2>
                <div>
                    <p className="text-base leading-relaxed text-white/60 sm:text-lg">
                        Closeness, trust and mood move as you talk. Thymos, our on-device emotion model, reads 28 emotions in 22
                        languages to move them.
                    </p>
                    <div className="mt-5">
                        <More to="/docs/companion-mode">About companions</More>
                    </div>
                </div>
            </div>
            <div className="relative overflow-hidden rounded-xl px-3 pb-14 pt-3 sm:px-10 sm:pt-10">
                <img src="/images/scenes/shore.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <LiveChat
                    bare
                    scene="companion"
                    label="A chat with a companion, with her closeness, trust and feelings moving beside it"
                    className="relative h-[700px] md:h-[680px]"
                />
            </div>
        </motion.div>
    );
}

/** Two people in their own words, large and in the paintings' colours, where the big features end and the tools begin. */
function Voices() {
    return (
        <motion.div {...reveal} className="grid gap-2 lg:grid-cols-[2fr_3fr]">
            <figure className="flex min-h-[300px] flex-col justify-between gap-12 rounded-xl bg-[#ece6d8] p-7 text-[#15140f] sm:min-h-[380px] sm:p-9">
                <blockquote className="text-balance text-2xl font-medium leading-snug tracking-tight sm:text-3xl">
                    “characters feel more consistent here. they dont randomly change personality”
                </blockquote>
                <figcaption className="text-base font-medium">lastingequation</figcaption>
            </figure>
            <figure className="flex min-h-[300px] flex-col justify-between gap-12 rounded-xl bg-[#b7c48f] p-7 text-[#15180c] sm:min-h-[380px] sm:p-9">
                <blockquote className="text-balance text-3xl font-medium leading-tight tracking-tight sm:text-5xl">
                    “been using this for some weeks now and it didnt forget important stuff which is rare”
                </blockquote>
                <figcaption className="text-base font-medium">abrasive_carcass</figcaption>
            </figure>
        </motion.div>
    );
}

const TOOLS = [
    {
        id: "creator",
        tab: "Creator",
        title: "Make a character by talking",
        body: "Describe who you want and answer a few questions. The app writes the character and you change what you like.",
        href: "/docs/smart-creator",
        more: "About the creator",
        scene: "creator",
        label: "The app writing a bass player from a short description",
        backdrop: "/images/scenes/hills.webp",
    },
    {
        id: "lorebooks",
        tab: "Lorebooks",
        title: "Give the world its rules",
        body: "Lorebooks hold the places, history and rules of your world, and join the conversation when they come up.",
        href: "/docs/lorebooks",
        more: "About lorebooks",
        scene: "lorebook",
        label: "Lorebook entries about a hotel coming in as a message mentions them",
        backdrop: "/images/scenes/woods.webp",
    },
] as const;

/** One wide window on a painting, with a tab for each tool it can show. */
function Tools() {
    const [current, setCurrent] = useState<(typeof TOOLS)[number]["id"]>("creator");
    const tool = TOOLS.find((item) => item.id === current) ?? TOOLS[0];
    return (
        <motion.div {...reveal}>
            <div className="flex flex-wrap items-end justify-between gap-6">
                <h2 className="max-w-xl text-balance text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
                    The characters, and the world they live in
                </h2>
                <div role="tablist" aria-label="Tools" className="inline-flex rounded-full bg-surface-card p-1">
                    {TOOLS.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            id={`tool-tab-${item.id}`}
                            aria-selected={item.id === current}
                            aria-controls="tool-panel"
                            onClick={() => setCurrent(item.id)}
                            className={cn(
                                "rounded-full px-4 py-2 text-[15px] font-medium transition-colors",
                                item.id === current ? "bg-white/10 text-white" : "text-white/55 hover:text-white",
                            )}
                        >
                            {item.tab}
                        </button>
                    ))}
                </div>
            </div>
            <div id="tool-panel" role="tabpanel" aria-labelledby={`tool-tab-${tool.id}`} className="mt-8">
                <div className="relative overflow-hidden rounded-2xl">
                    {TOOLS.map((item) => (
                        <img
                            key={item.id}
                            src={item.backdrop}
                            alt=""
                            loading="lazy"
                            className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-700", item.id === current ? "opacity-100" : "opacity-0")}
                        />
                    ))}
                    <div className="relative px-3 pb-12 pt-6 sm:px-10 sm:pb-20 sm:pt-16">
                        <div className="relative mx-auto max-w-[940px]">
                            <LiveChat key={tool.id} scene={tool.scene} label={tool.label} className="h-[780px] rounded-xl sm:h-[640px]" replayCorner="top" />
                        </div>
                    </div>
                </div>
                <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
                    <h3 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{tool.title}</h3>
                    <div>
                        <p className="max-w-xl text-base leading-relaxed text-white/60 sm:text-lg">{tool.body}</p>
                        <div className="mt-4">
                            <More to={tool.href}>{tool.more}</More>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function Also() {
    return (
        <p className="mt-10 max-w-4xl text-lg leading-loose text-white/45">
            Also in the app:{" "}
            {ALSO.map((item, index) => (
                <span key={item.name}>
                    <Link to={item.href} className="text-white/80 underline decoration-white/20 underline-offset-4 hover:text-white hover:decoration-white/60">
                        {item.name.toLowerCase()}
                    </Link>
                    {index < ALSO.length - 1 ? ", " : "."}
                </span>
            ))}
        </p>
    );
}

export function FeaturesSection() {
    return (
        <section className="overflow-hidden bg-surface pb-14 pt-12 sm:pb-20">
            <div className="mx-auto max-w-[1280px] space-y-24 px-6 sm:space-y-36 sm:px-10">
                <GroupChats />
                <Memory />
                <Companions />
                <Voices />
                <div>
                    <Tools />
                    <Also />
                </div>
            </div>
        </section>
    );
}
