import { motion } from "framer-motion";
import { FaAndroid, FaWindows, FaLinux, FaApple, FaGithub } from "react-icons/fa";
import { Link } from "react-router-dom";
import { links } from "@/config/links";
import { LiveChat } from "./LiveChat";
import { ProviderStrip } from "./ProviderStrip";
import { ThemePicker } from "./ThemePicker";

const ease = [0.25, 0.1, 0.25, 1] as const;

export function HeroSection() {
    return (
        <section className="bg-surface">
            <div className="mx-auto max-w-[1280px] px-6 pb-20 pt-28 sm:px-10 sm:pb-28 sm:pt-32">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease }}
                    className="grid gap-7 lg:grid-cols-2 lg:items-end lg:gap-16"
                >
                    <h1 className="text-balance text-[2.4rem] font-bold leading-[1.05] tracking-tight text-white sm:text-6xl">
                        The open source home for AI roleplay
                    </h1>
                    <div>
                        <p className="max-w-xl text-base leading-relaxed text-white/60 sm:text-lg">
                            A free AI roleplay app with characters that remember the story. Bring your own API key or run models
                            on your own machine. No account, no subscription.
                        </p>
                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <Link
                                to="/download"
                                className="inline-flex h-12 items-center rounded-xl bg-primary px-7 text-[15px] font-semibold text-white transition-colors hover:bg-primary/85"
                            >
                                Download for free
                            </Link>
                            <a
                                href={links.githubRepo}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/10 px-6 text-[15px] font-semibold text-white/75 transition-colors hover:border-white/20 hover:text-white"
                            >
                                <FaGithub className="h-4 w-4" />
                                Source code
                            </a>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, delay: 0.2, ease }}
                    className="relative mt-10 overflow-hidden rounded-xl py-10 sm:mt-12 sm:px-[9%] sm:py-[6%]"
                >
                    <img src="/images/scenes/valley.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <LiveChat
                        scene="june"
                        eager
                        label="A chat with June, a detective, about a hotel lift that stops on a floor that does not exist"
                        className="relative mx-auto h-[540px] w-[84%] rounded-[1.75rem] sm:h-auto sm:aspect-[2368/1728] sm:w-full sm:rounded-xl"
                    />
                </motion.div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/50">
                        <span className="inline-flex items-center gap-1.5"><FaAndroid className="h-3.5 w-3.5" /> Android</span>
                        <span className="inline-flex items-center gap-1.5"><FaWindows className="h-3.5 w-3.5" /> Windows</span>
                        <span className="inline-flex items-center gap-1.5"><FaApple className="h-3.5 w-3.5" /> macOS</span>
                        <span className="inline-flex items-center gap-1.5"><FaLinux className="h-3.5 w-3.5" /> Linux</span>
                    </div>
                    <ThemePicker />
                </div>

                <ProviderStrip />
            </div>
        </section>
    );
}
