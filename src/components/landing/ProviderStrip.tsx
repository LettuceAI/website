import { More } from "./More";

const providers = [
    { name: "OpenAI", logo: "/images/providers/openai.svg" },
    { name: "Anthropic", logo: "/images/providers/anthropic.svg" },
    { name: "Google Gemini", logo: "/images/providers/gemini.svg" },
    { name: "DeepSeek", logo: "/images/providers/deepseek.svg" },
    { name: "Mistral AI", logo: "/images/providers/mistral.svg" },
    { name: "xAI", logo: "/images/providers/xai.svg" },
    { name: "OpenRouter", logo: "/images/providers/openrouter.svg" },
    { name: "Groq", logo: "/images/providers/groq.svg" },
    { name: "Moonshot", logo: "/images/providers/moonshot.svg" },
    { name: "Qwen", logo: "/images/providers/qwen.svg" },
    { name: "Z.ai", logo: "/images/providers/zai.svg" },
    { name: "Featherless", logo: "/images/providers/featherless.svg" },
] as const;

export function ProviderStrip() {
    return (
        <div className="mt-16 sm:mt-20">
            <p className="text-center text-[15px] text-white/55">Bring a key from any of these, or run the model yourself</p>
            <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {providers.map((provider) => (
                    <li key={provider.name} className="flex h-20 items-center justify-center gap-3 rounded-lg bg-surface-card px-3 max-sm:flex-col max-sm:gap-2">
                        <img src={provider.logo} alt="" loading="lazy" className="h-6 w-6 shrink-0 object-contain brightness-0 invert" />
                        <span className="truncate text-sm font-medium text-white/85 sm:text-[15px]">{provider.name}</span>
                    </li>
                ))}
            </ul>
            <p className="mt-6 text-center">
                <More to="/providers">All providers</More>
            </p>
        </div>
    );
}
