"use client";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../../chunk-KC6JZJ7J.js';
import '../../chunk-LGXVZSVS.js';
import '../../chunk-KIVJMQSJ.js';
import '../../chunk-SCMYOVII.js';
import { isComposingKey } from '../../chunk-YDO5NCZ7.js';
import { TextAction, IconAction } from '../../chunk-NHSJQR4H.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import * as React from 'react';
import { useState } from 'react';
import { X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function ConversationMenu({ at, items, label, onClose }) {
  const chosen = React.useRef(void 0);
  return /* @__PURE__ */ jsxs(DropdownMenu, { open: true, modal: false, onOpenChange: (open) => {
    if (!open) onClose(chosen.current);
  }, children: [
    /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsx("span", { "aria-hidden": true, tabIndex: -1, className: "pointer-events-none absolute", style: at }) }),
    /* @__PURE__ */ jsx(DropdownMenuContent, { align: "end", sideOffset: 4, collisionPadding: 8, "aria-label": label, className: "min-w-40", onCloseAutoFocus: (event) => event.preventDefault(), children: items.map((item) => /* @__PURE__ */ jsx(React.Fragment, { children: /* @__PURE__ */ jsxs(DropdownMenuItem, { onSelect: () => {
      chosen.current = item;
    }, className: cn("gap-2 [&_svg]:size-3.5", item.danger && "text-error"), children: [
      item.icon,
      item.label
    ] }) }, item.id)) })
  ] });
}
function RenameField({ title, label, onDone }) {
  const [text, setText] = useState(title);
  const done = React.useRef(false);
  const finish = (save) => {
    if (done.current) return;
    done.current = true;
    const next = text.trim();
    onDone(save && next && next !== title ? next : null);
  };
  return /* @__PURE__ */ jsx(
    "input",
    {
      autoFocus: true,
      value: text,
      "aria-label": label,
      onFocus: (event) => event.currentTarget.select(),
      onChange: (event) => setText(event.target.value),
      onKeyDown: (event) => {
        if (isComposingKey(event) || event.key !== "Enter" && event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        finish(event.key === "Enter");
      },
      onBlur: () => finish(true),
      className: "h-7 w-full min-w-0 rounded-full border border-border bg-card px-3 text-base text-foreground field-focus md:text-ui"
    }
  );
}
function UndoLine({ text, undo, dismiss, onUndo, onDismiss }) {
  return /* @__PURE__ */ jsxs("div", { role: "status", "data-yunui": "conversation-undo", className: "flex shrink-0 items-center gap-1 rounded-xl bg-muted-soft py-0.5 pl-3 pr-1 text-xs text-muted-foreground", children: [
    /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", title: text, children: text }),
    /* @__PURE__ */ jsx(TextAction, { size: "md", className: "text-foreground", onClick: onUndo, children: undo }),
    /* @__PURE__ */ jsx(IconAction, { label: dismiss, onClick: onDismiss, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
  ] });
}

export { ConversationMenu, RenameField, UndoLine };
//# sourceMappingURL=conversation-extras.js.map
//# sourceMappingURL=conversation-extras.js.map