import type { ReactNode } from "react";

// Characters that draw nothing or reorder what is drawn, so a command can read differently from what runs: direction
// marks and overrides, zero-width characters, control characters (not tab or line breaks), odd line separators, tag
// characters. The joiners inside an emoji or a word of a joining script are ordinary text and stay.
const HIDDEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u200B\u200E\u200F\u2028-\u202E\u2060-\u206F\u3164\uFEFF\uFFA0]|\uDB40[\uDC00-\uDC7F]|(?<![\p{L}\p{M}\p{Extended_Pictographic}\uFE0F\u{1F3FB}-\u{1F3FF}])[\u200C\u200D]|[\u200C\u200D](?![\p{L}\p{M}\p{Extended_Pictographic}])/gu;

const name = (hidden: string) => `U+${hidden.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`;

/** The text with every hidden character written out as `[U+202E]`. For showing only: copy and send the original. */
export const revealHidden = (text: string): string => text.replace(HIDDEN, (hidden) => `[${name(hidden)}]`);

/** The same, with the marks set apart, for a text somebody is asked to approve. */
export function RevealedText({ children }: { children: string }): ReactNode {
    const parts: ReactNode[] = [];
    let from = 0;
    for (const match of children.matchAll(HIDDEN)) {
        parts.push(children.slice(from, match.index), <mark key={match.index} data-hidden-character="" className="mx-px rounded-md bg-(--warning)/20 px-1 font-mono text-warning">{name(match[0])}</mark>);
        from = match.index + match[0].length;
    }
    return parts.length ? <>{parts}{children.slice(from)}</> : children;
}
