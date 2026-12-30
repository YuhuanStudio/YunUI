"use client";
import { Chevron } from './chunk-OKETOVS5.js';
import { MiddleCut } from './chunk-6BNSBWFM.js';
import { cn } from './chunk-QPQLRDFA.js';
import { File, FileInput, FileMinus, FilePlus } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var MARK = { added: FilePlus, deleted: FileMinus, renamed: FileInput, modified: File };
function ChangeName({ file, open, beside }) {
  const known = file.status !== void 0 && file.status !== "modified" && Object.keys(MARK).includes(file.status);
  const Mark = known ? MARK[file.status] : File;
  const cut = file.name.lastIndexOf("/") + 1;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex w-4 shrink-0 justify-center text-muted-foreground", children: /* @__PURE__ */ jsx(Mark, { className: "size-3.5" }) }),
    /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 items-center gap-1", children: [
      /* @__PURE__ */ jsx("span", { dir: "ltr", className: "min-w-0", children: /* @__PURE__ */ jsx(MiddleCut, { text: file.name, tail: cut ? file.name.length - cut + 1 : 6, quietUpTo: "/", className: "font-mono text-xs text-foreground" }) }),
      open !== void 0 && /* @__PURE__ */ jsx(Chevron, { open })
    ] }),
    file.tag != null && /* @__PURE__ */ jsx("span", { className: cn("shrink-0 text-xs text-muted-foreground", known && "@max-[28rem]/card:sr-only"), children: file.tag }),
    beside
  ] });
}
function Counts({ added, removed }) {
  if (!added && !removed) return null;
  return /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 gap-1.5 text-xs tabular-nums", children: [
    added > 0 && /* @__PURE__ */ jsxs("span", { className: "text-success", children: [
      "+",
      added
    ] }),
    removed > 0 && /* @__PURE__ */ jsxs("span", { className: "text-error", children: [
      "\u2212",
      removed
    ] })
  ] });
}

export { ChangeName, Counts };
//# sourceMappingURL=chunk-NKKIGWHT.js.map
//# sourceMappingURL=chunk-NKKIGWHT.js.map