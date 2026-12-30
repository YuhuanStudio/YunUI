"use client";
import { ansiStart, ansiLines, ansiText } from './chunk-W47XJBTI.js';
import { JumpToLatest } from './chunk-A7WAF33M.js';
import { revealHidden } from './chunk-7IMUBBTO.js';
import { NavStateIndicator } from './chunk-4JFTWETT.js';
import { CopyButton } from './chunk-TS22IFHV.js';
import { TextShimmer } from './chunk-4VHU44YT.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { useScrollableTabStop } from './chunk-5NWAOVJR.js';
import { copyToClipboard } from './chunk-Z7DTJZKY.js';
import { cn } from './chunk-QPQLRDFA.js';
import { memo, useState, useMemo, useRef, useLayoutEffect, useEffect } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  region: "Command output",
  running: "Running",
  exit: (code) => `Exit ${code}`,
  stopped: "Stopped",
  waiting: "No output yet",
  empty: "No output",
  showHidden: (n) => `Show ${n.toLocaleString("en-US")} hidden lines`,
  hideAgain: (n) => `Hide ${n.toLocaleString("en-US")} lines`,
  jump: "Jump to latest",
  newLines: (n) => `${n.toLocaleString("en-US")} new ${n === 1 ? "line" : "lines"}`,
  copy: "Copy output",
  copied: "Copied",
  copyFailed: "Copy failed"
};
var RUN = 100;
var Line = ({ line }) => /* @__PURE__ */ jsx("div", { className: "min-h-[1.125rem]", children: line.runs.map((run, i) => run.cls ? /* @__PURE__ */ jsx("span", { className: run.cls, children: revealHidden(run.text) }, i) : revealHidden(run.text)) });
var LineRun = /* @__PURE__ */ memo(
  function LineRun2({ lines, from, to }) {
    const shown = [];
    for (let i = from; i < to; i++) shown.push(/* @__PURE__ */ jsx(Line, { line: lines[i] }, i));
    return /* @__PURE__ */ jsx("div", { style: { contentVisibility: "auto", containIntrinsicBlockSize: `auto ${(to - from) * 18}px` }, children: shown });
  },
  (a, b) => {
    if (a.from !== b.from || a.to !== b.to) return false;
    return a.lines[a.from] === b.lines[b.from] && a.lines[a.to - 1] === b.lines[b.to - 1];
  }
);
function runs(lines, from, to) {
  const out = [];
  for (let at = from; at < to; ) {
    const end = Math.min(to, (Math.floor(at / RUN) + 1) * RUN);
    out.push(/* @__PURE__ */ jsx(LineRun, { lines, from: at, to: end }, Math.floor(at / RUN)));
    at = end;
  }
  return out;
}
function CommandOutput({ output, command, running = false, exitCode, stopped, duration, head = 20, tail = 100, expanded: given, defaultExpanded = false, onExpandedChange, follow: givenFollow, onFollowChange, copyable = true, labels, heightClass = "max-h-72", className }) {
  const words = mergeLabels(DEFAULT_LABELS, labels);
  const [parser] = useState(ansiStart);
  const lines = useMemo(() => ansiLines(parser, output), [output]);
  const [own, setOwn] = useState(defaultExpanded);
  const expanded = given ?? own;
  const toggle = () => {
    setOwn(!expanded);
    onExpandedChange?.(!expanded);
  };
  const scroller = useRef(null);
  const stop = useScrollableTabStop(scroller, "y");
  const [left, setLeft] = useState(givenFollow === false ? lines.length : null);
  const follow = useRef(givenFollow ?? true);
  const lastTop = useRef(0);
  const count = useRef(lines.length);
  count.current = lines.length;
  const shade = (el) => el.toggleAttribute("data-under", el.scrollTop > 1);
  const told = useRef(onFollowChange);
  useLayoutEffect(() => {
    told.current = onFollowChange;
  });
  const turn = (next, tell = true) => {
    setLeft(next ? null : count.current);
    if (follow.current === next) return;
    follow.current = next;
    if (tell) told.current?.(next);
  };
  useLayoutEffect(() => {
    if (givenFollow !== void 0 && givenFollow !== follow.current) turn(givenFollow, false);
  }, [givenFollow]);
  const look = (el) => {
    const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
    if (atEnd) {
      if (el.scrollTop > lastTop.current || follow.current) turn(true);
    } else if (follow.current && el.scrollTop < lastTop.current - 1) turn(false);
    lastTop.current = el.scrollTop;
  };
  const onScroll = () => {
    shade(scroller.current);
    look(scroller.current);
  };
  const toEnd = () => {
    const el = scroller.current;
    if (!el) return;
    if (follow.current && el.scrollTop < lastTop.current - 1) look(el);
    if (!follow.current) return;
    el.scrollTop = el.scrollHeight;
    lastTop.current = el.scrollTop;
    shade(el);
  };
  useLayoutEffect(toEnd);
  if (left !== null && lines.length < left) {
    follow.current = true;
    setLeft(null);
  }
  useEffect(() => {
    const inner = scroller.current?.firstElementChild;
    if (!inner || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(toEnd);
    observer.observe(inner);
    observer.observe(scroller.current);
    return () => observer.disconnect();
  }, []);
  const total = lines.length;
  const folds = total > head + tail + 10;
  const tailFrom = folds ? Math.max(head, (left ?? total) - tail) : head;
  const hidden = tailFrom - head;
  const fresh = left === null ? 0 : total - left;
  const failed = !running && exitCode != null && exitCode !== 0;
  const status = running ? words.running : stopped ? words.stopped : exitCode != null ? words.exit(exitCode) : null;
  const headed = command !== void 0 || status !== null || duration !== void 0;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "command-output", "data-state": running ? "running" : failed ? "failed" : stopped ? "stopped" : "done", className: cn("group/out relative min-w-0 overflow-hidden rounded-xl bg-muted-soft text-start", className), children: [
    (headed || copyable) && /* @__PURE__ */ jsxs("div", { className: cn("flex min-h-8 min-w-0 items-center gap-2 ps-3 pe-1", !headed && "absolute end-1 top-0 z-10 w-auto ps-0 pe-0"), children: [
      command !== void 0 && /* @__PURE__ */ jsxs("span", { className: "relative flex min-w-0 flex-1 items-center", children: [
        /* @__PURE__ */ jsx(NavStateIndicator, { active: running, running, style: { left: "auto", insetInlineStart: "-0.5rem" } }),
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "me-2 shrink-0 select-none font-mono text-xs text-muted-foreground", children: "$" }),
        running ? /* @__PURE__ */ jsx(TextShimmer, { dir: "ltr", text: revealHidden(command), title: command, className: "min-w-0 truncate font-mono text-xs text-foreground" }) : /* @__PURE__ */ jsx("span", { dir: "ltr", title: command, className: "min-w-0 truncate font-mono text-xs text-foreground", children: revealHidden(command) })
      ] }),
      headed && /* @__PURE__ */ jsxs("span", { className: cn("flex shrink-0 items-center gap-2 text-xs tabular-nums text-muted-foreground", command === void 0 && "flex-1"), children: [
        status !== null && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5", children: [
          !running && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("size-1.5 rounded-full", failed ? "bg-(--error)" : stopped ? "bg-muted-foreground" : "bg-(--success)") }),
          /* @__PURE__ */ jsx("span", { className: cn("yunui-swap-in", failed && "text-soft"), children: status }, status)
        ] }),
        duration !== void 0 && /* @__PURE__ */ jsx("span", { children: duration })
      ] }),
      copyable && /* @__PURE__ */ jsx(CopyButton, { iconOnly: true, value: async () => {
        if (!await copyToClipboard(ansiText(lines))) throw new Error("copy");
      }, labels: { copy: words.copy, copied: words.copied, failed: words.copyFailed }, className: cn("ms-auto", !total && "invisible") })
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: scroller,
        dir: "ltr",
        onScroll,
        tabIndex: stop,
        role: "region",
        "aria-label": command !== void 0 ? `${words.region}: ${command}` : words.region,
        className: cn("overflow-y-auto overflow-x-hidden px-3 pb-2 font-mono text-xs leading-[1.125rem] text-soft [overflow-anchor:none] focus-ring-inset data-under:[mask-image:linear-gradient(to_bottom,transparent,black_1.25rem)]", heightClass, !headed && "pt-2", !headed && copyable && "pr-9 [[dir=rtl]_&]:pl-9 [[dir=rtl]_&]:pr-3"),
        children: /* @__PURE__ */ jsxs("div", { className: "whitespace-pre-wrap [overflow-wrap:anywhere]", children: [
          total === 0 ? /* @__PURE__ */ jsx("p", { className: "m-0 font-sans text-muted-foreground", children: running ? words.waiting : words.empty }) : null,
          folds ? /* @__PURE__ */ jsxs(Fragment, { children: [
            runs(lines, 0, head),
            /* @__PURE__ */ jsxs("button", { type: "button", "aria-expanded": expanded, onClick: () => {
              const kept = left ?? total;
              turn(false);
              setLeft(kept);
              toggle();
            }, className: "my-1 flex h-6 w-full items-center gap-2 rounded-full font-sans text-xs text-muted-foreground transition-colors duration-(--dur-fast) hover:text-foreground focus-ring-inset", children: [
              /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "flex gap-0.5", children: [
                /* @__PURE__ */ jsx("i", { className: "size-[3px] rounded-[1px] bg-current" }),
                /* @__PURE__ */ jsx("i", { className: "size-[3px] rounded-[1px] bg-current" }),
                /* @__PURE__ */ jsx("i", { className: "size-[3px] rounded-[1px] bg-current" })
              ] }),
              /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: expanded ? words.hideAgain(hidden) : words.showHidden(hidden) })
            ] }),
            expanded && runs(lines, head, tailFrom),
            runs(lines, tailFrom, total)
          ] }) : runs(lines, 0, total)
        ] })
      }
    ),
    left !== null && (running || fresh > 0) && /* @__PURE__ */ jsx("span", { className: "yunui-swap-in absolute inset-x-0 bottom-3 flex justify-center", children: /* @__PURE__ */ jsx(
      JumpToLatest,
      {
        label: words.jump,
        count: fresh,
        countLabel: words.newLines,
        onClick: () => {
          turn(true);
          scroller.current?.focus({ preventScroll: true });
        }
      }
    ) })
  ] });
}

export { CommandOutput };
//# sourceMappingURL=chunk-72UHXZOS.js.map
//# sourceMappingURL=chunk-72UHXZOS.js.map