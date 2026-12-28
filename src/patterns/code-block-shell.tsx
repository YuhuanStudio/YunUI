"use client";

// What both code blocks are made of (the plain one and the highlighted one): the header, copy, the fold of a
// long block and the keys on the code. Only the highlighter differs. Not exported from the package.
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { useCopy } from "../lib/use-copy";
import {
    captureCodeBlockScroll,
    codeLineCountLabel,
    restoreCodeBlockScroll,
    scheduleCodeBlockScrollRestore,
    type CodeBlockScrollSnapshot,
} from "../lib/code-block";
import { CopyButton } from "../primitives/copy-button";
import { Chevron, disclosureClass } from "../primitives/parts";

/**
 * One line of code is 1.5 of its type, in every state (plain, coloured, `lines`, failed to colour) and set here rather
 * than taken from the host page: a block that changes its line height when it is coloured moves what is under it.
 */
export const codeLineClass = "[&_pre]:text-sm! [&_pre]:leading-[1.5]! [&_code]:text-[length:inherit]! [&_code]:leading-[1.5]! [&_.line]:leading-[1.5]!";

export const codeFrameClass = "my-3 w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-background";

/** Every word a code block shows or says, from `codeBlock.*` in the host's translations. */
export function codeBlockText(t: (key: string, fallback: string, vars?: Record<string, unknown>) => string, language: string, lineCount: number, knownCount = true) {
    const count = codeLineCountLabel(lineCount);
    return {
        region: t("scrollRegion", knownCount ? `${language} code, ${count}` : `${language} code`, { language, count: lineCount }),
        lineCount: knownCount ? t("lineCount", count, { count: lineCount }) : undefined,
        copyFull: t("copyFull", "Copy full code"),
        copyError: t("copyError", "Clipboard access was denied. Select the code and copy it manually."),
        scrollCue: t("scrollHorizontally", "Scroll horizontally"),
        showAll: t("showAll", `Show all ${lineCount} lines`, { count: lineCount }),
        showLess: t("showLess", "Show less"),
        marks: {
            add: t("addedLine", "Added:"),
            remove: t("removedLine", "Removed:"),
            highlight: t("highlightedLine", "Highlighted:"),
        },
    };
}

/**
 * The state of a code block. `payload` changing drops an old "Copied"; `region` finds the scrolling code, and
 * `settled` says it is on the page (a highlighter draws it late).
 */
export function useCodeBlock({ payload, foldable, defaultExpanded = false, region, settled = true, drawn }: {
    payload: string;
    foldable: boolean;
    defaultExpanded?: boolean;
    region: () => HTMLElement | null | undefined;
    settled?: boolean;
    drawn?: unknown;
}) {
    const { state, copy, reset } = useCopy();
    const [expanded, setExpanded] = useState(defaultExpanded);
    const headerRef = useRef<HTMLDivElement>(null);
    const copyRef = useRef<HTMLButtonElement>(null);
    const disclosureRef = useRef<HTMLButtonElement>(null);
    const scroll = useRef<CodeBlockScrollSnapshot | null>(null);
    const focusCode = useRef(false);
    const focusDisclosure = useRef(false);

    const last = useRef(payload);
    useIsomorphicLayoutEffect(() => {
        if (last.current === payload) return;
        last.current = payload;
        reset();
    }, [payload, reset]);

    useIsomorphicLayoutEffect(() => {
        const snapshot = scroll.current;
        if (!snapshot) return;
        if (!expanded && focusDisclosure.current) {
            focusDisclosure.current = false;
            disclosureRef.current?.focus({ preventScroll: true });
        }
        const code = expanded && settled && focusCode.current ? region() : null;
        if (code) {
            focusCode.current = false;
            code.focus({ preventScroll: true });
        }
        restoreCodeBlockScroll(snapshot);
        return scheduleCodeBlockScrollRestore(snapshot, () => {
            if (scroll.current === snapshot && settled) scroll.current = null;
        });
    }, [expanded, settled, drawn]);

    // Whether there is anything to scroll to is measured: a long line fits a wide block, a short one overflows a phone.
    const [overflows, setOverflows] = useState(false);
    useEffect(() => {
        const code = region();
        if (!code) return;
        const measure = () => {
            const over = code.scrollWidth > code.clientWidth + 1;
            // a stop for Tab only while there is something to scroll to; opening a long block still puts the focus here
            code.tabIndex = over ? 0 : -1;
            setOverflows(over);
        };
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(code);
        return () => observer.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `region` is read when the drawn code changes
    }, [payload, expanded, settled, drawn]);

    const toggle = () => {
        scroll.current = captureCodeBlockScroll(disclosureRef.current);
        focusCode.current = !expanded;
        focusDisclosure.current = expanded;
        setExpanded(!expanded);
    };

    /** Keys on the scrolling code: the arrows scroll it, and Tab steps to the controls around a long open block. */
    const onCodeKey = (event: KeyboardEvent, code: HTMLElement) => {
        if (foldable && expanded && event.key === "Tab") {
            const buttons = headerRef.current?.querySelectorAll<HTMLButtonElement>("button");
            const next = event.shiftKey ? copyRef.current ?? buttons?.[buttons.length - 1] : disclosureRef.current;
            if (next) {
                event.preventDefault();
                next.focus();
            }
            return;
        }
        const step = event.key === "ArrowRight" ? 48 : event.key === "ArrowLeft" ? -48 : 0;
        if (!step || code.scrollWidth <= code.clientWidth) return;
        const before = code.scrollLeft;
        code.scrollLeft += step;
        if (code.scrollLeft !== before) event.preventDefault();
    };

    return { copyState: state, copy, reset, expanded, toggle, onCodeKey, overflows, headerRef, copyRef, disclosureRef };
}

/** One 36px line: what it is, how long, what can be done with it. Part of the block: no strip, no line. */
export function CodeHeader({ headerRef, children, language, lineCount, scrollCue, actions }: {
    headerRef: React.Ref<HTMLDivElement>;
    /** The name, or the tabs. */
    children: ReactNode;
    /** Beside a filename. */
    language?: string;
    lineCount?: string;
    scrollCue?: string | false;
    actions: ReactNode;
}) {
    return (
        <div ref={headerRef} className="flex h-9 min-w-0 items-center gap-2 pl-4 pr-1.5 pt-0.5">
            <div className="flex min-w-0 flex-1 items-center gap-2">
                {children}
                {language && <span className="shrink-0 text-2xs text-muted-foreground max-sm:hidden">{language}</span>}
                {lineCount && <span className="shrink-0 whitespace-nowrap text-2xs tabular-nums text-muted-foreground max-sm:hidden">{lineCount}</span>}
                {/* shown only where it fits whole: too wide for the line, it drops to a second one that is clipped */}
                {scrollCue && (
                    <span className="flex h-4 w-0 flex-1 flex-wrap overflow-hidden text-2xs text-muted-foreground max-sm:hidden">
                        <span aria-hidden="true" className="h-4" />
                        <span className="whitespace-nowrap leading-4">{scrollCue} <span aria-hidden="true">→</span></span>
                    </span>
                )}
            </div>
            <div className="flex shrink-0 items-center gap-1">{actions}</div>
        </div>
    );
}

export const CodeName = ({ filename, language }: { filename?: string; language: string }) => (
    <span className={cn("min-w-0 truncate text-xs font-medium text-soft", filename && "font-mono")} title={filename || language}>{filename || language}</span>
);

export function CodeCopy({ buttonRef, copied, onCopy, labels }: { buttonRef: React.Ref<HTMLButtonElement>; copied: boolean; onCopy: () => void; labels: { copy: string; copied: string; full: string; done: string } }) {
    return (
        <CopyButton ref={buttonRef} size="md" copied={copied} onClick={onCopy} aria-label={copied ? labels.done : labels.full} className={cn("hover:bg-hover", copied ? "text-success hover:text-success" : "text-soft")}>
            {copied ? labels.copied : labels.copy}
        </CopyButton>
    );
}

export const CodeCopyError = ({ children }: { children: string }) => (
    <p role="alert" className="px-4 py-1.5 text-xs text-error">{children}</p>
);

export function CodeFold({ buttonRef, expanded, controls, onToggle, children }: { buttonRef: React.Ref<HTMLButtonElement>; expanded: boolean; controls: string; onToggle: () => void; children: string }) {
    return (
        <button ref={buttonRef} type="button" aria-expanded={expanded} aria-controls={controls} onClick={onToggle} className={cn(disclosureClass, "mx-1 mb-1 w-[calc(100%-0.5rem)] px-3 text-xs text-soft")}>
            <span className="min-w-0 flex-1 truncate">{children}</span>
            <Chevron open={expanded} />
        </button>
    );
}
