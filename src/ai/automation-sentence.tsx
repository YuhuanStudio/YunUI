"use client";

import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { isComposingKey } from "../lib/composing";
import { FloatingPanel } from "../lib/floating-panel";
import { useClientWidth } from "../lib/hooks";
import { mergeLabels } from "../lib/merge-labels";
import { mirrorKey } from "../lib/roving";
import { panelClass, rowHeadingClass, TextAction } from "../primitives/parts";
import { Picker, PickerRow, type PickerOption } from "../primitives/picker";
import { Switch } from "../primitives/switch";

interface AutomationSlot {
    /** Reported to `onChange`. */
    id: string;
    /** What this part is ("Trigger", "Time"): names the control and heads its list. */
    label: string;
    value: string;
    /** Not drawn since a value is words in the sentence; kept for hosts that pass it. */
    icon?: ReactNode;
}

export type AutomationPart =
    | string
    | (AutomationSlot & { kind?: "choice"; options: PickerOption[] })
    | (AutomationSlot & { kind: "text"; placeholder?: string })
    | (AutomationSlot & { kind: "time" });

type AutomationChoice = Extract<AutomationPart, { options: PickerOption[] }>;

/** One ending on offer while the sentence is written. */
export interface AutomationSuggestion {
    /** The end of the text that it finishes ("when a fo" is finished from "a fo"). */
    typed: string;
    /** The value it becomes. Its `value` names the option whose label finishes the text. */
    part: AutomationChoice;
    /** Words written before the value (", then "), offered with it. `typed` is then the start of `lead` plus label. */
    lead?: string;
}

/** When a phrase can be finished, and into what. */
export interface AutomationRule {
    /** Becomes the value's `id`. */
    id: string;
    /** What this part is ("Trigger"): names the value and heads the list. */
    label: string;
    options: PickerOption[];
    /** Not drawn; kept for hosts that pass it. */
    icon?: ReactNode;
    /** What must stand before the phrase, as `/when\s+$/i`. Without it the phrase may start anywhere. */
    after?: RegExp;
    /** Characters typed before it offers. @defaultValue 1 */
    minLength?: number;
    /** The words that lead into it (", then "). With it, the rule offers itself when its turn comes. */
    prompt?: string;
    /** The sentence is not complete without it. @defaultValue true */
    required?: boolean;
    /** Said under the sentence while it is missing: "Say what should happen". */
    missing?: string;
}

export interface AutomationSentenceLabels {
    on?: string;
    off?: string;
    /** Name of the switch. */
    toggle?: string;
    /** Name of the field the sentence is written in. */
    input?: string;
    /** In the empty field. */
    placeholder?: string;
    /** Name of the list. */
    suggestions?: string;
    /** Said to a screen reader when an ending is offered. */
    offered?: (ending: string) => string;
    /** In a value's list. */
    remove?: string;
    /** While a required part is missing and its rule says nothing of its own. */
    incomplete?: string;
}

const LABELS: Required<AutomationSentenceLabels> = {
    on: "On",
    off: "Off",
    toggle: "Run this automation",
    input: "Automation sentence",
    placeholder: "When something happens, do something…",
    suggestions: "Suggestions",
    offered: (ending) => `Suggestion: ${ending}. Press Tab to take it.`,
    remove: "Remove",
    incomplete: "Finish the sentence to turn it on",
};

export interface AutomationSentenceProps {
    /** Words and variable parts, in reading order. Spaces belong to the words. */
    parts?: readonly AutomationPart[];
    /** Uncontrolled: what the sentence starts as. */
    defaultParts?: readonly AutomationPart[];
    onChange?: (id: string, value: string) => void;
    /** The whole sentence, after words are typed, a value is added, changed or removed. */
    onPartsChange?: (parts: AutomationPart[]) => void;
    /** Given (or `suggest`), the sentence can be written. */
    rules?: readonly AutomationRule[];
    /** Endings for the text so far, in place of `rules`. Called while the field has focus. */
    suggest?: (text: string) => readonly AutomationSuggestion[];
    /** Whether the rule says enough to run: until then there is no switch. Default: every required rule has its value. */
    complete?: boolean;
    title?: ReactNode;
    enabled?: boolean;
    /** Shows the on/off switch in the foot. */
    onEnabledChange?: (enabled: boolean) => void;
    /** Host-formatted: "Last run 2 hours ago". */
    lastRun?: ReactNode;
    disabled?: boolean;
    labels?: AutomationSentenceLabels;
    className?: string;
}

const CJK = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/;
const BREAK = /[\s,.;:!?，。、；：！？（()）「」『』]/;
const STOPPED = /[.!?。！？]\s*$/;
/** Words that stand right against what is before them: no space is set for them. */
const AGAINST = /^[\s,.;:!?，。、；：！？]/;
const PUNCTUATION = /^[,.;:!?，。、；：！？]+/;
/** A phrase can start here: after a space or a mark, or anywhere in Chinese and Japanese, which write no spaces. */
const startsAt = (text: string, at: number) => at === 0 || BREAK.test(text[at - 1]) || CJK.test(text[at - 1]) || CJK.test(text[at] ?? "");

const has = (parts: readonly AutomationPart[], id: string) => parts.some((part) => typeof part !== "string" && (part.id === id || part.id.startsWith(`${id}-`)));
const partOf = (rule: AutomationRule, value: string): AutomationChoice => ({ id: rule.id, label: rule.label, value, options: rule.options });

/** The longest phrase at the end of the text that some rule can finish; failing that, the rule whose turn it is. */
function fromRules(text: string, pending: string, parts: readonly AutomationPart[], rules: readonly AutomationRule[]) {
    const found: AutomationSuggestion[] = [];
    // Only the words being written can be finished: what is already set stays as it is.
    for (let at = text.length - pending.length; at < text.length && !found.length; at++) {
        if (!startsAt(text, at) || /\s/.test(text[at])) continue;
        const typed = text.slice(at);
        const lower = typed.toLowerCase();
        for (const rule of rules) {
            if (typed.length < (rule.minLength || 1) || (rule.after && !rule.after.test(text.slice(0, at)))) continue;
            for (const option of rule.options) {
                if (found.length === 5) break;
                if (option.disabled || !option.label.toLowerCase().startsWith(lower)) continue;
                found.push({ typed, part: partOf(rule, option.value) });
            }
        }
    }
    if (found.length) return found;
    // The sentence leads on: what comes next is offered before a letter of it is typed.
    const next = rules.find((rule) => rule.prompt !== undefined && !has(parts, rule.id));
    if (!next) return found;
    const begun = pending.startsWith(" ") && !next.prompt!.startsWith(" ") ? pending.slice(1) : pending;
    for (const option of next.options) {
        if (found.length === 5) break;
        if (option.disabled || !(next.prompt + option.label).toLowerCase().startsWith(begun.toLowerCase())) continue;
        found.push({ typed: begun, lead: next.prompt, part: partOf(next, option.value) });
    }
    return found;
}

const named = (offer: AutomationSuggestion) => offer.part.options.find((option) => option.value === offer.part.value)?.label ?? offer.part.value;
const spoken = (part: AutomationPart) => {
    if (typeof part === "string") return part;
    if ("options" in part) return part.options.find((option) => option.value === part.value)?.label ?? part.value;
    return part.value || ("placeholder" in part ? part.placeholder : undefined) || part.label;
};

// A value is words with a light ground under them, like a marker pen: the ground is drawn by shadows that take no
// room, so the letters stand exactly where they would without it, on one line or three.
const VALUE = cn("rounded-md box-decoration-clone bg-hover transition-[background-color,box-shadow] duration-(--dur-fast) starting:bg-transparent starting:shadow-none", "shadow-[calc(var(--reach-start,4px)*-1)_0_0_var(--color-hover),var(--reach-end,4px)_0_0_var(--color-hover)]");
const STRONG = "bg-selected shadow-[calc(var(--reach-start,4px)*-1)_0_0_var(--color-selected),var(--reach-end,4px)_0_0_var(--color-selected)]";
const PRESSABLE = "hit-area cursor-pointer hover:bg-selected hover:shadow-[calc(var(--reach-start,4px)*-1)_0_0_var(--color-selected),var(--reach-end,4px)_0_0_var(--color-selected)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";
// A value that fits on a line goes to the next one whole, in every script; only one longer than a line is broken.
const WHOLE = "whitespace-nowrap";

const TIMES: PickerOption[] = Array.from({ length: 48 }, (_, i) => {
    const time = `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`;
    return { value: time, label: time };
});

/** A list under words: one glyph on every row says nothing, so rows keep theirs only when they differ. */
const bare = (options: PickerOption[]) => (new Set(options.map((option) => option.icon)).size > 1 ? options : options.map(({ icon: _icon, ...option }) => option));
/** Pulls a list left by its rows' own padding, so its words start where the words it completes do. */
const UNDER_WORDS = "ml-[calc(-0.25rem_-_var(--row-x)_-_1px)]";

// An empty field holds a letter of no width, so the caret has a line to stand on, level with the words. It is never
// part of the sentence.
const HOLD = "\u200b";
const unheld = (text: string) => text.split(HOLD).join("");

const caretIn = (element: HTMLElement) => {
    const selection = element.ownerDocument.getSelection();
    if (!selection?.rangeCount || !element.contains(selection.focusNode)) return null;
    const range = element.ownerDocument.createRange();
    range.selectNodeContents(element);
    range.setEnd(selection.focusNode!, selection.focusOffset);
    return { at: unheld(range.toString()).length, collapsed: selection.isCollapsed };
};
function setCaret(element: HTMLElement, at: number) {
    const selection = element.ownerDocument.getSelection();
    const range = element.ownerDocument.createRange();
    const node = element.firstChild;
    const held = node?.textContent?.startsWith(HOLD) ? 1 : 0;
    if (node) range.setStart(node, Math.min(at + held, node.textContent?.length ?? 0));
    else range.setStart(element, 0);
    range.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(range);
}

/**
 * Words written into directly: inline text with a caret, which wraps as words do (a field would be a box). The text is
 * the element's own while it is typed in, so an input method is never written over.
 */
function Words({ value, onWords, field, className, ...props }: { value: string; onWords: (words: string, composing: boolean) => void; field?: React.RefObject<HTMLSpanElement | null> } & Omit<React.HTMLAttributes<HTMLSpanElement>, "onChange">) {
    const own = useRef<HTMLSpanElement | null>(null);
    useLayoutEffect(() => {
        const element = own.current;
        // the text is left alone while it already says the value: an input method may be at work in it
        if (!element || (value ? unheld(element.textContent ?? "") === value : element.textContent === HOLD)) return;
        const caret = element.ownerDocument.activeElement === element ? caretIn(element)?.at : undefined;
        element.textContent = value || HOLD;
        if (caret !== undefined) setCaret(element, Math.min(caret, value.length));
    }, [value]);
    return (
        <span
            {...props}
            ref={(node) => { own.current = node; if (field) field.current = node; }}
            contentEditable="plaintext-only"
            suppressContentEditableWarning
            spellCheck={false}
            tabIndex={0}
            onInput={(event) => onWords(unheld(event.currentTarget.textContent ?? "").replace(/\n/g, ""), (event.nativeEvent as InputEvent).isComposing === true)}
            // 16px below `md`, or iOS zooms on focus; the padding and its negative keep a caret's room where there is no letter.
            className={cn("-mx-px whitespace-pre-wrap px-px outline-none", className)}
        />
    );
}

/**
 * A rule written as a sentence. What may vary is words on a light ground: press to choose, or type over them; on/off
 * and the last run are below. With `rules` or `suggest` the sentence is also written: the likely next words wait in
 * faint ink, and taking them only darkens them where they stand. Presentational: the host owns the values.
 * Adapts Beautiful UI's `AutomationSentence.tsx` (commit d89776f, MIT).
 */
export function AutomationSentence({ parts: given, defaultParts, onChange, onPartsChange, rules, suggest, complete: told, title, enabled, onEnabledChange, lastRun, disabled, labels, className }: AutomationSentenceProps) {
    const L = mergeLabels(LABELS, labels);
    const sentenceId = useId();
    const listId = `${sentenceId}list`;
    const [own, setOwn] = useState<readonly AutomationPart[]>(defaultParts ?? []);
    const parts = given ?? own;
    const writing = Boolean(rules || suggest);
    const off = disabled || !(onChange || onPartsChange || defaultParts || writing);
    const update = (next: AutomationPart[]) => {
        if (given === undefined) setOwn(next);
        onPartsChange?.(next);
    };
    const change = (id: string, value: string) => {
        onChange?.(id, value);
        if (writing || onPartsChange || given === undefined) update(parts.map((part) => (typeof part !== "string" && part.id === id ? { ...part, value } : part)));
    };

    // The sentence's last words are what is being written.
    const trailing = writing && typeof parts[parts.length - 1] === "string";
    const value = trailing ? (parts[parts.length - 1] as string) : "";
    const before = trailing ? parts.slice(0, -1) : parts;
    const missing = rules?.find((rule) => rule.required !== false && !has(parts, rule.id));
    const complete = told ?? !missing;

    const field = useRef<HTMLSpanElement>(null);
    const unit = useRef<HTMLSpanElement>(null);
    const mark = useRef<HTMLSpanElement>(null);
    const root = useRef<HTMLDivElement>(null);
    const [focused, setFocused] = useState(false);
    const [composing, setComposing] = useState(false);
    const [atEnd, setAtEnd] = useState(true);
    const [dismissed, setDismissed] = useState(false);
    const [active, setActive] = useState(0);
    const [place, setPlace] = useState<{ left: number; top: number; height: number } | null>(null);
    // Where the caret and the focus go once the sentence has been drawn again.
    const caret = useRef<number | null>(null);
    const focusNext = useRef<number | "field" | null>(null);
    useLayoutEffect(() => {
        const next = focusNext.current;
        focusNext.current = null;
        if (next === "field") field.current?.focus();
        else if (next !== null) root.current?.querySelector<HTMLElement>(`[data-value="${next}"]`)?.focus();
        if (caret.current !== null && field.current) setCaret(field.current, caret.current);
        caret.current = null;
    });
    useEffect(() => {
        if (!focused) return;
        const track = () => {
            const now = field.current && caretIn(field.current);
            if (now) setAtEnd(now.collapsed && now.at === unheld(field.current!.textContent ?? "").length);
        };
        document.addEventListener("selectionchange", track);
        return () => document.removeEventListener("selectionchange", track);
    }, [focused]);

    const open = writing && !disabled && focused && !composing && !dismissed && atEnd;
    const text = open ? before.map(spoken).join("") + value : "";
    const offers = open ? (suggest ? suggest(text) : fromRules(text, value, before, rules ?? [])).filter((offer) => offer.typed.length <= value.length) : [];
    const at = Math.min(active, offers.length - 1);
    const current = offers.length ? offers[at] : undefined;
    const ending = current ? (current.lead ?? "") + named(current) : "";
    const ghost = current && ending.toLowerCase().startsWith(current.typed.toLowerCase()) ? ending.slice(current.typed.length) : "";
    // How much of the ghost is the words before the value: the value itself is kept whole.
    const leadShown = current?.lead ? Math.max(0, current.lead.length - current.typed.length) : 0;
    // What will stand right after the value is offered with it: the next words' comma, or the full stop. A mark
    // that arrived only afterwards could not start a line, and would take the written word before it down with it.
    const follows = current && rules?.find((rule) => rule.prompt !== undefined && !has([...before, current.part], rule.id));
    const stopMark = CJK.test(current ? named(current) : spoken(before[before.length - 1] ?? "")) ? "。" : ".";
    const tail = !current || !rules ? "" : follows ? PUNCTUATION.exec(follows.prompt!)?.[0] ?? "" : stopMark;
    // The stop's room stays after a sentence that has said enough, faint; while the caret stands there it is unseen.
    const unstopped = writing && !disabled && !ghost && complete && !value.trim() && typeof before[before.length - 1] === "object";
    // Begun by the person, or chosen with the arrows: only then does Enter take it rather than end the sentence.
    const begun = Boolean(current && (current.typed.trim() || active > 0));

    // The list hangs under the words it completes, its own words starting where they do.
    useLayoutEffect(() => {
        const element = unit.current;
        const base = root.current;
        if (!element || !base || !offers.length) {
            if (place) setPlace(null);
            return;
        }
        const node = field.current?.firstChild;
        const range = document.createRange();
        if (node && current && current.typed.length) {
            range.setStart(node, Math.max(0, (node.textContent?.length ?? 0) - current.typed.length));
            range.setEnd(node, node.textContent?.length ?? 0);
        } else {
            // past the leading words, at the value itself
            range.selectNodeContents(element.querySelector("[data-ghost] [data-whole]") ?? element);
        }
        const first = range.getClientRects?.()[0] ?? element.getBoundingClientRect();
        const rects = element.getClientRects();
        const last = rects[rects.length - 1] ?? first;
        const box = base.getBoundingClientRect();
        const next = { left: Math.round(first.left - box.left), top: Math.round(last.top - box.top), height: Math.round(last.height) };
        if (next.left !== place?.left || next.top !== place.top || next.height !== place.height) setPlace(next);
    });

    const write = (next: string) => {
        setDismissed(false);
        setActive(0);
        update(next === "" ? [...before] : [...before, next]);
    };

    const finish = () => {
        setDismissed(true);
        field.current?.blur();
    };
    const stop = (words: string) => (CJK.test(spoken(before[before.length - 1] ?? "") + words) ? "。" : ".");
    const end = () => {
        const words = value.trimEnd();
        const last = words || spoken(before[before.length - 1] ?? "");
        if (complete && last && !STOPPED.test(last)) write(words + stop(words));
        finish();
    };

    const accept = (offer: AutomationSuggestion) => {
        const prefix = value.slice(0, value.length - offer.typed.length) + (offer.lead ?? "");
        const taken = new Set(parts.map((part) => (typeof part === "string" ? "" : part.id)));
        let id = offer.part.id;
        for (let n = 2; taken.has(id); n++) id = `${offer.part.id}-${n}`;
        const set: AutomationPart[] = [...before, ...(prefix ? [prefix] : []), { ...offer.part, id }];
        // One space for the caret, unless what comes next stands against the value, as a comma does.
        const next = rules?.find((rule) => rule.prompt !== undefined && !has(set, rule.id));
        const space = !next || CJK.test(named(offer)) || AGAINST.test(next.prompt!) ? "" : " ";
        setActive(0);
        setAtEnd(true);
        setDismissed(false);
        caret.current = space.length;
        focusNext.current = "field";
        update([...set, space]);
    };

    const values = [...before.keys()].filter((i) => typeof before[i] !== "string");
    const toValue = (index: number) => root.current?.querySelector<HTMLElement>(`[data-value="${index}"]`)?.focus();
    const remove = (index: number, then: "field" | "before") => {
        const next = [...parts];
        next.splice(index, 1);
        // the words on both sides become one stretch again, without a doubled space
        const left = next[index - 1];
        const right = next[index];
        if (typeof left === "string" && typeof right === "string") next.splice(index - 1, 2, left.endsWith(" ") && right.startsWith(" ") ? left + right.slice(1) : left + right);
        const previous = [...next.keys()].filter((i) => i < index && typeof next[i] !== "string").pop();
        focusNext.current = then === "before" && previous !== undefined ? previous : "field";
        const tail = next[next.length - 1];
        if (focusNext.current === "field") caret.current = typeof tail === "string" ? tail.length : 0;
        setAtEnd(true);
        update(next);
    };

    const onFieldKey = (event: KeyboardEvent<HTMLSpanElement>) => {
        // Enter, Tab and the arrows belong to the input method while it composes.
        if (isComposingKey(event) || composing) return;
        const element = event.currentTarget;
        const key = mirrorKey(event.key, getComputedStyle(element).direction);
        const now = caretIn(element) ?? { at: value.length, collapsed: true };
        const last = now.collapsed && now.at === value.length;
        const plain = !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey;
        if (current && plain) {
            if (event.key === "Tab" || (event.key === "Enter" && begun) || (key === "ArrowRight" && last)) {
                event.preventDefault();
                accept(current);
                return;
            }
            if (offers.length > 1 && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
                event.preventDefault();
                setActive((at + (event.key === "ArrowDown" ? 1 : offers.length - 1)) % offers.length);
                return;
            }
            if (event.key === "Escape") {
                event.preventDefault();
                setDismissed(true);
                return;
            }
        }
        if (event.key === "Enter") {
            event.preventDefault();
            end();
            return;
        }
        // The full stop ends a sentence that says enough.
        if ((event.key === "." || event.key === "。") && last && complete && values.length) {
            event.preventDefault();
            write(value.trimEnd() + event.key);
            finish();
            return;
        }
        if (now.collapsed && now.at === 0 && plain && (event.key === "Backspace" || key === "ArrowLeft") && values.length) {
            // the first press picks the value up; the next one removes it
            event.preventDefault();
            toValue(values[values.length - 1]);
        }
    };

    const onValueKey = (event: KeyboardEvent<HTMLElement>, index: number) => {
        if (!writing || off) return;
        const key = mirrorKey(event.key, getComputedStyle(event.currentTarget).direction);
        if (event.key === "Backspace" || event.key === "Delete") {
            event.preventDefault();
            remove(index, event.key === "Backspace" ? "before" : "field");
        } else if (key === "ArrowLeft" || key === "ArrowRight") {
            event.preventDefault();
            const next = values[values.indexOf(index) + (key === "ArrowLeft" ? -1 : 1)];
            if (next !== undefined) toValue(next);
            else if (key === "ArrowRight") field.current?.focus();
        }
    };

    // Switched off, a finished rule reads as not in force. One still being written is not yet either.
    const muted = disabled || (enabled === false && !writing);
    const ink = muted ? "text-muted-foreground" : "text-foreground";
    // Where only a space (or, in Chinese, nothing) stands between two values, each ground stops short of the other.
    const beside = (index: number, step: -1 | 1) => {
        let i = index + step;
        let between = "";
        while (typeof parts[i] === "string") {
            between += parts[i] as string;
            i += step;
        }
        if (!parts[i] || between.trim()) return undefined;
        return between ? "1px" : "0px";
    };
    // The caret waits right after a value: that side of its ground draws in while it does, and the empty field steps
    // a hair aside, so the two never stand on each other. Nothing but the field moves. (It is a box of its own letter's
    // height there: inline, WebKit draws the caret at a line's end as tall as the line.)
    const atValue = !value.trim() && typeof before[before.length - 1] === "object";
    const reach = (index: number) => ({ "--reach-start": beside(index, -1), "--reach-end": focused && atValue && index === before.length - 1 ? "1px" : beside(index, 1) }) as React.CSSProperties;

    const sentence = useRef<HTMLDivElement>(null);
    const width = useClientWidth(sentence, true);
    useLayoutEffect(() => {
        const box = sentence.current;
        if (!box) return;
        const style = getComputedStyle(box);
        const room = width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        for (const element of box.querySelectorAll<HTMLElement>("[data-whole]")) {
            element.style.whiteSpace = "";
            if (room > 0 && element.getBoundingClientRect().width > room) element.style.whiteSpace = element.dataset.whole || "normal";
        }
    });

    const slot = (part: Exclude<AutomationPart, string>, index: number) => {
        if (part.kind === "text") {
            return (
                <span data-whole="pre-wrap" style={reach(index)} className={cn(VALUE, "whitespace-pre", !off && "hover:bg-selected focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ring", ink)}>
                    {off ? part.value || part.placeholder || part.label : (
                        <>
                            <Words
                                data-value={index}
                                role="textbox"
                                aria-label={part.label}
                                value={part.value}
                                onWords={(words) => change(part.id, words)}
                                onKeyDown={(event) => { if (event.key === "Enter" && !isComposingKey(event)) { event.preventDefault(); event.currentTarget.blur(); } }}
                                className="whitespace-[inherit]"
                            />
                            {part.value ? null : <span aria-hidden className="pointer-events-none text-muted-foreground">{part.placeholder ?? part.label}</span>}
                        </>
                    )}
                </span>
            );
        }
        const time = part.kind === "time";
        const options = time ? (TIMES.some((option) => option.value === part.value) || !part.value ? TIMES : [{ value: part.value, label: part.value }, ...TIMES]) : bare(part.options);
        const words = spoken(part);
        if (off) return <span data-whole style={reach(index)} className={cn(VALUE, WHOLE, ink)}>{words}</span>;
        return (
            <Picker
                // inline, so that the value stays words of the line
                className="static inline w-auto"
                panelWidth="auto"
                aria-label={part.label}
                options={options}
                value={part.value}
                onChange={(next: string) => change(part.id, next)}
                allowCustom={time ? (typed) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(typed) : false}
                boundaryRef={root}
                header={<div className={rowHeadingClass}>{part.label}</div>}
                footer={writing ? <TextAction size="md" onClick={() => remove(index, "field")} className="w-full justify-start px-0">{L.remove}</TextAction> : undefined}
                trigger={(attrs) => (
                    <span
                        {...attrs}
                        role="button"
                        tabIndex={0}
                        data-value={index}
                        data-whole=""
                        style={reach(index)}
                        aria-label={`${part.label}: ${words}`}
                        onKeyDown={(event) => {
                            if (!attrs.open && (event.key === "Enter" || event.key === " ")) {
                                event.preventDefault();
                                attrs.onClick();
                            } else onValueKey(event, index);
                        }}
                        className={cn(VALUE, PRESSABLE, WHOLE, attrs.open && STRONG, ink)}
                    >
                        {words}
                    </span>
                )}
            />
        );
    };

    const heading = offers.length && offers.every((offer) => offer.part.label === offers[0].part.label) ? offers[0].part.label : undefined;
    const rows = offers.map((offer) => offer.part.options.find((option) => option.value === offer.part.value));
    const glyphs = new Set(rows.map((option) => option?.icon)).size > 1;

    return (
        <div ref={root} data-yunui="automation-sentence" className={cn("relative w-full min-w-0 max-w-lg rounded-2xl border border-border bg-card", className)}>
            {title != null ? <div className="px-4 pt-3 text-xs font-medium text-muted-foreground">{title}</div> : null}
            {/* The group is named by the whole sentence, so it is heard in one piece before its controls. */}
            <span id={sentenceId} hidden>{parts.map(spoken).join("")}</span>
            <div
                ref={sentence}
                role="group"
                aria-labelledby={sentenceId}
                // No kerning or ligatures across the sentence: the same letters take the same room in one run or in two (typed and
                // offered), so none moves when an ending is taken.
                className={cn("min-w-0 break-words px-4 py-3 text-base leading-8 [font-kerning:none] [font-variant-ligatures:none] md:text-sm md:leading-7", writing && !disabled && "cursor-text", muted ? "text-muted-foreground" : "text-soft")}
                // a press on the words or the blank goes on writing at the end
                onMouseDown={writing && !disabled ? (event) => {
                    if (!event.currentTarget.contains(event.target as Node) || (event.target as HTMLElement).closest("[role=button], button, [contenteditable]")) return;
                    event.preventDefault();
                    field.current?.focus();
                    if (field.current) setCaret(field.current, value.length);
                    setAtEnd(true);
                    setDismissed(false);
                } : undefined}
            >
                {before.map((part, index) => (typeof part === "string"
                    ? <Fragment key={index}><span className="whitespace-pre-wrap">{part}</span></Fragment>
                    // A line may always be broken before a value, written or only offered: the same place, so nothing
                    // already written moves when one is taken.
                    : <Fragment key={part.id}><wbr />{slot(part, index)}</Fragment>))}
                {writing && !disabled ? (
                    <span ref={unit} {...(current && value && current.typed === value ? { "data-whole": "pre-wrap", className: "whitespace-pre" } : undefined)}>
                        <Words
                            field={field}
                            role="combobox"
                            aria-label={L.input}
                            aria-autocomplete="both"
                            aria-expanded={offers.length > 0}
                            aria-controls={offers.length ? listId : undefined}
                            aria-activedescendant={offers.length > 1 ? `${listId}-${at}` : undefined}
                            value={value}
                            onWords={(words, composes) => {
                                // Punctuation after a value takes the place of the space the value brought.
                                const tight = !composes && value === " " && /^ [,.;:!?，。、；：！？]/.test(words);
                                if (tight) caret.current = words.length - 1;
                                setAtEnd(true);
                                write(tight ? words.slice(1) : words);
                            }}
                            onCompositionStart={() => setComposing(true)}
                            onCompositionEnd={() => setComposing(false)}
                            onKeyDown={onFieldKey}
                            onFocus={() => { setFocused(true); setDismissed(false); }}
                            onBlur={() => { setFocused(false); setComposing(false); }}
                            // The zero-width letter of an empty field gives the caret a line to stand on, level with the words.
                            className={cn("whitespace-[inherit] text-soft", atValue && (value ? "relative inline-block align-text-bottom leading-[1.2]" : "absolute ml-[3px] mt-[calc(1rem_-_0.6em)] leading-[1.2] md:mt-[calc(0.875rem_-_0.6em)]"))}
                        />
                        {ghost && current ? (
                            // Pressed, it is taken: the way in where there is no Tab key. Its letters are where they will stay.
                            <span aria-hidden data-ghost onPointerDown={(event) => { event.preventDefault(); accept(current); }} className="cursor-pointer whitespace-pre-wrap text-muted-foreground">
                                {ghost.slice(0, leadShown)}
                                <wbr />
                                <span data-whole="" className={WHOLE}>{ghost.slice(leadShown)}</span>
                                {tail}
                            </span>
                        ) : unstopped ? (
                            <span aria-hidden data-stop className={cn("text-muted-foreground", focused && "invisible")}>{stopMark}</span>
                        ) : parts.length ? null : (
                            <span aria-hidden className="pointer-events-none text-muted-foreground">{L.placeholder}</span>
                        )}
                    </span>
                ) : null}
            </div>
            {writing ? <span role="status" className="sr-only">{current && ghost ? L.offered(ghost) : ""}</span> : null}
            {place ? <span ref={mark} aria-hidden className="pointer-events-none absolute w-px" style={place} /> : null}
            {offers.length && place ? (
                <FloatingPanel
                    // hung anew where the words have moved on
                    key={`${place.left}:${place.top}`}
                    anchorRef={mark}
                    boundaryRef={root}
                    offset={4}
                    className={cn(panelClass, UNDER_WORDS, "w-max min-w-44 max-w-72")}
                >
                    <div
                        id={listId}
                        role="listbox"
                        aria-label={heading ?? L.suggestions}
                        onPointerMove={(event) => {
                            const row = (event.target as HTMLElement).closest("[role=option]")?.id;
                            if (row) setActive(Number(row.slice(listId.length + 1)));
                        }} onPointerDown={(event) => event.preventDefault()} onMouseDown={(event) => event.preventDefault()}
                        // a pointer resting on another row draws nothing until it moves
                        className="p-1 [&_.dropdown-item:hover:not([data-highlighted])]:bg-transparent [&_.dropdown-item:hover:not([data-highlighted])]:before:opacity-0"
                    >
                        {heading ? <div role="presentation" className={rowHeadingClass}>{heading}</div> : null}
                        {offers.map((offer, index) => (
                            <PickerRow
                                key={`${offer.part.id}-${offer.part.value}`}
                                domId={`${listId}-${index}`}
                                option={{ value: String(index), label: named(offer), icon: glyphs ? rows[index]?.icon : undefined, meta: heading ? undefined : offer.part.label }}
                                active={index === at}
                                onSelect={(row) => accept(offers[Number(row)])}
                            />
                        ))}
                    </div>
                </FloatingPanel>
            ) : null}
            {onEnabledChange || lastRun != null || (writing && !complete) ? (
                <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 px-4 pb-2">
                    {!complete ? (
                        <span data-missing className="text-xs text-muted-foreground">{missing?.missing ?? L.incomplete}</span>
                    ) : onEnabledChange ? (
                        <span className="flex items-center gap-2 text-xs font-medium text-soft">
                            <Switch checked={enabled ?? false} onCheckedChange={onEnabledChange} disabled={disabled} label={L.toggle} />
                            {enabled ? L.on : L.off}
                        </span>
                    ) : <span />}
                    {lastRun != null ? <span className="min-w-0 text-xs tabular-nums text-muted-foreground">{lastRun}</span> : null}
                </div>
            ) : null}
        </div>
    );
}
