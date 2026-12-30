"use client";

import { forwardRef, useId, type HTMLAttributes, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { IDBadge } from "../ai/id-badge";
import { StatusIndicator } from "../primitives/chip";
import { Chevron, disclosureClass, IconAction } from "../primitives/parts";
import { StateMessage } from "../primitives/state-message";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../primitives/collapsible";
import { Figure, type FigureProps } from "./detail-row";
import { FigureGrid } from "./figure-grid";
import { TraceTimeline, type TraceMarker, type TraceSpan, type TraceTimelineLabels, type TraceTrack } from "./trace-timeline";

// =====================================================
// TRACE INSPECTOR
// Everything about one request, in one order: its state and name, a plain sentence about it, its numbers, where the
// time went, then sections that open. It draws no surface of its own and lays itself out by its own width, so it
// reads the same in a side panel, a `Sheet` and a page.
// =====================================================

export interface TraceSection {
    /** Stable for the same kind of section from one request to the next: what the reader opened stays open. */
    key: string;
    title: ReactNode;
    content: ReactNode;
    defaultOpen?: boolean;
}

export interface TraceStatus {
    /** The state in words. */
    label: ReactNode;
    /** Colour of the dot beside them. @defaultValue "neutral" */
    tone?: "neutral" | "success" | "warning" | "error" | "info";
}

export interface TraceInspectorLabels {
    previous?: string;
    next?: string;
    loading?: string;
    retry?: string;
    /** Name of the timeline. @defaultValue "Timeline" */
    timeline?: string;
    /** Words of the timeline itself. */
    spans?: TraceTimelineLabels;
}

const TRACE_LABELS = { previous: "Previous request", next: "Next request", loading: "Loading", retry: "Retry", timeline: "Timeline" };

const DOT = { neutral: "neutral", success: "online", warning: "away", error: "busy", info: "info" } as const;

export interface TraceInspectorProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "id"> {
    status?: TraceStatus;
    title: ReactNode;
    /** The request's id, shown as an `IDBadge`. */
    id?: string;
    /** One plain sentence: what happened, or why it took so long. */
    summary?: ReactNode;
    /** The numbers, in a grid. */
    figures?: FigureProps[];
    /** Where the time went, as a `TraceTimeline`. */
    spans?: TraceSpan[];
    /** Rows of the timeline. @defaultValue one for each `track` the spans name, named by it */
    tracks?: TraceTrack[];
    markers?: TraceMarker[];
    /** Length of the time axis. */
    duration?: number;
    /** How a time on the axis is written. */
    formatTime?: (t: number) => string;
    /** Parts that open: a prompt, a response, the settings. */
    sections?: TraceSection[];
    /** Buttons for this request. */
    actions?: ReactNode;
    /** The details are on their way: the head stays, the rest waits. */
    loading?: boolean;
    /** Why there are none, in place of the body. */
    error?: ReactNode;
    /** Adds a retry button to `error`. */
    onRetry?: () => void;
    /** With either of these, both arrows show; the one left out is disabled. */
    onPrevious?: () => void;
    onNext?: () => void;
    /** Level of the title's heading. @defaultValue 2 */
    headingLevel?: 2 | 3 | 4;
    labels?: TraceInspectorLabels;
}

/** The details of one request. */
export const TraceInspector = forwardRef<HTMLElement, TraceInspectorProps>(function TraceInspector(
    { status, title, id, summary, figures, spans, tracks, markers, duration, formatTime, sections, actions, loading, error, onRetry, onPrevious, onNext, headingLevel = 2, labels, className, children, ...props },
    ref,
) {
    const titleId = useId();
    const { spans: timelineLabels, ...own } = labels ?? {};
    const words = mergeLabels(TRACE_LABELS, own);
    const Heading = `h${headingLevel}` as "h2";
    const stepping = !!(onPrevious || onNext);
    const failed = error !== undefined && error !== null && error !== false;
    const rows = tracks ?? [...new Set((spans ?? []).map((s) => s.track))].map((track) => ({ id: track, label: track }));
    const step = "hit-area pointer-coarse:after:size-11! rtl:-scale-x-100";

    return (
        <article ref={ref} aria-labelledby={titleId} aria-busy={loading || undefined} data-yunui="trace-inspector" className={cn("@container flex min-w-0 flex-col gap-4", className)} {...props}>
            <header className="flex flex-col gap-1">
                {(status || stepping) && (
                    <div className="flex min-h-7 items-center justify-between gap-3">
                        {status ? <StatusIndicator status={DOT[status.tone ?? "neutral"]} className="min-w-0 text-xs">{status.label}</StatusIndicator> : <span />}
                        {stepping && (
                            <div className="flex shrink-0 gap-0.5">
                                <IconAction size="md" label={words.previous} disabled={!onPrevious} onClick={onPrevious} className={step}><ChevronLeft aria-hidden /></IconAction>
                                <IconAction size="md" label={words.next} disabled={!onNext} onClick={onNext} className={step}><ChevronRight aria-hidden /></IconAction>
                            </div>
                        )}
                    </div>
                )}
                <Heading id={titleId} className="m-0 text-base font-semibold leading-snug [overflow-wrap:anywhere]">{title}</Heading>
                {id !== undefined && <div className="flex min-w-0"><IDBadge text={id} /></div>}
            </header>

            {failed ? (
                <StateMessage status="error" size="panel" title={error} onRetry={onRetry} retryLabel={words.retry} />
            ) : loading ? (
                <StateMessage status="loading" size="section" title={words.loading} />
            ) : (
                <>
                    {summary != null && <p className="m-0 text-ui text-foreground [overflow-wrap:anywhere]">{summary}</p>}
                    {figures?.length ? (
                        <FigureGrid data-slot="figures" min={136}>
                            {figures.map((figure, i) => <Figure key={i} {...figure} />)}
                        </FigureGrid>
                    ) : null}
                    {spans?.length ? (
                        <TraceTimeline
                            label={words.timeline}
                            title={words.timeline}
                            tracks={rows}
                            spans={spans}
                            markers={markers}
                            duration={duration}
                            formatTime={formatTime}
                            labels={timelineLabels}
                        />
                    ) : null}
                    {sections?.length ? (
                        // out by the row's own room, so the words stand level with everything above
                        <div data-slot="sections" className="-mx-2 flex flex-col gap-1">
                            {sections.map((section) => (
                                <TraceSectionRow key={section.key} section={section} />
                            ))}
                        </div>
                    ) : null}
                    {children}
                </>
            )}
            {actions != null && <div data-slot="actions" className="flex flex-wrap items-center gap-2">{actions}</div>}
        </article>
    );
});

function TraceSectionRow({ section }: { section: TraceSection }) {
    return (
        <Collapsible defaultOpen={section.defaultOpen}>
            <CollapsibleTrigger asChild>
                <button type="button" className={cn(disclosureClass, "group/trace cursor-pointer pointer-coarse:min-h-11")}>
                    <span className="min-w-0 flex-1 truncate font-medium">{section.title}</span>
                    <Chevron className="group-data-[state=open]/trace:rotate-180" />
                </button>
            </CollapsibleTrigger>
            <CollapsibleContent className="motion-reduce:animate-none">
                <div className="min-w-0 px-2 pb-2 pt-1 text-xs">{section.content}</div>
            </CollapsibleContent>
        </Collapsible>
    );
}
