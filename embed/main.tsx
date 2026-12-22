import { StrictMode, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { createInstance } from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { MotionConfig } from "framer-motion";
import { ThemeProvider, useTheme } from "@lettuceai/crisp";
import { appThemes, themeFromPreferences } from "@app/entities/preferences";
import common from "@app/shared/i18n/locales/en/common.json";
import conversations from "@app/shared/i18n/locales/en/conversations.json";
import creator from "@app/shared/i18n/locales/en/creator.json";
import lorebookEditor from "@app/shared/i18n/locales/en/lorebook-editor.json";
import lorebookPreview from "@app/shared/i18n/locales/en/lorebook-preview.json";
import { Chat } from "./Chat";
import { CompanionScene, CreatorScene, LorebookScene, MemoryScene } from "./Pieces";
import { scenes } from "./scenes";
import { preset } from "./play";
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

/** Tells the page which themes the app has, and switches to the one the page names. */
function ThemeBridge() {
    const { setTheme } = useTheme();
    useEffect(() => {
        const themes = appThemes.map((theme) => ({ id: theme.id, name: theme.name, surface: theme.colors.surface, accent: theme.colors.accent }));
        window.parent.postMessage({ themes }, window.location.origin);
        const listen = (event: MessageEvent) => {
            if (event.origin === window.location.origin && typeof event.data?.theme === "string") setTheme(themeFromPreferences({ themePreset: event.data.theme }, true));
        };
        window.addEventListener("message", listen);
        return () => window.removeEventListener("message", listen);
    }, [setTheme]);
    return null;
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
            <ThemeProvider initial={themeFromPreferences(preset ? { themePreset: preset } : {}, true)}>
                <ThemeBridge />
                <MotionConfig reducedMotion="user">
                    {pieces[name] ?? <Chat scene={scenes[name] ?? scenes.june!} />}
                </MotionConfig>
            </ThemeProvider>
        </I18nextProvider>
    </StrictMode>,
);
