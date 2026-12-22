import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDemoTheme, useDemoTheme, useDemoThemes } from "@/lib/demo-theme";

interface LiveChatProps {
    scene: "june" | "band" | "tomas" | "memory" | "companion" | "creator" | "lorebook";
    label: string;
    eager?: boolean;
    /** The scene draws its own windows, so the background shows between them. */
    bare?: boolean;
    /** A still list: nothing to replay, and the frame takes the height of its content. */
    fixed?: boolean;
    /** Puts the replay button in the top corner, off a composer at the bottom of the scene. */
    replayCorner?: "top" | "bottom";
    className?: string;
}

/**
 * A screen drawn by the app's own components, built from `embed/` into `public/embed`.
 * The replay button sits in the corner of the nearest positioned parent.
 */
export function LiveChat({ scene, label, eager = false, bare = false, fixed = false, replayCorner = "bottom", className }: LiveChatProps) {
    const frame = useRef<HTMLIFrameElement>(null);
    const box = useRef<HTMLDivElement>(null);
    const [shownTheme, setShownTheme] = useState<string | null>(null);
    const [ready, setReady] = useState(false);
    const [height, setHeight] = useState<number>();
    const theme = useDemoTheme();
    const surface = useDemoThemes().find((item) => item.id === theme)?.surface ?? "#161719";
    useEffect(() => {
        const start = () => setShownTheme(getDemoTheme());
        if (eager) {
            let idle = 0;
            let timer = 0;
            const afterLoad = () => {
                if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(start, { timeout: 1500 });
                else timer = window.setTimeout(start, 200);
            };
            if (document.readyState === "complete") afterLoad();
            else window.addEventListener("load", afterLoad, { once: true });
            return () => {
                window.removeEventListener("load", afterLoad);
                if (idle) window.cancelIdleCallback(idle);
                window.clearTimeout(timer);
            };
        }
        const node = box.current;
        if (!node) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry?.isIntersecting) return;
                observer.disconnect();
                start();
            },
            { rootMargin: "400px 0px" },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [eager]);
    useEffect(() => {
        if (ready) frame.current?.contentWindow?.postMessage({ theme }, window.location.origin);
    }, [ready, theme]);
    useEffect(() => {
        if (!fixed) return;
        const listen = (event: MessageEvent) => {
            if (event.source === frame.current?.contentWindow && typeof event.data?.height === "number") setHeight(event.data.height);
        };
        window.addEventListener("message", listen);
        return () => window.removeEventListener("message", listen);
    }, [fixed]);
    return (
        <>
            <div ref={box} className={cn(!bare && "overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/10", className)} style={{ height, ...(!bare && { background: surface }) }}>
                {shownTheme && (
                    <iframe
                        ref={frame}
                        src={`/embed/index.html?scene=${scene}&theme=${shownTheme}`}
                        title={label}
                        tabIndex={-1}
                        onLoad={() => setReady(true)}
                        className={cn("pointer-events-none block h-full w-full border-0 [color-scheme:dark] transition-opacity duration-500", ready ? "opacity-100" : "opacity-0")}
                    />
                )}
            </div>
            {!fixed && <button
                type="button"
                onClick={() => frame.current?.contentWindow?.postMessage("replay", window.location.origin)}
                aria-label="Replay"
                title="Replay"
                className={cn(
                    "absolute right-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white/80 transition-colors hover:bg-black/90 hover:text-white",
                    replayCorner === "top" ? "top-3" : "bottom-2",
                )}
            >
                <RotateCcw className="h-4 w-4" />
            </button>}
        </>
    );
}
