import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface FeatureCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    /** Glyph above the title. */
    icon?: ReactNode;
    /** Feature name. */
    title: ReactNode;
    /** Supporting copy. */
    description?: ReactNode;
    /**
     * Stagger the entrance animation by this many milliseconds — pass
     * `index * 100` when mapping a grid. Omit to render without animation.
     */
    delay?: number;
    /** Extra content below the description (a link, a chip row). */
    children?: ReactNode;
}

/**
 * The marketing feature tile: a bare icon, a title and a line of copy, with a faint light on the top edge; the border darkens on hover.
 * For uniform feature grids. {@link BentoCard} is the sibling for asymmetric bento layouts.
 */
export function FeatureCard({
    icon,
    title,
    description,
    delay,
    children,
    className,
    style,
    ...props
}: FeatureCardProps) {
    return (
        <div
            className={cn(
                "group relative h-full overflow-hidden rounded-2xl border border-border bg-card p-4",
                "transition-[border-color] duration-(--dur-fast) ease-(--ease-standard) hover:border-edge motion-reduce:transition-none",
                delay != null && "animate-enter",
                className,
            )}
            style={delay != null ? { animationDelay: `${delay}ms`, ...style } : style}
            {...props}
        >
            {/* A faint light catching the top edge. */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-foreground/15 to-transparent"
            />
            <div>
                {icon && (
                    <span aria-hidden="true" className="mb-3 inline-flex text-foreground [&_svg]:size-4">
                        {icon}
                    </span>
                )}
                <h3 className="mb-1 break-words text-sm font-semibold">{title}</h3>
                {description != null && (
                    <p className="text-ui leading-relaxed text-muted-foreground">{description}</p>
                )}
                {children}
            </div>
        </div>
    );
}
