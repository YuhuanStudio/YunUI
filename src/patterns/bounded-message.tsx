"use client";

import { type CSSProperties, type ElementType, type ReactNode } from "react";
import { cn } from "../lib/cn";

// =====================================================
// BOUNDED MESSAGE
// Ported in spirit from YunDesign's `YunMessagePresentation.displayText` and
// `yunBoundedMessage`. Several failures can be reported by more than one route at the same
// instant; joining four identical sentences is useful in a log and unreadable in a banner.
// So presentation collapses ONLY an exact repetition of the whole word sequence whose unit
// ends in a sentence terminator, and different messages are never merged. A status or failure
// must not become a layout input of arbitrary size: the lines are clamped, and the complete
// answer stays available as the tooltip.
// =====================================================

const TERMINATORS = new Set([".", "!", "?", "。", "！", "？"]);

/**
 * Collapses an exact repetition of the complete word sequence into one copy, only when the
 * repeated unit ends with `. ! ? 。 ！ ？`. Everything else is returned trimmed and unchanged.
 * Words are whitespace-separated, found with a KMP failure function like the Swift original.
 */
export function collapseRepeatedMessage(fullText: string): string {
    const trimmed = fullText.trim();
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length <= 1) return trimmed;

    const prefix = new Array<number>(words.length).fill(0);
    let matched = 0;
    for (let index = 1; index < words.length; index += 1) {
        while (matched > 0 && words[index] !== words[matched]) matched = prefix[matched - 1]!;
        if (words[index] === words[matched]) matched += 1;
        prefix[index] = matched;
    }

    const period = words.length - prefix[words.length - 1]!;
    if (period >= words.length || words.length % period !== 0) return trimmed;
    const last = words[period - 1]!;
    if (!TERMINATORS.has(last[last.length - 1]!)) return trimmed;
    return words.slice(0, period).join(" ");
}

export interface BoundedMessage {
    /** The text to display: repeated sentences collapsed. */
    text: string;
    /** The complete original text, for the tooltip. */
    title: string;
    /** Line clamp with tail truncation; spread onto the element that shows `text`. */
    style: CSSProperties;
}

/** Collapses repeats and clamps lines (default 3). Spread `style`, render `text`, set `title`. */
export function boundedMessage(fullText: string, maximumLines = 3): BoundedMessage {
    return {
        text: collapseRepeatedMessage(fullText),
        title: fullText,
        style: {
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: Math.max(1, Math.floor(maximumLines)),
            overflow: "hidden",
            overflowWrap: "anywhere",
        },
    };
}

export interface BoundedTextProps {
    /** The full message, as received. */
    text: string;
    /** Maximum visible lines. Default 3. */
    maxLines?: number;
    /** Element to render. Default `p`. */
    as?: ElementType;
    className?: string;
    children?: ReactNode;
}

/** A message bounded to a few lines, repeated sentences collapsed, the full text in the tooltip. */
export function BoundedText({ text, maxLines = 3, as: Tag = "p", className }: BoundedTextProps) {
    const bounded = boundedMessage(text, maxLines);
    return (
        <Tag data-yunui="bounded-text" title={bounded.title} style={bounded.style} className={cn("m-0 min-w-0", className)}>
            {bounded.text}
        </Tag>
    );
}
