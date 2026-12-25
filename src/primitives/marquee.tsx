"use client";

import { useCallback, useEffect, useRef, useState, type Ref } from "react";
import { cn } from "../lib/cn";
import { onScreen } from "../live/ticker";

/** Infinitely scrolling row (or column) that repeats its children; supports reverse direction and pause-on-hover. */
export function Marquee({
    className,
    reverse,
    pauseOnHover = false,
    children,
    vertical = false,
    repeat = 4,
    ...props
}: {
    className?: string;
    /** Scroll in the opposite direction. */
    reverse?: boolean;
    /** Pause the animation while hovered. */
    pauseOnHover?: boolean;
    children?: React.ReactNode;
    /** Scroll vertically instead of horizontally. */
    vertical?: boolean;
    /** How many times to repeat the children to fill the loop. @defaultValue 4 */
    repeat?: number;
    [key: string]: unknown;
}) {
    const el = useRef<HTMLDivElement | null>(null);
    const [visible, setVisible] = useState(true);
    useEffect(() => (el.current ? onScreen(el.current, setVisible) : undefined), []);
    const forwarded = props.ref as Ref<HTMLDivElement> | undefined;
    const setRef = useCallback(
        (node: HTMLDivElement | null) => {
            el.current = node;
            if (typeof forwarded === "function") forwarded(node);
            else if (forwarded) forwarded.current = node;
        },
        [forwarded],
    );
    return (
        <div
            {...props}
            ref={setRef}
            className={cn(
                "group flex overflow-hidden p-2 [--duration:40s] [--gap:1rem] gap-(--gap)",
                {
                    "flex-row": !vertical,
                    "flex-col": vertical,
                },
                className
            )}
        >
            {Array(repeat)
                .fill(0)
                .map((_, i) => (
                    <div
                        key={i}
                        // the repeats only fill the loop: read once, tabbed once
                        aria-hidden={i > 0 || undefined}
                        inert={i > 0}
                        style={visible ? undefined : { animationPlayState: "paused" }}
                        className={cn("flex shrink-0 justify-around gap-(--gap) motion-reduce:animate-none", {
                            "animate-marquee flex-row": !vertical,
                            "animate-marquee-vertical flex-col": vertical,
                            "group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]": pauseOnHover,
                            "[animation-direction:reverse]": reverse,
                        })}
                    >
                        {children}
                    </div>
                ))}
        </div>
    );
}
