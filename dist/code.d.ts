import * as React from 'react';

interface CodeBlockEditPayload {
    code: string;
    language: string;
    filename: string;
}
interface CodeBlockProps {
    children: string;
    language?: string;
    showLineNumbers?: boolean;
    highlightLines?: number[];
    filename?: string;
    className?: string;
    /**
     * Show a long block (more than 16 lines) fully on first render instead of folded
     * behind "Show all". The disclosure stays, so the reader can still fold it.
     * Read once on mount.
     * @defaultValue false
     */
    defaultExpanded?: boolean;
    /**
     * When provided, an "Edit" button appears in the header and calls this with
     * the code payload (e.g. to open it in an editor/workspace). Hidden if unset.
     */
    onEdit?: (payload: CodeBlockEditPayload) => void;
}
/**
 * Syntax-highlighted code block powered by Shiki (accurate, VS Code-grade
 * highlighting for common application and LLM output languages). Shiki core,
 * the selected grammar, and the selected theme load on demand. Supports line
 * numbers, highlighted lines, a filename header, copy, and an optional edit
 * action. Unknown fence labels degrade to escaped plaintext.
 */
declare function CodeBlock({ children, language, showLineNumbers, highlightLines, filename, className, defaultExpanded, onEdit, }: CodeBlockProps): React.JSX.Element;
/** Inline code (`` `code` ``) — used by the markdown renderer. */
declare function InlineCode({ children, className, }: {
    children: React.ReactNode;
    className?: string;
}): React.JSX.Element;

export { CodeBlock, type CodeBlockEditPayload, type CodeBlockProps, InlineCode };
