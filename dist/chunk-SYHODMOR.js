"use client";
import { ArtifactKindIcon } from './chunk-CNLZFEBQ.js';
import { TableActions } from './chunk-ZPERTE7L.js';
import { downloadText, fileName } from './chunk-3MZKRVED.js';
import { MessageVersions } from './chunk-LCA3CDEW.js';
import { SplitHandle } from './chunk-ULY7VOVU.js';
import { revealHidden } from './chunk-7IMUBBTO.js';
import { Segmented } from './chunk-WWBO7L6N.js';
import { fetched } from './chunk-A2RTK36L.js';
import { CopyButton } from './chunk-TS22IFHV.js';
import { ScrollFade } from './chunk-XTWS34KR.js';
import { rovingIndex, mirrorKey } from './chunk-7NZQUPSB.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { useClientWidth } from './chunk-LELREKYN.js';
import { IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { useDirection } from '@radix-ui/react-direction';
import { Download, Minimize2, Maximize2, X } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var ArtifactSheet = /* @__PURE__ */ fetched(() => import('./parts/ai/artifact-sheet.js').then((m) => m.ArtifactSheet));
var DEFAULT_LABELS = {
  panel: "Artifact",
  preview: "Preview",
  source: "Source",
  view: "View",
  versions: "Versions",
  version: (at, count) => `Version ${at} of ${count}`,
  versionName: (at) => `Version ${at}`,
  previousVersion: "Previous version",
  nextVersion: "Next version",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  download: "Download",
  expand: "Full width",
  collapse: "Back to side by side",
  close: "Close",
  resize: "Resize panel"
};
var MIN_PANEL = 320;
var MIN_THREAD = 320;
var GAP = 12;
var LINES = 12;
var RUN = 200;
var wide = /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]/g;
var Source = /* @__PURE__ */ React.memo(function Source2({ text, label }) {
  const lines = React.useMemo(() => revealHidden(text.replace(/\t/g, "  ").replace(/\r\n?/g, "\n").replace(/\n$/, "")).split("\n"), [text]);
  const longest = React.useMemo(() => lines.reduce((most, line) => line.length * 2 <= most ? most : Math.max(most, line.length + (line.match(wide)?.length ?? 0)), 0), [lines]);
  const digits = Math.max(2, String(lines.length).length);
  const parts = [];
  for (let at = 0; at < lines.length; at += RUN) {
    const some = lines.slice(at, at + RUN);
    parts.push(
      /* @__PURE__ */ jsxs("div", { className: "flex", style: { contentVisibility: "auto", containIntrinsicBlockSize: `auto ${some.length * 20}px` }, children: [
        /* @__PURE__ */ jsx("pre", { "aria-hidden": true, className: "m-0 shrink-0 select-none pe-4 text-right text-muted-foreground", style: { width: `calc(${digits}ch + 1rem)` }, children: some.map((_, i) => at + i + 1).join("\n") }),
        /* @__PURE__ */ jsx("pre", { className: "m-0 text-foreground", children: some.join("\n") })
      ] }, at)
    );
  }
  return /* @__PURE__ */ jsx("div", { dir: "ltr", role: "group", "aria-label": label, className: "px-4 pb-4 pt-1 font-mono text-xs leading-5 [&_pre]:text-xs [&_pre]:leading-5", style: { minWidth: `calc(${longest + digits}ch + 3rem)` }, children: parts });
});
function VersionLines({ versions, at, onChange, labels }) {
  const direction = useDirection();
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "radiogroup",
      "aria-label": labels.versions,
      className: "flex shrink-0 items-center",
      onKeyDown: (event) => {
        const next = rovingIndex(mirrorKey(event.key, direction), at, versions.length, "both");
        if (next === null) return;
        event.preventDefault();
        onChange(next);
        event.currentTarget.querySelectorAll('[role="radio"]')[next]?.focus();
      },
      children: versions.map((each, i) => /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": i === at,
          "aria-label": labels.version(i + 1, versions.length),
          title: typeof each.note === "string" ? `${labels.version(i + 1, versions.length)}: ${each.note}` : labels.version(i + 1, versions.length),
          tabIndex: i === at ? 0 : -1,
          onClick: () => onChange(i),
          className: "group/line flex h-6 w-6 items-center justify-center rounded-full focus-ring-inset",
          children: /* @__PURE__ */ jsx(
            "span",
            {
              "aria-hidden": true,
              className: cn(
                "h-(--line) w-3.5 rounded-(--line-end) transition-opacity duration-(--dur-fast) motion-reduce:transition-none",
                // the others are neutral: a faint brand colour is lost on black
                i === at ? "bg-(--line-ink)" : "bg-muted-foreground opacity-40 group-hover/line:opacity-80",
                each.streaming && "motion-safe:animate-pulse"
              )
            }
          )
        },
        each.id
      ))
    }
  );
}
function useHeld(given, first, onChange) {
  const [own, setOwn] = React.useState(first);
  return [
    given ?? own,
    (next) => {
      setOwn(next);
      onChange?.(next);
    }
  ];
}
function ArtifactPanel({ open = true, onOpenChange, title, meta, kind, icon, versions, version, defaultVersion, onVersionChange, view: givenView, defaultView = "preview", onViewChange, width: givenWidth, defaultWidth = 480, onWidthChange, expanded: givenExpanded, defaultExpanded = false, onExpandedChange, filename, onDownload, actions, labels, children, className }) {
  const words = mergeLabels(DEFAULT_LABELS, labels);
  const [view, setView] = useHeld(givenView, defaultView, onViewChange);
  const [width, setWidth] = useHeld(givenWidth, defaultWidth, onWidthChange);
  const [expanded, setExpanded] = useHeld(givenExpanded, defaultExpanded, onExpandedChange);
  const [picked, setPicked] = React.useState(defaultVersion ?? null);
  const wanted = version ?? picked;
  const found = wanted === null ? -1 : versions.findIndex((each) => each.id === wanted);
  const at = found < 0 ? versions.length - 1 : found;
  const shown = versions[at];
  const show = (next) => {
    const chosen = versions[next];
    if (!chosen) return;
    setPicked(next === versions.length - 1 ? null : chosen.id);
    onVersionChange?.(chosen.id);
  };
  const box = React.useRef(null);
  const beside = children !== void 0;
  const room = useClientWidth(box, beside);
  const sheet = beside && room > 0 && room < MIN_PANEL + MIN_THREAD + GAP;
  const most = Math.max(MIN_PANEL, (room || MIN_THREAD + GAP + width) - MIN_THREAD - GAP);
  const held = Math.round(Math.min(most, Math.max(MIN_PANEL, width)));
  const full = beside && !sheet && open && expanded;
  const [unasked, setUnasked] = React.useState(open && onOpenChange !== void 0);
  React.useEffect(() => {
    if (!unasked || !room) return;
    if (sheet && open) onOpenChange?.(false);
    setUnasked(false);
  });
  const panel = React.useRef(null);
  const slot = React.useRef(null);
  const opener = React.useRef(null);
  const focused = () => box.current?.getRootNode()?.activeElement;
  React.useEffect(() => {
    if (open && !sheet) opener.current = focused() ?? null;
  }, [open, sheet]);
  const close = () => {
    if (panel.current?.contains(focused() ?? null)) {
      (box.current?.querySelector('[data-yunui="artifact-card"] [aria-current="true"]') ?? opener.current)?.focus({ preventScroll: true });
    }
    onOpenChange?.(false);
  };
  const views = shown?.preview != null && shown.source !== void 0;
  const showing = !views ? shown?.preview != null ? "preview" : "source" : view;
  const name = typeof title === "string" ? title : words.panel;
  const many = versions.length > 1;
  const content = shown === void 0 ? null : showing === "source" && shown.source !== void 0 ? /* @__PURE__ */ jsx(Source, { text: shown.source, label: words.source }) : (
    // the panel has its own copy and download: a table in it offers none
    /* @__PURE__ */ jsx(TableActions.Provider, { value: false, children: /* @__PURE__ */ jsx("div", { className: "px-4 pb-4 pt-1 text-sm text-foreground [&_img]:max-w-full [&_img]:rounded-xl", children: shown.preview }) })
  );
  const tools = shown === void 0 ? null : /* @__PURE__ */ jsxs(Fragment, { children: [
    actions,
    shown.source !== void 0 && /* @__PURE__ */ jsx(CopyButton, { iconOnly: true, size: "md", value: shown.source, labels: { copy: words.copy, copied: words.copied, failed: words.copyFailed } }),
    (onDownload || shown.source !== void 0) && /* @__PURE__ */ jsx(IconAction, { size: "md", label: words.download, onClick: () => onDownload ? onDownload(shown) : downloadText(shown.source ?? "", shown.filename ?? filename ?? fileName(name, "txt")), children: /* @__PURE__ */ jsx(Download, { "aria-hidden": true }) })
  ] });
  const switcher = views ? /* @__PURE__ */ jsx(Segmented, { "aria-label": words.view, value: view, onChange: setView, options: [{ value: "preview", label: words.preview }, { value: "source", label: words.source }], className: "shrink-0" }) : null;
  const history = many ? /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 items-center gap-2", children: [
    versions.length <= LINES ? /* @__PURE__ */ jsx(VersionLines, { versions, at, onChange: show, labels: words }) : /* @__PURE__ */ jsx(MessageVersions, { index: at, count: versions.length, onChange: show, labels: { group: words.versions, previous: words.previousVersion, next: words.nextVersion } }),
    /* @__PURE__ */ jsx("span", { "aria-live": "polite", "aria-atomic": "true", className: "flex min-w-0 text-xs", title: typeof shown?.note === "string" ? shown.note : void 0, children: /* @__PURE__ */ jsxs("span", { className: "yunui-swap-in flex min-w-0 items-baseline gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "shrink-0 font-medium tabular-nums text-soft", children: words.versionName(at + 1) }),
      /* @__PURE__ */ jsx("span", { className: "sr-only", children: words.version(at + 1, versions.length) }),
      shown?.note != null && /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-muted-foreground", children: shown.note })
    ] }, shown?.id) })
  ] }) : null;
  const scroll = (
    // a new version or view starts at its top; a version still being written keeps its place
    /* @__PURE__ */ jsx(ScrollFade, { role: "group", "aria-label": name, className: "min-h-0 flex-1 overflow-x-auto", children: content }, `${shown?.id}:${showing}`)
  );
  const head = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2 py-2 ps-4 pe-2", children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "mt-1 flex h-5 w-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4", children: icon ?? /* @__PURE__ */ jsx(ArtifactKindIcon, { kind: kind ?? "document" }) }),
      /* @__PURE__ */ jsxs("div", { className: "mt-1 flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2", children: [
        /* @__PURE__ */ jsx("h2", { title: typeof title === "string" ? title : void 0, className: "m-0 max-w-full truncate text-sm font-semibold leading-5 text-foreground", children: title }),
        meta != null && /* @__PURE__ */ jsx("span", { className: "max-w-full truncate text-xs text-muted-foreground", children: meta })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center", children: [
        tools,
        beside && /* @__PURE__ */ jsx(IconAction, { size: "md", label: full ? words.collapse : words.expand, "aria-pressed": full, onClick: () => setExpanded(!expanded), children: full ? /* @__PURE__ */ jsx(Minimize2, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Maximize2, { "aria-hidden": true }) }),
        onOpenChange && /* @__PURE__ */ jsx(IconAction, { size: "md", label: words.close, onClick: close, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
      ] })
    ] }),
    (history || switcher) && /* @__PURE__ */ jsxs("div", { className: "flex min-h-9 items-center justify-between gap-3 pb-2 ps-3 pe-4", children: [
      history ?? /* @__PURE__ */ jsx("span", {}),
      switcher
    ] })
  ] });
  const card = /* @__PURE__ */ jsxs(
    "section",
    {
      ref: panel,
      "aria-label": name,
      "data-yunui": "artifact-panel",
      "data-expanded": full || void 0,
      onKeyDown: (event) => {
        if (event.key !== "Escape" || !onOpenChange || event.defaultPrevented) return;
        event.stopPropagation();
        close();
      },
      className: cn("flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-foreground", full ? "absolute inset-0 z-20" : "h-full w-full", !beside && className),
      children: [
        head,
        scroll
      ]
    }
  );
  if (!beside) return open ? card : null;
  return /* @__PURE__ */ jsxs("div", { ref: box, "data-yunui": "artifact-workspace", "data-open": open || void 0, className: cn("relative flex h-full min-h-0 w-full min-w-0", className), children: [
    /* @__PURE__ */ jsx("div", { className: "flex min-h-0 min-w-0 flex-1 flex-col", inert: full || void 0, children }),
    open && !sheet && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        SplitHandle,
        {
          label: words.resize,
          value: held,
          min: MIN_PANEL,
          max: most,
          grow: -1,
          rest: defaultWidth,
          onLive: (next) => {
            slot.current?.removeAttribute("data-glide");
            if (slot.current) slot.current.style.width = `${next}px`;
          },
          onCommit: (next) => {
            if (next !== held) slot.current?.setAttribute("data-glide", "");
            setWidth(next);
          },
          onReset: () => {
            slot.current?.setAttribute("data-glide", "");
            setWidth(defaultWidth);
          },
          disabled: full,
          style: { width: GAP }
        }
      ),
      /* @__PURE__ */ jsx("div", { ref: slot, onTransitionEnd: (event) => event.currentTarget.removeAttribute("data-glide"), className: "min-h-0 shrink-0 animate-in fade-in-0 duration-(--dur-base) motion-reduce:animate-none transition-none motion-safe:data-glide:transition-[width] motion-safe:data-glide:ease-(--ease-standard)", style: { width: held }, children: card })
    ] }),
    sheet && /* @__PURE__ */ jsx(
      ArtifactSheet,
      {
        open: open && !unasked,
        onClose: () => onOpenChange?.(false),
        title: name,
        description: typeof meta === "string" ? meta : void 0,
        closeLabel: words.close,
        history,
        switcher,
        tools,
        children: content
      }
    )
  ] });
}

export { ArtifactPanel };
//# sourceMappingURL=chunk-SYHODMOR.js.map
//# sourceMappingURL=chunk-SYHODMOR.js.map