"use client";

import { memo, useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Maximize, Minus, Plus } from "lucide-react";
import { stateMark, type AgentRowState } from "../ai/agent-row";
import { cn } from "../lib/cn";
import { useClientWidth } from "../lib/hooks";
import { mergeLabels } from "../lib/merge-labels";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { sameNode } from "../lib/unchanged";
import { NavStateIndicator } from "../patterns/nav-state-indicator";
import { IconAction } from "../primitives/parts";
import { layoutWorkflow, type WorkflowPoint } from "./layout";

export type WorkflowStatus = AgentRowState;

export interface WorkflowStep {
    id: string;
    title: string;
    /** What sort of step it is, such as "Trigger" or "Condition". */
    kind?: string;
    description?: string;
    /** A glyph in front of the title while the step has no status. */
    icon?: ReactNode;
    /** Anything under the words: the host's own fields, figures or buttons. */
    body?: ReactNode;
    status?: WorkflowStatus;
    /** The status in words, in place of the default. */
    statusLabel?: string;
    x?: number;
    y?: number;
}

export interface WorkflowLink {
    from: string;
    to: string;
    /** Written on the line, such as "Yes" or "Over 100". */
    label?: string;
}

export interface WorkflowLabels {
    /** The canvas's name. */
    canvas: string;
    /** The name of the list a screen reader reads in place of the drawing. */
    steps: string;
    zoomIn: string;
    zoomOut: string;
    fit: string;
    /** How to work the canvas, read after its name. */
    help: string;
    /** The same for an editable one. */
    editHelp: string;
    stepOf: (at: number, count: number) => string;
    next: string;
    end: string;
    empty: string;
    /** Shown the first time one finger moves over a canvas that leaves it to the page. */
    touchHint: string;
    status: Record<WorkflowStatus, string>;
}

const LABELS: WorkflowLabels = {
    canvas: "Workflow",
    steps: "Workflow steps",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fit: "Fit to view",
    help: "Arrow keys move between steps. Enter selects. Plus and minus zoom, 0 fits.",
    editHelp: "Arrow keys move between steps. Shift and an arrow key moves the step. Enter selects. Plus and minus zoom, 0 fits.",
    stepOf: (at, count) => `Step ${at} of ${count}`,
    next: "Next",
    end: "Last step",
    empty: "No steps yet",
    touchHint: "Two fingers move and zoom. Tap the canvas to use one.",
    status: { pending: "Queued", running: "Running", done: "Done", warning: "Warning", failed: "Failed", waiting: "Waiting", paused: "Paused", cancelled: "Stopped" },
};

export interface WorkflowCanvasProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
    steps: readonly WorkflowStep[];
    links: readonly WorkflowLink[];
    /** Places by step id. A step with none here and no `x`/`y` of its own is placed by `layoutWorkflow`. */
    positions?: Readonly<Record<string, WorkflowPoint>>;
    /** Steps can be moved, by dragging and with Shift and the arrows. */
    editable?: boolean;
    /** A step was moved: told once, when it is let go. */
    onMove?: (id: string, position: WorkflowPoint) => void;
    selected?: string | null;
    defaultSelected?: string | null;
    onSelect?: (id: string | null) => void;
    /** A card's width. @defaultValue 208, and 168 on a canvas narrower than 480px */
    stepWidth?: number;
    /**
     * What a plain wheel does. `page` leaves it to the page, and Ctrl or Cmd with the wheel (or a pinch) zooms;
     * `zoom` zooms with the wheel alone, for a canvas that fills its window. @defaultValue "page"
     */
    wheel?: "page" | "zoom";
    /** @defaultValue 420 */
    height?: number | string;
    labels?: Partial<Omit<WorkflowLabels, "status">> & { status?: Partial<WorkflowLabels["status"]> };
}

const MIN = 0.2;
const MAX = 2;
const DOTS = 20;
const HEIGHT = 72;
const READABLE = 0.7;
const GAP_X = 16;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const URGENT: Partial<Record<WorkflowStatus, true>> = { failed: true, waiting: true, warning: true };
const INTERACTIVE = "button, a, input, textarea, select, label, [contenteditable]:not([contenteditable=false]), [role=button], [role=slider], [role=switch], [data-nodrag]";

/** A curve from the foot of one card to the head of another, with its arrow. A step that is not below is gone round. */
function route(x1: number, y1: number, x2: number, y2: number, side: number) {
    const arrow = `M${x2 - 4} ${y2 - 5}L${x2} ${y2}L${x2 + 4} ${y2 - 5}`;
    if (y2 - y1 > 12) {
        const bend = Math.max((y2 - y1) * 0.5, 16);
        return { d: `M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y2 - bend} ${x2} ${y2}${arrow}`, x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
    }
    return { d: `M${x1} ${y1}C${x1} ${y1 + 48} ${side} ${y1 + 48} ${side} ${(y1 + y2) / 2}S${x2} ${y2 - 48} ${x2} ${y2}${arrow}`, x: side, y: (y1 + y2) / 2 };
}

interface CardProps {
    step: WorkflowStep;
    width: number;
    selected: boolean;
    current: boolean;
    editable: boolean;
    status: string | undefined;
    linked: string;
    keep: (id: string, node: HTMLDivElement | null) => void;
}

const Step = memo(function Step({ step, width, selected, current, editable, status, linked, keep }: CardProps) {
    const running = step.status === "running";
    const quiet = step.status === "done" || running;
    return (
        <div
            ref={(node) => keep(step.id, node)}
            data-step={step.id}
            data-status={step.status}
            role="button"
            aria-pressed={selected}
            aria-label={[step.kind, step.title, status, linked].filter(Boolean).join(", ")}
            aria-keyshortcuts={editable ? "Shift+ArrowUp Shift+ArrowDown Shift+ArrowLeft Shift+ArrowRight" : undefined}
            tabIndex={current ? 0 : -1}
            className={cn("absolute left-0 top-0 rounded-2xl border bg-card text-start focus-ring", selected ? "border-edge bg-popover shadow-raised" : "border-border", editable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer")}
            style={{ width }}
        >
            {/* the rows' own line: inside the card, clear on every side, level with the title */}
            <NavStateIndicator active={selected || running} running={running} style={{ top: step.kind ? 36 : 20, left: "auto", insetInlineStart: "var(--line-x)" }} />
            <div className={cn("flex min-w-0 items-start gap-2 px-(--row-x) pt-2.5", step.body != null ? "pb-1.5" : "pb-2.5")}>
                {step.status || step.icon ? <span aria-hidden className="flex h-5 w-3.5 shrink-0 items-center justify-center text-muted-foreground">{step.status ? stateMark(step.status) : step.icon}</span> : null}
                <div className="min-w-0 flex-1">
                    {step.kind ? <div title={step.kind} className="truncate text-2xs leading-4 text-muted-foreground">{step.kind}</div> : null}
                    <div title={step.title} className="line-clamp-2 break-words text-ui font-medium leading-5 text-foreground">{step.title}</div>
                    {step.description ? <div title={step.description} className="line-clamp-2 break-words text-xs text-muted-foreground">{step.description}</div> : null}
                    {status && !quiet ? <div className={cn("mt-1 truncate text-xs", URGENT[step.status!] ? "text-soft" : "text-muted-foreground")}>{status}</div> : null}
                </div>
            </div>
            {/* no line over it: space parts it from the words, and it starts where the title does */}
            {step.body != null ? <div className={cn("min-w-0 cursor-auto pb-2.5 pe-(--row-x) text-xs text-foreground", step.status || step.icon ? "ps-[calc(var(--row-x)+1.375rem)]" : "ps-(--row-x)")}>{step.body}</div> : null}
        </div>
    );
}, (a, b) => a.width === b.width && a.selected === b.selected && a.current === b.current && a.editable === b.editable && a.status === b.status && a.linked === b.linked && a.keep === b.keep && sameNode(a.step, b.step));

/** Everything the pointer changes, kept outside React: places, sizes and the view, written straight to the DOM. */
interface Scene {
    at: Map<string, WorkflowPoint>;
    moved: Map<string, WorkflowPoint>;
    heights: Map<string, number>;
    cards: Map<string, HTMLDivElement>;
    paths: (SVGPathElement | null)[];
    tags: (HTMLSpanElement | null)[];
    view: { x: number; y: number; k: number };
    /** The person has panned or zoomed: a change of size no longer refits. */
    touched: boolean;
    width: number;
    links: readonly WorkflowLink[];
    out: Map<string, number[]>;
    near: Map<string, number[]>;
}

/**
 * Steps as cards on a dotted canvas, joined by lines, a step leading to one or several others. Drag to move a step or
 * the canvas; pinch, Ctrl and the wheel, or the buttons to zoom. Dragging writes to the DOM and draws nothing in React.
 */
export function WorkflowCanvas({ steps, links, positions, editable = false, onMove, selected, defaultSelected = null, onSelect, stepWidth: givenWidth, wheel = "page", height = 420, labels, className, style, ...props }: WorkflowCanvasProps) {
    const text = { ...mergeLabels(LABELS, labels as Partial<WorkflowLabels>), status: mergeLabels(LABELS.status, labels?.status) };
    const [own, setOwn] = useState<string | null>(defaultSelected);
    const chosen = selected !== undefined ? selected : own;
    const [focused, setFocused] = useState<string | null>(null);
    const current = steps.some((s) => s.id === focused) ? focused : steps.some((s) => s.id === chosen) ? chosen : steps[0]?.id;
    const helpId = useId();

    const port = useRef<HTMLDivElement>(null);
    const frameWidth = useClientWidth(port);
    const stepWidth = givenWidth ?? (frameWidth > 0 && frameWidth < 480 ? 168 : 208);
    // A canvas that only shows leaves one finger to the page until it is tapped; one that is edited takes it.
    const [engaged, setEngaged] = useState(false);
    // where the hint stands: beside the finger, so it is in sight however much of a tall canvas is
    const [hint, setHint] = useState<number | "off" | "seen">("off");
    useEffect(() => {
        if (typeof hint !== "number") return;
        const timer = setTimeout(() => setHint("seen"), 4000);
        return () => clearTimeout(timer);
    }, [hint]);
    useEffect(() => {
        if (!engaged) return;
        const away = (event: Event) => { if (!event.composedPath().includes(port.current!.parentElement!)) setEngaged(false); };
        document.addEventListener("pointerdown", away, true);
        return () => document.removeEventListener("pointerdown", away, true);
    }, [engaged]);
    const taken = engaged || editable;
    const world = useRef<HTMLDivElement>(null);
    const dots = useRef<HTMLDivElement>(null);
    const percent = useRef<HTMLSpanElement>(null);
    const sceneRef = useRef<Scene | null>(null);
    const scene: Scene = (sceneRef.current ??= { at: new Map(), moved: new Map(), heights: new Map(), cards: new Map(), paths: [], tags: [], view: { x: 0, y: 0, k: 1 }, touched: false, width: stepWidth, links, out: new Map(), near: new Map() });
    scene.width = stepWidth;
    if (scene.links !== links || !scene.out.size) {
        scene.links = links;
        scene.out = new Map();
        scene.near = new Map();
        links.forEach((link, i) => {
            const push = (map: Map<string, number[]>, key: string) => { const list = map.get(key); if (list) list.push(i); else map.set(key, [i]); };
            push(scene.out, link.from);
            push(scene.near, link.from);
            if (link.to !== link.from) push(scene.near, link.to);
        });
    }

    // Kept for the event listeners, which are set once.
    const latest = useRef({ steps, onMove, editable, wheel, touch: taken, select: (_: string | null) => {} });
    latest.current = { steps, onMove, editable, wheel, touch: taken, select: (id) => { if (selected === undefined) setOwn(id); onSelect?.(id); } };

    const [api] = useState(() => {
        const s = () => sceneRef.current!;
        const tall = (id: string) => s().heights.get(id) || HEIGHT;
        const drawLink = (i: number) => {
            const scene = s();
            const link = scene.links[i];
            const from = link && scene.at.get(link.from);
            const to = link && scene.at.get(link.to);
            const path = scene.paths[i];
            if (!path) return;
            if (!from || !to) { path.setAttribute("d", ""); if (scene.tags[i]) scene.tags[i]!.style.display = "none"; return; }
            // The ways out of a step leave side by side, in the order their targets stand, so they do not cross.
            const out = scene.out.get(link.from)!;
            const mine = to.x;
            let slot = 0;
            for (const other of out) {
                const x = scene.at.get(scene.links[other].to)?.x ?? 0;
                if (x < mine || (x === mine && other < i)) slot++;
            }
            const x1 = from.x + (scene.width * (slot + 1)) / (out.length + 1);
            const shape = route(x1, from.y + tall(link.from), to.x + scene.width / 2, to.y, Math.max(from.x, to.x) + scene.width + 24);
            path.setAttribute("d", shape.d);
            const tag = scene.tags[i];
            if (tag) {
                tag.style.display = "";
                tag.style.transform = `translate(${shape.x}px, ${shape.y}px) translate(-50%, -50%)`;
            }
        };
        const place = (id: string) => {
            const at = s().at.get(id);
            const card = s().cards.get(id);
            if (at && card) card.style.transform = `translate(${at.x}px, ${at.y}px)`;
        };
        const move = (id: string, to: WorkflowPoint) => {
            s().at.set(id, to);
            s().moved.set(id, to);
            place(id);
            // a step that moves can change the order in which its parents' lines leave
            const touched = new Set<number>(s().near.get(id));
            for (const i of s().near.get(id) ?? []) if (s().links[i].to === id) for (const sibling of s().out.get(s().links[i].from)!) touched.add(sibling);
            for (const i of touched) drawLink(i);
        };
        const paint = () => {
            const { x, y, k } = s().view;
            if (world.current) world.current.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
            const layer = dots.current;
            if (layer) {
                // the dots are one tiled layer that is slid, not repainted; only a zoom changes their spacing
                let gap = DOTS * k;
                while (gap < 12) gap *= 2;
                const size = `${gap}px ${gap}px`;
                if (layer.style.backgroundSize !== size) { layer.style.backgroundSize = size; layer.style.inset = `${-gap}px`; }
                layer.style.transform = `translate(${x % gap}px, ${y % gap}px)`;
            }
            const words = `${Math.round(k * 100)}%`;
            if (percent.current && percent.current.textContent !== words) percent.current.textContent = words;
        };
        const bounds = () => {
            let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
            for (const [id, at] of s().at) {
                left = Math.min(left, at.x);
                top = Math.min(top, at.y);
                right = Math.max(right, at.x + s().width);
                bottom = Math.max(bottom, at.y + tall(id));
            }
            return left < right ? { left, top, width: right - left, height: bottom - top } : null;
        };
        /**
         * The whole flow, at its own size or smaller. `readable` (the first view) does not go under 70%: a flow that
         * would need to is shown from its start, with the frame's edge in the gap between two rows.
         */
        const fit = (readable: boolean) => {
            const box = bounds();
            const el = port.current;
            if (!box || !el || !el.clientWidth) return;
            // the foot is kept clear for the buttons
            const room = { width: el.clientWidth - 24, height: el.clientHeight - 64 };
            const whole = Math.min(room.width / box.width, room.height / box.height, 1);
            const cut = readable && whole < READABLE;
            let k = cut ? clamp(room.width / box.width, READABLE, 1) : clamp(whole, MIN, 1);
            let top = Math.max(12, 12 + (room.height - box.height * k) / 2);
            if (cut) {
                // the middles of the gaps between rows, from the top of the flow
                const cards = [...s().at].map(([id, at]) => ({ from: at.y - box.top, to: at.y - box.top + tall(id) })).sort((a, b) => a.from - b.from);
                const gaps: number[] = [];
                let reached = 0;
                for (const card of cards) {
                    if (reached && card.from > reached) gaps.push((reached + card.from) / 2);
                    reached = Math.max(reached, card.to);
                }
                const edge = el.clientHeight - 12;
                const next = gaps.find((gap) => gap * k > edge);
                // a little smaller, when that brings one more row in
                if (next !== undefined && edge / next >= Math.max(READABLE, k * 0.85)) k = edge / next;
                const last = gaps.filter((gap) => gap * k <= edge + 0.5).pop();
                top = last === undefined ? 12 : el.clientHeight - last * k;
            }
            const wide = box.width * k > room.width + 0.5;
            const first = s().at.get(latest.current.steps[0]?.id ?? "");
            s().view = {
                k,
                // too wide to show at a readable size: the first step is what is centred
                x: wide && first ? el.clientWidth / 2 - (first.x + s().width / 2) * k : (el.clientWidth - box.width * k) / 2 - box.left * k,
                y: top - box.top * k,
            };
            paint();
        };
        const zoom = (factor: number, cx?: number, cy?: number) => {
            const el = port.current;
            if (!el) return;
            const view = s().view;
            const k = clamp(view.k * factor, MIN, MAX);
            const x = cx ?? el.clientWidth / 2;
            const y = cy ?? el.clientHeight / 2;
            s().view = { k, x: x - ((x - view.x) / view.k) * k, y: y - ((y - view.y) / view.k) * k };
            s().touched = true;
            paint();
        };
        const pan = (dx: number, dy: number) => {
            s().view.x += dx;
            s().view.y += dy;
            s().touched = true;
            paint();
        };
        /** Brings a step into sight by panning no further than needed. */
        const reveal = (id: string) => {
            const el = port.current;
            const at = s().at.get(id);
            if (!el || !at || !el.clientWidth) return;
            const { x, y, k } = s().view;
            const shift = (start: number, size: number, room: number) => (start < 16 ? 16 - start : start + size > room - 16 ? Math.max(16 - start, room - 16 - start - size) : 0);
            const dx = shift(x + at.x * k, s().width * k, el.clientWidth);
            const dy = shift(y + at.y * k, tall(id) * k, el.clientHeight);
            if (dx || dy) pan(dx, dy);
        };
        const keep = (id: string, node: HTMLDivElement | null) => {
            if (node) s().cards.set(id, node);
            else s().cards.delete(id);
        };
        return { tall, drawLink, place, move, paint, fit, zoom, pan, reveal, keep };
    });

    // Places: the host's, else where the person left it, else the automatic layout with the heights as measured.
    const lay = () => {
        for (const [id, card] of scene.cards) scene.heights.set(id, card.offsetHeight);
        const given = (step: WorkflowStep) => positions?.[step.id] ?? (step.x !== undefined && step.y !== undefined ? { x: step.x, y: step.y } : undefined);
        const auto = steps.some((step) => !given(step)) ? layoutWorkflow(steps, links, { width: stepWidth, height: HEIGHT, heights: scene.heights, gapX: GAP_X }) : null;
        scene.at = new Map(steps.map((step) => [step.id, scene.moved.get(step.id) ?? given(step) ?? auto!.get(step.id) ?? { x: 0, y: 0 }]));
        for (const step of steps) api.place(step.id);
        for (let i = 0; i < links.length; i++) api.drawLink(i);
    };
    // New places from the host replace what was dragged.
    const held = useRef(positions);
    useIsomorphicLayoutEffect(() => {
        if (held.current !== positions) { held.current = positions; scene.moved.clear(); }
        lay();
        if (scene.touched) api.paint();
        else api.fit(true);
    }, [steps, links, positions, stepWidth]); // eslint-disable-line react-hooks/exhaustive-deps

    const relay = useRef(lay);
    relay.current = lay;

    // A card that grows (an opened section, a font that arrived) moves the rows under it; a canvas that changes size
    // refits until the person has taken over the view.
    useEffect(() => {
        const el = port.current;
        if (!el || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(() => {
            let grown = false;
            for (const [id, card] of scene.cards) if (card.offsetHeight !== scene.heights.get(id)) grown = true;
            if (grown) relay.current();
            if (!scene.touched) api.fit(true);
        });
        observer.observe(el);
        for (const card of scene.cards.values()) observer.observe(card);
        return () => observer.disconnect();
    }, [api, scene, steps]);

    useEffect(() => {
        const el = port.current;
        if (!el) return;
        const scene = sceneRef.current!;
        const pointers = new Map<number, { x: number; y: number }>();
        let drag: { id: string; from: WorkflowPoint; x: number; y: number } | null = null;
        let start: { x: number; y: number; step: string | null; card: boolean } | null = null;
        let moving = false;
        let dragged = false;
        let frame = 0;
        let next: (() => void) | null = null;
        const soon = (work: () => void) => {
            next = work;
            frame ||= requestAnimationFrame(() => { frame = 0; next?.(); next = null; });
        };
        const flush = () => { if (frame) cancelAnimationFrame(frame); frame = 0; next?.(); next = null; };
        const local = (x: number, y: number) => { const box = el.getBoundingClientRect(); return { x: x - box.left - el.clientLeft, y: y - box.top - el.clientTop }; };
        const layer = (on: boolean) => { if (world.current) world.current.style.willChange = on ? "transform" : ""; };

        const tell = (y: number) => {
            const top = clamp(local(0, y).y - 72, 8, Math.max(8, el.clientHeight - 72));
            setHint((h) => (h === "off" ? top : h));
        };
        const down = (event: PointerEvent) => {
            if (event.button > 1) return;
            const target = event.target as Element;
            if (target.closest("[data-canvas-tools]")) return;
            pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            dragged = false;
            const card = target.closest<HTMLElement>("[data-step]");
            const field = card && target.closest(INTERACTIVE) !== card && card.contains(target.closest(INTERACTIVE));
            if (pointers.size > 1) { drag = null; start = null; return; }
            if (field) { start = null; return; }
            const id = card?.dataset.step ?? null;
            start = { x: event.clientX, y: event.clientY, step: id, card: Boolean(card) };
            drag = id && latest.current.editable && event.button === 0 ? { id, from: { ...scene.at.get(id)! }, x: event.clientX, y: event.clientY } : null;
        };
        const move = (event: PointerEvent) => {
            const before = pointers.get(event.pointerId);
            if (!before) return;
            const now = { x: event.clientX, y: event.clientY };
            if (pointers.size > 1) { pointers.set(event.pointerId, now); return; }
            pointers.set(event.pointerId, now);
            if (!start && !moving) return;
            if (!moving) {
                if (Math.hypot(now.x - start!.x, now.y - start!.y) < 4) return;
                if (event.pointerType === "touch" && !latest.current.touch) { start = null; drag = null; dragged = true; tell(event.clientY); return; }
                moving = true;
                dragged = true;
                el.setPointerCapture?.(event.pointerId);
                el.dataset.moving = drag ? "step" : "canvas";
                if (drag) scene.cards.get(drag.id)?.style.setProperty("z-index", "1");
                else layer(true);
            }
            event.preventDefault();
            if (drag) {
                const held = drag;
                soon(() => api.move(held.id, { x: Math.round(held.from.x + (now.x - held.x) / scene.view.k), y: Math.round(held.from.y + (now.y - held.y) / scene.view.k) }));
            } else {
                // from the last frame drawn, not the last event: events that share a frame add up
                const from = start ?? { x: before.x, y: before.y };
                soon(() => { api.pan(now.x - from.x, now.y - from.y); if (start) { start.x = now.x; start.y = now.y; } });
            }
        };
        const up = (event: PointerEvent) => {
            if (!pointers.delete(event.pointerId)) return;
            // the page took the finger to scroll
            if (event.type === "pointercancel" && event.pointerType === "touch" && !latest.current.touch) tell(event.clientY);
            flush();
            if (pointers.size) { start = null; drag = null; return; }
            if (drag && moving) {
                const to = scene.at.get(drag.id)!;
                scene.cards.get(drag.id)?.style.removeProperty("z-index");
                latest.current.onMove?.(drag.id, to);
            }
            // a press that did not travel chooses the step, or clears the choice on empty canvas
            if (!moving && start && event.type === "pointerup" && event.button === 0) {
                if (start.step) {
                    latest.current.select(start.step);
                    setFocused(start.step);
                    scene.cards.get(start.step)?.focus({ preventScroll: true });
                } else latest.current.select(null);
                if (event.pointerType === "touch") { setEngaged(true); setHint((h) => (h === "off" ? h : "seen")); }
            }
            drag = null;
            start = null;
            moving = false;
            delete el.dataset.moving;
            layer(false);
        };
        // Two fingers pan by their middle and zoom by their spread.
        let pair: { x: number; y: number; d: number } | null = null;
        let fingers = 0;
        const touched = (event: TouchEvent) => {
            fingers = event.touches.length;
            if (event.touches.length !== 2) { pair = null; return; }
            event.preventDefault();
            const [a, b] = [event.touches[0], event.touches[1]];
            const now = { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) };
            if (pair && event.type === "touchmove") {
                const at = local(now.x, now.y);
                api.pan(now.x - pair.x, now.y - pair.y);
                if (pair.d > 0) api.zoom(now.d / pair.d, at.x, at.y);
                dragged = true;
            }
            pair = now;
        };
        // What was dragged is not also clicked.
        const click = (event: Event) => { if (dragged) { event.stopPropagation(); event.preventDefault(); dragged = false; } };
        const wheeled = (event: WheelEvent) => {
            const zooming = event.ctrlKey || event.metaKey || latest.current.wheel === "zoom";
            if (!zooming) {
                // the page keeps its wheel; a sideways swipe pans
                if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
                event.preventDefault();
                api.pan(-event.deltaX, -event.deltaY);
                return;
            }
            event.preventDefault();
            const at = local(event.clientX, event.clientY);
            const unit = event.deltaMode === 1 ? 16 : 1;
            api.zoom(Math.exp(clamp(-event.deltaY * unit, -60, 60) * 0.01), at.x, at.y);
        };
        // Safari's trackpad pinch is a gesture, not a wheel. On a touch screen the pointers already do it.
        let scale = 1;
        const gesture = (event: Event) => {
            const e = event as Event & { scale: number; clientX: number; clientY: number };
            e.preventDefault();
            if (event.type === "gesturestart") scale = 1;
            else if (!pointers.size && !fingers) {
                const at = local(e.clientX, e.clientY);
                api.zoom(e.scale / scale, at.x, at.y);
                scale = e.scale;
            }
        };
        el.addEventListener("pointerdown", down);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);
        el.addEventListener("click", click, true);
        const touches = ["touchstart", "touchmove", "touchend", "touchcancel"] as const;
        for (const type of touches) el.addEventListener(type, touched, { passive: false });
        el.addEventListener("wheel", wheeled, { passive: false });
        el.addEventListener("gesturestart", gesture);
        el.addEventListener("gesturechange", gesture);
        return () => {
            if (frame) cancelAnimationFrame(frame);
            el.removeEventListener("pointerdown", down);
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerup", up);
            el.removeEventListener("pointercancel", up);
            el.removeEventListener("click", click, true);
            for (const type of touches) el.removeEventListener(type, touched);
            el.removeEventListener("wheel", wheeled);
            el.removeEventListener("gesturestart", gesture);
            el.removeEventListener("gesturechange", gesture);
        };
    }, [api]);

    const focusStep = (id: string) => {
        setFocused(id);
        scene.cards.get(id)?.focus({ preventScroll: true });
        api.reveal(id);
    };

    /** Along the lines: down to what a step leads to, up to what leads to it, sideways to the others at its level. */
    const neighbour = (id: string, key: string) => {
        const x = (other: string) => scene.at.get(other)?.x ?? 0;
        const mine = scene.at.get(id);
        if (!mine) return undefined;
        const nearest = (list: string[]) => list.sort((a, b) => Math.abs(x(a) - mine.x) - Math.abs(x(b) - mine.x))[0];
        if (key === "ArrowDown") return nearest(links.filter((l) => l.from === id).map((l) => l.to));
        if (key === "ArrowUp") return nearest(links.filter((l) => l.to === id).map((l) => l.from));
        const left = key === "ArrowLeft";
        const parents = new Set(links.filter((l) => l.to === id).map((l) => l.from));
        const beside = (other: string) => other !== id && (left ? x(other) < mine.x : x(other) > mine.x);
        const siblings = links.filter((l) => parents.has(l.from)).map((l) => l.to).filter(beside);
        const row = siblings.length ? siblings : steps.map((s) => s.id).filter((other) => beside(other) && Math.abs(scene.at.get(other)!.y - mine.y) < api.tall(id));
        return nearest(row);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        props.onKeyDown?.(event);
        const target = event.target as HTMLElement;
        const id = target.dataset.step;
        // keys typed into a card's own fields are theirs
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || (!id && target !== port.current)) return;
        if (event.key === "+" || event.key === "=") api.zoom(1.2);
        else if (event.key === "-") api.zoom(1 / 1.2);
        else if (event.key === "0") { scene.touched = false; api.fit(false); }
        else if (!id) {
            if (!event.key.startsWith("Arrow")) return;
            api.pan(event.key === "ArrowLeft" ? 40 : event.key === "ArrowRight" ? -40 : 0, event.key === "ArrowUp" ? 40 : event.key === "ArrowDown" ? -40 : 0);
        } else if (event.key === "Enter" || event.key === " ") latest.current.select(chosen === id ? null : id);
        else if (event.key === "Escape") { if (chosen === null) return; latest.current.select(null); }
        else if (event.key === "Home") focusStep(steps[0].id);
        else if (event.key === "End") focusStep(steps[steps.length - 1].id);
        else if (event.key.startsWith("Arrow")) {
            if (event.shiftKey) {
                if (!editable) return;
                const at = scene.at.get(id)!;
                const to = { x: at.x + (event.key === "ArrowLeft" ? -DOTS : event.key === "ArrowRight" ? DOTS : 0), y: at.y + (event.key === "ArrowUp" ? -DOTS : event.key === "ArrowDown" ? DOTS : 0) };
                api.move(id, to);
                api.reveal(id);
                onMove?.(id, to);
            } else {
                const to = neighbour(id, event.key);
                if (to !== undefined) focusStep(to);
            }
        } else return;
        event.preventDefault();
    };

    const names = new Map(steps.map((s) => [s.id, s.title]));
    const after = (id: string) => (scene.out.get(id) ?? []).map((i) => links[i]).filter((l) => names.has(l.to)).map((l) => (l.label ? `${l.label}: ${names.get(l.to)}` : names.get(l.to)!));
    const statusOf = (step: WorkflowStep) => (step.status ? (step.statusLabel ?? text.status[step.status]) : undefined);
    const lit = (link: WorkflowLink) => chosen !== null && (link.from === chosen || link.to === chosen);
    const button = (label: string, glyph: ReactNode, run: (event: MouseEvent) => void) => <IconAction size="md" label={label} className="hit-area" onClick={run}>{glyph}</IconAction>;

    return (
        <div data-yunui="workflow-canvas" {...props} onKeyDown={onKeyDown} className={cn("relative min-w-0 overflow-clip rounded-2xl border border-border bg-background", className)} style={{ height, ...style }}>
            <div
                ref={port}
                role="group"
                aria-label={text.canvas}
                data-engaged={taken || undefined}
                style={{ touchAction: taken ? "none" : "pan-x pan-y" }}
                aria-describedby={helpId}
                tabIndex={steps.length ? -1 : undefined}
                // clip, not hidden: focusing a card outside the frame must not scroll it behind our back
                className="absolute inset-0 cursor-grab select-none overflow-clip rounded-[inherit] data-[moving]:cursor-grabbing focus-ring-inset"
            >
                <div ref={dots} aria-hidden className="pointer-events-none absolute -inset-5 bg-[radial-gradient(circle,var(--border-default)_1.2px,transparent_1.7px)] bg-[length:20px_20px]" />
                <div ref={world} className="absolute left-0 top-0 origin-top-left">
                    <svg aria-hidden className="pointer-events-none absolute left-0 top-0 size-px overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        {links.map((link, i) => (
                            <path key={`${link.from} ${link.to} ${i}`} ref={(node) => { scene.paths[i] = node; }} data-lit={lit(link) || undefined} className={lit(link) ? "stroke-muted-foreground" : "stroke-(--border-strong)"} strokeWidth="1.5" />
                        ))}
                    </svg>
                    {links.map((link, i) => link.label ? (
                        <span key={`${link.from} ${link.to} ${i}`} ref={(node) => { scene.tags[i] = node; }} aria-hidden title={link.label} className={cn("pointer-events-none absolute left-0 top-0 z-[1] max-w-36 truncate rounded-full border bg-popover px-2 py-0.5 text-2xs font-medium", lit(link) ? "border-edge text-foreground" : "border-border text-soft")}>{link.label}</span>
                    ) : ((scene.tags[i] = null), null))}
                    {steps.map((step) => (
                        <Step key={step.id} step={step} width={stepWidth} selected={chosen === step.id} current={current === step.id} editable={editable} status={statusOf(step)} linked={after(step.id).length ? `${text.next}: ${after(step.id).join(", ")}` : text.end} keep={api.keep} />
                    ))}
                </div>
            </div>
            {steps.length === 0 ? <p className="pointer-events-none absolute inset-0 m-0 flex items-center justify-center text-ui text-muted-foreground">{text.empty}</p> : (
                <div data-canvas-tools className="absolute bottom-3 end-3 flex items-center gap-0.5 rounded-full border border-border bg-popover p-0.5 shadow-raised">
                    {button(text.zoomOut, <Minus aria-hidden />, () => api.zoom(1 / 1.25))}
                    <span ref={percent} aria-hidden className="w-10 text-center text-2xs tabular-nums text-muted-foreground">100%</span>
                    {button(text.zoomIn, <Plus aria-hidden />, () => api.zoom(1.25))}
                    {button(text.fit, <Maximize aria-hidden />, () => { scene.touched = false; api.fit(false); })}
                </div>
            )}
            {typeof hint === "number" ? <p role="status" style={{ top: hint }} className="pointer-events-none absolute inset-x-3 z-[2] mx-auto my-0 w-fit max-w-[calc(100%-1.5rem)] rounded-full border border-border bg-popover px-3 py-1.5 text-center text-xs text-soft shadow-raised">{text.touchHint}</p> : null}
            <p id={helpId} className="sr-only">{editable ? text.editHelp : text.help}</p>
            <ol className="sr-only" aria-label={text.steps}>
                {steps.map((step, i) => (
                    <li key={step.id}>
                        {[text.stepOf(i + 1, steps.length), step.kind, step.title, statusOf(step), step.description, after(step.id).length ? `${text.next}: ${after(step.id).join(", ")}` : text.end].filter(Boolean).join(". ")}
                    </li>
                ))}
            </ol>
        </div>
    );
}
