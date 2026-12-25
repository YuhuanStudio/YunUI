"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Plug } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { Badge } from "../primitives/badge";
import { Button } from "../primitives/button";
import { Chevron, FieldError, IconAction } from "../primitives/parts";
import { IconTile } from "../primitives/icon-tile";
import { TextShimmer } from "../primitives/text-shimmer";

export type ConnectRequestState = "idle" | "connecting" | "connected" | "failed";

export interface ConnectRequestItem {
    id: string;
    /** What the connection would let the agent do. */
    title: string;
    reason?: ReactNode;
    /** The service's name, used in "Connect …". */
    service: string;
    /** The service's mark (a brand icon, a ProviderIcon). */
    icon?: ReactNode;
    /** What made the agent ask: at the right, under the text when narrow. */
    evidence?: ReactNode;
    /** @defaultValue "idle" */
    state?: ConnectRequestState;
    /** Why it failed. */
    error?: ReactNode;
}

export interface ConnectRequestLabels {
    region?: string;
    connect?: (service: string) => string;
    notNow?: string;
    connecting?: (service: string) => string;
    connected?: (service: string) => string;
    failed?: (service: string) => string;
    retry?: string;
    /** Closes a connected request. */
    done?: string;
    fold?: string;
    /** The folded line. */
    pill?: (count: number) => string;
    /** Name of a waiting request's edge. */
    show?: (title: string) => string;
}

const LABELS: Required<ConnectRequestLabels> = {
    region: "Connection requests",
    connect: (service) => `Connect ${service}`,
    notNow: "Not now",
    connecting: (service) => `Connecting ${service}…`,
    connected: (service) => `${service} connected`,
    failed: (service) => `Couldn’t connect ${service}`,
    retry: "Try again",
    done: "Done",
    fold: "Fold",
    pill: (count) => (count === 1 ? "1 suggestion" : `${count} suggestions`),
    show: (title) => `Show: ${title}`,
};

export interface ConnectRequestProps {
    /** The first is in front unless `activeId` says otherwise; the rest wait behind it. */
    requests: readonly ConnectRequestItem[];
    activeId?: string;
    onActiveChange?: (id: string) => void;
    onConnect?: (id: string) => void;
    /** "Not now", and "Done" once connected. The host removes the request. */
    onDismiss?: (id: string) => void;
    /** Unfolded. Pair with `onOpenChange` to control it. */
    open?: boolean;
    /** @defaultValue true */
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    labels?: ConnectRequestLabels;
    className?: string;
}

/**
 * The agent asks for the one connection that would let it do more. Several wait as a stack; all of it folds to a pill.
 * Presentational: the host owns the requests and their state, and does the connecting.
 * Adapts Beautiful UI's `AgentAsk.tsx` (commit d89776f, MIT).
 */
export function ConnectRequest({ requests, activeId, onActiveChange, onConnect, onDismiss, open, defaultOpen = true, onOpenChange, labels, className }: ConnectRequestProps) {
    const L = mergeLabels(LABELS, labels);
    const [innerActive, setInnerActive] = useState<string>();
    const [innerOpen, setInnerOpen] = useState(defaultOpen);
    // Set by the person's own actions, so nothing moves on first paint.
    const [moved, setMoved] = useState(false);
    const front = requests.find((request) => request.id === (activeId ?? innerActive)) ?? requests[0];
    const isOpen = open ?? innerOpen;
    const root = useRef<HTMLDivElement>(null);
    const refocus = useRef(false);

    // The pressed control is gone after a change; focus goes to the front's first action.
    useEffect(() => {
        const focused = document.activeElement;
        // Not if the person has moved on in the meantime.
        if (!refocus.current || (focused !== document.body && !root.current?.contains(focused))) return;
        const first = root.current?.querySelector<HTMLElement>("[data-focus-first]:not(:disabled)");
        if (!first) return; // still connecting
        refocus.current = false;
        first.focus({ preventScroll: true });
    }, [front?.id, front?.state, isOpen]);

    if (!front) return null;
    const waiting = requests.filter((request) => request.id !== front.id);
    const state = front.state ?? "idle";

    const setOpen = (next: boolean) => {
        setMoved(true);
        refocus.current = true;
        if (open === undefined) setInnerOpen(next);
        onOpenChange?.(next);
    };
    const bringForward = (id: string) => {
        setMoved(true);
        refocus.current = true;
        setInnerActive(id);
        onActiveChange?.(id);
    };
    const dismiss = () => {
        setMoved(true);
        refocus.current = true;
        onDismiss?.(front.id);
    };
    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Escape" || event.defaultPrevented || !isOpen) return;
        event.preventDefault();
        setOpen(false);
    };
    const enter = moved ? "motion-enter" : undefined;

    return (
        <div ref={root} data-yunui="connect-request" role="region" aria-label={L.region} onKeyDown={onKeyDown} className={cn("@container w-full min-w-0 max-w-lg", className)}>
            {!isOpen ? (
                <Button type="button" variant="secondary" size="sm" data-focus-first aria-expanded={false} onClick={() => setOpen(true)} className={cn("max-w-full", enter)}>
                    <Plug aria-hidden className="size-3.5 shrink-0" />
                    <span className="truncate">{L.pill(requests.length)}</span>
                </Button>
            ) : (
                <>
                    {/* Farthest first, so the nearest edge is the widest. */}
                    {waiting.slice(0, 2).map((request, depth) => ({ request, depth })).reverse().map(({ request, depth }) => (
                        <button
                            key={request.id}
                            type="button"
                            data-waiting
                            aria-label={L.show(request.title)}
                            title={request.title}
                            onClick={() => bringForward(request.id)}
                            className={cn(
                                "hit-area relative block h-4 -mb-1.5 rounded-t-2xl border border-border bg-muted focus-ring",
                                "motion-safe:transition-[translate,rotate,background-color] motion-safe:duration-(--dur-fast) hover:bg-card focus-visible:bg-card motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1",
                                depth === 0 ? "mx-3 w-[calc(100%-1.5rem)] motion-safe:hover:-rotate-[0.6deg] motion-safe:focus-visible:-rotate-[0.6deg]" : "mx-6 w-[calc(100%-3rem)] motion-safe:hover:rotate-[0.6deg] motion-safe:focus-visible:rotate-[0.6deg]",
                            )}
                        />
                    ))}
                    <section key={front.id} aria-label={front.title} aria-busy={state === "connecting" || undefined} className={cn("relative rounded-2xl border border-border bg-card p-4", enter)}>
                        <div className="flex min-w-0 flex-col gap-3 @md:flex-row">
                            <div className="flex min-w-0 flex-1 flex-col gap-3">
                                <div className="flex min-w-0 items-start gap-2">
                                    <IconTile size={28}>{front.icon ?? <Plug aria-hidden />}</IconTile>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="m-0 break-words text-sm font-semibold text-foreground">{front.title}</h3>
                                        {front.reason != null ? <p className="m-0 mt-1 break-words text-ui text-muted-foreground">{front.reason}</p> : null}
                                    </div>
                                    <IconAction label={L.fold} aria-expanded onClick={() => setOpen(false)}><Chevron open className="text-current" /></IconAction>
                                </div>
                                {front.evidence != null ? <Evidence className="@md:hidden">{front.evidence}</Evidence> : null}
                                {state === "failed" ? <div role="alert"><FieldError>{front.error ?? L.failed(front.service)}</FieldError></div> : null}
                                <div className="mt-auto flex min-h-7 flex-wrap items-center gap-1">
                                    {state === "connecting" ? (
                                        <span role="status" className="text-ui font-medium"><TextShimmer text={L.connecting(front.service)} /></span>
                                    ) : state === "connected" ? (
                                        <>
                                            <span role="status"><Badge variant="success">{L.connected(front.service)}</Badge></span>
                                            {onDismiss ? <Button type="button" size="sm" variant="ghost" data-focus-first onClick={dismiss} className="ml-auto">{L.done}</Button> : null}
                                        </>
                                    ) : (
                                        <>
                                            <Button type="button" size="sm" variant="primary" data-focus-first disabled={!onConnect} onClick={() => { refocus.current = true; onConnect?.(front.id); }} className="max-w-full">
                                                <span className="truncate">{state === "failed" ? L.retry : L.connect(front.service)}</span>
                                            </Button>
                                            {onDismiss ? <Button type="button" size="sm" variant="ghost" onClick={dismiss}>{L.notNow}</Button> : null}
                                        </>
                                    )}
                                </div>
                            </div>
                            {front.evidence != null ? <Evidence className="hidden @md:block @md:w-44 @md:shrink-0">{front.evidence}</Evidence> : null}
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}

function Evidence({ className, children }: { className: string; children: ReactNode }) {
    return <div data-evidence className={cn("min-w-0 break-words border-l border-hairline pl-3 text-xs leading-5 text-muted-foreground @md:pl-4", className)}>{children}</div>;
}
