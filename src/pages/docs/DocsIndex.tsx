import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { SEO } from "@/components/common/SEO";
import { buildBreadcrumbSchema } from "@/config/schemas";
import { docsNav } from "@/config/docs-nav";
import { cn } from "@/lib/utils";

const ease = [0.25, 0.1, 0.25, 1] as const;

const summaries: Record<string, string> = {
    "/docs/installation": "Get the app onto your phone or computer.",
    "/docs/quickstart": "Connect a provider, pick a model and send your first message.",
    "/docs/ai-basics": "Characters, providers, tokens and context, explained from zero.",
    "/docs/api-keys": "Where to get a key for each provider, and how to add it.",
    "/docs/providers": "What a provider is and why you might use more than one.",
    "/docs/models": "How models differ and what temperature, top-p and the rest do.",
    "/docs/model-browser": "Find, download and run GGUF models on your own computer.",
    "/docs/multi-gpu": "Split one local model across several graphics cards.",
    "/docs/ollama": "Use the models on your Ollama server.",
    "/docs/sprout": "Let the app see the hardware of the machine running Ollama.",
    "/docs/host-api": "Serve your models to other apps and devices on your network.",
    "/docs/images": "Portraits, scene pictures and the image providers that make them.",
    "/docs/accessibility": "Sounds, haptics, voice input and screen readers.",
    "/docs/characters": "Write a character, give it a scene, import cards.",
    "/docs/chat-templates": "Reusable openings with several starting messages.",
    "/docs/personas": "Who you are in the story.",
    "/docs/group-chats": "Several characters in one scene.",
    "/docs/chat-widgets": "A side panel with character info, trackers, notes and dice.",
    "/docs/branching": "Try another direction from any message without losing the original.",
    "/docs/discovery": "Browse and import characters other people shared.",
    "/docs/system-prompts": "Build the instructions the model gets, piece by piece.",
    "/docs/companion-mode": "A character whose mood and closeness change with you.",
    "/docs/memory": "How the app keeps long chats consistent.",
    "/docs/lorebooks": "World details that join the chat when they come up.",
    "/docs/sync": "Move everything between your devices, encrypted.",
    "/docs/help-me-reply": "Suggested replies when you are stuck.",
    "/docs/tts": "Let characters speak out loud.",
    "/docs/speech-recognition": "Talk instead of typing, transcribed on your device.",
    "/docs/smart-creator": "Describe a character and let the app write it with you.",
    "/docs/security": "Content filter, certificates and analytics settings.",
    "/docs/usage": "Tokens and cost per request, with charts and export.",
    "/docs/backup-restore": "Password-protected backups, and restoring them anywhere.",
    "/faq": "Short answers to the questions people ask most.",
};

const startHere = ["/docs/installation", "/docs/quickstart", "/docs/ai-basics"];

export function DocsIndex() {
    const items = docsNav.flatMap((section) => section.items);
    const start = startHere.map((href) => items.find((item) => item.href === href)).filter((item) => item !== undefined);
    const sections = docsNav
        .map((section) => ({ ...section, items: section.items.filter((item) => item.href !== "/docs" && !startHere.includes(item.href)) }))
        .filter((section) => section.items.length > 0);

    return (
        <>
            <SEO
                title="Documentation"
                description="LettuceAI documentation: installation, providers and models, characters, memory, group chats and every other feature."
                path="/docs"
                jsonLd={buildBreadcrumbSchema([
                    { name: "Home", path: "/" },
                    { name: "Docs", path: "/docs" },
                ])}
            />
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
                <h1 className="text-[2.4rem] font-bold leading-[1.05] tracking-tight text-white sm:text-5xl">Documentation</h1>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/70">
                    How to install LettuceAI, connect a model, and use everything in the app. If you are new, start with these three.
                </p>

                <ul className="mt-10 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {start.map((item, index) => (
                        <li key={item.href}>
                            <Link
                                to={item.href}
                                className={cn(
                                    "flex h-full flex-col rounded-lg p-6 transition-colors sm:min-h-48",
                                    index === 0 ? "bg-[#b7c48f] text-[#1b1f10] hover:bg-[#c3cf9d]" : "bg-surface-card text-white hover:bg-surface-hover",
                                )}
                            >
                                <span className="text-xl font-bold tracking-tight">{item.title}</span>
                                <span className="mt-2 leading-snug opacity-75 sm:mt-auto sm:pt-6">{summaries[item.href]}</span>
                            </Link>
                        </li>
                    ))}
                </ul>

                {sections.map((section) => (
                    <section key={section.title} className="mt-16">
                        <h2 className="text-3xl font-bold tracking-tight text-white">{section.title}</h2>
                        <ul className="mt-6 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                            {section.items.map((item) => {
                                return (
                                    <li key={item.href} className="border-t border-white/10">
                                        <Link to={item.href} className="group block py-4">
                                            <span className="inline-flex items-center gap-0.5 text-[17px] font-semibold text-white">
                                                {item.title}
                                                <ChevronRight strokeWidth={2.75} className="mt-0.5 h-4 w-4 text-white/35 transition group-hover:translate-x-0.5 group-hover:text-white" />
                                            </span>
                                            {summaries[item.href] && <span className="mt-0.5 block text-[15px] leading-snug text-white/60">{summaries[item.href]}</span>}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}
            </motion.div>
        </>
    );
}
