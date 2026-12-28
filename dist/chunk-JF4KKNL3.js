"use client";
import { Button } from './chunk-GQ2BVKUT.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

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

export { MessageEditor };
//# sourceMappingURL=chunk-JF4KKNL3.js.map
//# sourceMappingURL=chunk-JF4KKNL3.js.map