"use client";

import { forwardRef, useEffect, useId, useMemo, useRef, useState, type TextareaHTMLAttributes } from "react";
import { cn } from "../lib/cn";
import { useFieldControl } from "../lib/field-context";
import { scanJson, type JsonErrorCode, type JsonPath } from "../lib/json-check";
import { useKeptRef } from "../lib/lazy-overlay";
import { mergeLabels } from "../lib/merge-labels";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { TextAction } from "./parts";
import { Textarea } from "./textarea";

export interface JsonIssue {
    message: string;
    /** Where it is, e.g. `["limits", 0, "rate"]`: its line is shown. */
    path?: JsonPath;
}

export interface JsonState {
    /** The text parses and `validate` found nothing. An empty field is valid. */
    valid: boolean;
    /** The parsed value; `undefined` while the text does not parse or is empty. */
    value: unknown;
    issues: (JsonIssue & { line: number })[];
}

export interface JsonInputLabels {
    format?: string;
    line?: (line: number) => string;
    /** Why the text does not parse. */
    syntax?: (code: JsonErrorCode) => string;
}

const SYNTAX: Record<JsonErrorCode, string> = {
    value: "A value is expected",
    name: "A name in quotes is expected",
    colon: "A colon is expected",
    comma: "A comma or a closing bracket is expected",
    string: "This text has no closing quote",
    escape: "This character has to be escaped",
    number: "This number is not written correctly",
    end: "There is more after the end",
    depth: "Nested too deeply",
};
const LABELS: Required<JsonInputLabels> = { format: "Format", line: (line) => `Line ${line}`, syntax: (code) => SYNTAX[code] };

export interface JsonInputProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange" | "value" | "defaultValue"> {
    value?: string;
    defaultValue?: string;
    /** The text, and what it says. */
    onChange?: (text: string, state: JsonState) => void;
    /** The host's own rules (a schema), run on a text that parses. */
    validate?: (value: unknown) => readonly JsonIssue[] | string | null | undefined;
    /** Rows shown, growing up to `maxRows`. @defaultValue 6 */
    rows?: number;
    /** @defaultValue 16 */
    maxRows?: number;
    labels?: JsonInputLabels;
}

/** How long the typing has to rest before a text that does not parse yet is called wrong. */
const REST = 700;

function check(text: string, validate: JsonInputProps["validate"]) {
    if (!text.trim()) return { state: { valid: true, value: undefined, issues: [] } as JsonState, formatted: undefined, error: undefined };
    const { error, lineOf, formatted } = scanJson(text);
    if (error) return { state: { valid: false, value: undefined, issues: [] } as JsonState, formatted, error };
    const value: unknown = JSON.parse(text);
    const found = validate?.(value);
    const issues = (typeof found === "string" ? [{ message: found }] : found ?? []).map((issue: JsonIssue) => ({ ...issue, line: lineOf(issue.path ?? []) }));
    return { state: { valid: !issues.length, value, issues } as JsonState, formatted, error };
}

/**
 * A `Textarea` for JSON: says the line where it goes wrong, lays it out, and shows what the host's `validate` finds.
 * An invalid text also stops a form from being sent.
 */
export const JsonInput = forwardRef<HTMLTextAreaElement, JsonInputProps>(function JsonInput(
    { value, defaultValue, onChange, validate, rows = 6, maxRows = 16, labels, className, id, onBlur, disabled, readOnly, "aria-describedby": describedBy, ...props },
    ref,
) {
    const L = mergeLabels(LABELS, labels);
    const [own, setOwn] = useState(defaultValue ?? "");
    const text = value ?? own;
    const { state, formatted, error } = useMemo(() => check(text, validate), [text, validate]);
    // the text that has been left alone long enough to be judged; the first one already is
    const [rested, setRested] = useState(text);
    useEffect(() => {
        if (rested === text) return;
        const timer = setTimeout(() => setRested(text), REST);
        return () => clearTimeout(timer);
    }, [text, rested]);

    const node = useRef<HTMLTextAreaElement>(null);
    const keep = useKeptRef(node, ref);
    const auto = useId();
    const messagesId = `${auto}-issues`;
    const { id: controlId, field } = useFieldControl({ id });

    const messages = error
        ? rested === text ? [{ key: "syntax", line: error.line, message: L.syntax(error.code), position: error.position }] : []
        : state.issues.map((issue, i) => ({ key: `${i}-${issue.message}`, line: issue.line, message: issue.message, position: undefined as number | undefined }));
    const wrong = messages.length > 0;
    const first = messages[0]?.line;

    useIsomorphicLayoutEffect(() => {
        const issue = state.issues[0];
        node.current?.setCustomValidity(state.valid ? "" : error ? `${L.line(error.line)}: ${L.syntax(error.code)}` : `${L.line(issue.line)}: ${issue.message}`);
    });

    // the mark beside the first wrong line: written to the element, since it moves with every scroll
    const mark = useRef<HTMLSpanElement>(null);
    const place = () => {
        const area = node.current;
        const line = mark.current;
        if (!area || !line || first === undefined) return;
        const css = getComputedStyle(area);
        const height = parseFloat(css.lineHeight) || 20;
        const top = area.offsetTop + parseFloat(css.borderTopWidth || "0") + parseFloat(css.paddingTop || "0") + (first - 1) * height - area.scrollTop;
        const seen = top >= area.offsetTop && top + height <= area.offsetTop + area.offsetHeight;
        // the house line, in the middle of its row
        line.style.cssText = `top:calc(${top + height / 2}px - var(--line-length) / 2);opacity:${seen ? 1 : 0}`;
    };
    useIsomorphicLayoutEffect(place);

    const goTo = (line: number, position: number | undefined) => {
        const area = node.current;
        if (!area) return;
        const from = position ?? text.split("\n").slice(0, line - 1).reduce((sum, each) => sum + each.length + 1, 0);
        area.focus();
        area.setSelectionRange(from, Math.min(text.length, from + 1));
        const height = parseFloat(getComputedStyle(area).lineHeight) || 20;
        area.scrollTop = Math.max(0, (line - 1) * height - area.clientHeight / 2);
    };
    const format = () => {
        const area = node.current;
        if (!area || formatted === undefined || formatted === text) return;
        // through the element, so that React's onChange and a `Field`'s count hear of it
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(area, formatted);
        area.dispatchEvent(new Event("input", { bubbles: true }));
        setRested(formatted);
    };

    return (
        <div data-yunui="json-input" className={cn("relative", className)}>
            <Textarea
                ref={keep}
                id={controlId}
                autoGrow
                rows={rows}
                maxRows={maxRows}
                // a line is a row, so that a line number is one to count to
                wrap="off"
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                disabled={disabled}
                readOnly={readOnly}
                value={text}
                aria-invalid={wrong || field?.invalid || undefined}
                aria-describedby={[describedBy, messagesId].filter(Boolean).join(" ")}
                className={cn("block overflow-auto font-mono text-base leading-5 md:text-xs md:leading-5", wrong && "border-(--error) hover:not-disabled:not-focus:border-(--error) focus:border-(--error)")}
                onScroll={place}
                onChange={(event) => {
                    const next = event.target.value;
                    if (value === undefined) setOwn(next);
                    onChange?.(next, check(next, validate).state);
                }}
                onBlur={(event) => {
                    setRested(event.target.value);
                    onBlur?.(event);
                }}
                {...props}
            />
            {wrong && <span ref={mark} aria-hidden data-json-mark="" className="pointer-events-none absolute left-[calc(var(--line-x)+1px)] h-(--line-length) w-(--line) rounded-(--line-end) bg-(--error)" />}
            <div className="mt-1.5 flex items-start gap-2 pl-1">
                <div id={messagesId} role="status" className="min-h-6 min-w-0 flex-1 text-xs">
                    {messages.slice(0, 3).map((m) => (
                        // a press goes there
                        <button key={m.key} type="button" onClick={() => goTo(m.line, m.position)} className="flex min-h-6 w-full items-start gap-1.5 rounded-md py-1 text-left focus-ring">
                            <span aria-hidden className="mt-[5px] size-1.5 shrink-0 rounded-full bg-(--error)" />
                            <span className="min-w-0 [overflow-wrap:anywhere]">
                                <span className="tabular-nums text-muted-foreground">{L.line(m.line)}</span> {m.message}
                            </span>
                        </button>
                    ))}
                    {messages.length > 3 && <span className="pl-3 text-muted-foreground">+{messages.length - 3}</span>}
                </div>
                {!readOnly && (
                    <TextAction onClick={format} disabled={disabled || formatted === undefined || formatted === text}>{L.format}</TextAction>
                )}
            </div>
        </div>
    );
});
