import { cn } from "@/lib/utils";

export type Scene = "dusk" | "hills" | "mist" | "shore" | "valley" | "woods";

/** One of the landscape paintings the app screens sit on, with a smaller file for narrow screens. */
export function SceneImage({ scene, eager = false, className }: { scene: Scene; eager?: boolean; className?: string }) {
    return (
        <img
            src={`/images/scenes/${scene}.webp`}
            srcSet={`/images/scenes/${scene}-768.webp 768w, /images/scenes/${scene}.webp 1536w`}
            sizes="(max-width: 768px) 100vw, 1280px"
            alt=""
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : undefined}
            decoding="async"
            className={cn("absolute inset-0 h-full w-full object-cover", className)}
        />
    );
}
