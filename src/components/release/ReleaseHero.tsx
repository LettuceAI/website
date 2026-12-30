import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";

const THREE = "M321.5 660.5Q249.6 660.5 193.9 635.8Q138.2 611.1 106.3 567.4Q74.4 523.7 73.9 466.7H224.9Q225.5 487.8 238.3 503.9Q251 520 273 529Q295 538 322.4 538Q350.2 538 371.3 528.2Q392.5 518.4 404.4 501Q416.3 483.7 416.3 460.9Q416.3 437.7 403.3 420.3Q390.2 402.8 366.3 393Q342.4 383.1 309.7 383.1H248.2V275.6H309.7Q338 275.6 359.7 265.9Q381.4 256.2 393.6 239.2Q405.8 222.3 405.8 199.8Q405.8 178 395.4 161.7Q384.9 145.4 366.3 136.2Q347.7 126.9 323 126.9Q297.1 126.9 276.2 136Q255.3 145.1 243.1 161.5Q230.8 177.9 230.5 200.2H86.2Q86.6 143.9 117.5 100.9Q148.3 57.8 201.8 33.4Q255.3 9.1 323.4 9.1Q391 9.1 442.3 32.9Q493.7 56.8 522.4 97.8Q551 138.8 551 190.4Q551 243.4 516.2 278.4Q481.4 313.5 426.7 321.8V326.3Q475.3 332 508.1 351.7Q540.9 371.5 557.4 402.3Q574 433.1 574 472.1Q574 527 541.7 569.6Q509.4 612.3 452.5 636.4Q395.6 660.5 321.5 660.5Z";
const ZERO = "M1273.4 660.5Q1189.5 660.5 1130 621.9Q1070.5 583.2 1038.7 510.6Q1007 438 1007 335.1Q1007 232.5 1038.8 159.6Q1070.6 86.7 1130 47.9Q1189.5 9.1 1273.4 9.1Q1357.3 9.1 1417.1 48Q1476.8 86.9 1508.4 159.7Q1539.9 232.5 1539.9 335.3Q1539.9 438 1508.4 510.6Q1476.9 583.2 1417.4 621.9Q1357.8 660.5 1273.4 660.5ZM1273.5 537.4Q1309.5 537.4 1334.4 514Q1359.4 490.5 1372.3 445.4Q1385.3 400.2 1385.3 335.2Q1385.3 269.9 1372.3 224.4Q1359.4 178.9 1334.4 155.2Q1309.4 131.4 1273.6 131.4Q1237.7 131.4 1212.7 155.2Q1187.6 179 1174.6 224.4Q1161.6 269.9 1161.6 335.2Q1161.6 400.2 1174.4 445.4Q1187.3 490.5 1212.4 514Q1237.5 537.4 1273.5 537.4Z";
const HOOD = "M61.7 261.6C54 248.5 35.6 239.7 35.6 213.1C35.6 194.7 46.5 179.3 65.3 174C75 171.2 77.1 163.7 72.9 155.4C60.3 130.3 76.3 108.1 97.6 100.9C110.9 96.4 123 97.6 136.6 106.1C141.4 109.2 146.2 106.3 146.8 100.6C149.1 78.3 168.8 64.7 191.6 64.7C214.1 64.7 235.1 78.4 235.9 102.7C236.2 112.2 244.5 117.7 253 111.7C276.9 94.9 308.1 108 311.9 133.8C314.8 153.6 299.1 163.8 302 174C303.3 178.8 307.3 180.5 313.1 181.7C329.4 185.2 337.7 197 337.7 213C337.7 241.6 319.3 245.7 307.4 267L180 289Z";
const INNER_HOOD = "M64 267C65 286 85 304.4 126 302.5H241C280 304 302 286 305 264L287 228L238 222L203 177L175 159L136 186L103 223L79 237Z";
const FACE = "M99.4 230C89.8 268 95.3 293.4 121.6 301.6C151.5 311.1 211.8 311.9 242 302.1C270 293 277 272 267 229L182 163Z";
const BRIM = "M69.9 281.2C56.1 262.9 57.2 234.6 86.6 221.2C102.3 215.3 106.7 210.5 114.1 193.1C124.9 166.8 148.5 148.4 178.4 148.4C201.7 148.4 220.5 161.6 228.5 186.2C236.3 210.2 247.7 217.4 269.3 218.8C302.4 220.9 317.7 244.3 304.4 272.6L300 279.4C303.7 259.3 292.3 237.8 266.3 229.6C239.3 221.1 219.3 216.9 199.7 187.3C194.7 179.6 189.7 175.4 180.9 175.4C164.1 175.4 152.4 186.6 140.5 200.8C127.9 215.9 116.6 223.5 98.7 231.9C78.7 241.3 66.5 259.4 69.9 281.2Z";

const LIME = "#d3f03c";
const INK = "#003e20";
const SURFACE = "#12110f";

/** The spot between the eyes the camera moves into, and the figures' box, in the drawing's own units. */
const FOCUS = { x: 789, y: 563 };
const WIDE = { left: 74, top: 9, width: 1466, height: 652, zeroX: 0, zeroY: 0 };
const TALL = { left: 74, top: 9, width: 920, height: 1350, zeroX: -546, zeroY: 698 };

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** How deep in the face the page opens, on the same path the scroll takes. */
const OPENING = 0.56;

const wait = (seconds: number) => new Promise((resolve) => window.setTimeout(resolve, seconds * 1000));

const MASCOT_BOX = { x: 590, y: 327, width: 404, height: 329, viewBox: "31 60 312 254", overflow: "visible" } as const;

function Mascot() {
    return (
        <svg {...MASCOT_BOX}>
            <path fill="#92c509" d={HOOD} />
            <path fill="#72ae00" d={INNER_HOOD} />
            <path fill={INK} d={FACE} />
            <path fill="#c7f034" d={BRIM} />
        </svg>
    );
}

/** The eyes follow the pointer once the opening is over; until then the opening moves them. */
function Eyes({ still, awake, gaze, lids }: { still: boolean; awake: boolean; gaze: MotionValue<number>; lids: MotionValue<number> }) {
    const node = useRef<SVGGElement>(null);
    const lookX = useMotionValue(0);
    const lookY = useMotionValue(0);
    const x = useSpring(useTransform(() => lookX.get() + gaze.get()), { stiffness: 260, damping: 24 });
    const y = useSpring(lookY, { stiffness: 220, damping: 22 });
    useEffect(() => {
        if (still || !awake) return;
        const look = (event: PointerEvent) => {
            const box = node.current?.getBoundingClientRect();
            if (!box || box.width === 0) return;
            const dx = event.clientX - (box.left + box.width / 2);
            const dy = event.clientY - (box.top + box.height / 2);
            const far = Math.max(Math.hypot(dx, dy), 1);
            const reach = Math.min(far / 240, 1);
            lookX.set((dx / far) * reach * 15);
            lookY.set((dy / far) * reach * 11);
        };
        window.addEventListener("pointermove", look);
        return () => window.removeEventListener("pointermove", look);
    }, [still, awake, lookX, lookY]);
    return (
        <svg {...MASCOT_BOX}>
            <motion.g ref={node} style={{ x, y, scaleY: lids }}>
                <g className={still || !awake ? undefined : "release-blink"} fill="#fff2d8">
                    <rect x="146.8" y="222.8" width="18.5" height="38.8" rx="9.25" ry="11.2" />
                    <rect x="204.2" y="222.8" width="18.6" height="38.8" rx="9.3" ry="11.2" />
                </g>
            </motion.g>
        </svg>
    );
}

function Story() {
    return (
        <>
            <p className="text-balance text-[2.75rem] font-bold leading-[1.02] tracking-[-0.04em] text-white sm:text-7xl lg:text-8xl">
                A new app from an empty folder. Every screen drawn again.
            </p>
            <p className="mt-7 max-w-3xl text-pretty text-lg leading-relaxed text-white/75 sm:mt-10 sm:text-2xl sm:leading-relaxed">
                Most of it will feel familiar. The things you already use finally work the way they should have from the start,
                and a few are completely new.
            </p>
        </>
    );
}

/** A giant 3.0 whose point is the mascot. Scrolling moves the camera between its eyes until its face fills the screen. */
export function ReleaseHero() {
    const still = useReducedMotion() ?? false;
    const track = useRef<HTMLElement>(null);
    const card = useRef<HTMLDivElement>(null);
    const view = useRef<SVGGElement>(null);
    const foot = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState<{ width: number; height: number; foot: number } | null>(null);
    const [awake, setAwake] = useState(false);
    const depth = useMotionValue(OPENING);
    const lids = useMotionValue(0);
    const gaze = useMotionValue(0);
    const night = useMotionValue(1);
    const arrive = useMotionValue(0);
    const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

    useBrowserLayoutEffect(() => {
        const measure = () => {
            if (!card.current || !foot.current) return;
            setSize({ width: card.current.clientWidth, height: card.current.clientHeight, foot: foot.current.offsetHeight });
        };
        measure();
        const observer = new ResizeObserver(measure);
        if (card.current) observer.observe(card.current);
        return () => observer.disconnect();
    }, []);

    const tall = size ? size.width < size.height * 0.85 : false;
    const layout = tall ? TALL : WIDE;

    useBrowserLayoutEffect(() => {
        if (!size) return;
        const { width, height } = size;
        const margin = width < 640 ? 20 : 48;
        const room = height - size.foot;
        const start = Math.min((width - margin * 2) / layout.width, (room - margin * 1.5) / layout.height);
        const end = Math.max(width / 40, height / 120);
        const fromX = width / 2 + (FOCUS.x - layout.left - layout.width / 2) * start;
        const fromY = (room + margin * 0.5) / 2 + (FOCUS.y - layout.top - layout.height / 2) * start;
        const move = () => {
            const progress = still ? 0 : Math.min(scrollYProgress.get() / 0.62, 1);
            const eased = Math.max(progress * progress * (3 - 2 * progress), still ? 0 : depth.get());
            const centred = 1 - Math.pow(1 - eased, 5);
            const scale = start * Math.pow(end / start, eased);
            const x = fromX + (width / 2 - fromX) * centred - FOCUS.x * scale;
            const y = fromY + (height / 2 - fromY) * centred - FOCUS.y * scale;
            view.current?.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
        };
        move();
        const stops = [scrollYProgress.on("change", move), depth.on("change", move)];
        return () => stops.forEach((stop) => stop());
    }, [size, layout, still, scrollYProgress, depth]);

    const measured = size !== null;
    useEffect(() => {
        if (!measured) return;
        let cancelled = false;
        const running: { stop: () => void }[] = [];
        const run = (value: MotionValue<number>, to: number, duration: number, ease: "easeOut" | "easeInOut" | [number, number, number, number] = "easeOut") => {
            const control = animate(value, to, { duration, ease });
            running.push(control);
            return control;
        };
        const finish = () => {
            if (cancelled) return;
            cancelled = true;
            running.forEach((control) => control.stop());
            window.removeEventListener("wheel", finish);
            window.removeEventListener("touchmove", finish);
            window.removeEventListener("keydown", finish);
            gaze.set(0);
            animate(lids, 1, { duration: 0.15 });
            animate(night, 0, { duration: 0.2 });
            animate(depth, 0, { duration: 0.45, ease: "easeOut" });
            animate(arrive, 1, { duration: 0.4 });
            setAwake(true);
        };
        const open = async () => {
            if (still || window.scrollY > 8) {
                lids.set(1);
                night.set(0);
                depth.set(0);
                arrive.set(1);
                setAwake(true);
                return;
            }
            window.addEventListener("wheel", finish, { passive: true });
            window.addEventListener("touchmove", finish, { passive: true });
            window.addEventListener("keydown", finish);
            await wait(0.25);
            if (cancelled) return;
            await run(lids, 0.35, 0.28);
            await run(lids, 0.12, 0.14);
            await run(lids, 1, 0.22);
            if (cancelled) return;
            gaze.set(-17);
            await wait(0.38);
            if (cancelled) return;
            gaze.set(17);
            await wait(0.42);
            if (cancelled) return;
            gaze.set(0);
            await wait(0.2);
            if (cancelled) return;
            run(night, 0, 0.3);
            run(arrive, 1, 1.25, [0.8, 0, 0.2, 1]);
            await run(depth, 0, 1.15, [0.76, 0, 0.12, 1]);
            finish();
        };
        void open();
        return () => {
            cancelled = true;
            running.forEach((control) => control.stop());
            window.removeEventListener("wheel", finish);
            window.removeEventListener("touchmove", finish);
            window.removeEventListener("keydown", finish);
        };
    }, [measured, still, depth, lids, gaze, night, arrive]);

    const footOpacity = useTransform(() => Math.max(0, 1 - scrollYProgress.get() / 0.12) * Math.max(0, arrive.get() * 2 - 1));
    const footY = useTransform(arrive, [0.5, 1], [44, 0]);
    const footEvents = useTransform(scrollYProgress, (value) => (value > 0.08 ? "none" : "auto"));
    const dark = useTransform(scrollYProgress, [0.66, 0.92], [0, 1]);
    const storyOpacity = useTransform(scrollYProgress, [0.58, 0.72], [0, 1]);
    const storyY = useTransform(scrollYProgress, [0.58, 0.76], [60, 0]);

    return (
        <>
            <section ref={track} className={still ? "bg-surface" : "h-[280svh] bg-surface"}>
                <div className="sticky top-0 h-svh px-2 pb-2 pt-[72px]">
                    <div ref={card} className="relative h-full overflow-hidden rounded-2xl" style={{ background: size ? LIME : INK }}>
                        {size && (
                            <svg width={size.width} height={size.height} role="img" aria-label="3.0" className="absolute inset-0">
                                <g ref={view}>
                                    <path fill={INK} d={THREE} />
                                    <path fill={INK} d={ZERO} transform={`translate(${layout.zeroX} ${layout.zeroY})`} />
                                    <Mascot />
                                    <motion.rect x="-3000" y="-3000" width="8000" height="8000" fill={INK} style={{ opacity: night }} />
                                    <Eyes still={still} awake={awake} gaze={gaze} lids={lids} />
                                </g>
                            </svg>
                        )}
                        {!still && <motion.div className="pointer-events-none absolute inset-0" style={{ background: SURFACE, opacity: dark }} />}
                        <motion.div
                            ref={foot}
                            style={still ? undefined : { opacity: footOpacity, y: footY, pointerEvents: footEvents }}
                            className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 px-5 pb-6 sm:px-12 sm:pb-9"
                        >
                            <h1 className="text-balance text-3xl font-bold leading-[1.05] tracking-tight sm:text-5xl" style={{ color: INK }}>
                                We wrote LettuceAI again
                            </h1>
                            <Link
                                to="/download"
                                className="inline-flex h-12 items-center rounded-xl px-7 text-[15px] font-semibold text-white transition-opacity hover:opacity-85"
                                style={{ background: INK }}
                            >
                                Download 3.0
                            </Link>
                        </motion.div>
                        {!still && (
                            <motion.div style={{ opacity: storyOpacity, y: storyY }} className="pointer-events-none absolute inset-0 flex flex-col justify-center px-6 sm:px-12 lg:px-[max(3rem,calc((100vw-1200px)/2))]">
                                <Story />
                            </motion.div>
                        )}
                    </div>
                </div>
            </section>
            {still && (
                <section className="mx-auto max-w-[1280px] px-6 py-20 sm:px-10">
                    <Story />
                </section>
            )}
        </>
    );
}
