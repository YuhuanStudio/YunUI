"use client";

import { useRef, type ClipboardEvent } from "react";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";

// Words that do not fit are cut in the middle, so that the end stays: a file's type, the last figures of a key. The
// cut is one string, set from the start of the line, so the two halves meet at the ellipsis and any spare room is at
// the end. Not exported from the package.

/** `text` with its middle left out so that `fits` takes it: the last `tail` characters stay while anything else can. */
export function middleCut(text: string, tail: number, fits: (shown: string) => boolean): string {
    if (fits(text)) return text;
    const chars = Array.from(text);
    const end = Math.min(tail, chars.length - 2);
    const longest = (from: number, to: number, make: (n: number) => string) => {
        while (from < to) {
            const middle = Math.ceil((from + to) / 2);
            if (fits(make(middle))) from = middle;
            else to = middle - 1;
        }
        return make(from);
    };
    const withHead = (head: number) => `${chars.slice(0, head).join("")}…${chars.slice(chars.length - end).join("")}`;
    if (fits(withHead(1))) return longest(1, chars.length - end - 1, withHead);
    // narrower than the end itself: then less of the end
    return longest(0, end, (n) => `${chars[0]}…${chars.slice(chars.length - n).join("")}`);
}

let canvas: CanvasRenderingContext2D | null | undefined;
const boxes = new Map<Element, () => void>();
let observer: ResizeObserver | undefined;

function watch(el: Element, fit: () => void) {
    observer ??= new ResizeObserver((entries) => entries.forEach((entry) => boxes.get(entry.target)?.()));
    boxes.set(el, fit);
    observer.observe(el);
    return () => {
        boxes.delete(el);
        observer!.unobserve(el);
        if (!boxes.size) {
            observer!.disconnect();
            observer = undefined;
        }
    };
}

/** `quietUpTo` draws everything up to its last occurrence in muted ink: the folder of a path, before its name. */
export function MiddleCut({ text, tail = 6, title, className, quietUpTo }: { text: string; tail?: number; title?: string; className?: string; quietUpTo?: string }) {
    const box = useRef<HTMLSpanElement>(null);
    const shown = useRef<HTMLSpanElement>(null);

    useIsomorphicLayoutEffect(() => {
        const el = box.current;
        if (!el) return;
        let live = true;
        // the drawn words in two inks, split where the host says
        const draw = (line: HTMLElement, words: string) => {
            const at = quietUpTo ? words.lastIndexOf(quietUpTo) + quietUpTo.length : 0;
            const quiet = at > (quietUpTo?.length ?? 0) - 1 ? words.slice(0, at) : "";
            const rest = words.slice(quiet.length);
            // written only when it changes: a list of names that fit would otherwise be laid out once for each
            if (line.children[0].textContent !== quiet) line.children[0].textContent = quiet;
            if (line.children[1].textContent !== rest) line.children[1].textContent = rest;
        };
        const fit = () => {
            const line = shown.current;
            const room = el.clientWidth;
            if (!live || !line || !room) return;
            // as laid out, to the fraction: `clientWidth` rounds, and a name that fits would be cut by half a pixel
            const whole = el.firstElementChild!.getBoundingClientRect().width;
            if (whole <= el.getBoundingClientRect().width + 0.5) {
                draw(line, text);
                return;
            }
            canvas ??= document.createElement("canvas").getContext("2d");
            if (!canvas) return;
            const css = getComputedStyle(line);
            canvas.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
            const spacing = parseFloat(css.letterSpacing) || 0;
            const fits = (words: string) => canvas!.measureText(words).width + spacing * words.length <= room - 0.5;
            const cut = middleCut(text, tail, fits);
            const name = quietUpTo ? text.slice(text.lastIndexOf(quietUpTo) + quietUpTo.length) : text;
            // "s…port.tsx" says nothing of the folder: with no room for it the name has the line to itself
            draw(line, name === text || cut.includes(quietUpTo!) ? cut : middleCut(name, Math.min(8, tail), fits));
        };
        fit();
        // a web font that arrives late changes every width
        void document.fonts?.ready.then(fit);
        const unwatch = typeof ResizeObserver === "undefined" ? undefined : watch(el, fit);
        return () => {
            live = false;
            unwatch?.();
        };
    }, [text, tail, quietUpTo]);

    // what is selected and copied is the whole text, not what there was room to draw
    const copy = (event: ClipboardEvent) => {
        if (!String(window.getSelection() ?? "").includes("…")) return;
        event.preventDefault();
        event.clipboardData.setData("text/plain", text);
    };

    return (
        <span ref={box} title={title ?? text} onCopy={copy} className={cn("relative block min-w-0 max-w-full overflow-hidden whitespace-pre", className)}>
            {/* the whole text, unseen, gives the box its width: what is drawn over it never changes that */}
            <span aria-hidden="true" className="invisible select-none">{text}</span>
            <span ref={shown} aria-hidden="true" className="absolute inset-0 truncate">
                <span className="text-muted-foreground" />
                <span>{text}</span>
            </span>
            <span className="sr-only">{text}</span>
        </span>
    );
}
