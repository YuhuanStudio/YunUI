"use client";

import { memo, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check as CheckIcon, Copy as CopyIcon } from "lucide-react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";
import { codeHeaderClass } from "./code-block-header";
import { copyToClipboard } from "../lib/clipboard";
import { Chevron, TextAction, disclosureClass } from "../primitives/parts";
import {
    CODE_BLOCK_FOLD_THRESHOLD,
    captureCodeBlockScroll,
    codeLineCount,
    codeLineCountLabel,
    previewCode,
    restoreCodeBlockScroll,
    scheduleCodeBlockScrollRestore,
    translateCodeBlockLabel,
    type CodeBlockScrollSnapshot,
} from "../lib/code-block";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** One line the host has already highlighted. */
export interface CodeLine {
    /** Stable identity, so a finished line keeps its DOM node while more arrive. Default: its position. */
    key?: string | number;
    content: ReactNode;
    /** Shown with `showLineNumbers`. Default: position from 1; `null` leaves it blank. */
    number?: number | null;
    /** A second number column before `number` (the old side of a diff), drawn when any line has it. */
    oldNumber?: number | null;
    kind?: "add" | "remove" | "context" | "highlight";
}

/** What a screen reader hears before a marked line. */
export type CodeLineMarks = Record<"add" | "remove" | "highlight", string>;

/** The text of the lines alone, without numbers and diff marks. */
export const codeLinesText = (root: Element | null) =>
    Array.from(root?.querySelectorAll("[data-line-content]") ?? [], (el) => el.textContent ?? "").join("\n");

const LINE_TINT = { add: "bg-success-soft", remove: "bg-error-soft", highlight: "relative bg-muted-soft after:absolute after:left-1 after:top-1/2 after:h-(--line-length) after:w-(--line) after:-translate-y-1/2 after:rounded-(--line-end) after:bg-(--line-ink) after:content-['']", context: "" } as const;
const numberClass = "mr-3 shrink-0 select-none text-right text-xs tabular-nums text-muted-foreground";

interface RowProps extends Omit<CodeLine, "key"> {
    showNumber: boolean;
    showOld: boolean;
    digits: number;
    diff: boolean;
    mark?: string;
}

const Row = memo(function Row({ content, number, oldNumber, kind = "context", showNumber, showOld, digits, diff, mark }: RowProps) {
    const width = { width: `${digits}ch` };
    return (
        <span data-line-kind={kind} className={cn("-mx-3 flex min-h-[1.5em] items-baseline px-3", LINE_TINT[kind])}>
            {showOld && <span aria-hidden="true" className={numberClass} style={width}>{oldNumber}</span>}
            {showNumber && <span aria-hidden="true" className={numberClass} style={width}>{number}</span>}
            {diff && (
                <span aria-hidden="true" className={cn("w-4 shrink-0 select-none", kind === "add" && "text-success", kind === "remove" && "text-error")}>
                    {kind === "add" ? "+" : kind === "remove" ? "-" : ""}
                </span>
            )}
            {mark && <span className="sr-only select-none">{mark} </span>}
            <span data-line-content="" className="whitespace-pre">{content}</span>
        </span>
    );
});

/** The rows of ready-highlighted code, shared by both code blocks. A row is redrawn only when its own line changes. */
export function CodeLines({ lines, showLineNumbers, marks }: { lines: readonly CodeLine[]; showLineNumbers?: boolean; marks: CodeLineMarks }) {
    const diff = lines.some((l) => l.kind === "add" || l.kind === "remove");
    const showOld = !!showLineNumbers && lines.some((l) => l.oldNumber !== undefined);
    const digits = Math.max(2, ...lines.map((l, i) => String(Math.max(l.number ?? i + 1, l.oldNumber ?? 0)).length));
    return (
        <code className="block w-max min-w-full font-mono text-foreground">
            {lines.map(({ key, number, ...line }, i) => (
                <Row
                    key={key ?? i}
                    {...line}
                    number={number === undefined ? i + 1 : number}
                    showNumber={!!showLineNumbers}
                    showOld={showOld}
                    digits={digits}
                    diff={diff}
                    mark={line.kind && line.kind !== "context" ? marks[line.kind] : undefined}
                />
            ))}
        </code>
    );
}

interface Tab {
    /** Unique tab id. */
    id: string;
    /** Tab label shown in the header. */
    label: string;
    /** Code shown when this tab is active. */
    code: string;
    /** Language for this tab's code. */
    language?: string;
}

interface CodeBlockProps {
    /** The code to display (ignored when `tabs` are provided). With `lines` or `children` it is only what gets copied. */
    code?: string;
    /** Lines the host has already highlighted, instead of `code`. Shown whole, never folded. */
    lines?: readonly CodeLine[];
    /** A ready-highlighted body, instead of `code`. The host draws any line numbers. */
    children?: ReactNode;
    /** Language label, also used by the lightweight highlighter. @defaultValue "text" */
    language?: string;
    /** Filename shown in the header instead of the language badge. */
    filename?: string;
    /** Show line numbers in the gutter. @defaultValue false */
    showLineNumbers?: boolean;
    /** Show the copy-to-clipboard button. @defaultValue true */
    copyable?: boolean;
    className?: string;
    /** Render multiple switchable code tabs instead of a single `code` block. */
    tabs?: Tab[];
}

interface Token {
    type: 'keyword' | 'string' | 'comment' | 'number' | 'function' | 'constant' | 'text';
    value: string;
}

const KEYWORD = /^\b(import|from|const|let|var|return|print|def|class|function|if|else|for|while|async|await)\b/;

function tokenizeLine(line: string): Token[] {
    const tokens: Token[] = [];
    let remaining = line;
    let pos = 0;

    while (pos < line.length) {
        if (/\s/.test(line[pos])) {
            const match = line.slice(pos).match(/^\s+/);
            if (match) {
                tokens.push({ type: 'text', value: match[0] });
                pos += match[0].length;
                remaining = line.slice(pos);
                continue;
            }
        }

        const stringMatch = remaining.match(/^("([^"\\]|\\.)*"|'([^'\\]|\\.)*'|`([^`\\]|\\.)*`)/);
        if (stringMatch) {
            tokens.push({ type: 'string', value: stringMatch[0] });
            pos += stringMatch[0].length;
            remaining = line.slice(pos);
            continue;
        }

        const commentMatch = remaining.match(/^(\/\/.*$|#.*$)/);
        if (commentMatch) {
            tokens.push({ type: 'comment', value: commentMatch[0] });
            break;
        }

        const keywordMatch = remaining.match(KEYWORD);
        if (keywordMatch) {
            tokens.push({ type: 'keyword', value: keywordMatch[0] });
            pos += keywordMatch[0].length;
            remaining = line.slice(pos);
            continue;
        }

        const constantMatch = remaining.match(/^\b(True|False|None|null|undefined|TRUE|FALSE)\b/);
        if (constantMatch) {
            tokens.push({ type: 'constant', value: constantMatch[0] });
            pos += constantMatch[0].length;
            remaining = line.slice(pos);
            continue;
        }

        const numberMatch = remaining.match(/^\b(\d+\.?\d*)\b/);
        if (numberMatch) {
            tokens.push({ type: 'number', value: numberMatch[0] });
            pos += numberMatch[0].length;
            remaining = line.slice(pos);
            continue;
        }

        const funcMatch = remaining.match(/^(\w+)(\s*\()/);
        if (funcMatch) {
            tokens.push({ type: 'function', value: funcMatch[1] });
            tokens.push({ type: 'text', value: funcMatch[2] });
            pos += funcMatch[0].length;
            remaining = line.slice(pos);
            continue;
        }

        const textMatch = remaining.match(/^[^\s"'`]/);
        if (textMatch) {
            const match = remaining.match(/^[^\s"'`\w]+|\w+/);
            if (match) {
                tokens.push({ type: 'text', value: match[0] });
                pos += match[0].length;
                remaining = line.slice(pos);
                continue;
            }
        }

        // Keep unmatched quotes/backticks and characters outside the ASCII
        // tokenizer's grammar visible instead of silently dropping them.
        tokens.push({ type: 'text', value: line[pos] });
        pos++;
        remaining = line.slice(pos);
    }

    return tokens;
}

function escapeHtml(text: string): string {
    // SECURITY: Escape all potentially dangerous HTML characters
    const htmlEntities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '/': '&#x2F;',
        '`': '&#x60;',
        '=': '&#x3D;',
    };
    return text.replace(/[&<>"'`=/]/g, (char) => htmlEntities[char] || char);
}

function renderLine(line: string): string {
    const tokens = tokenizeLine(line);
    return tokens.map(token => {
        const escaped = escapeHtml(token.value);
        switch (token.type) {
            case 'keyword': return `<span class="code-keyword">${escaped}</span>`;
            case 'string': return `<span class="code-string">${escaped}</span>`;
            case 'comment': return `<span class="code-comment">${escaped}</span>`;
            case 'number': return `<span class="code-number">${escaped}</span>`;
            case 'function': return `<span class="code-function">${escaped}</span>`;
            case 'constant': return `<span class="code-constant">${escaped}</span>`;
            default: return escaped;
        }
    }).join('');
}

function highlightCode(code: string, showLineNumbers: boolean): string {
    const lines = code.split('\n');
    return lines.map((line, i) => {
        const rendered = renderLine(line) || '<br />';
    // Always in sight, as in the Shiki block: numbers that only came with the pointer left an empty gutter.
    const lineNumber = showLineNumbers
        ? `<span class="table-cell select-none text-right pr-3 w-8 text-muted-foreground text-xs">${i + 1}</span>`
        : '';
    return `<div class="table-row group">${lineNumber}<span class="table-cell">${rendered}</span></div>`;
    }).join('');
}

/** Lightweight-tokenized code with compact metadata, selectable formats, full copy, and long-code disclosure. */
export function CodeBlock({
    code,
    language = "text",
    filename,
    showLineNumbers = false,
    copyable = true,
    className,
    tabs,
    lines,
    children,
}: CodeBlockProps) {
    // the host's own rendering: nothing here tokenizes, folds or numbers it
    const ready = lines !== undefined || children != null;
    const translate = useYunUI().useT("common");
    const [copied, setCopied] = useState(false);
    const [copyError, setCopyError] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [activeTabId, setActiveTabId] = useState<string | null>(null);
    const codeRegionRef = useRef<HTMLPreElement>(null);
    const headerRef = useRef<HTMLDivElement>(null);
    const copyButtonRef = useRef<HTMLButtonElement>(null);
    const disclosureRef = useRef<HTMLButtonElement>(null);
    const disclosureScroll = useRef<CodeBlockScrollSnapshot | null>(null);
    const restoreExpandedFocus = useRef(false);
    const restoreDisclosureFocus = useRef(false);
    const codeBlockId = useId();
    const copyRequestRef = useRef(0);
    const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const hasTabs = !ready && Boolean(tabs?.length);
    const activeTabData = hasTabs
        ? tabs?.find((tab) => tab.id === activeTabId) ?? tabs?.[0]
        : undefined;
    const resolvedActiveTabId = activeTabData?.id ?? null;
    const currentCode = (activeTabData ? activeTabData.code : code) ?? "";
    const currentLanguage = activeTabData?.language || language;
    const previousCopyPayloadRef = useRef(currentCode);
    const lineCount = lines ? lines.length : codeLineCount(currentCode);
    const knownCount = lines !== undefined || !ready || code !== undefined;
    const foldable = !ready && lineCount > CODE_BLOCK_FOLD_THRESHOLD;
    const shownCode = foldable && !expanded ? previewCode(currentCode) : currentCode;
    const highlightedHtml = useMemo(
        () => (ready ? "" : highlightCode(shownCode, showLineNumbers)),
        [ready, shownCode, showLineNumbers],
    );

    const codeRegionLabel = translateCodeBlockLabel(
        translate,
        "scrollRegion",
        knownCount ? `${currentLanguage} code, ${codeLineCountLabel(lineCount)}` : `${currentLanguage} code`,
        { language: currentLanguage, count: lineCount },
    );
    const copyFullLabel = translateCodeBlockLabel(translate, "copyFull", "Copy full code");
    const copyErrorLabel = translateCodeBlockLabel(
        translate,
        "copyError",
        "Clipboard access was denied. Select the code and copy it manually.",
    );
    const scrollCueLabel = translateCodeBlockLabel(translate, "scrollHorizontally", "Scroll horizontally");
    const showAllLabel = translateCodeBlockLabel(
        translate,
        "showAll",
        `Show all ${lineCount} lines`,
        { count: lineCount },
    );
    const showLessLabel = translateCodeBlockLabel(translate, "showLess", "Show less");
    const tabGroupLabel = translateCodeBlockLabel(translate, "tabGroup", "Code sample formats");

    useIsomorphicLayoutEffect(() => {
        if (activeTabId !== resolvedActiveTabId) setActiveTabId(resolvedActiveTabId);
    }, [activeTabId, resolvedActiveTabId]);

    useIsomorphicLayoutEffect(() => {
        if (previousCopyPayloadRef.current === currentCode) return;
        previousCopyPayloadRef.current = currentCode;
        copyRequestRef.current += 1;
        setCopied(false);
        setCopyError(false);
        if (copyTimeoutRef.current !== null) clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = null;
    }, [currentCode]);

    useEffect(() => () => {
        copyRequestRef.current += 1;
        if (copyTimeoutRef.current !== null) clearTimeout(copyTimeoutRef.current);
    }, []);

    useIsomorphicLayoutEffect(() => {
        if (!disclosureScroll.current) return;
        const snapshot = disclosureScroll.current;
        if (expanded && restoreExpandedFocus.current) {
            restoreExpandedFocus.current = false;
            codeRegionRef.current?.focus({ preventScroll: true });
        }
        if (!expanded && restoreDisclosureFocus.current) {
            restoreDisclosureFocus.current = false;
            disclosureRef.current?.focus({ preventScroll: true });
        }
        restoreCodeBlockScroll(snapshot);
        return scheduleCodeBlockScrollRestore(snapshot, () => {
            if (disclosureScroll.current === snapshot) disclosureScroll.current = null;
        });
    }, [expanded]);

    const codeLinesOrText = () => (lines ? codeLinesText(codeRegionRef.current) : codeRegionRef.current?.textContent ?? "");

    const handleCopy = async () => {
        const requestId = ++copyRequestRef.current;
        const payload = ready && code === undefined ? codeLinesOrText() : currentCode;
        if (copyTimeoutRef.current !== null) clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = null;
        setCopied(false);
        setCopyError(false);
        if (!(await copyToClipboard(payload))) {
            if (requestId !== copyRequestRef.current) return;
            setCopied(false);
            setCopyError(true);
            return;
        }
        if (requestId !== copyRequestRef.current) return;
        setCopied(true);
        copyTimeoutRef.current = setTimeout(() => {
            if (requestId !== copyRequestRef.current) return;
            setCopied(false);
            copyTimeoutRef.current = null;
        }, 2000);
    };

    const handleTabChange = (id: string) => {
        setActiveTabId(id);
        setCopied(false);
        setCopyError(false);
    };

    const toggleExpanded = () => {
        const nextExpanded = !expanded;
        disclosureScroll.current = captureCodeBlockScroll(disclosureRef.current);
        restoreExpandedFocus.current = nextExpanded;
        restoreDisclosureFocus.current = !nextExpanded;
        setExpanded(nextExpanded);
    };

    const handleCodeKeyDown = (event: React.KeyboardEvent<HTMLPreElement>) => {
        const region = event.currentTarget;
        if (foldable && expanded && event.key === "Tab") {
            const headerButtons = headerRef.current?.querySelectorAll<HTMLButtonElement>("button");
            const previousControl = copyButtonRef.current ?? headerButtons?.[headerButtons.length - 1] ?? null;
            const nextControl = event.shiftKey ? previousControl : disclosureRef.current;
            if (nextControl) {
                event.preventDefault();
                nextControl.focus();
                return;
            }
        }
        const before = region.scrollLeft;
        if (event.key === "ArrowRight" && region.scrollWidth > region.clientWidth) {
            region.scrollLeft += 48;
        } else if (event.key === "ArrowLeft" && region.scrollWidth > region.clientWidth) {
            region.scrollLeft -= 48;
        } else {
            return;
        }
        if (region.scrollLeft !== before) event.preventDefault();
    };

    const legacyCopy = translate("copy");
    const legacyCopied = translate("copied");
    const copyText = !legacyCopy || legacyCopy === "copy" || legacyCopy.endsWith(".copy") ? "Copy" : legacyCopy;
    const copiedText = !legacyCopied || legacyCopied === "copied" || legacyCopied.endsWith(".copied") ? "Copied" : legacyCopied;

    return (
        <div className={cn("my-3 w-full min-w-0 overflow-hidden rounded-2xl border border-hairline bg-background", className)}>
            {/* The header of both code blocks: 36px, what it is, how long, copy. */}
            <div ref={headerRef} className={codeHeaderClass}>
                <div className="flex min-w-0 flex-1 items-center gap-2">
                    {hasTabs ? (
                        <div role="group" aria-label={tabGroupLabel} className="-ml-1.5 flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]">
                            {tabs!.map((tab) => (
                                <TextAction
                                    key={tab.id}
                                    aria-pressed={activeTabData?.id === tab.id}
                                    onClick={() => handleTabChange(tab.id)}
                                    className={cn("focus-ring-inset", activeTabData?.id === tab.id ? "bg-selected text-foreground" : "hover:bg-selected")}
                                >
                                    {tab.label}
                                </TextAction>
                            ))}
                        </div>
                    ) : (
                        <span className={cn("min-w-0 truncate text-xs font-medium text-soft", filename && "font-mono")} title={filename || currentLanguage}>
                            {filename || currentLanguage}
                        </span>
                    )}
                    {filename && !hasTabs && <span className="shrink-0 text-2xs text-muted-foreground">{currentLanguage}</span>}
                    {knownCount && (
                        <span className={cn("shrink-0 whitespace-nowrap text-2xs tabular-nums text-muted-foreground", hasTabs && "max-sm:hidden")}>
                            {translateCodeBlockLabel(translate, "lineCount", codeLineCountLabel(lineCount), { count: lineCount })}
                        </span>
                    )}
                    {currentCode.split("\n").some((line) => line.length > 72) && (
                        <span className="min-w-0 truncate text-2xs text-muted-foreground max-sm:hidden">
                            {scrollCueLabel} <span aria-hidden="true">→</span>
                        </span>
                    )}
                </div>
                {copyable && (
                    <TextAction
                        ref={copyButtonRef}
                        aria-label={copied ? copiedText : copyFullLabel}
                        onClick={handleCopy}
                        className={cn("hover:bg-selected", copied && "text-success hover:text-success")}
                    >
                        {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
                        {copied ? copiedText : copyText}
                    </TextAction>
                )}
            </div>
            {copyError && <p role="alert" className="border-b border-hairline px-3 py-1 text-xs text-error">{copyErrorLabel}</p>}
            <pre
                ref={codeRegionRef}
                id={`${codeBlockId}-code`}
                tabIndex={0}
                aria-label={codeRegionLabel}
                onKeyDown={handleCodeKeyDown}
                className={cn("m-0 max-w-full overflow-x-auto overflow-y-hidden whitespace-pre bg-background px-3 py-2 font-mono text-sm leading-[1.5] focus-ring-inset", showLineNumbers && !ready && "code-with-line-numbers")}
            >
                {lines ? (
                    <CodeLines
                        lines={lines}
                        showLineNumbers={showLineNumbers}
                        marks={{
                            add: translateCodeBlockLabel(translate, "addedLine", "Added:"),
                            remove: translateCodeBlockLabel(translate, "removedLine", "Removed:"),
                            highlight: translateCodeBlockLabel(translate, "highlightedLine", "Highlighted:"),
                        }}
                    />
                ) : ready ? (
                    <code className="block font-mono text-foreground">{children}</code>
                ) : (
                    <code className="block font-mono text-foreground" dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
                )}
            </pre>
            {foldable && (
                <button
                    ref={disclosureRef}
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`${codeBlockId}-code`}
                    onClick={toggleExpanded}
                    className={cn(disclosureClass, "rounded-none border-t border-hairline px-3 text-xs text-soft")}
                >
                    {expanded ? showLessLabel : showAllLabel}
                    <Chevron open={expanded} />
                </button>
            )}
        </div>
    );
}
