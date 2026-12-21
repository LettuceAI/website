import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { SEO } from "@/components/common/SEO";
import { providerListSchema } from "@/config/schemas";
import { cloudProviders, customProviders, imageProviders, localProviders, type Provider } from "@/config/providers";
import { Band } from "@/components/landing/Band";
import { PageHeader } from "@/components/common/PageHeader";

function ProviderLink({ provider, children, className }: { provider: Provider; children: ReactNode; className: string }) {
    if (provider.url.startsWith("/")) {
        return (
            <Link to={provider.url} className={className}>
                {children}
            </Link>
        );
    }
    return (
        <a href={provider.url} target="_blank" rel="noopener noreferrer" className={className}>
            {children}
        </a>
    );
}

function CloudCard({ provider }: { provider: Provider }) {
    return (
        <ProviderLink provider={provider} className="flex items-center gap-5 rounded-lg bg-surface-card p-5 transition-colors hover:bg-surface-hover sm:min-h-44 sm:flex-col sm:items-start sm:gap-0 sm:p-6">
            <span aria-hidden className="flex h-8 w-8 shrink-0 items-center text-[28px] font-bold leading-8 text-white/90 sm:w-28">
                {provider.logo ? <img src={provider.logo} alt="" loading="lazy" className="h-full w-full object-contain object-left opacity-90 brightness-0 invert" /> : provider.name.charAt(0)}
            </span>
            <span className="sm:mt-auto sm:pt-6">
                <span className="block text-lg font-semibold text-white">{provider.name}</span>
                <span className="mt-0.5 block text-[15px] leading-snug text-white/60">{provider.body}</span>
            </span>
        </ProviderLink>
    );
}

function Group({ title, body, providers }: { title: string; body: string; providers: Provider[] }) {
    return (
        <div className="grid gap-x-16 gap-y-6 border-t border-white/10 py-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
            <div>
                <h3 className="text-2xl font-bold tracking-tight text-white">{title}</h3>
                <p className="mt-2 max-w-sm leading-relaxed text-white/65">{body}</p>
            </div>
            <ul className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
                {providers.map((provider) => (
                    <li key={provider.name}>
                        <ProviderLink provider={provider} className="group block">
                            <span className="inline-flex items-center gap-0.5 text-lg font-semibold text-white">
                                {provider.name}
                                <ChevronRight strokeWidth={2.75} className="mt-0.5 h-4 w-4 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-white" />
                            </span>
                            <span className="mt-1 block leading-snug text-white/60">{provider.body}</span>
                        </ProviderLink>
                    </li>
                ))}
            </ul>
        </div>
    );
}

const steps = [
    { title: "Get a key", body: "Sign in to the provider and create an API key on its website." },
    { title: "Add it to LettuceAI", body: "Open Settings, then Providers, and paste the key. It is kept on your device, not on any server of ours." },
    { title: "Pick a model", body: "Choose a model for each character or chat, and switch whenever you like. Your history stays where it is." },
];

const guides = [
    { title: "How to get an API key", href: "/docs/api-keys" },
    { title: "Provider settings in detail", href: "/docs/providers" },
];

export function ProvidersPage() {
    return (
        <>
            <SEO
                title="Providers"
                description="LettuceAI works with 20 AI providers including OpenAI, Anthropic, Google Gemini, DeepSeek, OpenRouter and Mistral, plus local models through llama.cpp, Ollama and LM Studio."
                path="/providers"
                jsonLd={providerListSchema}
            />
            <main className="bg-surface">
                <section className="mx-auto max-w-[1280px] px-6 pb-14 pt-32 sm:px-10 sm:pb-20 sm:pt-40">
                    <PageHeader
                        title="Use the AI you already pay for"
                        lead={`LettuceAI connects to ${cloudProviders.length} cloud providers with your own key, runs models on your own computer, and talks to any server that speaks the OpenAI or Anthropic API. Your messages go from your device to the provider you chose, and you pay them directly, at their price.`}
                    />
                    <div className="mt-14 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        {cloudProviders.map((provider) => (
                            <CloudCard key={provider.name} provider={provider} />
                        ))}
                    </div>
                </section>

                <Band>
                    <h2 className="mb-12 text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">Or run it yourself</h2>
                    <Group title="On your own computer" body="No key, and no internet once the model is downloaded." providers={localProviders} />
                    <Group title="Images" body="For character portraits and scene illustrations, alongside the image models of the providers above." providers={imageProviders} />
                    <Group title="Anything else" body="If a service is not listed, it most likely speaks one of these." providers={customProviders} />
                </Band>

                <Band>
                    <div className="rounded-2xl bg-[#ece6d8] p-6 text-[#1d1a14] sm:p-12">
                        <h2 className="text-3xl font-bold leading-[1.1] tracking-tight sm:text-5xl">Connecting one takes a minute</h2>
                        <ol className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-3">
                            {steps.map((step) => (
                                <li key={step.title}>
                                    <p className="text-xl font-semibold">{step.title}</p>
                                    <p className="mt-2 leading-relaxed text-[#1d1a14]/75">{step.body}</p>
                                </li>
                            ))}
                        </ol>
                        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-[15px] font-semibold">
                            {guides.map((guide) => (
                                <Link key={guide.href} to={guide.href} className="group inline-flex items-center gap-0.5">
                                    {guide.title}
                                    <ChevronRight strokeWidth={2.75} className="mt-px h-4 w-4 transition group-hover:translate-x-0.5" />
                                </Link>
                            ))}
                        </div>
                    </div>
                </Band>
            </main>
        </>
    );
}
