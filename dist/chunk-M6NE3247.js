"use client";
import { formatBytes } from './chunk-XQTW5N4I.js';
import { Progress } from './chunk-CYYKBAVD.js';
import { IconAction } from './chunk-MNURJOQA.js';
import { MiddleCut } from './chunk-RUXZGGKD.js';
import { memo, useState, useEffect } from 'react';
import { RotateCw, X, File } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function Preview({ file, url }) {
  const [made, setMade] = useState();
  const picture = !url && !!file?.type.startsWith("image/");
  useEffect(() => {
    if (!picture || !file || typeof URL.createObjectURL !== "function") return;
    const next = URL.createObjectURL(file);
    setMade(next);
    return () => URL.revokeObjectURL(next);
  }, [picture, file]);
  const src = url ?? (picture ? made : void 0);
  return src ? /* @__PURE__ */ jsx("img", { src, alt: "", className: "size-7 shrink-0 rounded-lg object-cover" }) : /* @__PURE__ */ jsx(FileMark, {});
}
function FileName({ name }) {
  const dot = name.lastIndexOf(".");
  return /* @__PURE__ */ jsx(MiddleCut, { text: name, tail: (dot > 0 && name.length - dot <= 8 ? name.length - dot : 0) + 6, className: "text-ui font-medium" });
}
function FileMark() {
  return /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex size-7 shrink-0 items-center justify-center text-muted-foreground", children: /* @__PURE__ */ jsx(File, { className: "size-3.5" }) });
}
var FileRow = /* @__PURE__ */ memo(function FileRow2({ item, locale, labels, onRemove, onRetry }) {
  const name = item.name ?? item.file?.name ?? "";
  const size = item.size ?? item.file?.size;
  const status = item.status ?? (item.progress !== void 0 && item.progress < 100 ? "uploading" : "done");
  const failed = status === "error";
  const state = failed ? item.error ?? labels.failed : labels[status];
  return /* @__PURE__ */ jsxs("li", { "data-status": status, className: "flex items-center gap-2 rounded-xl py-1 pl-1 pr-0.5", children: [
    /* @__PURE__ */ jsx(Preview, { file: item.file, url: item.previewUrl }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-baseline gap-2", children: [
        /* @__PURE__ */ jsx(FileName, { name }),
        size !== void 0 && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs tabular-nums text-muted-foreground", children: formatBytes(size, locale) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex min-h-4 items-center gap-1.5 text-2xs text-muted-foreground", children: [
        (failed || status === "done") && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: `size-1.5 shrink-0 rounded-full ${failed ? "bg-(--error)" : "bg-(--success)"}` }),
        status === "uploading" ? (
          // a short capsule in the row's own room, not a line across the card
          /* @__PURE__ */ jsx(Progress, { value: item.progress, indeterminate: item.progress === void 0, label: `${labels.uploading} ${name}`, className: "h-1 max-w-48" })
        ) : /* @__PURE__ */ jsx("span", { className: failed ? "text-foreground" : void 0, children: state }),
        status === "uploading" && item.progress !== void 0 && /* @__PURE__ */ jsxs("span", { className: "shrink-0 tabular-nums", children: [
          Math.round(item.progress),
          "%"
        ] })
      ] })
    ] }),
    failed && onRetry && /* @__PURE__ */ jsx(IconAction, { label: labels.retry(name), onClick: () => onRetry(item.id), children: /* @__PURE__ */ jsx(RotateCw, { "aria-hidden": true }) }),
    onRemove && /* @__PURE__ */ jsx(IconAction, { label: labels.remove(name), onClick: () => onRemove(item.id), children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
  ] });
});

export { FileMark, FileName, FileRow };
//# sourceMappingURL=chunk-M6NE3247.js.map
//# sourceMappingURL=chunk-M6NE3247.js.map