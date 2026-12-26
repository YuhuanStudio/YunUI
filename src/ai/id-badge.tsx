"use client";

import { Check, Copy } from "lucide-react";
import { cn } from "../lib/cn";
import { useCopy } from "../lib/use-copy";
import { useYunUI } from "../adapters/context";
import { MiddleCut } from "../primitives/middle-cut";

const LONG = 24;

/** An id as what it is, text one copies: quiet mono words, pressable as a whole; the copy glyph comes with the
 *  pointer or the keyboard, in room kept for it. A long id is cut in the middle, so that its end stays.
 *  `size` is `sm` (11px, default) or `default` (12px). */
export function IDBadge({
    text,
    truncate = true,
    size = "sm",
}: {
    text: string;
    truncate?: boolean;
    size?: "default" | "sm";
}) {
    const { state, copy } = useCopy(1500);
    const copied = state === "copied";
    const t = useYunUI().useT("common.badge");

    // a short id is never cut: it takes its own width, and a crowded line wraps around it
    const cut = truncate && text.length > LONG;

    const handleCopy = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        await copy(text);
    };

    return (
        <button
            type="button"
            data-yunui="id-badge"
            data-state={state}
            onClick={handleCopy}
            // a line of words that takes 24px to hit, 44 under a finger
            className={cn(
                "group/id hit-area relative inline-flex h-5 cursor-pointer items-center gap-1 rounded-full font-mono text-soft transition-colors duration-(--dur-fast) hover:text-foreground focus-ring pointer-coarse:after:h-11!",
                size === "sm" ? "text-2xs" : "text-xs",
                cut ? "max-w-full min-w-0" : "shrink-0",
            )}
            title={t("clickToCopy", { text })}
            aria-label={t("clickToCopy", { text })}
        >
            {/* never narrower than the word "Copied!" */}
            <span className={cn("relative block", cut ? "min-w-0" : "min-w-[7ch] whitespace-nowrap")}>
                <span className={cn("block", copied && "invisible")}>
                    {/* a short id is its own words; a long one is cut in the middle, where the two halves differ least */}
                    {cut ? <MiddleCut text={text} title={t("clickToCopy", { text })} /> : text}
                </span>
                {/* said over the id, which keeps its room, so nothing moves */}
                <span role="status" className="absolute inset-y-0 left-0 whitespace-nowrap font-sans font-medium text-foreground">{copied ? t("copied") : ""}</span>
            </span>
            <span aria-hidden className={cn("flex w-3 shrink-0 justify-center transition-opacity duration-(--dur-fast) group-hover/id:opacity-100 group-focus-visible/id:opacity-100", copied ? "text-success opacity-100" : "opacity-0")}>
                {copied ? <Check size={12} /> : <Copy size={12} />}
            </span>
        </button>
    );
}
