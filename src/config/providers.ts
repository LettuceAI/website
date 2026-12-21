import { images } from "@/config/images";

export interface Provider {
    name: string;
    body: string;
    url: string;
    logo?: string;
}

/** Every provider the current app connects to, as listed in its provider settings. */
export const cloudProviders: Provider[] = [
    { name: "OpenAI", body: "GPT models, including reasoning models.", url: "https://platform.openai.com", logo: images.providers.openai },
    { name: "Anthropic", body: "Claude models, with prompt caching.", url: "https://console.anthropic.com", logo: images.providers.anthropic },
    { name: "Google Gemini", body: "Gemini models through Google AI Studio.", url: "https://aistudio.google.com", logo: images.providers.gemini },
    { name: "Gemini Agent Platform", body: "Gemini through Google Cloud, in Express mode.", url: "https://cloud.google.com/vertex-ai" },
    { name: "OpenRouter", body: "Hundreds of models from many labs behind one key.", url: "https://openrouter.ai", logo: images.providers.openrouter },
    { name: "DeepSeek", body: "DeepSeek's chat and reasoning models.", url: "https://platform.deepseek.com", logo: images.providers.deepseek },
    { name: "Mistral AI", body: "Mistral's own models.", url: "https://console.mistral.ai", logo: images.providers.mistral },
    { name: "xAI", body: "Grok models.", url: "https://console.x.ai", logo: images.providers.xai },
    { name: "Moonshot AI", body: "Kimi models with long context.", url: "https://platform.moonshot.ai", logo: images.providers.moonshot },
    { name: "Z.ai", body: "GLM models.", url: "https://z.ai", logo: images.providers.zai },
    { name: "Qwen", body: "Alibaba's Qwen models through DashScope.", url: "https://dashscope.aliyun.com", logo: images.providers.qwen },
    { name: "Groq", body: "Very fast inference for open models.", url: "https://console.groq.com", logo: images.providers.groq },
    { name: "Cerebras", body: "Very fast inference for open models.", url: "https://cloud.cerebras.ai" },
    { name: "NVIDIA NIM", body: "Open models hosted by NVIDIA.", url: "https://build.nvidia.com" },
    { name: "Featherless AI", body: "Thousands of open models on a flat subscription.", url: "https://featherless.ai", logo: images.providers.featherless },
    { name: "Chutes", body: "Open models on decentralized compute.", url: "https://chutes.ai" },
    { name: "NanoGPT", body: "Many models, paid per use.", url: "https://nano-gpt.com", logo: images.providers.nanogpt },
    { name: "LiteRouter", body: "Many models behind one key.", url: "https://literouter.com" },
    { name: "Anannas AI", body: "Many models behind one key.", url: "https://anannas.ai", logo: images.providers.ananas },
    { name: "Pollinations AI", body: "Open text generation platform.", url: "https://pollinations.ai" },
];

export const localProviders: Provider[] = [
    { name: "llama.cpp", body: "Built into the desktop app. Load a GGUF file and chat, no server needed.", url: "/docs/models" },
    { name: "Ollama", body: "Use the models you pulled in Ollama, on this machine or another one on your network.", url: "/docs/ollama" },
    { name: "LM Studio", body: "Connect to LM Studio's local server.", url: "https://lmstudio.ai" },
    { name: "IntenseRP Next", body: "Connect to a local IntenseRP Next instance.", url: "/docs/providers" },
];

export const imageProviders: Provider[] = [
    { name: "Stability AI", body: "Stable Diffusion models in the cloud.", url: "https://platform.stability.ai" },
    { name: "AUTOMATIC1111", body: "Your own Stable Diffusion web UI.", url: "https://github.com/AUTOMATIC1111/stable-diffusion-webui" },
    { name: "ComfyUI", body: "Your own ComfyUI workflows.", url: "https://github.com/comfyanonymous/ComfyUI" },
    { name: "Diffusers", body: "A self-hosted Diffusers server.", url: "https://github.com/huggingface/diffusers" },
];

export const customProviders: Provider[] = [
    { name: "OpenAI-format endpoint", body: "Any server that speaks the OpenAI chat API, hosted or on your own machine.", url: "/docs/providers" },
    { name: "Anthropic-format endpoint", body: "Any proxy or gateway that speaks the Anthropic messages API.", url: "/docs/providers" },
];
