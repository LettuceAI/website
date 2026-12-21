import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { createInstance } from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "@lettuceai/crisp";
import common from "@app/shared/i18n/locales/en/common.json";
import conversations from "@app/shared/i18n/locales/en/conversations.json";
import creator from "@app/shared/i18n/locales/en/creator.json";
import lorebookEditor from "@app/shared/i18n/locales/en/lorebook-editor.json";
import lorebookPreview from "@app/shared/i18n/locales/en/lorebook-preview.json";
import { Chat } from "./Chat";
import { CompanionScene, CreatorScene, LorebookScene, MemoryScene } from "./Pieces";
import { scenes } from "./scenes";
import "./embed.css";

/**
 * Motion starts animations at `performance.now()`, but a frame that loads late has a document timeline that began
 * later, so they would wait out the difference before moving.
 */
const startTime = Object.getOwnPropertyDescriptor(Animation.prototype, "startTime");
if (startTime?.set) {
    const { set } = startTime;
    Object.defineProperty(Animation.prototype, "startTime", {
        ...startTime,
        set(value: number | null) {
            set.call(this, value === null ? null : value + Number(document.timeline.currentTime ?? 0) - performance.now());
        },
    });
}

const i18n = createInstance();
await i18n.use(initReactI18next).init({
    lng: "en",
    defaultNS: "common",
    resources: { en: { common, conversations, creator, "lorebook-editor": lorebookEditor, "lorebook-preview": lorebookPreview } },
    interpolation: { escapeValue: false },
});
const pieces: Record<string, ReactNode> = {
    memory: <MemoryScene />,
    companion: <CompanionScene />,
    creator: <CreatorScene />,
    lorebook: <LorebookScene />,
};
const name = new URLSearchParams(window.location.search).get("scene") ?? "";
createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <I18nextProvider i18n={i18n}>
            <ThemeProvider>
                <MotionConfig reducedMotion="user">
                    {pieces[name] ?? <Chat scene={scenes[name] ?? scenes.june!} />}
                </MotionConfig>
            </ThemeProvider>
        </I18nextProvider>
    </StrictMode>,
);
