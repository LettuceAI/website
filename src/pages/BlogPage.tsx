import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { formatBlogDate, getAllPosts, type BlogPostMeta } from "@/lib/blog";
import { cn } from "@/lib/utils";

const description = "Releases, the models we train, comparisons and how the app is built, written by the people who make LettuceAI.";

function Cover({ post, className }: { post: BlogPostMeta; className?: string }) {
    return (
        <div className={cn("relative aspect-[16/10] overflow-hidden rounded-lg bg-surface-card", className)}>
            {post.cover && (
                <img
                    src={post.cover}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
            )}
        </div>
    );
}

function Meta({ post }: { post: BlogPostMeta }) {
    return (
        <p className="flex flex-wrap gap-x-3 gap-y-1 text-[15px] text-white/55">
            {post.categories[0] && <span className="font-medium text-white/85">{post.categories[0]}</span>}
            <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
        </p>
    );
}

export function BlogPage() {
    const posts = getAllPosts();
    const [category, setCategory] = useState<string | null>(null);

    const latest = posts[0];
    const categories = [...new Set(posts.flatMap((post) => post.categories))];
    const rest = posts.filter((post) => post.slug !== latest?.slug && (!category || post.categories.includes(category)));

    return (
        <>
            <SEO
                title="Blog"
                description={description}
                path="/blog"
                jsonLd={{
                    "@context": "https://schema.org",
                    "@type": "Blog",
                    name: "LettuceAI Blog",
                    url: "https://lettuceai.app/blog",
                    description,
                }}
            />
            <main className="bg-surface">
                <section className="mx-auto max-w-[1280px] px-6 pb-14 pt-32 sm:px-10 sm:pb-20 sm:pt-40">
                    <PageHeader title="Blog" lead={description} />

                    {posts.length === 0 && <p className="mt-14 text-white/60">Nothing here yet.</p>}

                    {latest && (
                        <Link to={`/blog/${latest.slug}`} className="group mt-14 block overflow-hidden rounded-2xl bg-surface-card transition-colors hover:bg-surface-hover">
                            <Cover post={latest} className="rounded-none sm:aspect-[2/1]" />
                            <div className="grid gap-x-16 gap-y-5 p-6 sm:p-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
                                <h2 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl">{latest.title}</h2>
                                <div>
                                    {latest.excerpt && <p className="text-base leading-relaxed text-white/70 sm:text-lg">{latest.excerpt}</p>}
                                    <div className="mt-5">
                                        <Meta post={latest} />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    )}
                </section>

                {posts.length > 1 && (
                    <section className="mx-auto max-w-[1280px] px-6 py-14 sm:px-10 sm:py-20">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">Earlier posts</h2>
                            <div className="-mx-6 flex gap-1 overflow-x-auto px-6 sm:mx-0 sm:flex-wrap sm:px-0">
                                {[null, ...categories].map((name) => (
                                    <button
                                        key={name ?? "all"}
                                        type="button"
                                        onClick={() => setCategory(name)}
                                        aria-pressed={category === name}
                                        className={cn(
                                            "shrink-0 rounded-lg px-4 py-2 text-[15px] font-medium transition-colors",
                                            category === name ? "bg-white text-black" : "text-white/65 hover:bg-surface-hover hover:text-white",
                                        )}
                                    >
                                        {name ?? "All"}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
                            {rest.map((post) => (
                                <Link key={post.slug} to={`/blog/${post.slug}`} className="group block">
                                    <Cover post={post} />
                                    <h3 className="mt-6 text-xl font-semibold leading-snug text-white">{post.title}</h3>
                                    {post.excerpt && <p className="mt-2 line-clamp-3 leading-relaxed text-white/65">{post.excerpt}</p>}
                                    <div className="mt-4">
                                        <Meta post={post} />
                                    </div>
                                </Link>
                            ))}
                        </div>
                        {rest.length === 0 && <p className="mt-12 text-white/60">No earlier posts in {category}.</p>}
                    </section>
                )}
            </main>
        </>
    );
}
