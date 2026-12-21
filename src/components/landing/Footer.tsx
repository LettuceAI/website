import { FaGithub, FaDiscord } from "react-icons/fa";
import { Link } from "react-router-dom";
import { images } from "@/config/images";
import { links } from "@/config/links";

const footerLinks = [
    {
        title: "Product",
        links: [
            { name: "Download", href: "/download" },
            { name: "Providers", href: "/providers" },
            { name: "Convert", href: "/convert" },
            { name: "Changelog", href: "/changelog" },
            { name: "FAQ", href: "/faq" },
        ],
    },
    {
        title: "Resources",
        links: [
            { name: "Documentation", href: "/docs" },
            { name: "Quick Start", href: "/docs/quickstart" },
            { name: "API Keys", href: "/docs/api-keys" },
            { name: "Memory System", href: "/docs/memory" },
        ],
    },
    {
        title: "Legal",
        links: [
            { name: "Privacy Policy", href: "/privacy" },
            { name: "Terms of Service", href: "/terms" },
            { name: "License (AGPL-3.0)", href: "/license" },
        ],
    },
];

export function Footer() {
    return (
        <footer className="bg-surface">
            <div className="mx-auto max-w-[1280px] px-6 pb-12 pt-16 sm:px-10 sm:pt-24">
                <div className="grid grid-cols-2 gap-x-8 gap-y-12 border-t border-white/10 pt-12 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
                    <div className="col-span-2 flex flex-col items-start lg:col-span-1">
                        <Link to="/" className="inline-flex items-center gap-3">
                            <img src={images.logo} alt="" className="h-8 w-auto" />
                            <span className="text-xl font-bold tracking-tight text-white">LettuceAI</span>
                        </Link>
                        <p className="mt-4 max-w-xs text-base leading-relaxed text-white/60">A free, open source app for roleplay with AI characters.</p>
                        <div className="-ml-2 mt-6 flex items-center gap-1">
                            {[
                                { name: "GitHub", href: links.github, icon: FaGithub },
                                { name: "Discord", href: links.discord, icon: FaDiscord },
                            ].map(({ name, href, icon: Icon }) => (
                                <a
                                    key={name}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={name}
                                    className="rounded-lg p-2 text-white/60 transition-colors hover:bg-surface-hover hover:text-white"
                                >
                                    <Icon className="h-5 w-5" />
                                </a>
                            ))}
                        </div>
                    </div>
                    {footerLinks.map((section) => (
                        <div key={section.title}>
                            <h3 className="text-[15px] font-semibold text-white">{section.title}</h3>
                            <ul className="mt-4 space-y-3">
                                {section.links.map((link) => (
                                    <li key={link.name}>
                                        <Link to={link.href} className="text-[15px] text-white/60 transition-colors hover:text-white">
                                            {link.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <p className="mt-14 text-sm text-white/50">&copy; {new Date().getFullYear()} LettuceAI. Open source under AGPL-3.0.</p>
            </div>
        </footer>
    );
}
