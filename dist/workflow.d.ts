import * as React from 'react';
import { HTMLAttributes, ReactNode } from 'react';
import { A as AgentRowState } from './agent-row-CWeK0WEF.js';

/** A step's place, from the canvas's own zero. */
interface WorkflowPoint {
    x: number;
    y: number;
}
interface LayoutLink {
    from: string;
    to: string;
}
interface LayoutOptions {
    /** A card's width. */
    width?: number;
    /** A card's height, when `heights` has none for it. */
    height?: number;
    heights?: ReadonlyMap<string, number>;
    gapX?: number;
    gapY?: number;
}
/**
 * A top-down layout: a step stands below every step that leads to it, a parent is centred over its children, and a
 * step where ways meet again is centred under them. Children keep the order of the links unless another order
 * crosses fewer lines. A link that skips a row keeps room for itself in the rows it passes; a link that closes a
 * loop is left out.
 */
declare function layoutWorkflow(steps: readonly {
    id: string;
}[], links: readonly LayoutLink[], { width, height, heights, gapX, gapY }?: LayoutOptions): Map<string, WorkflowPoint>;

type WorkflowStatus = AgentRowState;
interface WorkflowStep {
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
interface WorkflowLink {
    from: string;
    to: string;
    /** Written on the line, such as "Yes" or "Over 100". */
    label?: string;
}
interface WorkflowLabels {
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
interface WorkflowCanvasProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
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
    labels?: Partial<Omit<WorkflowLabels, "status">> & {
        status?: Partial<WorkflowLabels["status"]>;
    };
}
/**
 * Steps as cards on a dotted canvas, joined by lines, a step leading to one or several others. Drag to move a step or
 * the canvas; pinch, Ctrl and the wheel, or the buttons to zoom. Dragging writes to the DOM and draws nothing in React.
 */
declare function WorkflowCanvas({ steps, links, positions, editable, onMove, selected, defaultSelected, onSelect, stepWidth: givenWidth, wheel, height, labels, className, style, ...props }: WorkflowCanvasProps): React.JSX.Element;

export { type LayoutLink, type LayoutOptions, WorkflowCanvas, type WorkflowCanvasProps, type WorkflowLabels, type WorkflowLink, type WorkflowPoint, type WorkflowStatus, type WorkflowStep, layoutWorkflow };
