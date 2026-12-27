"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { useClientWidth } from "../lib/hooks";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { SplitHandle } from "../lib/split-handle";
import { Segmented } from "../primitives/segmented";

/** The room a handle takes between two panes. */
const HANDLE = 12;

export interface SplitPaneProps {
    /** Names the pane in `sizes`, and `active`. */
    id: string;
    /** Its name: said with its handle, and written on the switch where panes are shown one at a time. */
    label: string;
    /**
     * How large it starts, in px or as a percentage of the whole. A pane without one takes what is left; when all have
     * one, the last takes what is left.
     */
    defaultSize?: number | `${number}%`;
    /** @defaultValue 120 */
    min?: number;
    max?: number;
    /** It can be shut towards its side: dragged past half its smallest size, or Enter on its handle. */
    collapsible?: boolean;
    className?: string;
    children?: React.ReactNode;
}

/** One area of `SplitPanes`. It draws nothing by itself. */
export function SplitPane(_: SplitPaneProps) {
    return null;
}

export interface SplitPanesProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onChange"> {
    /** Two or three `SplitPane`. */
    children: React.ReactNode;
    /** `horizontal`: side by side. `vertical`: one above the other, in a box of a given height. */
    orientation?: "horizontal" | "vertical";
    /** Sizes in px by pane id; 0 is shut. Keep what `onSizesChange` gives and they come back. */
    sizes?: Record<string, number>;
    defaultSizes?: Record<string, number>;
    onSizesChange?: (sizes: Record<string, number>) => void;
    /** Narrower than this, side by side panes are shown one at a time under a switch. 0 never. @defaultValue 560 */
    stackBelow?: number;
    /** The pane shown where they are shown one at a time. */
    active?: string;
    defaultActive?: string;
    onActiveChange?: (id: string) => void;
    /** @defaultValue resize: "Resize {name}", view: "Pane" */
    labels?: { resize?: (name: string) => string; view?: string };
}

/**
 * Two or three areas with a handle between them: the short line, which waits faint and comes to where it is pointed at.
 * Arrows move it, Home and End take it to its ends, a double press puts it back, Enter shuts a pane that may be shut.
 * The host keeps the sizes. On a phone the panes are shown one at a time.
 */
export function SplitPanes({ children, orientation = "horizontal", sizes, defaultSizes, onSizesChange, stackBelow = 560, active, defaultActive, onActiveChange, labels, className, ...props }: SplitPanesProps) {
    const panes = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<SplitPaneProps>[];
    const all = panes.map((pane) => pane.props);
    const flexAt = (() => {
        const at = all.findIndex((p) => p.defaultSize === undefined);
        return at < 0 ? all.length - 1 : at;
    })();
    const across = orientation === "horizontal";

    const [own, setOwn] = React.useState(defaultSizes ?? {});
    const held = sizes ?? own;
    const [shown, setShown] = React.useState(defaultActive);
    const front = active ?? shown ?? all[0]?.id;

    const box = React.useRef<HTMLDivElement>(null);
    const width = useClientWidth(box);
    const [height, setHeight] = React.useState(0);
    useIsomorphicLayoutEffect(() => {
        const node = box.current;
        if (across || !node) return;
        const measure = () => setHeight(node.clientHeight);
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return () => observer.disconnect();
    }, [across]);
    const total = across ? width : height;
    const oneAtATime = across && stackBelow > 0 && width > 0 && width < stackBelow;

    const nodes = React.useRef(new Map<string, HTMLDivElement>());
    /** The size a pane asks for, in px, before the room is shared out; undefined until a percentage can be worked out. */
    const asked = (pane: SplitPaneProps, i: number): number | undefined => {
        const size = held[pane.id] ?? pane.defaultSize ?? (i === flexAt ? undefined : "50%");
        if (typeof size !== "string") return size;
        return total ? Math.round((parseFloat(size) / 100) * total) : undefined;
    };
    const least = (pane: SplitPaneProps) => pane.min ?? 120;
    const room = total - HANDLE * (all.length - 1);
    /** What the panes that are set come to, so that the one that takes the rest keeps its smallest size. */
    const px: (number | undefined)[] = all.map((pane, i) => {
        if (i === flexAt) return undefined;
        const want = asked(pane, i);
        if (want === undefined || want === 0 || !total) return want;
        const others = all.reduce((sum, other, k) => (k === i || k === flexAt ? sum : sum + (asked(other, k) === 0 ? 0 : least(other))), 0);
        return Math.max(least(pane), Math.min(want, pane.max ?? Infinity, room - others - least(all[flexAt])));
    });
    const most = (i: number) => {
        // not measured yet: nothing to hold it to but its own
        if (!total) return all[i].max ?? 4000;
        const others = px.reduce<number>((sum, size, k) => (k === i ? sum : sum + (size ?? 0)), 0);
        return Math.max(least(all[i]), Math.min(all[i].max ?? Infinity, room - others - least(all[flexAt])) || least(all[i]));
    };

    /** `glide`: a jump (a key, a double press) is shown as a motion; a hand is followed at once. */
    const write = (id: string, size: number, glide = false) => {
        const node = nodes.current.get(id);
        if (!node) return;
        node.toggleAttribute("data-glide", glide);
        node.style.flexBasis = `${size}px`;
        node.toggleAttribute("data-shut", size === 0);
    };
    const commit = (id: string, size: number) => {
        // one already written while it was held has nowhere to glide from
        write(id, size, held[id] !== size);
        const next = { ...held, [id]: size };
        setOwn(next);
        onSizesChange?.(next);
    };
    const reset = (id: string) => {
        nodes.current.get(id)?.toggleAttribute("data-glide", true);
        const next = { ...held };
        delete next[id];
        setOwn(next);
        onSizesChange?.(next);
    };

    const base = React.useId();
    const drawn: React.ReactNode[] = [];
    all.forEach((pane, i) => {
        if (i > 0 && !oneAtATime) {
            // a handle sets the pane that has a size: the one before it, or the one after
            const at = i - 1 < flexAt ? i - 1 : i;
            const set = all[at];
            const want = px[at];
            drawn.push(
                <SplitHandle
                    key={`handle-${pane.id}`}
                    axis={across ? "x" : "y"}
                    label={labels?.resize?.(set.label) ?? `Resize ${set.label}`}
                    value={want ?? 0}
                    min={least(set)}
                    max={most(at)}
                    grow={at < i ? 1 : -1}
                    rest={typeof set.defaultSize === "number" ? set.defaultSize : typeof set.defaultSize === "string" && total ? Math.round((parseFloat(set.defaultSize) / 100) * total) : undefined}
                    collapsible={set.collapsible}
                    controls={`${base}-${set.id}`}
                    onLive={(size) => write(set.id, size)}
                    onCommit={(size) => commit(set.id, size)}
                    onReset={() => reset(set.id)}
                    style={across ? { width: HANDLE } : { height: HANDLE }}
                />,
            );
        }
        const size = px[i];
        const percent = size === undefined && i !== flexAt && typeof pane.defaultSize === "string" ? pane.defaultSize : undefined;
        const shut = !oneAtATime && size === 0;
        drawn.push(
            <div
                key={pane.id}
                id={`${base}-${pane.id}`}
                ref={(node) => { if (node) nodes.current.set(pane.id, node); else nodes.current.delete(pane.id); }}
                data-yunui="split-pane"
                data-shut={shut ? "" : undefined}
                hidden={oneAtATime && front !== pane.id}
                className={cn("min-h-0 min-w-0 overflow-auto data-shut:invisible data-shut:overflow-hidden motion-safe:data-glide:transition-[flex-basis,visibility] motion-safe:data-glide:duration-(--dur-base) motion-safe:data-glide:ease-(--ease-standard)", pane.className)}
                style={oneAtATime || i === flexAt ? { flex: "1 1 0" } : { flex: `0 1 ${percent ?? `${size ?? 0}px`}` }}
            >
                {pane.children}
            </div>,
        );
    });

    return (
        <div ref={box} data-yunui="split-panes" data-orientation={orientation} className={cn("flex h-full min-h-0 w-full min-w-0 flex-col", className)} {...props}>
            {oneAtATime && (
                <Segmented
                    aria-label={labels?.view ?? "Pane"}
                    value={front}
                    onChange={(id) => { setShown(id); onActiveChange?.(id); }}
                    options={all.map((p) => ({ value: p.id, label: p.label }))}
                    fillOnPhone
                    className="mb-2 shrink-0 self-center"
                />
            )}
            <div className={cn("flex min-h-0 min-w-0 flex-1", across ? "flex-row" : "flex-col")}>{drawn}</div>
        </div>
    );
}
