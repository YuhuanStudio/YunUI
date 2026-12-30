"use client";

import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "../primitives/button";
import { TextAction } from "../primitives/parts";

// =====================================================
// ACTION BAR / UNSAVED BAR
// A bar that stays at the foot of the page or panel it is put in (`position: sticky`). Its room is kept while it is
// away, so nothing moves when it comes or goes; and because it stands after the content, it never ends up over the
// last field. A field that takes the focus behind it is scrolled clear.
// =====================================================

export type ActionBarTone = "neutral" | "warning" | "error";

const DOT: Record<ActionBarTone, string> = { neutral: "bg-(--text-tertiary)", warning: "bg-(--warning)", error: "bg-(--error)" };

/** What is chosen, for a bar that acts on it: the count, "Select all" and "Clear" stand before the actions. */
export interface ActionBarSelection {
    count: number;
    /** How many could be chosen. "Select all" goes once all of them are. */
    total?: number;
    /** Without it there is no "Select all". */
    onSelectAll?: () => void;
    onClear: () => void;
    /** The same words and keys as `DataTable`'s labels, so one object can serve both. */
    labels?: {
        selected?: (count: number) => string;
        selectAll?: string;
        clear?: string;
    };
}

export interface ActionBarProps {
    /** Shown, or away with its room kept. @defaultValue true, or `selection.count > 0` with `selection` */
    open?: boolean;
    /**
     * The bar of a selection, e.g. for a `DataTable` with `bulkBar="none"`. The count is read out unless
     * `announcement` says something else.
     */
    selection?: ActionBarSelection;
    /** What the bar says. */
    children?: ReactNode;
    /** Buttons at the end. */
    actions?: ReactNode;
    /** Colour of the dot before the words; no dot without it. */
    tone?: ActionBarTone;
    /** What is read out, politely, when it changes. */
    announcement?: string;
    /** Name of the group. @defaultValue "Actions" */
    ariaLabel?: string;
    className?: string;
}

/** The room left between a field and the bar. */
const CLEAR = 12;

/** The nearest box that scrolls, or null for the page itself. */
function scrollerOf(node: HTMLElement): HTMLElement | null {
    for (let each = node.parentElement; each && each !== document.body && each !== document.documentElement; each = each.parentElement) {
        if (/(auto|scroll)/.test(getComputedStyle(each).overflowY)) return each;
    }
    return null;
}

export function ActionBar({ open: asked, selection, children, actions, tone, announcement, ariaLabel, className }: ActionBarProps) {
    const open = asked ?? (selection ? selection.count > 0 : true);
    const counted = selection && (selection.labels?.selected?.(selection.count) ?? `${selection.count} selected`);
    const bar = useRef<HTMLDivElement>(null);
    /** Where the focus was before it came into the bar. */
    const cameFrom = useRef<HTMLElement | null>(null);
    const holds = useRef(false);
    // what it said last is what leaves: a host that has nothing unsaved must not be read as "0 unsaved" on the way out
    const last = useRef({ children, actions, tone, selection });
    if (open) last.current = { children, actions, tone, selection };
    const shown = open ? { children, actions, tone, selection } : last.current;
    const chosen = shown.selection;

    // A field behind the bar: the browser counts it as in view and leaves it there.
    useEffect(() => {
        if (!open) return;
        const node = bar.current;
        if (!node) return;
        const scroller = scrollerOf(node);
        let frame = 0;
        const clear = () => {
            frame = requestAnimationFrame(() => {
                const field = document.activeElement;
                if (!(field instanceof HTMLElement) || node.contains(field) || !(scroller ?? document.body).contains(field)) return;
                const over = field.getBoundingClientRect();
                const under = node.getBoundingClientRect();
                // its laid-out top: on the way in it is drawn a little smaller, about its middle
                const top = (under.top + under.bottom - node.offsetHeight) / 2;
                const by = over.bottom + CLEAR - top;
                // a field taller than the room above stays where the reader has it
                if (by > 0 && over.top < under.bottom && over.top - by >= 0) (scroller ?? window).scrollBy({ top: by });
            });
        };
        clear();
        document.addEventListener("focusin", clear);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener("focusin", clear);
        };
    }, [open]);

    // Its buttons go inert with it: the focus goes back to where it came from rather than to nowhere.
    useEffect(() => {
        if (open || !holds.current) return;
        holds.current = false;
        if (cameFrom.current?.isConnected) cameFrom.current.focus({ preventScroll: true });
    }, [open]);

    const onFocus = (event: FocusEvent) => {
        if (!holds.current && event.relatedTarget instanceof HTMLElement) cameFrom.current = event.relatedTarget;
        holds.current = true;
    };

    return (
        <>
            <div
                ref={bar}
                data-yunui="action-bar"
                data-open={open}
                role="group"
                aria-label={ariaLabel ?? "Actions"}
                inert={!open}
                onFocus={onFocus}
                onBlur={(event) => {
                    // a button that turns disabled while saving blurs to nowhere: the focus still belongs here
                    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) holds.current = false;
                }}
                className={cn(
                    "sticky bottom-3 z-30 mt-4 flex flex-wrap items-center justify-end gap-x-2 gap-y-2 rounded-2xl border border-border bg-popover py-1.5 pl-3 pr-1.5 text-foreground shadow-raised",
                    "mb-[env(safe-area-inset-bottom)] transition-[opacity,scale,visibility] duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none",
                    !open && "invisible scale-95 opacity-0",
                    className,
                )}
            >
                <div className="flex min-h-7 flex-1 items-center gap-2 text-ui">
                    {shown.tone && <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", DOT[shown.tone])} />}
                    {chosen && (
                        <span className="flex shrink-0 items-center gap-1">
                            <span className="mr-1 whitespace-nowrap font-medium tabular-nums">{chosen.labels?.selected?.(chosen.count) ?? `${chosen.count} selected`}</span>
                            {chosen.onSelectAll && !(chosen.total !== undefined && chosen.count >= chosen.total) && (
                                <TextAction size="md" onClick={chosen.onSelectAll}>{chosen.labels?.selectAll ?? "Select all"}</TextAction>
                            )}
                            <TextAction size="md" onClick={chosen.onClear}>{chosen.labels?.clear ?? "Clear"}</TextAction>
                        </span>
                    )}
                    <div className="min-w-0 flex-1">{shown.children}</div>
                </div>
                {shown.actions && <div className="flex shrink-0 items-center gap-1.5 max-sm:gap-1 max-sm:[&_button]:px-2.5">{shown.actions}</div>}
            </div>
            {/* outside the bar, which is hidden while away: a region that appears with its words is not read */}
            <span role="status" className="sr-only">{announcement ?? (open ? counted : "")}</span>
        </>
    );
}

export interface UnsavedBarLabels {
    unsaved?: (count: number) => string;
    /** When no count is given. */
    unsavedChanges?: string;
    save?: string;
    discard?: string;
    saving?: string;
    saved?: string;
    retry?: string;
    /** Name of the group. */
    bar?: string;
}

export interface UnsavedBarProps {
    /** There is something unsaved. @defaultValue `count > 0` or a non-empty `changes` */
    open?: boolean;
    /** How many things are unsaved. @defaultValue `changes.length` */
    count?: number;
    /** Names of what is unsaved, listed after the count. */
    changes?: string[];
    onSave: () => void;
    onDiscard: () => void;
    saving?: boolean;
    /** Why the last save failed; the save button offers to try again. */
    error?: ReactNode;
    /** More buttons, between Discard and Save: a preview of what would change, say. Use `size="sm"`. */
    actions?: ReactNode;
    /** Save is off, e.g. while a field is wrong. */
    saveDisabled?: boolean;
    /** Ask the browser to confirm leaving the page while something is unsaved. */
    guard?: boolean;
    labels?: UnsavedBarLabels;
    className?: string;
}

/** Says what is unsaved, with Save and Discard, at the foot of a form. */
export function UnsavedBar({ open, count, changes, onSave, onDiscard, saving = false, error, saveDisabled, guard = false, actions, labels, className }: UnsavedBarProps) {
    const many = count ?? changes?.length;
    const dirty = open ?? (many ?? 0) > 0;
    const failed = !saving && !!error;
    const headline = many === undefined
        ? labels?.unsavedChanges ?? "Unsaved changes"
        : (labels?.unsaved ?? ((n: number) => `${n} unsaved ${n === 1 ? "change" : "changes"}`))(many);
    const names = changes?.join(", ");

    useEffect(() => {
        if (!guard || !dirty) return;
        const warn = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = "";
        };
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [guard, dirty]);

    // "Saved" is said once, when the bar leaves after a save.
    const [saved, setSaved] = useState(false);
    const was = useRef({ dirty, saving });
    useEffect(() => {
        const before = was.current;
        was.current = { dirty, saving };
        if (before.dirty && !dirty) setSaved(before.saving);
        else if (dirty) setSaved(false);
    }, [dirty, saving]);

    const said = !dirty
        ? saved ? labels?.saved ?? "Saved" : ""
        : saving ? labels?.saving ?? "Saving…" : failed && typeof error === "string" ? error : headline;

    return (
        <ActionBar
            open={dirty}
            tone={failed ? "error" : "warning"}
            announcement={said}
            ariaLabel={labels?.bar ?? labels?.unsavedChanges ?? "Unsaved changes"}
            className={className}
            actions={
                <>
                    <Button type="button" variant="ghost" size="sm" onClick={onDiscard} disabled={saving}>
                        {labels?.discard ?? "Discard"}
                    </Button>
                    {actions}
                    <Button type="button" size="sm" onClick={onSave} loading={saving} disabled={saveDisabled}>
                        {saving ? labels?.saving ?? "Saving…" : failed ? labels?.retry ?? "Try again" : labels?.save ?? "Save"}
                    </Button>
                </>
            }
        >
            {failed ? (
                <span className="block min-w-44 break-words">{error}</span>
            ) : (
                <span title={names} className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 whitespace-nowrap font-medium tabular-nums max-sm:text-xs">{headline}</span>
                    {/* The names only where they fit whole: a name too wide for the line drops to a second one, which is
                        not shown. They are still read out, and they are the tooltip. */}
                    {names && (
                        <span className="flex h-5 w-0 flex-1 flex-wrap overflow-hidden text-muted-foreground">
                            <span aria-hidden className="h-5" />
                            <span className="whitespace-nowrap leading-5">{names}</span>
                        </span>
                    )}
                </span>
            )}
        </ActionBar>
    );
}
