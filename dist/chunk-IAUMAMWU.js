"use client";
import { Kbd } from './chunk-4LZ5I643.js';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './chunk-UKO3CRST.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function ShortcutSheet({ open, onOpenChange, title, description, closeLabel, groups, className }) {
  return /* @__PURE__ */ jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(DialogContent, { closeLabel, className, "data-yunui": "shortcut-sheet", children: [
    /* @__PURE__ */ jsx(DialogTitle, { children: title }),
    description ? /* @__PURE__ */ jsx(DialogDescription, { children: description }) : null,
    /* @__PURE__ */ jsx("div", { className: cn("mt-3 grid gap-x-8 gap-y-4 text-ui sm:grid-cols-2"), children: groups.map((group, g) => /* @__PURE__ */ jsxs("section", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 pb-1 text-2xs font-medium text-muted-foreground", children: group.title }),
      /* @__PURE__ */ jsx("dl", { className: "m-0 divide-y divide-hairline", children: group.items.map((item, i) => /* @__PURE__ */ jsxs("div", { className: "flex min-h-8 items-center justify-between gap-3 py-1", children: [
        /* @__PURE__ */ jsx("dt", { className: "min-w-0 text-foreground", children: item.label }),
        /* @__PURE__ */ jsx("dd", { className: "m-0 flex shrink-0 gap-1", children: item.keys.map((key, k) => /* @__PURE__ */ jsx(Kbd, { children: key }, k)) })
      ] }, i)) })
    ] }, g)) })
  ] }) });
}

export { ShortcutSheet };
//# sourceMappingURL=chunk-IAUMAMWU.js.map
//# sourceMappingURL=chunk-IAUMAMWU.js.map