import { ArrowUpRight } from "lucide-react";
import { FaDiscord, FaGithub } from "react-icons/fa";
import type { IconType } from "react-icons";
import { links } from "@/config/links";
import { useGitHubStats } from "@/hooks/useGitHubStats";
import { Band } from "./Band";

const QUOTES = [
    { text: "My characters have never felt more alive using LettuceAI", name: "ShadowLancaster" },
    { text: "Using this rather than other apps out there because it give me control", name: "nmslol123" },
    { text: "first day was confusing but after you understand how memory works its actually good", name: "TheObeseBoardroom" },
    { text: "i stopped noticing the app and just talk which is good sign", name: "SleepyBadger" },
    { text: "i was expecting another hype app but its actually usable long term", name: "RuddySetup" },
    { text: "better long chats. short chats feel same everywhere anyway", name: "gleamingsharpness7" },
    { text: "memory doesnt feel forced. it comes up when it makes sense", name: "KaleidoscopicMeans" },
    { text: "way less random replies compared to what i used before", name: "violent_curator" },
] as const;

function Place({ href, icon: Icon, name, note }: { href: string; icon: IconType; name: string; note: string }) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 rounded-lg bg-surface-card p-6 transition-colors hover:bg-surface-hover">
            <Icon className="h-7 w-7 shrink-0 text-white" />
            <span className="min-w-0">
                <span className="block text-lg font-semibold text-white">{name}</span>
                <span className="block text-sm text-white/55">{note}</span>
            </span>
            <ArrowUpRight className="ml-auto h-5 w-5 shrink-0 text-white/40 transition-colors group-hover:text-white" />
        </a>
    );
}

export function CommunitySection() {
    const { stars, commits, loading } = useGitHubStats("LettuceAI", "app");
    return (
        <Band>
            <h2 className="text-center text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">Built in the open, with the people who use it</h2>
            <div className="mt-12 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {QUOTES.map((quote) => (
                    <figure key={quote.name} className="flex flex-col justify-between gap-8 rounded-lg bg-surface-card p-6">
                        <blockquote className="text-lg leading-relaxed text-white/85">{quote.text}</blockquote>
                        <figcaption className="text-sm text-white/50">{quote.name}</figcaption>
                    </figure>
                ))}
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <Place
                    href={links.githubRepo}
                    icon={FaGithub}
                    name="GitHub"
                    note={loading || stars === 0 ? "Read the code, report a bug or send a pull request" : `${stars.toLocaleString("en")} stars, ${commits.toLocaleString("en")} commits`}
                />
                <Place href={links.discord} icon={FaDiscord} name="Discord" note="Get help and share characters" />
            </div>
        </Band>
    );
}
