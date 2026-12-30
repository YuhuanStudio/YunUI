"use client";
import { useReorder } from '../../chunk-HWY36NNX.js';
import { ChatAttachment } from '../../chunk-HVKFVGTW.js';
import '../../chunk-JDBTHD5J.js';
import '../../chunk-SOVSXFV5.js';
import '../../chunk-TUUM3HXP.js';
import '../../chunk-6UZTMTAI.js';
import '../../chunk-QX4XVR5A.js';
import '../../chunk-HQN7FHIR.js';
import '../../chunk-SCMYOVII.js';
import '../../chunk-VPG4NJSG.js';
import { isComposingKey } from '../../chunk-YDO5NCZ7.js';
import { IconAction, TextAction } from '../../chunk-OKETOVS5.js';
import '../../chunk-SG7PLPQ5.js';
import '../../chunk-V7WZLNLU.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import { useState, useRef } from 'react';
import { GripVertical, ArrowUp, Pencil, X } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var SHOWN = 3;
function ComposerQueue({ queue, labels, disabled }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const root = useRef(null);
  const { items } = queue;
  const folded = !open && items.length > SHOWN;
  const shown = folded ? items.slice(0, SHOWN) : items;
  const ids = shown.map((item) => item.id);
  const reorder = useReorder({
    ids,
    disabled: disabled || !queue.onReorder,
    labels: labels?.reorder,
    name: (id) => items.find((item) => item.id === id)?.text ?? "",
    // the folded ones keep their places after those that moved
    onReorder: (next) => queue.onReorder?.([...next, ...items.slice(next.length).map((item) => item.id)])
  });
  const title = labels?.queue ?? "Queued";
  const refocus = (index) => requestAnimationFrame(() => {
    const rows = root.current?.querySelectorAll("li");
    const row = rows?.[Math.min(index, rows.length - 1)];
    (row?.querySelector("button:not([data-reorder-handle])") ?? root.current?.closest("[data-yunui=chat-composer]")?.querySelector("textarea"))?.focus();
  });
  const finish = (index, save) => {
    if (!editing) return;
    const text = editing.text.trim();
    if (save && text) queue.onEdit?.(editing.id, text);
    setEditing(null);
    refocus(index);
  };
  return /* @__PURE__ */ jsxs("div", { ref: root, "data-yunui": "chat-composer-queue", className: "-mx-1 mb-2", children: [
    /* @__PURE__ */ jsxs("div", { "aria-hidden": true, className: "flex h-5 items-center gap-1 px-2 text-2xs font-medium text-muted-foreground", children: [
      /* @__PURE__ */ jsx("span", { children: title }),
      /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: items.length })
    ] }),
    /* @__PURE__ */ jsx("ul", { "aria-label": title, className: cn("m-0 list-none p-0", open && "max-h-40 overflow-y-auto overscroll-contain"), children: shown.map((item, index) => /* @__PURE__ */ jsxs("li", { ...reorder.item(item.id), className: "flex h-7 min-w-0 items-center gap-1 rounded-xl pl-1 pr-0.5 data-[reorder=active]:bg-selected", children: [
      queue.onReorder && shown.length > 1 ? /* @__PURE__ */ jsx("button", { type: "button", "aria-label": `${labels?.moveQueued ?? "Move"}: ${item.text}`, disabled, className: "hit-area flex size-5 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground focus-ring active:cursor-grabbing disabled:opacity-40", ...reorder.handle(item.id), children: /* @__PURE__ */ jsx(GripVertical, { "aria-hidden": true, className: "size-3.5" }) }) : /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "w-1 shrink-0" }),
      editing?.id === item.id ? /* @__PURE__ */ jsx(
        "input",
        {
          autoFocus: true,
          value: editing.text,
          "aria-label": labels?.queuedMessage ?? "Queued message",
          onChange: (event) => setEditing({ id: item.id, text: event.target.value }),
          onKeyDown: (event) => {
            if (isComposingKey(event)) return;
            if (event.key !== "Enter" && event.key !== "Escape") return;
            event.preventDefault();
            event.stopPropagation();
            finish(index, event.key === "Enter");
          },
          onBlur: () => {
            const text = editing.text.trim();
            if (text && text !== item.text) queue.onEdit?.(item.id, text);
            setEditing(null);
          },
          className: "h-6 min-w-0 flex-1 rounded-full border border-border bg-card px-2.5 text-base field-focus md:text-ui"
        }
      ) : /* @__PURE__ */ jsx("span", { title: item.text, onDoubleClick: queue.onEdit && !disabled ? () => setEditing({ id: item.id, text: item.text }) : void 0, className: "min-w-0 flex-1 truncate px-1 text-ui text-soft", children: item.text }),
      editing?.id !== item.id && /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center", children: [
        queue.onSendNow && /* @__PURE__ */ jsx(IconAction, { label: labels?.sendNow ?? "Send now", disabled, onClick: () => {
          queue.onSendNow(item.id);
          refocus(index);
        }, children: /* @__PURE__ */ jsx(ArrowUp, { "aria-hidden": true }) }),
        queue.onEdit && /* @__PURE__ */ jsx(IconAction, { label: labels?.editQueued ?? "Edit", disabled, onClick: () => setEditing({ id: item.id, text: item.text }), children: /* @__PURE__ */ jsx(Pencil, { "aria-hidden": true }) }),
        queue.onRemove && /* @__PURE__ */ jsx(IconAction, { label: labels?.removeQueued ?? "Delete", disabled, onClick: () => {
          queue.onRemove(item.id);
          refocus(index);
        }, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
      ] })
    ] }, item.id)) }),
    items.length > SHOWN && /* @__PURE__ */ jsx(TextAction, { "aria-expanded": open, onClick: () => setOpen((value) => !value), className: "ml-6", children: open ? labels?.lessQueued ?? "Show less" : labels?.moreQueued?.(items.length - SHOWN) ?? `${items.length - SHOWN} more` }),
    reorder.status
  ] });
}
function ComposerQuote({ quote, labels, disabled, onRemove }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-composer-quote", className: "mb-1 flex min-w-0 items-center gap-2 rounded-xl bg-muted-soft py-1 pl-3 pr-1 text-xs text-muted-foreground", children: [
    /* @__PURE__ */ jsxs("span", { title: quote.text, className: "min-w-0 flex-1 truncate", children: [
      /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
        labels?.quoting ?? "Replying to",
        ": "
      ] }),
      "\u201C",
      quote.text,
      "\u201D"
    ] }),
    /* @__PURE__ */ jsx(IconAction, { label: labels?.removeQuote ?? "Remove quote", disabled, onClick: onRemove, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
  ] });
}
function ComposerPastes({ pastes, labels, disabled, removeLabel, onPutBack, onRemove }) {
  return pastes.map((paste) => /* @__PURE__ */ jsx(
    ChatAttachment,
    {
      name: paste.name,
      meta: paste.meta,
      className: "max-w-full pr-1 [&_[title]]:max-w-56",
      actions: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(TextAction, { disabled, onClick: () => onPutBack(paste), children: labels?.putBack ?? "Put back as text" }),
        /* @__PURE__ */ jsx(IconAction, { label: removeLabel(paste.name), disabled, onClick: () => onRemove(paste.id), children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
      ] })
    },
    paste.id
  ));
}

export { ComposerPastes, ComposerQueue, ComposerQuote };
//# sourceMappingURL=composer-extras.js.map
//# sourceMappingURL=composer-extras.js.map