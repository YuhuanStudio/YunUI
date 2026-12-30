"use client";

import { isComposingKey } from "../lib/composing";
import {
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Search, X } from "lucide-react";
import { ScrollFade } from "./scroll-fade";
import { cn } from "../lib/cn";
import { useBodyScrollLock, useFocusTrap, usePresence } from "../lib/hooks";
import { useYunUI } from "../adapters/context";
import { Spinner } from "./spinner";
import { StateMessage } from "./state-message";
import { dialogClass, IconAction, rowHeadingClass } from "./parts";
import { scrimClass, useLayerEscape } from "./modal/anatomy";
import { useOverDialog } from "./modal/over-slot";

export interface CommandPaletteItem {
    id: string;
    /** Primary line. */
    title: ReactNode;
    /** Secondary line under the title. */
    description?: ReactNode;
    /** Leading glyph. */
    icon?: ReactNode;
    /** Group heading this item sits under. */
    group?: string;
    /** Run on select. */
    onSelect?: () => void;
    /**
     * Navigate here on select. When set, the row renders as a real anchor
     * (through the adapter's `Link`) rather than a button — so ⌘-click,
     * middle-click and "open in new tab" work, and the destination shows in the
     * status bar. A search result is a link; a command is a button.
     */
    href?: string;
}

export interface CommandPaletteProps {
    open: boolean;
    onClose: () => void;
    /** Current query — controlled, so the host can drive a remote search. */
    query: string;
    onQueryChange: (query: string) => void;
    /** Results to show. */
    items?: CommandPaletteItem[];
    /** Show a spinner in place of the list. */
    loading?: boolean;
    /** Rendered when there is a query but no results. */
    empty?: ReactNode;
    /** Rendered before anything is typed — recents, shortcuts, tips. */
    initial?: ReactNode;
    /**
     * A hint bar under the list, usually a keyboard legend. Omit it and
     * the bar is not rendered at all. A bar with key caps (`Kbd`) is hidden on touch.
     */
    footer?: ReactNode;
    /** Every string this renders. */
    labels?: { placeholder?: string; title?: string; close?: string };
    className?: string;
}

/**
 * The ⌘K command palette: a centered overlay with one input, a keyboard-driven
 * result list, and Escape to leave.
 *
 * Controlled on purpose — `query` and `items` live with the host, so the same
 * component covers a local fuzzy filter and a debounced server search without
 * knowing which it is. Pair it with {@link useCommandPaletteShortcut}.
 *
 * Arrow keys move the cursor and Enter selects, so the list is reachable
 * without touching the mouse; the cursor stays on its item when results arrive, and
 * returns to the first when that item is gone or the query changes.
 */
export function CommandPalette({
    open,
    onClose,
    query,
    onQueryChange,
    items = [],
    loading = false,
    empty,
    initial,
    footer,
    labels,
    className,
}: CommandPaletteProps) {
    const { Link } = useYunUI();
    // The item, not its place: results that arrive late must not move the choice.
    const [cursorId, setCursorId] = useState<string | null>(null);
    const cursor = Math.max(0, items.findIndex((item) => item.id === cursorId));
    const setCursor = (index: number) => setCursorId(items[index]?.id ?? null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const [mounted, setMounted] = useState(false);
    const listId = useId();

    useEffect(() => setMounted(true), []);

    useEffect(() => setCursorId(null), [query, open]);

    const { present, shown } = usePresence(open);
    const panelRef = useRef<HTMLDivElement>(null);
    // Keeps Tab inside and gives focus back to the opener. Before the input's own focus, so that one wins.
    useFocusTrap(panelRef, open && present && mounted);
    useEffect(() => {
        // the input exists once the panel is present (one render after `open` turns true)
        if (open && present && mounted) inputRef.current?.focus();
    }, [open, present, mounted]);

    // The page behind must not scroll while the palette owns the screen.
    useBodyScrollLock(open);
    useLayerEscape(open, onClose, panelRef);
    const Over = useOverDialog(open);

    const select = useCallback(
        (item: CommandPaletteItem | undefined) => {
            if (!item) return;
            item.onSelect?.();
            onClose();
        },
        [onClose],
    );

    const onKeyDown = (event: React.KeyboardEvent) => {
        if (isComposingKey(event)) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (items.length === 0) return;
            // Wrap, so holding one arrow key still reaches every row.
            const to = (cursor + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
            setCursor(to);
            listRef.current?.querySelectorAll("[data-command-item]")[to]?.scrollIntoView({ block: "nearest" });
            return;
        }
        if (event.key === "Enter") {
            const item = items[cursor];
            // An href row is an anchor: let the browser follow it (which also
            // keeps ⌘-Enter opening a new tab) and just close behind it.
            if (item?.href) {
                listRef.current
                    ?.querySelectorAll<HTMLElement>("[data-command-item]")
                    [cursor]?.click();
                return;
            }
            event.preventDefault();
            select(item);
        }
    };

    // Group headings are derived, so the host just tags items.
    const grouped = useMemo(() => {
        const out: { group?: string; items: CommandPaletteItem[] }[] = [];
        for (const item of items) {
            const last = out[out.length - 1];
            if (last && last.group === item.group) last.items.push(item);
            else out.push({ group: item.group, items: [item] });
        }
        return out;
    }, [items]);

    if (!present || !mounted) return null;

    let index = -1;

    const palette = (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={labels?.title ?? "Search"}
            data-state={shown ? "open" : "closed"}
            className={cn(
                "fixed inset-0 z-100 flex items-start justify-center px-4 pt-[12vh] transition-opacity duration-(--dur-fast) ease-out motion-reduce:transition-none",
                scrimClass,
                shown ? "opacity-100" : "opacity-0",
            )}
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                ref={panelRef}
                onKeyDown={onKeyDown}
                className={cn(
                    dialogClass,
                    "w-full max-w-xl overflow-hidden transition-[opacity,transform] duration-(--dur-fast) ease-out motion-reduce:transition-none",
                    shown ? "translate-y-0 scale-100 opacity-100" : "-translate-y-1 scale-[0.98] opacity-0",
                    className,
                )}
            >
                {/* The picker's search box: a filled capsule set in from the window, no line under it. */}
                <div className="mx-1.5 mt-1.5 flex h-9 items-center gap-2 rounded-full bg-muted pl-3 pr-1">
                    <Search aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(e) => onQueryChange(e.target.value)}
                        placeholder={labels?.placeholder ?? "Search…"}
                        // 16px on touch: anything smaller and iOS Safari zooms the page in
                        // when the field takes focus.
                        className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-ui"
                        autoComplete="off"
                        spellCheck={false}
                        data-layer-field=""
                        role="combobox"
                        aria-label={labels?.title ?? "Search"}
                        aria-expanded={items.length > 0}
                        aria-controls={listId}
                        aria-activedescendant={items.length ? `${listId}-${cursor}` : undefined}
                    />
                    {loading && items.length > 0 && <Spinner size="sm" />}
                    <IconAction size="md" label={labels?.close ?? "Close"} onClick={onClose}>
                        <X aria-hidden />
                    </IconAction>
                </div>

                <ScrollFade
                    ref={listRef}
                    id={listId}
                    role="listbox"
                    aria-label={labels?.title ?? "Search"}
                    className="max-h-[55vh] px-1 py-2 yunui-soft-edges"
                    tabIndex={-1}
                >
                    {loading && items.length === 0 ? (
                        <StateMessage status="loading" size="panel" />
                    ) : items.length === 0 ? (
                        <div className="px-3 py-5 text-center text-ui text-muted-foreground">
                            {query ? empty : initial}
                        </div>
                    ) : (
                        grouped.map((section, s) => (
                            <div key={section.group ?? s}>
                                {section.group && (
                                    <div className={rowHeadingClass}>
                                        {section.group}
                                    </div>
                                )}
                                {section.items.map((item) => {
                                    index += 1;
                                    const active = index === cursor;
                                    const myIndex = index;
                                    const detail = !!item.description;
                                    const body = (
                                        <>
                                            {item.icon && (
                                                <span aria-hidden className="flex size-5 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-3.5">
                                                    {item.icon}
                                                </span>
                                            )}
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate">{item.title}</span>
                                                {detail && (
                                                    <span className="block truncate text-2xs font-normal text-muted-foreground">
                                                        {item.description}
                                                    </span>
                                                )}
                                            </span>
                                        </>
                                    );
                                    const shared = {
                                        id: `${listId}-${myIndex}`,
                                        role: "option" as const,
                                        "aria-selected": active,
                                        "data-command-item": true,
                                        // Focus stays in the input; the rows are chosen with the arrows.
                                        tabIndex: -1,
                                        // Rows touch each other: the phone's enlarged target would only add a scrollbar.
                                        "data-no-tap-target": "",
                                        "data-highlighted": active ? "" : undefined,
                                        "data-lines": detail ? 2 : undefined,
                                        // Move, not enter: a list scrolling under a resting pointer keeps the keyboard's row.
                                        onMouseMove: () => setCursor(myIndex),
                                        className: cn("dropdown-item w-full gap-2 text-left", detail ? "min-h-11 py-1" : "min-h-8 py-1.5"),
                                    };
                                    return item.href ? (
                                        <Link
                                            key={item.id}
                                            href={item.href}
                                            {...shared}
                                            onClick={() => {
                                                item.onSelect?.();
                                                onClose();
                                            }}
                                        >
                                            {body}
                                        </Link>
                                    ) : (
                                        <button
                                            key={item.id}
                                            type="button"
                                            {...shared}
                                            onClick={() => select(item)}
                                        >
                                            {body}
                                        </button>
                                    );
                                })}
                            </div>
                        ))
                    )}
                </ScrollFade>

                {footer != null && (
                    // A legend of keys is no use without a keyboard, and takes room from the list.
                    <div className="flex items-center justify-between gap-3 [@media(hover:none)]:has-[kbd]:hidden px-4 pb-2.5 pt-1.5 text-xs text-muted-foreground">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
    return createPortal(Over ? <Over title={labels?.title ?? "Search"} focus={() => inputRef.current?.focus()}>{palette}</Over> : palette, document.body);
}

/**
 * Opens the palette on ⌘K / Ctrl-K. Kept separate so a host that already owns a
 * shortcut layer can skip it.
 */
export function useCommandPaletteShortcut(onOpen: () => void) {
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                onOpen();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onOpen]);
}
