"use client";

// The list of an `AgentPlan` while it is edited: fields, handles, remove and add. Fetched when editing is first wanted,
// so a plan that is only shown carries none of it. Not exported from the package.

import * as React from "react";
import { GripVertical, Plus, X } from "lucide-react";
import { cn } from "../lib/cn";
import { isComposingKey } from "../lib/composing";
import { useReorder } from "../lib/use-reorder";
import { disclosureClass, IconAction } from "../primitives/parts";
import type { AgentPlanItem, AgentPlanLabels } from "./agent-plan";

/** What the editor puts into the places of a step's row. */
export interface PlanRowSlots {
  item?: object;
  mark?: React.ReactNode;
  label?: React.ReactNode;
  end?: React.ReactNode;
}

export interface AgentPlanEditorProps {
  items: readonly AgentPlanItem[];
  onItemsChange: (items: AgentPlanItem[]) => void;
  labels?: AgentPlanLabels;
  /** Draws the list around the rows. */
  list: (rows: React.ReactNode) => React.ReactNode;
  row: (item: AgentPlanItem, index: number, slots: PlanRowSlots) => React.ReactNode;
}

export function AgentPlanEditor({ items, onItemsChange, labels, list, row }: AgentPlanEditorProps) {
  const added = React.useRef(0);
  const root = React.useRef<HTMLDivElement>(null);
  // The field (by step id) or control that takes the focus once the list is drawn again. At first, the first field.
  const focusNext = React.useRef<string | null>("[data-field]");
  React.useLayoutEffect(() => {
    const next = focusNext.current;
    if (next === null) return;
    const el = root.current?.querySelector<HTMLElement>(next);
    if (el) {
      focusNext.current = null;
      el.focus({ preventScroll: true });
    }
  });
  const reorder = useReorder({
    ids: items.map((item) => item.id),
    onReorder: (order) => onItemsChange(order.map((id) => items.find((item) => item.id === id)!)),
    canMove: (id) => items.find((item) => item.id === id)?.status === "pending",
    name: (id) => {
      const label = items.find((item) => item.id === id)?.label;
      return typeof label === "string" ? label : "";
    },
    labels: labels?.reorder,
  });
  const add = (after: number) => {
    let id: string;
    do id = `step-${++added.current}`;
    while (items.some((item) => item.id === id));
    focusNext.current = `[data-field="${id}"]`;
    onItemsChange([...items.slice(0, after + 1), { id, label: "", status: "pending" }, ...items.slice(after + 1)]);
  };
  const remove = (index: number) => {
    if (items.length < 2) return;
    const near = items[index - 1] ?? items[index + 1];
    focusNext.current = `[data-field="${CSS.escape(near.id)}"], [data-add]`;
    onItemsChange(items.filter((_, i) => i !== index));
  };
  return (
    <div ref={root}>
      {list(items.map((item, index) => {
        // Steps already run stay as they are, and nothing is moved past them.
        if (item.status !== "pending") return row(item, index, { item: reorder.item(item.id) });
        return row(item, index, {
          item: reorder.item(item.id),
          mark: (
            <button type="button" {...reorder.handle(item.id)} aria-label={labels?.move?.(index + 1) ?? `Move step ${index + 1}`} className="hit-area relative flex size-3.5 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-ring active:cursor-grabbing">
              <GripVertical aria-hidden className="size-3.5" />
            </button>
          ),
          label: typeof item.label === "string" ? (
            <input
              data-field={item.id}
              value={item.label}
              aria-label={labels?.field?.(index + 1) ?? `Step ${index + 1}`}
              placeholder={labels?.placeholder ?? "Describe the step"}
              onChange={(event) => onItemsChange(items.map((other) => (other.id === item.id ? { ...other, label: event.target.value } : other)))}
              onKeyDown={(event) => {
                if (isComposingKey(event)) return;
                if (event.key === "Enter") {
                  event.preventDefault();
                  if (item.label !== "") add(index);
                } else if (event.key === "Backspace" && item.label === "") {
                  event.preventDefault();
                  remove(index);
                }
              }}
              // 16px below `md`, or iOS zooms on focus. The fill hangs out, so the words stay where they were.
              className="-mx-2 -my-0.5 block h-6 w-[calc(100%+1rem)] rounded-full bg-transparent px-2 text-base text-foreground outline-none placeholder:text-muted-foreground hover:bg-hover focus:bg-hover md:text-ui"
            />
          ) : undefined,
          end: <IconAction label={labels?.remove?.(index + 1) ?? `Remove step ${index + 1}`} disabled={items.length < 2} onClick={() => remove(index)} className="-my-0.5"><X aria-hidden /></IconAction>,
        });
      }))}
      <button type="button" data-add onClick={() => add(items.length - 1)} className={cn(disclosureClass, "min-h-8 pl-3 text-soft")}>
        <Plus aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        {labels?.addStep ?? "Add step"}
      </button>
      {reorder.status}
    </div>
  );
}
