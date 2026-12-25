"use client";
import { Button } from './chunk-TG3WIFOL.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { IconAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function MessageVersions({ index, count, onChange, disabled = false, labels, className }) {
  if (count < 2) return null;
  const at = Math.min(Math.max(index, 0), count - 1);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "group",
      "aria-label": labels?.group ?? "Message versions",
      "data-yunui": "message-versions",
      className: cn("inline-flex items-center gap-0.5 text-xs text-muted-foreground", className),
      children: [
        /* @__PURE__ */ jsx(IconAction, { label: labels?.previous ?? "Previous version", disabled: disabled || at === 0, onClick: () => onChange(at - 1), children: /* @__PURE__ */ jsx(ChevronLeft, { "aria-hidden": true }) }),
        /* @__PURE__ */ jsxs("span", { className: "min-w-8 text-center tabular-nums", "aria-live": "polite", children: [
          at + 1,
          " / ",
          count
        ] }),
        /* @__PURE__ */ jsx(IconAction, { label: labels?.next ?? "Next version", disabled: disabled || at === count - 1, onClick: () => onChange(at + 1), children: /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true }) })
      ]
    }
  );
}
function MessageEditor({ value, onSubmit, onSaveOnly, onCancel, submitOnEnter = false, hint, labels, className }) {
  const [text, setText] = React.useState(value);
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, window.innerHeight * 0.4)}px`;
  }, [text]);
  const canSave = text.trim() !== "" && text.trim() !== value.trim();
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "message-editor", className: cn("flex w-[min(32rem,calc(100vw-5rem))] max-w-full flex-col gap-2", className), children: [
    /* @__PURE__ */ jsx(
      "textarea",
      {
        ref,
        value: text,
        rows: 1,
        "aria-label": labels?.field ?? "Edit message",
        onChange: (event) => setText(event.target.value),
        onKeyDown: (event) => {
          if (isComposingKey(event)) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            onCancel();
          } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey || submitOnEnter && !event.shiftKey)) {
            if (!canSave) return submitOnEnter ? event.preventDefault() : void 0;
            event.preventDefault();
            onSubmit(text.trim());
          }
        },
        className: "block max-h-[40vh] min-h-11 w-full resize-none bg-transparent text-base leading-6 text-foreground focus:outline-none md:text-sm"
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-end gap-1.5", children: [
      hint != null ? /* @__PURE__ */ jsx("div", { "data-yunui": "message-editor-hint", className: "mr-auto min-w-0 text-2xs text-muted-foreground", children: hint }) : null,
      /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", type: "button", onClick: onCancel, children: labels?.cancel ?? "Cancel" }),
      onSaveOnly ? /* @__PURE__ */ jsx(Button, { size: "sm", variant: "secondary", type: "button", disabled: !canSave, onClick: () => onSaveOnly(text.trim()), children: labels?.saveOnly ?? "Save" }) : null,
      /* @__PURE__ */ jsx(Button, { size: "sm", type: "button", disabled: !canSave, onClick: () => onSubmit(text.trim()), children: labels?.save ?? "Save and send" })
    ] })
  ] });
}
function MessageEditButton({ label = "Edit message", ...props }) {
  return /* @__PURE__ */ jsx(IconAction, { label, "data-yunui": "message-edit-button", ...props, children: /* @__PURE__ */ jsx(Pencil, { "aria-hidden": true }) });
}

export { MessageEditButton, MessageEditor, MessageVersions };
//# sourceMappingURL=chunk-QCJQPYAQ.js.map
//# sourceMappingURL=chunk-QCJQPYAQ.js.map