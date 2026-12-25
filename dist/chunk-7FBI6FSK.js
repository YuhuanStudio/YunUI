"use client";
import { Kbd } from './chunk-J4IFJ37H.js';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './chunk-4I2SGESJ.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function ShortcutSheet({ open, onOpenChange, title, description, closeLabel, groups, className }) {
  return /* @__PURE__ */ jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(DialogContent, { closeLabel, className, "data-yunui": "shortcut-sheet", children: [
    /* @__PURE__ */ jsx(DialogTitle, { children: title }),
    description ? /* @__PURE__ */ jsx(DialogDescription, { children: description }) : null,
    /* @__PURE__ */ jsx("div", { className: cn("grid mt-3 gap-x-8 gap-y-5 text-ui sm:grid-cols-2"), children: groups.map((group, g) => /* @__PURE__ */ jsxs("section", { className: "space-y-2", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-xs font-medium text-muted-foreground", children: group.title }),
      /* @__PURE__ */ jsx("dl", { className: "space-y-2", children: group.items.map((item, i) => /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsx("dt", { className: "text-foreground", children: item.label }),
        /* @__PURE__ */ jsx("dd", { className: "flex shrink-0 gap-1", children: item.keys.map((key, k) => /* @__PURE__ */ jsx(Kbd, { children: key }, k)) })
      ] }, i)) })
    ] }, g)) })
  ] }) });
}

export { ShortcutSheet };
//# sourceMappingURL=chunk-7FBI6FSK.js.map
//# sourceMappingURL=chunk-7FBI6FSK.js.map