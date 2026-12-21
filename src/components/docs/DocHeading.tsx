import { Link } from "lucide-react";
import { cn } from "@/lib/utils";

interface DocHeadingProps {
    level: 1 | 2 | 3 | 4;
    children: React.ReactNode;
    id?: string;
    className?: string;
}

export function DocHeading({ level, children, id, className }: DocHeadingProps) {
    const generateId = (text: string) => {
        return text
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^\w-]/g, "");
    };

    const textContent = typeof children === "string" ? children : "";
    const finalId = id || generateId(textContent);

    const getComponent = () => {
        switch (level) {
            case 1:
                return "h1";
            case 2:
                return "h2";
            case 3:
                return "h3";
            case 4:
                return "h4";
            default:
                return "h2";
        }
    };

    const Component = getComponent();

    const handleCopyLink = (e: React.MouseEvent) => {
        e.preventDefault();
        const url = new URL(window.location.href);
        url.hash = finalId;
        navigator.clipboard.writeText(url.toString());
        window.history.pushState(null, "", `#${finalId}`);
        document.getElementById(finalId)?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <Component
            id={finalId}
            className={cn(
                "group relative flex items-center gap-2 scroll-m-20 tracking-tight",
                level === 1 && "mb-6 text-[2.4rem] font-bold leading-[1.05] sm:text-5xl",
                level === 2 && "mb-4 mt-14 text-2xl font-bold first:mt-0 sm:text-3xl",
                level === 3 && "mb-3 mt-10 text-xl font-semibold",
                level === 4 && "mb-3 mt-8 text-lg font-semibold",
                className
            )}
        >
            {children}
            <button
                onClick={handleCopyLink}
                className="opacity-0 transition-opacity group-hover:opacity-100 text-white/40 hover:text-white"
                title="Copy link to section"
                aria-label="Copy link to section"
            >
                <Link className="h-4 w-4" />
            </button>
        </Component>
    );
}
