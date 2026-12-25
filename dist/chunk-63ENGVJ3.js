"use client";
import { IconTile } from './chunk-LLPIGRPP.js';
import { cn } from './chunk-B6TUHL4I.js';
import { ClipboardCheck, BookMarked, NotebookPen, Globe, FileDiff, File, ChartColumn, AudioLines, Film, Image, Database, AppWindow, FileCode, FileText } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var KIND_ICON = {
  document: FileText,
  code: FileCode,
  web: AppWindow,
  data: Database,
  image: Image,
  video: Film,
  audio: AudioLines,
  chart: ChartColumn,
  file: File,
  diff: FileDiff,
  source: Globe,
  note: NotebookPen,
  pack: BookMarked,
  quiz: ClipboardCheck
};
function ArtifactKindIcon({ kind }) {
  const Icon = Object.prototype.hasOwnProperty.call(KIND_ICON, kind) ? KIND_ICON[kind] : FileText;
  return /* @__PURE__ */ jsx(Icon, {});
}
function ArtifactKindTile({ kind, size = 36, className }) {
  return /* @__PURE__ */ jsx(IconTile, { size, className, children: /* @__PURE__ */ jsx(ArtifactKindIcon, { kind }) });
}
function ArtifactCard({ title, kind, variant = "card", meta, preview, icon, actions, onOpen, openLabel, className }) {
  const row = variant === "row";
  const name = typeof title === "string" ? title : void 0;
  const words = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { title: name, className: cn("block truncate", row ? "text-ui font-medium" : "text-sm font-semibold"), children: title }),
    meta != null && /* @__PURE__ */ jsx("span", { className: "block truncate text-xs text-muted-foreground", children: meta })
  ] });
  const head = /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-3", row ? "min-h-11 px-2 py-1.5" : "p-3"), children: [
    /* @__PURE__ */ jsx(IconTile, { size: row ? 32 : 36, children: icon ?? (kind ? /* @__PURE__ */ jsx(ArtifactKindIcon, { kind }) : /* @__PURE__ */ jsx(FileText, {})) }),
    onOpen ? /* @__PURE__ */ jsx("button", { type: "button", onClick: onOpen, "aria-label": openLabel, className: "flex min-h-6 min-w-0 flex-1 flex-col justify-center rounded-md text-left focus-ring", children: words }) : /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: words }),
    actions != null && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: actions })
  ] });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn("group min-w-0 text-foreground", row ? "rounded-xl transition-colors duration-(--dur-fast) hover:bg-hover" : "overflow-hidden rounded-2xl border border-border bg-card", className),
      "data-yunui": "artifact-card",
      "data-variant": variant,
      children: [
        head,
        !row && preview != null && /* @__PURE__ */ jsx("div", { "data-yunui": "artifact-preview", className: "max-h-40 overflow-hidden border-t border-hairline p-3 text-xs text-muted-foreground [&_img]:w-full [&_img]:rounded-lg", children: preview })
      ]
    }
  );
}

export { ArtifactCard, ArtifactKindIcon, ArtifactKindTile };
//# sourceMappingURL=chunk-63ENGVJ3.js.map
//# sourceMappingURL=chunk-63ENGVJ3.js.map