"use client";
import { Counts, ChangeName } from './chunk-5T5AEJIL.js';
import { ScrollPre } from './chunk-VF7GQNAY.js';
import { CodeLines } from './chunk-CNUMK4MT.js';
import { NavStateIndicator } from './chunk-4JFTWETT.js';
import { IconTile } from './chunk-TPMGYHUZ.js';
import { fetched } from './chunk-A2RTK36L.js';
import { TextAction } from './chunk-NHSJQR4H.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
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
  return (
    // design-ok: a cover in a grid is a picture of its own, so it has a ground
    /* @__PURE__ */ jsx(IconTile, { size, className, children: /* @__PURE__ */ jsx(ArtifactKindIcon, { kind }) })
  );
}
var Review = /* @__PURE__ */ fetched(() => import('./parts/ai/artifact-review.js').then((m) => m.ArtifactReview), /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "h-24" }));
var RowTip = /* @__PURE__ */ React.lazy(() => import('./parts/primitives/picker-tip.js'));
var LINES_SHOWN = 200;
var SHORT = 60;
function counts(file) {
  let added = 0;
  let removed = 0;
  for (const line of file.lines ?? []) {
    if (line.kind === "add") added += 1;
    else if (line.kind === "remove") removed += 1;
  }
  return { added: file.added ?? added, removed: file.removed ?? removed };
}
function ChangedFile({ file, short, labels }) {
  const lines = file.lines ?? [];
  const [open, setOpen] = React.useState(file.defaultOpen ?? short);
  const [all, setAll] = React.useState(false);
  const id = React.useId();
  const folds = lines.length > 0 && !file.onOpen;
  const shown = open && folds;
  const row = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(ChangeName, { file, open: folds ? open : void 0 }),
    file.actions == null && /* @__PURE__ */ jsx(Counts, { ...counts(file) })
  ] });
  const look = "flex h-8 w-full min-w-0 items-center gap-2 rounded-xl px-3 text-left";
  const anchor = React.useRef(null);
  const [wanted, setWanted] = React.useState(false);
  const want = file.hint != null ? () => setWanted(true) : void 0;
  const said = typeof file.hint === "string" ? file.hint : void 0;
  const control = folds || file.onOpen ? /* @__PURE__ */ jsx("button", { ref: anchor, type: "button", onClick: file.onOpen ?? (() => setOpen(!open)), onPointerEnter: want, onFocus: want, "aria-description": said, "aria-expanded": folds ? open : void 0, "aria-controls": shown ? id : void 0, className: cn(look, "transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset"), children: row }) : /* @__PURE__ */ jsx("div", { ref: anchor, className: look, tabIndex: file.hint != null ? 0 : void 0, onPointerEnter: want, onFocus: want, "aria-description": said, children: row });
  const hinted = /* @__PURE__ */ jsxs(Fragment, { children: [
    wanted ? /* @__PURE__ */ jsx(React.Suspense, { fallback: null, children: /* @__PURE__ */ jsx(RowTip, { anchor, content: file.hint, open: false }) }) : null,
    control
  ] });
  return /* @__PURE__ */ jsxs("section", { "aria-label": file.name, children: [
    file.actions != null ? /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2 pr-3", children: [
      /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: hinted }),
      /* @__PURE__ */ jsx("div", { "data-yunui": "artifact-file-actions", className: "flex shrink-0 items-center gap-1", children: file.actions }),
      /* @__PURE__ */ jsx(Counts, { ...counts(file) })
    ] }) : hinted,
    shown && /* @__PURE__ */ jsxs("div", { id, className: "mx-3 mb-2 mt-0.5 overflow-hidden rounded-xl bg-muted-soft", children: [
      /* @__PURE__ */ jsx(ScrollPre, { "aria-label": file.name, className: "m-0 max-h-72 overflow-auto px-3 py-2 text-xs leading-5 focus-ring-inset", children: /* @__PURE__ */ jsx(CodeLines, { lines: all ? lines : lines.slice(0, LINES_SHOWN), showLineNumbers: true, marks: { add: labels?.added ?? "Added:", remove: labels?.removed ?? "Removed:", highlight: "" } }) }),
      !all && lines.length > LINES_SHOWN && /* @__PURE__ */ jsx(TextAction, { onClick: () => setAll(true), className: "mx-3 mb-1", children: labels?.showAll?.(lines.length) ?? `Show all ${lines.length} lines` })
    ] })
  ] });
}
function ArtifactCard({ title, kind, variant = "card", meta, preview, changes, maxFiles = 5, changeLabels, icon, actions, onOpen, openLabel, active, review, className }) {
  const row = variant === "row";
  const files = row ? [] : changes ?? [];
  const [everyFile, setEveryFile] = React.useState(false);
  const listed = everyFile || files.length <= maxFiles + 1 ? files : files.slice(0, maxFiles);
  const short = files.length === 1 || files.reduce((sum2, file) => sum2 + (file.lines?.length ?? 0), 0) <= SHORT;
  const sum = files.map((file) => review && file.hunks ? counts({ name: file.name, lines: file.hunks.flatMap((hunk) => hunk.lines) }) : counts(file)).reduce((a, b) => ({ added: a.added + b.added, removed: a.removed + b.removed }), { added: 0, removed: 0 });
  const name = typeof title === "string" ? title : void 0;
  const words = (
    // the note stands after the title, or under it where the card is narrow
    /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2", children: [
      /* @__PURE__ */ jsx("span", { title: name, className: cn("max-w-full truncate", row ? "text-ui font-medium" : "text-sm font-semibold"), children: title }),
      meta != null && /* @__PURE__ */ jsx("span", { className: "max-w-full truncate text-xs text-muted-foreground", children: meta })
    ] })
  );
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn("group relative min-w-0 text-foreground", !row && "@container/card", row ? "rounded-xl transition-colors duration-(--dur-fast) hover:bg-hover" : "overflow-hidden rounded-2xl border border-border bg-card", className),
      "data-yunui": "artifact-card",
      "data-variant": variant,
      "data-active": active || void 0,
      children: [
        active && /* @__PURE__ */ jsx(NavStateIndicator, { active: true, style: { left: "auto", insetInlineStart: "var(--line-x)", top: row ? "1rem" : "1.375rem" } }),
        /* @__PURE__ */ jsxs("div", { className: cn("relative flex items-start gap-2 rounded-[inherit]", row ? "min-h-8 px-3 py-1.5" : "px-4", !row && (files.length > 0 ? "pb-1 pt-3" : "py-3")), children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex h-5 w-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4", children: icon ?? (kind ? /* @__PURE__ */ jsx(ArtifactKindIcon, { kind }) : /* @__PURE__ */ jsx(FileText, {})) }),
          onOpen ? /* @__PURE__ */ jsx("button", { type: "button", onClick: onOpen, "aria-label": openLabel, "aria-current": active || void 0, className: "flex min-w-0 flex-1 text-left focus-ring-cover", children: words }) : words,
          files.length > 1 && /* @__PURE__ */ jsx("span", { className: "flex h-5 items-center", children: /* @__PURE__ */ jsx(Counts, { ...sum }) }),
          actions != null && /* @__PURE__ */ jsx("div", { className: "relative z-10 -my-1 flex shrink-0 items-center gap-1", children: actions })
        ] }),
        files.length > 0 && review && /* @__PURE__ */ jsx(Review, { files, review, changeLabels }),
        files.length > 0 && !review && /* @__PURE__ */ jsxs("div", { "data-yunui": "artifact-changes", className: "px-1 pb-1", children: [
          listed.map((file) => /* @__PURE__ */ jsx(ChangedFile, { file, short, labels: changeLabels }, file.name)),
          files.length > maxFiles + 1 && // design-ok: a row of the list, set in like the files above it
          /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setEveryFile(!everyFile), "aria-expanded": everyFile, className: "flex h-8 w-full items-center rounded-xl pl-9 pr-3 text-left text-xs text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-hover hover:text-foreground focus-ring-inset", children: everyFile ? changeLabels?.fewerFiles ?? "Show less" : changeLabels?.moreFiles?.(files.length - listed.length) ?? `Show ${files.length - listed.length} more` })
        ] }),
        !row && preview != null && /* @__PURE__ */ jsx("div", { "data-yunui": "artifact-preview", className: "max-h-40 overflow-hidden px-4 pb-4 pl-10 text-xs text-muted-foreground [&_img]:w-full [&_img]:rounded-xl", children: preview })
      ]
    }
  );
}

export { ArtifactCard, ArtifactKindIcon, ArtifactKindTile };
//# sourceMappingURL=chunk-2KTQQAUD.js.map
//# sourceMappingURL=chunk-2KTQQAUD.js.map