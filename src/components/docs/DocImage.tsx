import { cn } from "@/lib/utils";

interface DocImageProps {
    src: string;
    alt: string;
    caption?: string;
    className?: string;
    containerClassName?: string;
}

export function DocImage({ src, alt, caption, className, containerClassName }: DocImageProps) {
    return (
        <figure className={cn("my-8 space-y-3", containerClassName)}>
            <div className={cn("relative overflow-hidden rounded-2xl bg-surface-card", src.endsWith(".svg") && "p-4 sm:p-6")}>
                <img
                    src={src}
                    alt={alt}
                    className={cn(
                        "w-full h-auto object-cover transition-transform duration-500",
                        className
                    )}
                />

            </div>

            {caption && (
                <figcaption className="px-1 text-[15px] leading-relaxed text-white/55">
                    {caption}
                </figcaption>
            )}
        </figure>
    );
}
