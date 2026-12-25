"use client";

import { type ReactNode } from "react";
import { cn } from "../lib/cn";

// =====================================================
// MEDIA INSPECTOR
// An input image beside what the model read from it. When the engine reports where each piece of
// text sits (`boxes`, normalised 0..1), hovering or focusing a box and its text row highlight each
// other; when it does not, the host passes no boxes and the inspector says so instead of faking a
// link. Stacked on phones, side by side from `sm`.
// =====================================================

export interface MediaBox {
    id: string;
    /** Left, top, width, height as fractions of the image (0..1). */
    x: number;
    y: number;
    w: number;
    h: number;
    label?: string;
}

export interface MediaInspectorProps {
    src: string;
    alt: string;
    /** The extracted result (text, table, JSON). Scrolls inside when long. */
    result: ReactNode;
    boxes?: readonly MediaBox[];
    activeId?: string | null;
    onActiveChange?: (id: string | null) => void;
    labels: { preview: ReactNode; result: ReactNode; noBoxes?: ReactNode };
    /** One line under the image: size, format, timing. */
    caption?: ReactNode;
    className?: string;
}

export function MediaInspector({ src, alt, result, boxes, activeId, onActiveChange, labels, caption, className }: MediaInspectorProps) {
    const hasBoxes = !!boxes && boxes.length > 0;
    return (
        <div data-yunui="media-inspector" className={cn("grid divide-y divide-hairline overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-2 sm:divide-x sm:divide-y-0", className)}>
            <section className="min-w-0 p-4">
                <h3 className="m-0 mb-2 text-sm font-semibold">{labels.preview}</h3>
                <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-lg">
                    <img src={src} alt={alt} className="block max-h-80 max-w-full object-contain" />
                    {hasBoxes &&
                        boxes!.map((b) => (
                            <button
                                key={b.id}
                                type="button"
                                aria-label={b.label ?? b.id}
                                data-active={activeId === b.id ? "" : undefined}
                                onMouseEnter={() => onActiveChange?.(b.id)}
                                onMouseLeave={() => onActiveChange?.(null)}
                                onFocus={() => onActiveChange?.(b.id)}
                                onBlur={() => onActiveChange?.(null)}
                                // a tap does not focus a button in Safari
                                onClick={() => onActiveChange?.(b.id)}
                                className={cn(
                                    "absolute rounded-sm border border-edge bg-transparent p-0 transition-colors duration-(--dur-fast) focus-ring",
                                    activeId === b.id && "border-(--color-accent) bg-[color-mix(in_srgb,var(--color-accent)_20%,transparent)]"
                                )}
                                style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
                            />
                        ))}
                </div>
                {caption != null && <p className="m-0 mt-2 text-2xs tabular-nums text-muted-foreground">{caption}</p>}
            </section>
            <section className="min-w-0 p-4">
                <h3 className="m-0 mb-2 text-sm font-semibold">{labels.result}</h3>
                <div className="max-h-80 overflow-y-auto break-words text-ui leading-6">{result}</div>
                {!hasBoxes && labels.noBoxes != null && <p className="m-0 mt-2 text-2xs text-muted-foreground">{labels.noBoxes}</p>}
            </section>
        </div>
    );
}
