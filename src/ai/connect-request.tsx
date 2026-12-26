"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Plug } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { Badge } from "../primitives/badge";
import { Button } from "../primitives/button";
import { Chevron, FieldError, IconAction, TextAction } from "../primitives/parts";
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
    /** What made the agent ask: one quiet line under the reason, cut to that line. Hidden once it failed. */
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
    const unsettled = requests.filter((request) => request.state !== "connected").length;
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
        <div ref={root} data-yunui="connect-request" role="region" aria-label={L.region} onKeyDown={onKeyDown} className={cn("w-full min-w-0 max-w-lg", className)}>
            {!isOpen ? unsettled === 0 ? null : (
                <Button type="button" variant="secondary" size="sm" data-focus-first aria-expanded={false} onClick={() => setOpen(true)} className={cn("max-w-full", enter)}>
                    {/* Whose they are: up to three marks, or the plug where a request brought none. */}
                    <span aria-hidden className="flex shrink-0 items-center gap-0.5 [&_img]:size-3.5 [&_svg]:size-3.5">
                        {requests.some((request) => request.icon != null && request.state !== "connected")
                            ? requests.filter((request) => request.icon != null && request.state !== "connected").slice(0, 3).map((request) => <span key={request.id} className="flex size-3.5 items-center justify-center">{request.icon}</span>)
                            : <Plug />}
                    </span>
                    <span className="truncate">{L.pill(unsettled)}</span>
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
                        {/* One column beside the mark, so every line of it starts at the same x. */}
                        <div className="flex min-w-0 items-start gap-2">
                            <span className="flex h-5 w-4 shrink-0 items-center justify-center text-muted-foreground [&_img]:size-4 [&_svg]:size-4">{front.icon ?? <Plug aria-hidden />}</span>
                            <div className="min-w-0 flex-1">
                                <div className="flex min-w-0 items-start gap-2">
                                    <h3 className="m-0 min-w-0 flex-1 break-words text-sm font-semibold text-foreground">{front.title}</h3>
                                    <IconAction label={L.fold} aria-expanded onClick={() => setOpen(false)} className="-my-0.5"><Chevron open className="text-current" /></IconAction>
                                </div>
                                {/* What went wrong is read first. */}
                                {state === "failed" ? <div role="alert" className="mt-1"><FieldError>{front.error ?? L.failed(front.service)}</FieldError></div> : null}
                                {front.reason != null ? <p className="m-0 mt-1 break-words text-ui text-muted-foreground">{front.reason}</p> : null}
                                {front.evidence != null && state !== "failed" ? <div data-evidence title={typeof front.evidence === "string" ? front.evidence : undefined} className="mt-1 line-clamp-1 break-words text-xs text-muted-foreground">{front.evidence}</div> : null}
                                <div className="mt-3 flex min-h-7 flex-wrap items-center gap-x-0.5 gap-y-1">
                                    {state === "connecting" ? (
                                        <span role="status" className="text-ui font-medium"><TextShimmer text={L.connecting(front.service)} /></span>
                                    ) : state === "connected" ? (
                                        <>
                                            {/* Flex, or the badge sits on a taller line box than the button beside it. */}
                                            <span role="status" className="inline-flex items-center"><Badge variant="success">{L.connected(front.service)}</Badge></span>
                                            {onDismiss ? <TextAction size="md" data-focus-first onClick={dismiss} className="-mr-2 ml-auto">{L.done}</TextAction> : null}
                                        </>
                                    ) : (
                                        <>
                                            <Button type="button" size="sm" variant="primary" data-focus-first disabled={!onConnect} onClick={() => { refocus.current = true; onConnect?.(front.id); }} className="max-w-full">
                                                <span className="truncate">{state === "failed" ? L.retry : L.connect(front.service)}</span>
                                            </Button>
                                            {onDismiss ? <TextAction size="md" onClick={dismiss} className="px-1.5">{L.notNow}</TextAction> : null}
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}

