"use client";
import { Button } from './chunk-FPLQ3UT3.js';
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var iconButton = "inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40";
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
        /* @__PURE__ */ jsx("button", { type: "button", className: iconButton, disabled: disabled || at === 0, "aria-label": labels?.previous ?? "Previous version", onClick: () => onChange(at - 1), children: /* @__PURE__ */ jsx(ChevronLeft, { "aria-hidden": true, size: 14 }) }),
        /* @__PURE__ */ jsxs("span", { className: "min-w-8 text-center tabular-nums", "aria-live": "polite", children: [
          at + 1,
          " / ",
          count
        ] }),
        /* @__PURE__ */ jsx("button", { type: "button", className: iconButton, disabled: disabled || at === count - 1, "aria-label": labels?.next ?? "Next version", onClick: () => onChange(at + 1), children: /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true, size: 14 }) })
      ]
    }
  );
}
function MessageEditor({ value, onSubmit, onCancel, labels, className }) {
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
          if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            onCancel();
          } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && canSave) {
            event.preventDefault();
            onSubmit(text.trim());
          }
        },
        className: "block max-h-[40vh] min-h-[44px] w-full resize-none bg-transparent text-[13px] leading-[1.5] text-foreground focus:outline-none"
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex justify-end gap-1.5", children: [
      /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", type: "button", onClick: onCancel, children: labels?.cancel ?? "Cancel" }),
      /* @__PURE__ */ jsx(Button, { size: "sm", type: "button", disabled: !canSave, onClick: () => onSubmit(text.trim()), children: labels?.save ?? "Save and send" })
    ] })
  ] });
}
function MessageEditButton({ label = "Edit message", className, ...props }) {
  return /* @__PURE__ */ jsx("button", { type: "button", "aria-label": label, title: label, "data-yunui": "message-edit-button", className: cn(iconButton, className), ...props, children: /* @__PURE__ */ jsx(Pencil, { "aria-hidden": true, size: 13 }) });
}

export { MessageEditButton, MessageEditor, MessageVersions };
//# sourceMappingURL=chunk-ZGCJ5C2K.js.map
//# sourceMappingURL=chunk-ZGCJ5C2K.js.map