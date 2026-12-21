import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { SEO } from "@/components/common/SEO";

const ease = [0.25, 0.1, 0.25, 1] as const;

const places = [
    { title: "Home", body: "What LettuceAI is.", href: "/" },
    { title: "Download", body: "The app for Android, Windows, macOS and Linux.", href: "/download" },
    { title: "Documentation", body: "Setup, providers, memory and every feature.", href: "/docs" },
    { title: "Blog", body: "Releases and how the app is built.", href: "/blog" },
    { title: "FAQ", body: "Short answers to common questions.", href: "/faq" },
];

export function NotFoundPage() {
    const { pathname } = useLocation();

    return (
        <>
            <SEO title="Page not found" noIndex />
            <main className="bg-surface">
                <section className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-[1280px] content-center gap-x-16 gap-y-12 px-6 pb-14 pt-28 sm:px-10 lg:grid-cols-2">
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="self-center">
                        <h1 className="text-balance text-[2.6rem] font-bold leading-[1.03] tracking-tight text-white sm:text-6xl">There is no page here</h1>
                        <p className="mt-6 text-base leading-relaxed text-white/70 sm:text-lg">
                            Nothing lives at <span className="break-all rounded-md bg-surface-card px-1.5 py-0.5 font-mono text-[0.9em] text-white">{pathname}</span>. The link may
                            be old, or the address may have a typo.
                        </p>
                        <ul className="mt-10 border-t border-white/10">
                            {places.map((place) => (
                                <li key={place.href} className="border-b border-white/10">
                                    <Link to={place.href} className="group flex items-center gap-4 py-4">
                                        <span className="text-lg font-semibold text-white">{place.title}</span>
                                        <span className="ml-auto text-right text-[15px] text-white/60">{place.body}</span>
                                        <ChevronRight className="h-4 w-4 shrink-0 text-white/40 transition-all group-hover:translate-x-1 group-hover:text-white" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                    <img src="/images/scenes/mist.webp" alt="" className="hidden h-full max-h-[680px] min-h-[520px] w-full rounded-2xl object-cover lg:block" />
                </section>
            </main>
        </>
    );
}
