import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight, Menu, Snowflake, X } from "lucide-react";
import { FaGithub, FaDiscord } from "react-icons/fa";
import { NavigationMenu } from "radix-ui";
import { useState, useEffect, useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router-dom";
import { images } from "@/config/images";
import { links } from "@/config/links";
import { useSnow } from "@/contexts/SnowContext";
import { useGitHubStats } from "@/hooks/useGitHubStats";
import { cn } from "@/lib/utils";

interface Item {
    title: string;
    body: string;
    href: string;
}

const DOCS: Item[] = [
    { title: "Characters", body: "Write, import and design characters", href: "/docs/characters" },
    { title: "Memory", body: "What the app remembers and why", href: "/docs/memory" },
    { title: "Models", body: "Cloud keys and models on your machine", href: "/docs/models" },
    { title: "Group chats", body: "Several characters in one scene", href: "/docs/group-chats" },
    { title: "Companion mode", body: "Moods, closeness and a shared history", href: "/docs/companion-mode" },
];

const PAGES = [
    { title: "Providers", href: "/providers" },
    { title: "Blog", href: "/blog" },
    { title: "Changelog", href: "/changelog" },
] as const;

const RESOURCES: Item[] = [
    { title: "Convert", body: "Bring in cards from other apps", href: "/convert" },
    { title: "Memory benchmark", body: "Which model writes the best memories", href: "/benchmarks/memory" },
    { title: "FAQ", body: "Answers to the common questions", href: "/faq" },
];

const MOBILE = [
    { label: "Docs", items: [{ title: "Quick start", href: "/docs/quickstart" }, ...DOCS] },
    { label: "LettuceAI", items: [...PAGES, ...RESOURCES] },
];

const noSubscribe = () => () => {};

function detectPlatform(): string | null {
    const agent = navigator.userAgent;
    if (/android/i.test(agent)) return "Android";
    if (/iphone|ipad/i.test(agent)) return null;
    if (/windows/i.test(agent)) return "Windows";
    if (/mac os/i.test(agent)) return "macOS";
    if (/linux/i.test(agent)) return "Linux";
    return null;
}

function usePlatform() {
    return useSyncExternalStore(noSubscribe, detectPlatform, () => null);
}

function MenuItem({ item }: { item: Item }) {
    return (
        <NavigationMenu.Link asChild>
            <Link to={item.href} className="block rounded-lg px-4 py-2.5 transition-colors hover:bg-white/[0.07]">
                <span className="block text-[15px] font-semibold text-white">{item.title}</span>
                <span className="block text-sm text-white/55">{item.body}</span>
            </Link>
        </NavigationMenu.Link>
    );
}

const top = "rounded-lg px-3 py-2 text-[15px] font-medium outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-primary/60";

function Trigger({ children, active }: { children: string; active: boolean }) {
    return (
        <NavigationMenu.Trigger
            className={cn(
                top,
                "group inline-flex items-center gap-1 data-[state=open]:text-white",
                active ? "text-white" : "text-white/70",
            )}
        >
            {children}
            <ChevronDown size={14} aria-hidden className="transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </NavigationMenu.Trigger>
    );
}

const panel =
    "absolute left-1/2 top-full -translate-x-1/2 pt-3 data-[state=open]:animate-in data-[state=open]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out duration-150";
const surface = "rounded-xl bg-surface-card p-2 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)] ring-1 ring-white/10";

export function Navbar({ docs = false }: { docs?: boolean }) {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const { snowEnabled, toggleSnow, isHolidaySeason } = useSnow();
    const { stars, loading } = useGitHubStats("LettuceAI", "app");
    const location = useLocation();
    const platform = usePlatform();

    const [openedAt, setOpenedAt] = useState(location.pathname);
    if (openedAt !== location.pathname) {
        setOpenedAt(location.pathname);
        setOpen(false);
    }

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    const solid = docs || scrolled || open;
    const inDocs = location.pathname.startsWith("/docs");
    const inResources = RESOURCES.some((item) => location.pathname.startsWith(item.href));

    return (
        <nav
            className={cn(
                "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
                solid ? "border-white/[0.07] bg-surface/85 backdrop-blur-xl" : "border-transparent bg-transparent",
            )}
        >
            <div className={cn("relative mx-auto flex h-16 items-center gap-6", docs ? "max-w-[1440px] px-4 sm:px-6 lg:px-8" : "max-w-[1280px] px-6 sm:px-10")}>
                <Link to="/" className="flex shrink-0 items-center gap-2.5">
                    <img src={images.logo} alt="" className="h-7 w-auto" />
                    <span className="text-[17px] font-bold tracking-tight text-white">LettuceAI</span>
                </Link>

                <NavigationMenu.Root className="absolute left-1/2 hidden -translate-x-1/2 lg:block" delayDuration={80}>
                    <NavigationMenu.List className="flex items-center">
                        <NavigationMenu.Item className="relative">
                            <Trigger active={inDocs}>Docs</Trigger>
                            <NavigationMenu.Content className={panel}>
                                <div className={cn(surface, "grid w-[620px] grid-cols-[250px_1fr] gap-2")}>
                                    <NavigationMenu.Link asChild>
                                        <Link to="/docs/quickstart" className="group relative flex flex-col justify-end overflow-hidden rounded-lg p-5">
                                            <img src="/images/scenes/woods.webp" alt="" className="absolute inset-0 h-full w-full object-cover brightness-[0.55] transition-[filter] duration-300 group-hover:brightness-[0.7]" />
                                            <span className="relative text-xl font-bold text-white">Quick start</span>
                                            <span className="relative mt-1 text-sm text-white/85">From install to your first chat in a few minutes</span>
                                        </Link>
                                    </NavigationMenu.Link>
                                    <div>
                                        {DOCS.map((item) => (
                                            <MenuItem key={item.href} item={item} />
                                        ))}
                                        <NavigationMenu.Link asChild>
                                            <Link to="/docs" className="flex items-center gap-0.5 rounded-lg px-4 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-white/[0.07]">
                                                All documentation
                                                <ChevronRight strokeWidth={2.75} className="mt-px h-4 w-4 text-white/45" />
                                            </Link>
                                        </NavigationMenu.Link>
                                    </div>
                                </div>
                            </NavigationMenu.Content>
                        </NavigationMenu.Item>
                        {PAGES.map((page) => (
                            <NavigationMenu.Item key={page.href}>
                                <NavigationMenu.Link asChild>
                                    <Link to={page.href} className={cn(top, location.pathname.startsWith(page.href) ? "text-white" : "text-white/70")}>
                                        {page.title}
                                    </Link>
                                </NavigationMenu.Link>
                            </NavigationMenu.Item>
                        ))}
                        <NavigationMenu.Item className="relative">
                            <Trigger active={inResources}>Resources</Trigger>
                            <NavigationMenu.Content className={panel}>
                                <div className={cn(surface, "w-[330px]")}>
                                    {RESOURCES.map((item) => (
                                        <MenuItem key={item.href} item={item} />
                                    ))}
                                    <NavigationMenu.Link asChild>
                                        <a href={links.discord} target="_blank" rel="noopener noreferrer" className="block rounded-lg px-4 py-2.5 transition-colors hover:bg-white/[0.07]">
                                            <span className="block text-[15px] font-semibold text-white">Discord</span>
                                            <span className="block text-sm text-white/55">Get help and share characters</span>
                                        </a>
                                    </NavigationMenu.Link>
                                </div>
                            </NavigationMenu.Content>
                        </NavigationMenu.Item>
                    </NavigationMenu.List>
                </NavigationMenu.Root>

                <div className="ml-auto hidden items-center gap-1 lg:flex">
                    {isHolidaySeason && (
                        <button
                            type="button"
                            onClick={toggleSnow}
                            aria-pressed={snowEnabled}
                            aria-label={snowEnabled ? "Turn off snow" : "Turn on snow"}
                            className={cn("rounded-lg p-2 transition-colors hover:text-white", snowEnabled ? "text-white/70" : "text-white/35")}
                        >
                            <Snowflake size={17} />
                        </button>
                    )}
                    <a
                        href={links.githubRepo}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={!loading && stars > 0 ? `GitHub, ${stars} stars` : "GitHub"}
                        className="inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-[15px] font-medium text-white/70 transition-colors hover:text-white"
                    >
                        <FaGithub size={18} />
                        {!loading && stars > 0 && <span className="tabular-nums">{stars.toLocaleString("en")}</span>}
                    </a>
                    <Link to="/download" className="ml-2 inline-flex h-9 items-center rounded-lg bg-white px-4 text-[15px] font-semibold text-black transition-colors hover:bg-white/85">
                        Download
                    </Link>
                </div>

                <button
                    type="button"
                    className="-mr-2 ml-auto rounded-lg p-2 text-white/70 transition-colors hover:text-white lg:hidden"
                    onClick={() => setOpen((value) => !value)}
                    aria-label={open ? "Close menu" : "Open menu"}
                    aria-expanded={open}
                >
                    {open ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="h-[calc(100svh-4rem)] overflow-y-auto bg-surface px-6 pb-10 pt-4 lg:hidden"
                    >
                        <Link
                            to="/download"
                            className="flex h-12 w-full items-center justify-center rounded-xl bg-white text-base font-semibold text-black"
                        >
                            {platform ? `Download for ${platform}` : "Download"}
                        </Link>
                        <div className="mt-8 grid grid-cols-2 gap-x-6">
                            {MOBILE.map((group) => (
                                <div key={group.label}>
                                    <p className="text-sm text-white/50">{group.label}</p>
                                    <div className="mt-2">
                                        {group.items.map((item) => (
                                            <Link key={item.href} to={item.href} className="block py-2.5 text-lg font-semibold text-white">
                                                {item.title}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 flex items-center gap-3">
                            <a
                                href={links.githubRepo}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 text-[15px] font-medium text-white/80"
                            >
                                <FaGithub size={17} />
                                GitHub
                            </a>
                            <a
                                href={links.discord}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 text-[15px] font-medium text-white/80"
                            >
                                <FaDiscord size={17} />
                                Discord
                            </a>
                            {isHolidaySeason && (
                                <button
                                    type="button"
                                    onClick={toggleSnow}
                                    aria-pressed={snowEnabled}
                                    aria-label={snowEnabled ? "Turn off snow" : "Turn on snow"}
                                    className={cn(
                                        "inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10",
                                        snowEnabled ? "text-white" : "text-white/40",
                                    )}
                                >
                                    <Snowflake size={17} />
                                </button>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
