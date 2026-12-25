"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";
import { agentIndent, AgentDisclosure, AgentRowLine, AgentStatus, stateMark } from "./agent-row";

/** A host-owned step in an agent reasoning/search/coding trace. */
export type ThinkingStepStatus = "pending" | "running" | "done" | "failed" | "cancelled";

export interface ThinkingBlockStep {
    id: string;
    label: string;
    detail?: ReactNode;
    meta?: ReactNode;
    status: ThinkingStepStatus;
    mono?: boolean;
}

export interface ThinkingBlockLabels {
    title?: string;
    active?: string;
    inProgress?: string;
    completed?: string;
    failed?: string;
    cancelled?: string;
    pending?: string;
}

export interface ThinkingBlockProps {
    content: string;
    isStreaming?: boolean;
    /**
     * Title once thinking has finished, e.g. "Thought for 4s". The host computes it from
     * its own timestamps; when it is set the live title settles into it with one crossfade.
     */
    doneLabel?: string;
    defaultOpen?: boolean;
    /** Controlled disclosure state. Without `onOpenChange`, the trigger is read-only. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Host-supplied detail rows (Steps / Search / Coding / Reasoning). */
    steps?: readonly ThinkingBlockStep[];
    selectedStepId?: string;
    onStepSelect?: (id: string) => void;
    labels?: ThinkingBlockLabels;
    /** Render reasoning text (e.g. with a Markdown renderer). Defaults to plain pre-wrapped text. */
    renderContent?: (content: string) => ReactNode;
}

/**
 * Compact, host-fed reasoning disclosure based on Beautiful UI's
 * `components/primitives/ThinkingState.tsx` at commit
 * `44a274e598395ab61e7c96c26fda2758780253b7` (MIT). It adopts the source's
 * sparkle header and indented trace, drawn as the shared agent row, while the host
 * remains the only source of content and step state. It contains no run timer.
 */
export function ThinkingBlock({
    content,
    isStreaming = false,
    doneLabel,
    defaultOpen = false,
    open,
    onOpenChange,
    steps = [],
    selectedStepId,
    onStepSelect,
    labels,
    renderContent,
}: ThinkingBlockProps) {
    const translate = useYunUI().useT("common.thinking");
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const contentId = `${useId()}-thinking-content`;
    const controlled = open !== undefined;
    const isOpen = controlled ? open : internalOpen;
    const canToggle = !controlled || Boolean(onOpenChange);

    const fallback = (key: string, value: string) => {
        try {
            const translated = translate(key);
            return translated && translated !== key && !translated.endsWith(`.${key}`) ? translated : value;
        } catch {
            return value;
        }
    };
    const copy = {
        title: labels?.title ?? fallback("label", "Thinking"),
        active: labels?.active ?? fallback("active", "Thinking"),
        inProgress: labels?.inProgress ?? fallback("inProgress", "In progress"),
        completed: labels?.completed ?? fallback("completed", "Completed"),
        failed: labels?.failed ?? fallback("failed", "Failed"),
        cancelled: labels?.cancelled ?? fallback("cancelled", "Cancelled"),
        pending: labels?.pending ?? fallback("pending", "Pending"),
    };

    // The title swaps once, when streaming ends; finished history never replays it.
    const wasStreaming = useRef(isStreaming);
    const [justFinished, setJustFinished] = useState(false);
    useEffect(() => {
        if (wasStreaming.current && !isStreaming) setJustFinished(true);
        if (isStreaming) setJustFinished(false);
        wasStreaming.current = isStreaming;
    }, [isStreaming]);

    const requestOpen = () => {
        if (!canToggle) return;
        const next = !isOpen;
        if (!controlled) setInternalOpen(next);
        onOpenChange?.(next);
    };
    const statusLabel = (status: ThinkingStepStatus) => ({
        pending: copy.pending,
        running: copy.active,
        done: copy.completed,
        failed: copy.failed,
        cancelled: copy.cancelled,
    })[status];

    return (
        <section className="@container/think w-full min-w-0" data-yunui="thinking-block">
            <AgentRowLine
                title={isStreaming ? copy.title : (doneLabel ?? copy.title)}
                live={isStreaming}
                titleProps={isStreaming ? { role: "status" } : undefined}
                titleClassName={!isStreaming && justFinished ? "yunui-swap-in" : undefined}
                open={isOpen}
                onClick={requestOpen}
                disabled={!canToggle}
                aria-expanded={isOpen}
                aria-controls={contentId}
                aria-label={doneLabel && !isStreaming ? `${copy.title}: ${doneLabel}` : undefined}
            />

            <AgentDisclosure id={contentId} open={isOpen}>
                {steps.length ? (
                    <ol aria-label={copy.title} className="m-0 ml-[1.375rem] flex min-w-0 list-none flex-col p-0">
                        {steps.map((step) => {
                            // With a step chosen, its open detail says which; the line beside a step only means running.
                            const chooses = Boolean(onStepSelect) && selectedStepId !== undefined;
                            const shown = step.detail != null && (!chooses || selectedStepId === step.id);
                            return (
                            <li key={step.id} data-yunui="thinking-block-step" className="min-w-0">
                                <AgentRowLine
                                    as={onStepSelect ? "button" : "div"}
                                    mark={stateMark(step.status)}
                                    title={step.label}
                                    live={step.status === "running"}
                                    titleClassName={cn("font-normal", step.mono && "font-mono text-xs")}
                                    status={<AgentStatus marked state={step.status} label={statusLabel(step.status)} />}
                                    meta={step.meta}
                                    // A narrow column puts the meta under the label.
                                    metaClassName="col-start-2 max-w-full whitespace-normal break-words @min-[360px]/think:col-start-3 @min-[360px]/think:max-w-[10rem] @min-[360px]/think:text-right"
                                    metaProps={{ "data-yunui": "thinking-block-step-meta" }}
                                    open={chooses && step.detail != null ? shown : undefined}
                                    className="grid grid-cols-[0.875rem_minmax(0,1fr)] gap-x-2 gap-y-0.5 @min-[360px]/think:grid-cols-[0.875rem_minmax(0,1fr)_auto] data-[chosen-bare]:bg-selected"
                                    aria-pressed={onStepSelect ? selectedStepId === step.id : undefined}
                                    data-chosen-bare={chooses && selectedStepId === step.id && step.detail == null ? "" : undefined}
                                    onClick={onStepSelect ? () => onStepSelect(step.id) : undefined}
                                />
                                {shown ? <div data-yunui="thinking-block-step-detail" className={cn("pb-1 pr-2 text-xs leading-relaxed text-muted-foreground", agentIndent(true))}>{step.detail}</div> : null}
                            </li>
                            );
                        })}
                    </ol>
                ) : content ? (
                    <div className={cn("py-1 pr-2 text-ui leading-relaxed text-muted-foreground", agentIndent(true))}>
                        {/* The caret stands right after the last word, inside the block it is written in. */}
                        {renderContent
                            ? renderContent(content)
                            : <div className="whitespace-pre-wrap">{content}{isStreaming ? <span aria-hidden data-yunui="thinking-caret" className="streaming-cursor ml-0.5 inline-block h-3 w-[3px] translate-y-0.5 rounded-sm bg-foreground motion-reduce:animate-none" /> : null}</div>}
                    </div>
                ) : isStreaming ? (
                    <p className={cn("m-0 py-1 text-xs text-muted-foreground", agentIndent(true))}>{copy.inProgress}</p>
                ) : null}
            </AgentDisclosure>
        </section>
    );
}

export default ThinkingBlock;
