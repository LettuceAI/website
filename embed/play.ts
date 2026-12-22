import { useEffect, useRef, useState, type RefObject } from "react";

export const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export interface Stage {
    /** Counts only the time the frame is on screen. */
    wait: (ms: number) => Promise<void>;
    stopped: () => boolean;
}

/** Runs `script` once the frame is on screen, and again from the start on "replay" from the page. */
export function usePlay(script: (stage: Stage) => Promise<void>, reset: () => void): RefObject<HTMLDivElement | null> {
    const ref = useRef<HTMLDivElement>(null);
    const visible = useRef(false);
    const latest = useRef({ script, reset });
    const [run, setRun] = useState(0);
    useEffect(() => {
        latest.current = { script, reset };
    });

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            visible.current = entry?.isIntersecting ?? false;
        }, { threshold: 0.25 });
        if (ref.current) observer.observe(ref.current);
        const listen = (event: MessageEvent) => {
            if (event.origin === window.location.origin && event.data === "replay") setRun((current) => current + 1);
        };
        window.addEventListener("message", listen);
        return () => {
            observer.disconnect();
            window.removeEventListener("message", listen);
        };
    }, []);

    useEffect(() => {
        if (still && run === 0) return;
        let ended = false;
        const wait = async (ms: number) => {
            let left = ms;
            while (left > 0 && !ended) {
                const step = Math.min(left, 100);
                await new Promise((resolve) => setTimeout(resolve, step));
                if (visible.current) left -= step;
            }
        };
        latest.current.reset();
        void latest.current.script({ wait, stopped: () => ended });
        return () => {
            ended = true;
        };
    }, [run]);
    return ref;
}

/** The app theme preset named in `?theme=`; the app's default theme when absent. */
export const preset = new URLSearchParams(window.location.search).get("theme");
