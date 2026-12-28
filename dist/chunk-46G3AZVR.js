"use client";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './chunk-FQYDVPT4.js';
import { Kbd } from './chunk-GXS634PI.js';
import { rowHeadingClass } from './chunk-NHSJQR4H.js';
import { cn } from './chunk-QPQLRDFA.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function ShortcutSheet({ open, onOpenChange, title, description, closeLabel, groups, className }) {
  return /* @__PURE__ */ jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(DialogContent, { closeLabel, className, "data-yunui": "shortcut-sheet", children: [
    /* @__PURE__ */ jsx(DialogTitle, { children: title }),
    description ? /* @__PURE__ */ jsx(DialogDescription, { children: description }) : null,
    /* @__PURE__ */ jsx("div", { className: cn("mt-3 grid gap-x-8 gap-y-4 text-ui sm:grid-cols-2"), children: groups.map((group, g) => /* @__PURE__ */ jsxs("section", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("h3", { className: cn("m-0", rowHeadingClass, "px-0 pt-0"), children: group.title }),
      /* @__PURE__ */ jsx("dl", { className: "m-0", children: group.items.map((item, i) => /* @__PURE__ */ jsxs("div", { className: "flex min-h-8 items-center justify-between gap-3 py-1", children: [
        /* @__PURE__ */ jsx("dt", { className: "min-w-0 text-foreground", children: item.label }),
        /* @__PURE__ */ jsx("dd", { className: "m-0 flex shrink-0 gap-1", children: item.keys.map((key, k) => /* @__PURE__ */ jsx(Kbd, { children: key }, k)) })
      ] }, i)) })
    ] }, g)) })
  ] }) });
}

export { ShortcutSheet };
//# sourceMappingURL=chunk-46G3AZVR.js.map
//# sourceMappingURL=chunk-46G3AZVR.js.map