"use client";
import { useReorder } from '../../chunk-HWY36NNX.js';
import { isComposingKey } from '../../chunk-YDO5NCZ7.js';
import { IconAction, disclosureClass } from '../../chunk-OKETOVS5.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import * as React from 'react';
import { X, GripVertical, Plus } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function AgentPlanEditor({ items, onItemsChange, labels, list, row }) {
  const added = React.useRef(0);
  const root = React.useRef(null);
  const focusNext = React.useRef("[data-field]");
  React.useLayoutEffect(() => {
    const next = focusNext.current;
    if (next === null) return;
    const el = root.current?.querySelector(next);
    if (el) {
      focusNext.current = null;
      el.focus({ preventScroll: true });
    }
  });
  const reorder = useReorder({
    ids: items.map((item) => item.id),
    onReorder: (order) => onItemsChange(order.map((id) => items.find((item) => item.id === id))),
    canMove: (id) => items.find((item) => item.id === id)?.status === "pending",
    name: (id) => {
      const label = items.find((item) => item.id === id)?.label;
      return typeof label === "string" ? label : "";
    },
    labels: labels?.reorder
  });
  const add = (after) => {
    let id;
    do
      id = `step-${++added.current}`;
    while (items.some((item) => item.id === id));
    focusNext.current = `[data-field="${id}"]`;
    onItemsChange([...items.slice(0, after + 1), { id, label: "", status: "pending" }, ...items.slice(after + 1)]);
  };
  const remove = (index) => {
    if (items.length < 2) return;
    const near = items[index - 1] ?? items[index + 1];
    focusNext.current = `[data-field="${CSS.escape(near.id)}"], [data-add]`;
    onItemsChange(items.filter((_, i) => i !== index));
  };
  return /* @__PURE__ */ jsxs("div", { ref: root, children: [
    list(items.map((item, index) => {
      if (item.status !== "pending") return row(item, index, { item: reorder.item(item.id) });
      return row(item, index, {
        item: reorder.item(item.id),
        mark: /* @__PURE__ */ jsx("button", { type: "button", ...reorder.handle(item.id), "aria-label": labels?.move?.(index + 1) ?? `Move step ${index + 1}`, className: "hit-area relative flex size-3.5 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-ring active:cursor-grabbing", children: /* @__PURE__ */ jsx(GripVertical, { "aria-hidden": true, className: "size-3.5" }) }),
        label: typeof item.label === "string" ? /* @__PURE__ */ jsx(
          "input",
          {
            "data-field": item.id,
            value: item.label,
            "aria-label": labels?.field?.(index + 1) ?? `Step ${index + 1}`,
            placeholder: labels?.placeholder ?? "Describe the step",
            onChange: (event) => onItemsChange(items.map((other) => other.id === item.id ? { ...other, label: event.target.value } : other)),
            onKeyDown: (event) => {
              if (isComposingKey(event)) return;
              if (event.key === "Enter") {
                event.preventDefault();
                if (item.label !== "") add(index);
              } else if (event.key === "Backspace" && item.label === "") {
                event.preventDefault();
                remove(index);
              }
            },
            className: "-mx-2 -my-0.5 block h-6 w-[calc(100%+1rem)] rounded-full bg-transparent px-2 text-base text-foreground outline-none placeholder:text-muted-foreground hover:bg-hover focus:bg-hover md:text-ui"
          }
        ) : void 0,
        end: /* @__PURE__ */ jsx(IconAction, { label: labels?.remove?.(index + 1) ?? `Remove step ${index + 1}`, disabled: items.length < 2, onClick: () => remove(index), className: "-my-0.5", children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
      });
    })),
    /* @__PURE__ */ jsxs("button", { type: "button", "data-add": true, onClick: () => add(items.length - 1), className: cn(disclosureClass, "min-h-8 pl-3 text-soft"), children: [
      /* @__PURE__ */ jsx(Plus, { "aria-hidden": true, className: "size-3.5 shrink-0 text-muted-foreground" }),
      labels?.addStep ?? "Add step"
    ] }),
    reorder.status
  ] });
}

export { AgentPlanEditor };
//# sourceMappingURL=agent-plan-editor.js.map
//# sourceMappingURL=agent-plan-editor.js.map