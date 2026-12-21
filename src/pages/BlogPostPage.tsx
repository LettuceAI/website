import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { SEO } from "@/components/common/SEO";
import { WideHero } from "@/components/blog/WideHero";
import { formatBlogDate, getAllPosts, getPostBySlug, titleFontClass, type BlogPost } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { NotFoundPage } from "./NotFoundPage";

const ease = [0.25, 0.1, 0.25, 1] as const;

function BackLink({ onImage }: { onImage: boolean }) {
    return (
        <Link
            to="/blog"
            className={cn(
                "inline-flex items-center gap-0.5 text-[15px] font-semibold transition-colors",
                onImage ? "text-white/80 [text-shadow:0_1px_14px_rgba(0,0,0,0.95)] hover:text-white" : "text-white/75 hover:text-white",
            )}
        >
            <ChevronLeft strokeWidth={2.75} className="h-4 w-4" />
            Blog
        </Link>
    );
}

function Byline({ post }: { post: BlogPost }) {
    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 text-[15px] text-white/60">
            {post.author && (
                <span className="flex items-center gap-3">
                    {post.avatarUrl ? (
                        <img src={post.avatarUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
                    ) : (
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-sm font-semibold text-white/70">
                            {post.author.charAt(0).toUpperCase()}
                        </span>
                    )}
                    <span className="font-medium text-white/85">{post.author}</span>
                </span>
            )}
            <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
            <span>{post.readingMinutes} min read</span>
            {post.categories.length > 0 && <span>{post.categories.join(", ")}</span>}
        </div>
    );
}

export function BlogPostPage() {
    const { slug = "" } = useParams<{ slug: string }>();
    const post = getPostBySlug(slug);
    const articleRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!post) return;
        if (!articleRef.current?.querySelector(".mermaid")) return;
        let cancelled = false;
        (async () => {
            const { default: mermaid } = await import("mermaid");
            if (cancelled) return;
            mermaid.initialize({
                startOnLoad: false,
                theme: "dark",
                themeVariables: {
                    background: "#12110f",
                    primaryColor: "#262521",
                    primaryTextColor: "#e4e4e7",
                    primaryBorderColor: "rgba(255,255,255,0.12)",
                    lineColor: "rgba(255,255,255,0.35)",
                    secondaryColor: "#1d1c19",
                    tertiaryColor: "#181714",
                    fontFamily: "inherit",
                },
                securityLevel: "strict",
            });
            const nodes = articleRef.current?.querySelectorAll<HTMLElement>(".mermaid");
            if (!nodes) return;
            for (const [i, node] of nodes.entries()) {
                if (node.dataset.processed === "true") continue;
                const code = node.textContent || "";
                try {
                    const { svg } = await mermaid.render(`mermaid-${post.slug}-${i}`, code);
                    if (cancelled) return;
                    node.innerHTML = svg;
                    node.dataset.processed = "true";
                } catch (err) {
                    node.innerHTML = `<pre class="text-red-400 text-sm">Mermaid error: ${err instanceof Error ? err.message : String(err)}</pre>`;
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [post?.slug, post]);

    if (!post) return <NotFoundPage />;

    const wideHero = post.heroStyle === "full";
    const allPosts = getAllPosts();
    const index = allPosts.findIndex((p) => p.slug === slug);
    const older = index >= 0 ? allPosts[index + 1] : undefined;
    const newer = index > 0 ? allPosts[index - 1] : undefined;

    return (
        <>
            <SEO
                title={post.title}
                description={post.excerpt}
                path={`/blog/${post.slug}`}
                image={post.cover}
                jsonLd={{
                    "@context": "https://schema.org",
                    "@type": "BlogPosting",
                    headline: post.title,
                    description: post.excerpt,
                    datePublished: post.date,
                    image: post.cover,
                    author: post.author ? { "@type": "Person", name: post.author } : { "@type": "Organization", name: "LettuceAI" },
                    url: `https://lettuceai.app/blog/${post.slug}`,
                }}
            />
            <main className="bg-surface pb-24">
                {wideHero ? (
                    <WideHero title={post.title} excerpt={post.excerpt} cover={post.cover} titleClass={titleFontClass(post.titleFont)} topSlot={<BackLink onImage />} />
                ) : (
                    <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="mx-auto max-w-[960px] px-6 pt-32 sm:px-10 sm:pt-40">
                        <BackLink onImage={false} />
                        <h1 className={cn(titleFontClass(post.titleFont), "mt-8 text-[2.6rem] font-bold leading-[1.05] tracking-tight text-white sm:text-6xl")}>{post.title}</h1>
                        {post.excerpt && <p className="mt-6 text-lg leading-relaxed text-white/70 sm:text-xl">{post.excerpt}</p>}
                        {post.cover && (
                            <div className="relative mt-12 aspect-[2/1] overflow-hidden rounded-2xl bg-surface-card sm:aspect-[21/9]">
                                <img src={post.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
                            </div>
                        )}
                    </motion.header>
                )}

                <div className="mx-auto max-w-[960px] px-6 sm:px-10">
                    <div className={cn("border-b border-white/[0.08] pb-8", wideHero ? "pt-2" : "pt-10")}>
                        <Byline post={post} />
                    </div>

                    <article ref={articleRef} className="prose blog-content mt-12" dangerouslySetInnerHTML={{ __html: post.html }} />

                    {(older || newer) && (
                        <nav className="mt-24 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {[
                                { post: older, label: "Older" },
                                { post: newer, label: "Newer" },
                            ].map(({ post: other, label }) =>
                                other ? (
                                    <Link
                                        key={label}
                                        to={`/blog/${other.slug}`}
                                        className={cn(
                                            "group rounded-lg bg-surface-card p-6 transition-colors hover:bg-surface-hover",
                                            label === "Newer" && "sm:text-right",
                                        )}
                                    >
                                        <span className="text-[15px] text-white/55">{label}</span>
                                        <span className="mt-2 block text-lg font-semibold leading-snug text-white">{other.title}</span>
                                    </Link>
                                ) : (
                                    <div key={label} className="hidden sm:block" />
                                ),
                            )}
                        </nav>
                    )}
                </div>
            </main>
        </>
    );
}
