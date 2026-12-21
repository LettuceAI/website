import type { AppShot } from "@/config/app-shots";
import { cn } from "@/lib/utils";

export function AppShotImage({ shot, className, eager = false }: { shot: AppShot; className?: string; eager?: boolean }) {
    const phone = shot.device === "phone";
    const crop = shot.device === "crop";
    const frame = cn(
        "block w-full overflow-hidden bg-surface-el ring-1 ring-white/10",
        "shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]",
        phone ? "aspect-[1080/2274] rounded-[1.75rem]" : "rounded-xl",
        !phone && !crop && "aspect-[16/10]",
        className,
    );
    const style = crop && shot.aspect ? { aspectRatio: shot.aspect } : undefined;
    if (!shot.src) {
        return (
            <div role="img" aria-label={shot.alt} style={style} className={cn(frame, "flex items-center justify-center p-6")}>
                <span className="max-w-xs text-center text-sm text-white/35">{shot.alt}</span>
            </div>
        );
    }
    if (shot.phoneSrc) {
        return (
            <>
                <img
                    src={shot.phoneSrc}
                    alt={shot.alt}
                    loading={eager ? "eager" : "lazy"}
                    className="mx-auto block aspect-[1080/2274] w-[68%] max-w-[300px] rounded-[1.75rem] bg-surface-el object-cover object-top ring-1 ring-white/10 sm:hidden"
                />
                <img src={shot.src} alt={shot.alt} loading={eager ? "eager" : "lazy"} style={style} className={cn(frame, "hidden object-cover object-top sm:block")} />
            </>
        );
    }
    return <img src={shot.src} alt={shot.alt} loading={eager ? "eager" : "lazy"} style={style} className={cn(frame, "object-cover object-top")} />;
}
