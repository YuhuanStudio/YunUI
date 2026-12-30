"use client";

import { forwardRef, useId, useState, type HTMLAttributes, type LiHTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { useYunUI } from "../adapters/context";
import { Chevron, IconAction } from "../primitives/parts";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../primitives/collapsible";
import { NavStateIndicator } from "./nav-state-indicator";
import { rowBoxClass } from "./row-list";

// =====================================================
// RECORD LIST / RECORD ROW
// A list of records (keys, devices, jobs, servers): each row says what it is, can hold buttons of its own and can
// open in place. The title is the thing pressed and its cover takes the whole head of the row, so buttons stand
// beside it and never inside it. The row is laid out by its own width.
// =====================================================

export interface RecordListProps extends HTMLAttributes<HTMLUListElement> {
    /** `card` draws the list's own surface; leave `plain` inside a card. @defaultValue "plain" */
    surface?: "plain" | "card";
}

/** A list of `RecordRow`s. */
export const RecordList = forwardRef<HTMLUListElement, RecordListProps>(function RecordList({ surface = "plain", className, ...props }, ref) {
    return (
        // said again: Safari drops the list from a `ul` without markers
        <ul ref={ref} role="list" data-yunui="record-list" className={cn("m-0 flex min-w-0 list-none flex-col gap-px p-0", surface === "card" && cn(rowBoxClass, "p-1"), className)} {...props} />
    );
});

export interface RecordRowLabels {
    /** Name of the chevron that opens the detail. @defaultValue "Show details" */
    showDetail?: string;
    /** @defaultValue "Hide details" */
    hideDetail?: string;
    /** Said of a running row. @defaultValue "Running" */
    running?: string;
}

const RECORD_LABELS: Required<RecordRowLabels> = { showDetail: "Show details", hideDetail: "Hide details", running: "Running" };

export interface RecordRowProps extends Omit<LiHTMLAttributes<HTMLLIElement>, "title" | "onSelect"> {
    /** A glyph before the title, drawn bare at 16px. */
    icon?: ReactNode;
    /** What the record is. With `href`, `onSelect` or only a `detail`, this is what is pressed: keep it free of buttons. */
    title: ReactNode;
    /** Small marks on the title's line: a `StatusIndicator`, a `Badge`. */
    badges?: ReactNode;
    /** Times, sizes, counts. At the end of the title's line; under it in a narrow list. */
    meta?: ReactNode;
    /** Up to two quiet lines under the title. */
    description?: ReactNode;
    /** Buttons and switches of this record, at the far end. */
    actions?: ReactNode;
    /** `hover` keeps the actions out of sight until the row is pointed at or holds the focus; a finger always sees them. @defaultValue "always" */
    actionsReveal?: "always" | "hover";
    /** More about the record, opened under the row by its chevron. */
    detail?: ReactNode;
    /** Makes the title a link. */
    href?: string;
    /** Open `href` in a new tab through a plain anchor. @defaultValue false */
    external?: boolean;
    /** Makes the title a button. */
    onSelect?: () => void;
    /** The chosen record: the line at its left, and `aria-current`. */
    selected?: boolean;
    /** Something is happening to it: the line breathes. */
    running?: boolean;
    /** The title cannot be pressed and the row reads fainter. The actions are the host's to disable. */
    disabled?: boolean;
    /** Whether the detail starts open, when `open` is left out. */
    defaultOpen?: boolean;
    /** Open state of the detail, held by the host. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    labels?: RecordRowLabels;
}

/** One record of a `RecordList`. */
export const RecordRow = forwardRef<HTMLLIElement, RecordRowProps>(function RecordRow(
    { icon, title, badges, meta, description, actions, actionsReveal = "always", detail, href, external, onSelect, selected, running, disabled, defaultOpen, open, onOpenChange, labels, className, children, ...props },
    ref,
) {
    const { Link } = useYunUI();
    const titleId = useId();
    const [own, setOwn] = useState(!!defaultOpen);
    const shown = open ?? own;
    const change = (next: boolean) => {
        setOwn(next);
        onOpenChange?.(next);
    };
    const words = mergeLabels(RECORD_LABELS, labels);
    const has = (node: ReactNode) => node !== undefined && node !== null && node !== false;
    const opens = has(detail);
    const linked = href !== undefined || onSelect !== undefined;
    // with nothing else to do, pressing the row opens it
    const titleOpens = opens && !linked;
    const pressable = !disabled && (linked || opens);
    const current = selected ? ("true" as const) : undefined;
    const name = typeof title === "string" ? title : undefined;

    // cut here and not on the span: a button is a box of its own, which an ellipsis does not reach into
    const rowClass = "block max-w-full cursor-pointer truncate text-start font-medium focus-ring-cover after:rounded-xl! disabled:cursor-default";
    let heading: ReactNode = <span className="block truncate">{title}</span>;
    if (titleOpens) {
        heading = (
            <CollapsibleTrigger asChild>
                <button type="button" aria-current={current} className={rowClass}>{title}</button>
            </CollapsibleTrigger>
        );
    } else if (href !== undefined && !disabled) {
        heading = external
            ? <a href={href} target="_blank" rel="noopener noreferrer" aria-current={current} onClick={onSelect} className={rowClass}>{title}</a>
            : <Link href={href} aria-current={current} onClick={onSelect} className={rowClass}>{title}</Link>;
    } else if (linked) {
        heading = <button type="button" aria-current={current} disabled={disabled} onClick={onSelect} className={rowClass}>{title}</button>;
    }

    const body = (
        <li
            ref={ref}
            data-yunui="record-row"
            data-selected={selected || undefined}
            data-running={running || undefined}
            data-disabled={disabled || undefined}
            aria-current={pressable ? undefined : current}
            className={cn("group/record @container relative min-w-0 rounded-xl", className)}
            {...props}
        >
            <div data-slot="head" className={cn("relative grid min-h-11 grid-cols-[auto_minmax(0,1fr)_auto_auto] content-center items-start rounded-xl px-3 py-2", pressable && "transition-colors duration-(--dur-fast) hover:bg-hover")}>
                {(selected || running) && <NavStateIndicator active={selected} running={running} style={{ left: "auto", insetInlineStart: "var(--line-x)" }} />}
                {has(icon) && <span aria-hidden="true" className={cn("col-start-1 row-start-1 me-2.5 flex h-5 items-center text-muted-foreground [&>svg]:size-4", disabled && "opacity-50")}>{icon}</span>}
                <div className={cn("col-start-2 row-start-1 flex min-w-0 flex-wrap items-center gap-x-2", disabled && "opacity-50")}>
                    {/* not positioned, so the title's cover reaches the whole head */}
                    <span id={titleId} title={name} className="min-w-0 max-w-full truncate text-ui font-medium leading-5 text-foreground">{heading}</span>
                    {running && <span className="sr-only">{words.running}</span>}
                    {has(badges) && <span className="relative z-10 flex h-5 min-w-0 items-center gap-1.5">{badges}</span>}
                </div>
                {has(description) && <div className={cn("col-start-2 row-start-2 min-w-0 line-clamp-2 text-2xs text-muted-foreground [overflow-wrap:anywhere]", disabled && "opacity-50")}>{description}</div>}
                {has(meta) && (
                    <div className={cn("relative z-10 col-start-3 row-start-1 ms-3 flex min-h-5 items-center gap-2 justify-self-end text-2xs tabular-nums text-muted-foreground @max-[28rem]:col-start-2 @max-[28rem]:row-start-3 @max-[28rem]:ms-0 @max-[28rem]:min-h-0 @max-[28rem]:flex-wrap @max-[28rem]:justify-self-start", disabled && "opacity-50")}>{meta}</div>
                )}
                {(has(actions) || (opens && linked) || titleOpens) && (
                    <div className="col-start-4 row-start-1 ms-2 flex h-5 items-center gap-0.5 justify-self-end">
                        {has(actions) && (
                            <div
                                data-slot="actions"
                                className={cn(
                                    "relative z-10 flex items-center gap-1",
                                    actionsReveal === "hover" && "[@media(hover:hover)]:opacity-0 group-hover/record:opacity-100 group-focus-within/record:opacity-100 has-[[aria-expanded=true]]:opacity-100",
                                )}
                            >
                                {actions}
                            </div>
                        )}
                        {opens && linked && (
                            <CollapsibleTrigger asChild>
                                <IconAction label={shown ? words.hideDetail : words.showDetail} aria-describedby={titleId} disabled={disabled} className="hit-area relative z-10 pointer-coarse:after:size-11!">
                                    <Chevron open={shown} />
                                </IconAction>
                            </CollapsibleTrigger>
                        )}
                        {titleOpens && (
                            <span aria-hidden="true" className="flex size-6 items-center justify-center">
                                <Chevron open={shown} />
                            </span>
                        )}
                    </div>
                )}
            </div>
            {opens && (
                <CollapsibleContent className="motion-reduce:animate-none">
                    <div data-slot="detail" className={cn("min-w-0 px-3 pb-3 pt-1 text-xs", has(icon) && "ps-[2.375rem]")}>{detail}</div>
                </CollapsibleContent>
            )}
            {children}
        </li>
    );

    if (!opens) return body;
    return (
        <Collapsible asChild open={shown} onOpenChange={change} disabled={disabled}>
            {body}
        </Collapsible>
    );
});
