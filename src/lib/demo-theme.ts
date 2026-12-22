import { useSyncExternalStore } from "react";

/** A theme as the app's embedded screens report it. */
export interface DemoTheme {
    id: string;
    name: string;
    surface: string;
    accent: string;
}

/** The app themes offered on the site, in this order; the first one is the default. */
export const DEMO_THEME_IDS = ["graphite", "midnight", "forest", "nord", "plum", "sand"] as const;

const KEY = "demoTheme";
const listeners = new Set<() => void>();
let current: string = DEMO_THEME_IDS[0];
let themes: readonly DemoTheme[] = [];

if (typeof window !== "undefined") {
    const saved = window.localStorage.getItem(KEY);
    if (saved && (DEMO_THEME_IDS as readonly string[]).includes(saved)) current = saved;
    window.addEventListener("message", (event) => {
        if (event.origin !== window.location.origin || themes.length || !Array.isArray(event.data?.themes)) return;
        const reported = event.data.themes as DemoTheme[];
        themes = DEMO_THEME_IDS.flatMap((id) => reported.filter((theme) => theme.id === id));
        emit();
    });
}

function emit() {
    for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function getDemoTheme() {
    return current;
}

export function setDemoTheme(id: string) {
    current = id;
    window.localStorage.setItem(KEY, id);
    emit();
}

/** The theme every embedded screen on the page is drawn in. */
export function useDemoTheme() {
    return useSyncExternalStore(subscribe, getDemoTheme, () => DEMO_THEME_IDS[0]);
}

/** The offered themes, once an embedded screen has reported the app's list. */
export function useDemoThemes() {
    return useSyncExternalStore(subscribe, () => themes, () => themes);
}
