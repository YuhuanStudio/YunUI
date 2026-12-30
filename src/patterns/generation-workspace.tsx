"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { SplitHandle } from "../lib/split-handle";
import { Chevron, disclosureClass } from "../primitives/parts";

// =====================================================
// GENERATION WORKSPACE
// Controls at the start, the result beside them, what was made before under it. Where the room is narrow (its own, not
// the window's) the result comes first, the controls fold, and the main action stays at the foot of the screen. One
// tree for both, so nothing typed is lost when the width changes, and a server draws the same.
// =====================================================

export interface GenerationWorkspaceProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
    /** The fields of the job: model, prompt, sizes. */
    controls: React.ReactNode;
    /** Where the result appears, usually a `ResultStage`. */
    stage: React.ReactNode;
    /** What was made before, under the stage: a `MediaGallery`, or a list. */
    history?: React.ReactNode;
    /** Words over the history. */
    historyTitle?: React.ReactNode;
    /** Buttons beside them ("Clear"). */
    historyActions?: React.ReactNode;
    /**
     * The button that starts the job. It stands at the foot of the controls and stays in reach: stuck to the bottom of
     * the window when the controls are longer than it, and on a phone always, above the safe area.
     */
    primaryAction?: React.ReactNode;
    /** Whether the controls are unfolded where the room is narrow. Where it is wide they always show. */
    controlsOpen?: boolean;
    /** @defaultValue true */
    defaultControlsOpen?: boolean;
    onControlsOpenChange?: (open: boolean) => void;
    /** A handle between the controls and the stage, where they are side by side. */
    resizable?: boolean;
    /** Width of the controls in px, where side by side. */
    controlsWidth?: number;
    /** @defaultValue 320 */
    defaultControlsWidth?: number;
    onControlsWidthChange?: (width: number) => void;
    /** @defaultValue controls: "Settings", resize: "Resize settings" */
    labels?: { controls?: string; resize?: string };
}

const NARROWEST = 260;
const WIDEST = 480;

/** The page of a generation job: controls, the result, its history and one action that stays in reach. */
export function GenerationWorkspace({
    controls, stage, history, historyTitle, historyActions, primaryAction, controlsOpen, defaultControlsOpen = true, onControlsOpenChange,
    resizable = false, controlsWidth, defaultControlsWidth = 320, onControlsWidthChange, labels, className, ...props
}: GenerationWorkspaceProps) {
    const [ownOpen, setOwnOpen] = React.useState(defaultControlsOpen);
    const open = controlsOpen ?? ownOpen;
    const [ownWidth, setOwnWidth] = React.useState(defaultControlsWidth);
    const width = controlsWidth ?? ownWidth;
    const grid = React.useRef<HTMLDivElement>(null);
    const id = React.useId();
    const keep = (next: number) => {
        setOwnWidth(next);
        onControlsWidthChange?.(next);
    };

    return (
        <div {...props} data-yunui="generation-workspace" className={cn("@container w-full min-w-0", className)}>
            <div
                ref={grid}
                className="flex min-w-0 flex-col gap-4 @3xl:grid @3xl:grid-cols-[var(--gw-controls)_minmax(0,1fr)] @3xl:grid-rows-[auto_1fr] @3xl:gap-x-6"
                style={{ "--gw-controls": `${width}px` } as React.CSSProperties}
            >
                {/* narrow, this box is not there: the fields and the action are laid out by the page's column itself */}
                <div className="contents @3xl:relative @3xl:col-start-1 @3xl:row-span-2 @3xl:row-start-1 @3xl:flex @3xl:min-w-0 @3xl:flex-col @3xl:gap-3 @3xl:self-start">
                    <div className="min-w-0">
                        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => { setOwnOpen(!open); onControlsOpenChange?.(!open); }} className={cn(disclosureClass, "font-medium @3xl:hidden pointer-coarse:min-h-11")}>
                            <span className="min-w-0 flex-1 truncate">{labels?.controls ?? "Settings"}</span>
                            <Chevron open={open} />
                        </button>
                        <div id={id} data-yunui="generation-controls" className={cn("min-w-0 space-y-4 pt-2 @3xl:block @3xl:pt-0", !open && "hidden")}>{controls}</div>
                    </div>
                    {primaryAction != null && (
                        <div data-yunui="generation-action" className="sticky bottom-0 z-10 order-last flex flex-col gap-2 bg-(--bg-window) pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] @3xl:order-none @3xl:pb-3">
                            {primaryAction}
                        </div>
                    )}
                    {resizable && (
                        // the handle places itself: a box around it stands in the gap between the columns
                        <div className="absolute inset-y-0 -end-[18px] hidden w-3 @3xl:flex">
                            <SplitHandle
                                label={labels?.resize ?? "Resize settings"}
                                value={width}
                                min={NARROWEST}
                                max={WIDEST}
                                rest={defaultControlsWidth}
                                controls={id}
                                onLive={(size) => grid.current?.style.setProperty("--gw-controls", `${size}px`)}
                                onCommit={keep}
                                className="w-full"
                            />
                        </div>
                    )}
                </div>
                {/* first where narrow, beside the controls where wide. In the page it stays after them, as it is read */}
                <div data-yunui="generation-stage" className="order-first min-w-0 @3xl:order-none @3xl:col-start-2 @3xl:row-start-1">{stage}</div>
                {(history != null || historyTitle != null) && (
                    <div data-yunui="generation-history" className="min-w-0 @3xl:col-start-2 @3xl:row-start-2">
                        {(historyTitle != null || historyActions != null) && (
                            <div className="mb-2 flex min-h-7 flex-wrap items-center justify-between gap-2">
                                <div className="min-w-0 text-ui font-medium text-foreground">{historyTitle}</div>
                                {historyActions != null && <div className="flex items-center gap-1">{historyActions}</div>}
                            </div>
                        )}
                        {history}
                    </div>
                )}
            </div>
        </div>
    );
}
