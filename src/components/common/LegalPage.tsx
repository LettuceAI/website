import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "./PageHeader";

const pages = [
    { title: "Privacy Policy", href: "/privacy" },
    { title: "Terms of Service", href: "/terms" },
    { title: "License", href: "/license" },
];

type SectionProps = { title: string; children: ReactNode };

function slug(title: string) {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
}

export function LegalSection({ title, children }: SectionProps) {
    return (
        <section
            id={slug(title)}
            className="scroll-mt-28 text-[17px] leading-relaxed text-white/75 [&_h4]:mb-2 [&_h4]:mt-6 [&_h4]:font-semibold [&_h4]:text-white [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-white/35"
        >
            <h2 className="mb-4 text-2xl font-bold tracking-tight text-white">{title}</h2>
            {children}
        </section>
    );
}

/** A long legal text with its own contents list, built from the sections inside it. */
export function LegalPage({ title, lead, path, children }: { title: string; lead: string; path: string; children: ReactNode }) {
    const sections = Children.toArray(children)
        .filter((child): child is ReactElement<SectionProps> => isValidElement(child) && child.type === LegalSection)
        .map((child) => child.props.title);

    return (
        <main className="min-h-screen bg-surface">
            <div className="mx-auto max-w-[1280px] px-6 pb-14 pt-32 sm:px-10 sm:pb-20 sm:pt-40">
                <PageHeader title={title} lead={lead} />
                <div className="mt-16 grid gap-x-16 gap-y-12 border-t border-white/10 pt-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
                    <aside className="no-scrollbar hidden lg:sticky lg:top-28 lg:block lg:max-h-[calc(100vh-9rem)] lg:self-start lg:overflow-y-auto">
                        <ul className="space-y-2.5 text-[15px]">
                            {sections.map((section) => (
                                <li key={section}>
                                    <a href={`#${slug(section)}`} className="text-white/60 transition-colors hover:text-white">
                                        {section}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </aside>
                    <div className="space-y-12">
                        {children}
                        <div className="flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-8">
                            {pages
                                .filter((page) => page.href !== path)
                                .map((page) => (
                                    <Link key={page.href} to={page.href} className="font-medium text-white/85 underline decoration-white/25 underline-offset-4 hover:text-white">
                                        {page.title}
                                    </Link>
                                ))}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
