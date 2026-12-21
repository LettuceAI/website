import { Band } from "./Band";

const POINTS = [
    {
        title: "No middleman",
        body: "There is no paid tier, and no LettuceAI server between you and the model. Your messages go from your device to the provider you chose, and you pay them at their own price.",
    },
    {
        title: "Your own models",
        body: "On Windows, macOS and Linux you can run GGUF models with the built-in llama.cpp: no key, no internet. On Android, connect to Ollama or another server on your network.",
    },
    {
        title: "Your own files",
        body: "Your characters and chats live on your device. Back them up to a file, or sync them between your own devices.",
    },
] as const;

export function WhySection() {
    return (
        <Band>
            <h2 className="max-w-4xl text-balance text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl">
                Free, with no account and nothing in between
            </h2>
            <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/10">
                {POINTS.map((point) => (
                    <div key={point.title} className="md:px-10 md:first:pl-0 md:last:pr-0">
                        <h3 className="text-lg font-semibold text-white">{point.title}</h3>
                        <p className="mt-3 text-base leading-relaxed text-white/60 sm:text-lg">{point.body}</p>
                    </div>
                ))}
            </div>
        </Band>
    );
}
