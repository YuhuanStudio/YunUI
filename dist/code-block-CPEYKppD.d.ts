import * as React from 'react';
import { ReactNode } from 'react';

/** One line the host has already highlighted. */
interface CodeLine {
    /** Stable identity, so a finished line keeps its DOM node while more arrive. Default: its position. */
    key?: string | number;
    content: ReactNode;
    /** Shown with `showLineNumbers`. Default: position from 1; `null` leaves it blank. */
    number?: number | null;
    /** A second number column before `number` (the old side of a diff), drawn when any line has it. */
    oldNumber?: number | null;
    kind?: "add" | "remove" | "context" | "highlight";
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
/** Lightweight-tokenized code with compact metadata, selectable formats, full copy, and long-code disclosure. */
declare function CodeBlock({ code, language, filename, showLineNumbers, copyable, className, tabs, lines, children, wrap, onCopy, }: CodeBlockProps): React.JSX.Element;

export { type CodeLine as C, CodeBlock as a };
