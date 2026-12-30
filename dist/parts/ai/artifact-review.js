"use client";
import { ChangeName, Counts } from '../../chunk-NKKIGWHT.js';
import { ScrollPre } from '../../chunk-5WRBREKF.js';
import { Squares } from '../../chunk-553ENBTT.js';
import { CodeLines } from '../../chunk-WFP5S2LJ.js';
import '../../chunk-77P3Q3LH.js';
import '../../chunk-MCXWJXX7.js';
import '../../chunk-2JACFU5A.js';
import '../../chunk-7IMUBBTO.js';
import { NavStateIndicator } from '../../chunk-4JFTWETT.js';
import { Kbd } from '../../chunk-GXS634PI.js';
import '../../chunk-TS22IFHV.js';
import { Button } from '../../chunk-QX4XVR5A.js';
import '../../chunk-HQN7FHIR.js';
import '../../chunk-SCMYOVII.js';
import { mergeLabels } from '../../chunk-HZGBQD37.js';
import '../../chunk-VPG4NJSG.js';
import '../../chunk-LELREKYN.js';
import '../../chunk-YDO5NCZ7.js';
import '../../chunk-W2SXYN5U.js';
import { TextAction, IconAction } from '../../chunk-OKETOVS5.js';
import '../../chunk-6BNSBWFM.js';
import '../../chunk-SGXM6LPG.js';
import '../../chunk-Z7DTJZKY.js';
import '../../chunk-SG7PLPQ5.js';
import '../../chunk-V7WZLNLU.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import * as React from 'react';
import { X, Check } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  accept: "Accept",
  reject: "Reject",
  accepted: "Accepted",
  rejected: "Rejected",
  undo: "Undo",
  acceptAll: "Accept all",
  left: (left, total) => `${left} of ${total} left`,
  done: (accepted, rejected) => `${accepted} accepted, ${rejected} rejected`,
  hunk: (at, count) => `Change ${at} of ${count}`
};
var LINES_SHOWN = 200;
function reviewUnits(files) {
  return files.flatMap(
    (file) => file.hunks?.length ? file.hunks.map((hunk, at) => ({ id: hunk.id, file, lines: hunk.lines, hunk: { at, count: file.hunks.length, title: hunk.title } })) : [{ id: file.id ?? file.name, file, lines: file.lines ?? [] }]
  );
}
function tally(lines) {
  let added = 0;
  let removed = 0;
  for (const line of lines) {
    if (line.kind === "add") added += 1;
    else if (line.kind === "remove") removed += 1;
  }
  return { added, removed };
}
var ReviewUnit = React.memo(function ReviewUnit2({ unit, decision, current, disabled, words, marks, showAll, decide, choose, short }) {
  const { id, file, lines, hunk } = unit;
  const [open, setOpen] = React.useState(file.defaultOpen ?? (Boolean(hunk) || short));
  const [all, setAll] = React.useState(false);
  const bodyId = React.useId();
  const folds = !hunk && lines.length > 0;
  const shown = lines.length > 0 && (hunk ? true : open);
  const name = hunk ? `${file.name}, ${words.hunk(hunk.at + 1, hunk.count)}` : file.name;
  const counts = hunk || file.lines ? tally(lines) : { added: file.added ?? 0, removed: file.removed ?? 0 };
  const title = hunk ? /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "w-4 shrink-0" }),
    /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-xs text-muted-foreground", children: hunk.title ?? words.hunk(hunk.at + 1, hunk.count) })
  ] }) : /* @__PURE__ */ jsx(ChangeName, { file, open: folds ? open : void 0 });
  const answer = (which, label, glyph, lit) => {
    const on = decision === which;
    return /* @__PURE__ */ jsx(
      IconAction,
      {
        label,
        title: on ? words.undo : label,
        "aria-pressed": on,
        disabled,
        onClick: () => decide(id, on ? void 0 : which),
        className: cn(on ? lit : decision && "opacity-50 hover:opacity-100"),
        children: glyph
      }
    );
  };
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "artifact-review-unit", "data-decision": decision ?? "left", children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        "data-review-row": id,
        role: "group",
        "aria-label": name,
        "aria-current": current || void 0,
        "aria-keyshortcuts": "A R U ArrowUp ArrowDown",
        tabIndex: current ? 0 : -1,
        onFocus: () => choose(id),
        onClick: () => choose(id),
        className: "relative flex min-h-8 min-w-0 items-center gap-2 rounded-xl ps-3 pe-1.5 focus-ring-inset",
        children: [
          /* @__PURE__ */ jsx(NavStateIndicator, { active: current, style: { left: "auto", insetInlineStart: "var(--line-x)" } }),
          folds ? (
            // design-ok: it fills its row, so it has the row's corners
            /* @__PURE__ */ jsx("button", { type: "button", "aria-expanded": open, "aria-controls": shown ? bodyId : void 0, onClick: () => setOpen(!open), className: "flex h-8 min-w-0 flex-1 items-center gap-2 rounded-xl text-start focus-ring-inset", children: title })
          ) : title,
          /* @__PURE__ */ jsx(Counts, { ...counts }),
          /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-0.5", children: [
            answer("rejected", words.reject, /* @__PURE__ */ jsx(X, { "aria-hidden": true }), "bg-error-soft text-error hover:text-error"),
            answer("accepted", words.accept, /* @__PURE__ */ jsx(Check, { "aria-hidden": true }), "bg-success-soft text-success hover:bg-success-soft hover:text-success")
          ] }),
          decision && /* @__PURE__ */ jsx("span", { className: "sr-only", children: decision === "accepted" ? words.accepted : words.rejected })
        ]
      }
    ),
    shown && /* @__PURE__ */ jsxs("div", { id: bodyId, className: cn("mx-3 mb-2 mt-0.5 overflow-hidden rounded-xl bg-muted-soft transition-opacity duration-(--dur-base) motion-reduce:transition-none", decision === "rejected" && "opacity-50"), children: [
      /* @__PURE__ */ jsx(ScrollPre, { dir: "ltr", "aria-label": name, className: "m-0 max-h-72 overflow-auto px-3 py-2 text-xs leading-5 focus-ring-inset", children: /* @__PURE__ */ jsx(CodeLines, { lines: all ? lines : lines.slice(0, LINES_SHOWN), showLineNumbers: true, marks }) }),
      !all && lines.length > LINES_SHOWN && /* @__PURE__ */ jsx(TextAction, { onClick: () => setAll(true), className: "mx-3 mb-1", children: showAll?.(lines.length) ?? `Show all ${lines.length} lines` })
    ] })
  ] });
});
function progress(answers) {
  const ink = (decision) => decision === void 0 ? { ink: 0.3 } : { ink: 1, color: decision === "accepted" ? "var(--success)" : "var(--error)" };
  const total = answers.length;
  if (total <= 9) {
    const side = total <= 4 ? 2 : 3;
    return { side, squares: Array.from({ length: side * side }, (_, i) => i < total ? ink(answers[i]) : { ink: 0.08 }) };
  }
  const count = (which) => answers.filter((each) => each === which).length;
  const share = (n) => n ? Math.max(1, Math.floor(9 * n / total)) : 0;
  const left = total - count("accepted") - count("rejected");
  const rejected = share(count("rejected"));
  const accepted = left ? Math.min(share(count("accepted")), 8 - rejected) : 9 - rejected;
  return { side: 3, squares: Array.from({ length: 9 }, (_, i) => ink(i < accepted ? "accepted" : i < accepted + rejected ? "rejected" : void 0)) };
}
function ArtifactReview({ files, review, changeLabels }) {
  const words = mergeLabels(DEFAULT_LABELS, review.labels);
  const units = React.useMemo(() => reviewUnits(files), [files]);
  const [own, setOwn] = React.useState(review.defaultDecisions ?? {});
  const decisions = review.decisions ?? own;
  const [chosen, setChosen] = React.useState(null);
  const left = units.filter((unit) => !decisions[unit.id]);
  const current = units.find((unit) => unit.id === chosen)?.id ?? (left[0] ?? units[0])?.id;
  const root = React.useRef(null);
  const short = units.reduce((sum, unit) => sum + unit.lines.length, 0) <= 60;
  const latest = React.useRef({ decisions, units, review });
  latest.current = { decisions, units, review };
  const focus = React.useCallback((id) => {
    setChosen(id);
    const row = Array.from(root.current?.querySelectorAll("[data-review-row]") ?? []).find((each) => each.dataset.reviewRow === id);
    row?.focus({ preventScroll: true });
    row?.scrollIntoView?.({ block: "nearest" });
  }, []);
  const write = React.useCallback((ids, decision) => {
    const { decisions: now, review: host } = latest.current;
    const next = { ...now };
    for (const id of ids) {
      if (decision) next[id] = decision;
      else delete next[id];
    }
    latest.current.decisions = next;
    setOwn(next);
    host.onDecisionsChange?.(next);
    host.onDecide?.(ids, decision);
  }, []);
  const decide = React.useCallback((id, decision) => {
    if (latest.current.review.disabled) return;
    write([id], decision);
    if (!decision) return focus(id);
    const { units: all, decisions: now } = latest.current;
    const at = all.findIndex((unit) => unit.id === id);
    const next = [...all.slice(at + 1), ...all.slice(0, at)].find((unit) => !now[unit.id]);
    focus(next?.id ?? id);
  }, [write, focus]);
  const step = (by) => {
    const at = units.findIndex((unit) => unit.id === current);
    const next = units[Math.min(units.length - 1, Math.max(0, at + by))];
    if (next) focus(next.id);
  };
  const onKeyDown = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey || current === void 0) return;
    const target = event.target;
    const inCode = target.tagName === "PRE";
    const key = event.key.toLowerCase();
    if (key === "j" || key === "n" || key === "arrowdown" && !inCode) step(1);
    else if (key === "k" || key === "p" || key === "arrowup" && !inCode) step(-1);
    else if (key === "a") decide(current, "accepted");
    else if (key === "r") decide(current, "rejected");
    else if (key === "u") decide(current, void 0);
    else return;
    event.preventDefault();
  };
  const answers = units.map((unit) => decisions[unit.id]);
  const accepted = answers.filter((each) => each === "accepted").length;
  const rejected = answers.filter((each) => each === "rejected").length;
  const status = left.length ? words.left(left.length, units.length) : words.done(accepted, rejected);
  const marks = React.useMemo(() => ({ add: changeLabels?.added ?? "Added:", remove: changeLabels?.removed ?? "Removed:", highlight: "" }), [changeLabels?.added, changeLabels?.removed]);
  const held = React.useRef(words);
  if (["accept", "reject", "accepted", "rejected", "undo"].some((key) => held.current[key] !== words[key])) held.current = words;
  return /* @__PURE__ */ jsxs("div", { ref: root, "data-yunui": "artifact-review", className: "group/review", onKeyDown, children: [
    /* @__PURE__ */ jsx("div", { className: "px-1", children: files.map((file) => {
      const mine = units.filter((unit) => unit.file === file);
      const hunked = Boolean(file.hunks?.length);
      const open = mine.filter((unit) => !decisions[unit.id]).length;
      return /* @__PURE__ */ jsxs("section", { "aria-label": file.name, children: [
        hunked && /* @__PURE__ */ jsx("div", { className: "flex min-h-8 min-w-0 items-center gap-2 ps-3 pe-3", children: /* @__PURE__ */ jsx(
          ChangeName,
          {
            file,
            beside: (
              // the foot of the card counts them too, so a narrow row leaves its room to the name
              /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground @max-[28rem]/card:sr-only", children: open ? words.left(open, mine.length) : words.done(mine.filter((unit) => decisions[unit.id] === "accepted").length, mine.filter((unit) => decisions[unit.id] === "rejected").length) })
            )
          }
        ) }),
        mine.map((unit) => /* @__PURE__ */ jsx(
          ReviewUnit,
          {
            unit,
            decision: decisions[unit.id],
            current: unit.id === current,
            disabled: Boolean(review.disabled),
            words: held.current,
            marks,
            showAll: changeLabels?.showAll,
            decide,
            choose: setChosen,
            short
          },
          unit.id
        ))
      ] }, file.name);
    }) }),
    /* @__PURE__ */ jsxs("div", { className: "flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 pb-3 ps-4 pe-4 pt-1", children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex w-4 shrink-0 justify-center", children: /* @__PURE__ */ jsx(Squares, { ...progress(answers), cell: progress(answers).side === 2 ? 5 : 4, gap: progress(answers).side === 2 ? 2 : 1.5 }) }),
      /* @__PURE__ */ jsx("span", { role: "status", "aria-live": "polite", className: "min-w-0 flex-1 text-xs tabular-nums text-muted-foreground", children: /* @__PURE__ */ jsx("span", { className: "yunui-swap-in inline-block", children: status }, status) }),
      /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "hidden items-center gap-2 text-2xs text-muted-foreground opacity-0 group-has-[:focus-visible]/review:opacity-100 [@media(hover:hover)]:@min-[28rem]/card:flex", children: [
        /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(Kbd, { children: "A" }),
          words.accept
        ] }),
        /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(Kbd, { children: "R" }),
          words.reject
        ] })
      ] }),
      /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "secondary", disabled: review.disabled, onClick: () => write(left.map((unit) => unit.id), "accepted"), className: cn("shrink-0", !left.length && "invisible"), children: words.acceptAll })
    ] })
  ] });
}

export { ArtifactReview, reviewUnits };
//# sourceMappingURL=artifact-review.js.map
//# sourceMappingURL=artifact-review.js.map