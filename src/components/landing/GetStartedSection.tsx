import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { FaAndroid, FaApple, FaLinux, FaWindows } from "react-icons/fa";
import type { IconType } from "react-icons";
import { LiveChat } from "./LiveChat";
import { Band } from "./Band";

const PLATFORMS: { name: string; note: string; icon: IconType }[] = [
    { name: "Android", note: "APK from GitHub releases", icon: FaAndroid },
    { name: "Windows", note: "CPU, NVIDIA or Vulkan build", icon: FaWindows },
    { name: "macOS", note: "Apple Silicon and Intel", icon: FaApple },
    { name: "Linux", note: "CPU, NVIDIA or Vulkan build", icon: FaLinux },
];

const GUIDES = [
    { title: "Quick start", href: "/docs/quickstart" },
    { title: "Getting an API key", href: "/docs/api-keys" },
    { title: "Running models locally", href: "/docs/models" },
    { title: "Backup and restore", href: "/docs/backup-restore" },
];

export function GetStartedSection() {
    return (
        <Band>
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
                <div className="self-center">
                    <h2 className="text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl">Get started</h2>
                    <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
                        Install the app, add a key or a local model, and pick a character. The quick start walks you through it
                        in a few minutes.
                    </p>
                    <ul className="mt-10 border-t border-white/10">
                        {PLATFORMS.map(({ name, note, icon: Icon }) => (
                            <li key={name} className="border-b border-white/10">
                                <Link to="/download" className="group flex items-center gap-4 py-4">
                                    <Icon className="h-5 w-5 shrink-0 text-white/70 transition-colors group-hover:text-white" />
                                    <span className="text-lg font-semibold text-white">{name}</span>
                                    <span className="ml-auto text-right text-sm text-white/55">{note}</span>
                                    <ChevronRight className="h-4 w-4 shrink-0 text-white/40 transition-all group-hover:translate-x-1 group-hover:text-white" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
                        {GUIDES.map((guide) => (
                            <Link key={guide.href} to={guide.href} className="text-[15px] font-medium text-white/70 underline decoration-white/20 underline-offset-4 hover:text-white hover:decoration-white/60">
                                {guide.title}
                            </Link>
                        ))}
                    </div>
                </div>
                <div className="relative overflow-hidden rounded-2xl px-3 pb-14 pt-3 sm:py-14">
                    <img src="/images/scenes/dusk.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                    <LiveChat
                        scene="tomas"
                        label="A chat on a phone with Tomas, a fisherman, on a stormy harbour"
                        className="relative mx-auto h-[660px] w-full max-w-[380px] rounded-[2rem]"
                    />
                </div>
            </div>
        </Band>
    );
}
