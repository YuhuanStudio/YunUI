import { ReactNode } from "react";
import { cn } from "../lib/cn";

/** Responsive bento-style grid container for BentoCard children. */
export const BentoGrid = ({
    className,
    children,
}: {
    className?: string;
    children?: ReactNode;
}) => {
    return (
        <div
            className={cn(
                "grid grid-cols-1 md:grid-cols-3 gap-4 max-w-7xl mx-auto",
                className
            )}
        >
            {children}
        </div>
    );
};

/** A card tile for use inside a BentoGrid, with a header slot, icon, title, and description. */
export const BentoCard = ({
    className,
    title,
    description,
    header,
    icon,
}: {
    className?: string;
    /** Card title. */
    title?: string | ReactNode;
    /** Card body text. */
    description?: string | ReactNode;
    /** Top media/visual slot above the icon and text. */
    header?: ReactNode;
    /** Icon shown above the title. */
    icon?: ReactNode;
}) => {
    return (
        <div
            className={cn(
                "row-span-1 relative flex min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-border bg-card p-4 group/bento",
                "transition-[border-color] duration-(--dur-fast) ease-(--ease-standard) hover:border-edge motion-reduce:transition-none",
                className
            )}
        >
            {/* A faint light catching the top edge. */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-foreground/15 to-transparent"
            />
            {header}
            <div className="min-w-0 break-words">
                {icon && <div className="mb-3 text-foreground [&_svg]:size-4">{icon}</div>}
                <div className="mb-1 text-sm font-semibold text-foreground">{title}</div>
                <div className="text-ui leading-relaxed text-muted-foreground">{description}</div>
            </div>
        </div>
    );
};
