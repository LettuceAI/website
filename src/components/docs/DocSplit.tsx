import { cn } from "@/lib/utils";

interface DocSplitProps {
    imageSrc: string;
    imageAlt: string;
    children: React.ReactNode;
    reverse?: boolean;
    className?: string;
    imageContainerClassName?: string;
    disableHoverGradient?: boolean;
    disableHoverAnimation?: boolean;
}

export function DocSplit({
    imageSrc,
    imageAlt,
    children,
    reverse = false,
    className,
    imageContainerClassName
}: DocSplitProps) {
    return (
        <div className={cn(
            "my-12 flex flex-col gap-8 items-center",
            reverse ? "md:flex-row-reverse" : "md:flex-row",
            className
        )}>
            <div className={cn(
                "w-full md:w-5/12 shrink-0",
                imageContainerClassName
            )}>
                <div className="relative aspect-3/4 overflow-hidden rounded-2xl bg-surface-card">
                    <img
                        src={imageSrc}
                        alt={imageAlt}
                        className={cn(
                            "!m-0 h-full w-full !rounded-none object-cover object-top",
                        )}
                    />
                </div>
            </div>

            {/* Text Side */}
            <div className="flex-1 space-y-4">
                <div className="prose-direct-children">
                    {children}
                </div>
            </div>
        </div>
    );
}
