"use client";

import { useHtml } from "../lib/use-html";
import { memo, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";
import { TextAction } from "../primitives/parts";
import { CodeCopy, CodeCopyError, CodeFold, CodeHeader, CodeName, codeBlockText, codeFrameClass, codeLineClass, useCodeBlock } from "./code-block-shell";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { revealHidden } from "../lib/reveal-hidden";
import {
    CODE_BLOCK_FOLD_THRESHOLD,
    codeLineCount,
    escapeHtml,
    previewCode,
    translateCodeBlockLabel,
} from "../lib/code-block";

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
    wrap?: boolean;
    /** The first and the last of a run of marked lines: the run is one rounded shape. */
    opens?: boolean;
    closes?: boolean;
}

const Row = memo(function Row({ content, number, oldNumber, kind = "context", showNumber, showOld, digits, diff, mark, wrap, opens, closes }: RowProps) {
    const width = { width: `${digits}ch` };
    return (
        // set 4px in from the block's edges (the code region pads 12px)
        <span data-line-kind={kind} className={cn("-mx-2 flex min-h-[1.5em] items-baseline px-2", LINE_TINT[kind], opens && "rounded-t-md", closes && "rounded-b-md")}>
            {showOld && <span aria-hidden="true" className={numberClass} style={width}>{oldNumber}</span>}
            {showNumber && <span aria-hidden="true" className={numberClass} style={width}>{number}</span>}
            {diff && (
                <span aria-hidden="true" className={cn("w-4 shrink-0 select-none", kind === "add" && "text-success", kind === "remove" && "text-error")}>
                    {kind === "add" ? "+" : kind === "remove" ? "-" : ""}
                </span>
            )}
            {mark && <span className="sr-only select-none">{mark} </span>}
            <span data-line-content="" className={wrap ? "min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]" : "whitespace-pre"}>{typeof content === "string" ? revealHidden(content) : content}</span>
        </span>
    );
});

const marked = (kind: CodeLine["kind"]) => !!kind && kind !== "context";

/** The rows of ready-highlighted code, shared by both code blocks. A row is redrawn only when its own line changes. */
export function CodeLines({ lines, showLineNumbers, marks, wrap }: { lines: readonly CodeLine[]; showLineNumbers?: boolean; marks: CodeLineMarks; wrap?: boolean }) {
    const diff = lines.some((l) => l.kind === "add" || l.kind === "remove");
    const showOld = !!showLineNumbers && lines.some((l) => l.oldNumber !== undefined);
    const digits = Math.max(2, ...lines.map((l, i) => String(Math.max(l.number ?? i + 1, l.oldNumber ?? 0)).length));
    return (
        <code className={cn("block font-mono text-foreground", wrap ? "w-full" : "w-max min-w-full")}>
            {lines.map(({ key, number, ...line }, i) => (
                <Row
                    key={key ?? i}
                    {...line}
                    number={number === undefined ? i + 1 : number}
                    showNumber={!!showLineNumbers}
                    showOld={showOld}
                    digits={digits}
                    diff={diff}
                    wrap={wrap}
                    mark={line.kind && line.kind !== "context" ? marks[line.kind] : undefined}
                    opens={marked(line.kind) && !marked(lines[i - 1]?.kind)}
                    closes={marked(line.kind) && !marked(lines[i + 1]?.kind)}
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
    /** Long lines wrap instead of scrolling sideways. @defaultValue false */
    wrap?: boolean;
    /** Called after a copy that succeeded. */
    onCopy?: () => void;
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
    wrap = false,
    onCopy,
}: CodeBlockProps) {
    // the host's own rendering: nothing here tokenizes, folds or numbers it
    const ready = lines !== undefined || children != null;
    const translate = useYunUI().useT("common");
    const [activeTabId, setActiveTabId] = useState<string | null>(null);
    const codeRegionRef = useRef<HTMLPreElement>(null);
    const codeBlockId = useId();
    const hasTabs = !ready && Boolean(tabs?.length);
    const activeTabData = hasTabs
        ? tabs?.find((tab) => tab.id === activeTabId) ?? tabs?.[0]
        : undefined;
    const resolvedActiveTabId = activeTabData?.id ?? null;
    const currentCode = (activeTabData ? activeTabData.code : code) ?? "";
    const currentLanguage = activeTabData?.language || language;
    const lineCount = lines ? lines.length : codeLineCount(currentCode);
    const knownCount = lines !== undefined || !ready || code !== undefined;
    const foldable = !ready && lineCount > CODE_BLOCK_FOLD_THRESHOLD;
    const { copyState, copy, reset, expanded, toggle, onCodeKey, overflows, headerRef, copyRef, disclosureRef } = useCodeBlock({ payload: currentCode, foldable, region: () => codeRegionRef.current });
    const copied = copyState === "copied";
    // what is drawn; copying takes the code as it was given
    const shownCode = revealHidden(foldable && !expanded ? previewCode(currentCode) : currentCode);
    const highlightedHtml = useMemo(
        () => (ready ? "" : highlightCode(shownCode, showLineNumbers)),
        [ready, shownCode, showLineNumbers],
    );
    const highlighted = useHtml(highlightedHtml);

    const text = codeBlockText((key, fallback, vars) => translateCodeBlockLabel(translate, key, fallback, vars), currentLanguage, lineCount, knownCount);
    const tabGroupLabel = translateCodeBlockLabel(translate, "tabGroup", "Code sample formats");

    useIsomorphicLayoutEffect(() => {
        if (activeTabId !== resolvedActiveTabId) setActiveTabId(resolvedActiveTabId);
    }, [activeTabId, resolvedActiveTabId]);

    const codeLinesOrText = () => (lines ? codeLinesText(codeRegionRef.current) : codeRegionRef.current?.textContent ?? "");
    const handleCopy = async () => {
        if (await copy(ready && code === undefined ? codeLinesOrText() : currentCode)) onCopy?.();
    };
    const handleTabChange = (id: string) => {
        setActiveTabId(id);
        reset();
    };

    const legacyCopy = translate("copy");
    const legacyCopied = translate("copied");
    const copyText = !legacyCopy || legacyCopy === "copy" || legacyCopy.endsWith(".copy") ? "Copy" : legacyCopy;
    const copiedText = !legacyCopied || legacyCopied === "copied" || legacyCopied.endsWith(".copied") ? "Copied" : legacyCopied;

    return (
        <div className={cn(codeFrameClass, codeLineClass, className)}>
            <CodeHeader
                headerRef={headerRef}
                language={filename && !hasTabs ? currentLanguage : undefined}
                lineCount={text.lineCount}
                scrollCue={overflows && text.scrollCue}
                actions={copyable && <CodeCopy buttonRef={copyRef} copied={copied} onCopy={handleCopy} labels={{ copy: copyText, copied: copiedText, full: text.copyFull, done: copiedText }} />}
            >
                {hasTabs ? (
                    <div role="group" aria-label={tabGroupLabel} className="-ml-1.5 flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                    <CodeName filename={filename} language={currentLanguage} />
                )}
            </CodeHeader>
            {copyState === "failed" && <CodeCopyError>{text.copyError}</CodeCopyError>}
            <pre
                ref={codeRegionRef}
                id={`${codeBlockId}-code`}
                tabIndex={0}
                aria-label={text.region}
                onKeyDown={(event) => onCodeKey(event, event.currentTarget)}
                className={cn("m-0 max-w-full overflow-x-auto overflow-y-hidden whitespace-pre bg-background px-3 py-2 font-mono text-sm leading-[1.5] focus-ring-inset", wrap && "whitespace-pre-wrap [overflow-wrap:anywhere] [&_.table-cell]:[overflow-wrap:anywhere]", showLineNumbers && !ready && "code-with-line-numbers")}
            >
                {lines ? (
                    <CodeLines
                        lines={lines}
                        showLineNumbers={showLineNumbers}
                        marks={text.marks}
                        wrap={wrap}
                    />
                ) : ready ? (
                    <code className="block font-mono text-foreground">{children}</code>
                ) : (
                    <code className="block font-mono text-foreground" dangerouslySetInnerHTML={highlighted} />
                )}
            </pre>
            {foldable && (
                <CodeFold buttonRef={disclosureRef} expanded={expanded} controls={`${codeBlockId}-code`} onToggle={toggle}>
                    {expanded ? text.showLess : text.showAll}
                </CodeFold>
            )}
        </div>
    );
}
