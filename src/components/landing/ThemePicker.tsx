import { cn } from "@/lib/utils";
import { setDemoTheme, useDemoTheme, useDemoThemes } from "@/lib/demo-theme";

/** Switches every app screen on the page between a few of the app's own themes. */
export function ThemePicker({ className }: { className?: string }) {
    const current = useDemoTheme();
    const themes = useDemoThemes();
    if (!themes.length) return null;
    return (
        <div role="radiogroup" aria-label="App theme" className={cn("flex items-center gap-3", className)}>
            <span className="text-sm text-white/40">Theme</span>
            <div className="flex items-center gap-1.5">
                {themes.map((theme) => (
                    <button
                        key={theme.id}
                        type="button"
                        role="radio"
                        aria-checked={theme.id === current}
                        aria-label={theme.name}
                        title={theme.name}
                        onClick={() => setDemoTheme(theme.id)}
                        className={cn(
                            "relative h-6 w-6 overflow-hidden rounded-full ring-1 transition-[box-shadow,transform] hover:scale-110",
                            theme.id === current ? "ring-2 ring-white ring-offset-2 ring-offset-surface" : "ring-white/20",
                        )}
                        style={{ background: theme.surface }}
                    >
                        <span className="absolute inset-[30%] rounded-full" style={{ background: theme.accent }} />
                    </button>
                ))}
            </div>
        </div>
    );
}
