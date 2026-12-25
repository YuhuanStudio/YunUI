"use client";
import { IconTile } from './chunk-QIVY7LN5.js';
import { RadioGroup, RadioGroupItem } from './chunk-QIRW4LEZ.js';
import { IconButton } from './chunk-EW2R36U6.js';
import { Input } from './chunk-IJPFQWOH.js';
import { Checkbox } from './chunk-LRGXNVPD.js';
import { Button } from './chunk-EYNCFHRI.js';
import { cn } from './chunk-HB7CGNBN.js';
import { Check, X, Globe, ClipboardCheck, BookMarked, NotebookPen, FileText } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  questions: (n) => `${n} questions`,
  submit: "Submit",
  submitting: "Grading\u2026",
  retry: "Try again",
  score: (r, t) => `${r} / ${t} correct`,
  correct: "Correct",
  wrong: "Incorrect",
  answerIs: "Answer",
  yourAnswer: "Your answer",
  trueLabel: "True",
  falseLabel: "False",
  shortPlaceholder: "Your answer",
  unanswered: (n) => `${n} unanswered`,
  multiHint: "Select all that apply"
};
function QuizCard({ title, intro, questions, answers, onAnswersChange, results, onSubmit, onRetry, submitting, renderText, actions, labels, className }) {
  const L = { ...DEFAULT_LABELS, ...labels };
  const text = (s) => renderText ? renderText(s) : s;
  const graded = !!results;
  const byId = new Map((results ?? []).map((r) => [r.id, r]));
  const set = (id, v) => onAnswersChange({ ...answers, [id]: v });
  const missing = questions.filter((q) => answers[q.id] === void 0 || answers[q.id] === null || answers[q.id] === "" || Array.isArray(answers[q.id]) && !answers[q.id].length).length;
  const right = (results ?? []).filter((r) => r.correct).length;
  return /* @__PURE__ */ jsxs("section", { className: cn("rounded-xl border border-border bg-card text-card-foreground", className), "data-yunui": "quiz-card", children: [
    /* @__PURE__ */ jsxs("header", { className: "flex min-h-11 items-center gap-2 px-4 pt-2", children: [
      /* @__PURE__ */ jsx("h3", { className: "min-w-0 truncate text-sm font-semibold", children: title }),
      /* @__PURE__ */ jsx("p", { className: "shrink-0 text-xs text-muted-foreground", children: L.questions(questions.length) }),
      /* @__PURE__ */ jsx("span", { className: "flex-1" }),
      graded && /* @__PURE__ */ jsx("p", { className: cn("shrink-0 text-xs font-medium tabular-nums", right === questions.length ? "text-success" : "text-foreground"), children: L.score(right, questions.length) }),
      actions
    ] }),
    intro != null && /* @__PURE__ */ jsx("div", { className: "px-4 pb-1 text-[13px] text-muted-foreground", children: intro }),
    /* @__PURE__ */ jsx("ol", { className: "flex flex-col pb-1", children: questions.map((q, i) => {
      const r = byId.get(q.id);
      const a = answers[q.id];
      const name = `quiz-${q.id}`;
      return /* @__PURE__ */ jsxs("li", { className: "px-4 py-2.5", "data-state": r ? r.correct ? "correct" : "wrong" : void 0, children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsxs("span", { className: "w-4 shrink-0 text-[13px] leading-6 text-muted-foreground tabular-nums", children: [
            i + 1,
            "."
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 text-[13px] font-medium leading-6 [&_p]:m-0", children: [
            text(q.prompt),
            q.type === "multi" && /* @__PURE__ */ jsx("span", { className: "ml-2 inline-block text-xs font-normal text-muted-foreground", children: L.multiHint })
          ] }),
          r && /* @__PURE__ */ jsxs("span", { className: cn("inline-flex shrink-0 items-center gap-1 text-xs leading-6", r.correct ? "text-success" : "text-error"), children: [
            r.correct ? /* @__PURE__ */ jsx(Check, { className: "size-3.5", "aria-hidden": true }) : /* @__PURE__ */ jsx(X, { className: "size-3.5", "aria-hidden": true }),
            r.correct ? L.correct : L.wrong
          ] })
        ] }),
        q.source != null && /* @__PURE__ */ jsx("p", { className: "pl-6 text-[11px] text-muted-foreground", children: q.source }),
        /* @__PURE__ */ jsx("div", { className: "mt-1 pl-4", children: q.type === "single" || q.type === "truefalse" ? /* @__PURE__ */ jsx(
          RadioGroup,
          {
            value: a === null || a === void 0 ? "" : String(q.type === "truefalse" ? a ? 1 : 0 : a),
            onValueChange: (v) => set(q.id, q.type === "truefalse" ? v === "1" : Number(v)),
            disabled: graded,
            "aria-label": q.prompt.slice(0, 80),
            className: q.type === "truefalse" ? "flex flex-wrap gap-1" : "gap-0",
            children: (q.type === "truefalse" ? [L.trueLabel, L.falseLabel] : q.choices ?? []).map((c, k) => {
              const value = q.type === "truefalse" ? k === 0 ? 1 : 0 : k;
              const chosen = q.type === "truefalse" ? a === (k === 0) : a === k;
              const isAnswer = r?.answer !== void 0 && (q.type === "truefalse" ? r.answer === (k === 0) : r.answer === k);
              return /* @__PURE__ */ jsxs(Option, { id: `${name}-${k}`, chosen, isAnswer: graded && isAnswer, wrongPick: graded && chosen && !isAnswer, children: [
                /* @__PURE__ */ jsx(RadioGroupItem, { value: String(value), id: `${name}-${k}`, className: "mt-[3px] shrink-0" }),
                /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 [&_p]:m-0", children: q.type === "single" ? text(c) : c })
              ] }, k);
            })
          }
        ) : q.type === "multi" ? /* @__PURE__ */ jsx("div", { className: "flex flex-col", role: "group", "aria-label": `${q.prompt.slice(0, 60)} \xB7 ${L.multiHint}`, children: (q.choices ?? []).map((c, k) => {
          const list = Array.isArray(a) ? a : [];
          const chosen = list.includes(k);
          const isAnswer = Array.isArray(r?.answer) && r.answer.includes(k);
          return /* @__PURE__ */ jsxs(Option, { id: `${name}-${k}`, chosen, isAnswer: graded && isAnswer, wrongPick: graded && chosen && !isAnswer, children: [
            /* @__PURE__ */ jsx(Checkbox, { id: `${name}-${k}`, checked: chosen, disabled: graded, onCheckedChange: (on) => set(q.id, on ? [...list, k].sort() : list.filter((x) => x !== k)), className: "mt-[3px] shrink-0" }),
            /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 [&_p]:m-0", children: text(c) })
          ] }, k);
        }) }) : /* @__PURE__ */ jsx(Input, { value: typeof a === "string" ? a : "", onChange: (e) => set(q.id, e.target.value), disabled: graded, placeholder: L.shortPlaceholder, "aria-label": `${i + 1}. ${q.prompt.slice(0, 60)}`, className: "ml-2 h-8 w-[calc(100%-0.5rem)] max-w-sm text-[13px]" }) }),
        r && /* @__PURE__ */ jsxs("div", { className: "mt-1 ml-6 space-y-1 text-[13px] leading-relaxed text-muted-foreground", children: [
          q.type === "short" && r.answer !== void 0 && /* @__PURE__ */ jsx(ResultLine, { correct: true, label: L.answerIs, children: String(r.answer) }),
          r.feedback && /* @__PURE__ */ jsx("p", { className: "text-xs", children: r.feedback }),
          r.explanation && /* @__PURE__ */ jsx("div", { className: "[&_p]:m-0", children: text(r.explanation) })
        ] })
      ] }, q.id);
    }) }),
    /* @__PURE__ */ jsxs("footer", { className: "flex items-center justify-end gap-3 px-4 pb-3 pt-1", children: [
      !graded && missing > 0 && /* @__PURE__ */ jsx("span", { className: "mr-auto text-xs text-muted-foreground", children: L.unanswered(missing) }),
      graded ? onRetry && /* @__PURE__ */ jsx(Button, { size: "sm", variant: "secondary", onClick: onRetry, children: L.retry }) : /* @__PURE__ */ jsx(Button, { size: "sm", variant: "primary", onClick: onSubmit, disabled: submitting, children: submitting ? L.submitting : L.submit })
    ] })
  ] });
}
function ResultLine({ correct, label, className, children }) {
  const Mark = correct ? Check : X;
  return /* @__PURE__ */ jsxs("div", { "data-result": correct ? "correct" : "wrong", className: cn("flex items-start gap-1.5 text-xs leading-5", className), children: [
    /* @__PURE__ */ jsx(Mark, { "aria-hidden": true, className: cn("mt-[3px] size-3.5 shrink-0", correct ? "text-success" : "text-error") }),
    label && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-muted-foreground", children: label }),
    /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1 text-foreground [&_p]:m-0", children })
  ] });
}
function Option({ id, chosen, isAnswer, wrongPick, children }) {
  return /* @__PURE__ */ jsxs(
    "label",
    {
      htmlFor: id,
      "data-state": isAnswer ? "answer" : wrongPick ? "wrong" : chosen ? "chosen" : void 0,
      className: cn(
        "flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1 text-[13px] leading-6 transition-colors duration-(--dur-fast)",
        "hover:bg-muted/60 has-[:disabled]:cursor-default has-[:disabled]:hover:bg-transparent",
        chosen && "bg-muted/60 has-[:disabled]:hover:bg-muted/60"
      ),
      children: [
        children,
        isAnswer ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "mt-1 size-4 shrink-0 text-success" }) : wrongPick ? /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: "mt-1 size-4 shrink-0 text-error" }) : null
      ]
    }
  );
}
var KIND_ICON = { note: NotebookPen, pack: BookMarked, quiz: ClipboardCheck, source: Globe };
function ArtifactKindIcon({ kind }) {
  const Icon = KIND_ICON[kind] ?? FileText;
  return /* @__PURE__ */ jsx(Icon, {});
}
function ArtifactKindTile({ kind, size = 36, className }) {
  return /* @__PURE__ */ jsx(IconTile, { size, className, children: /* @__PURE__ */ jsx(ArtifactKindIcon, { kind }) });
}
function ArtifactCard({ title, kind, variant = "card", meta, icon, actions, onOpen, openLabel, className }) {
  const row = variant === "row";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn("group flex items-center gap-3 rounded-xl text-card-foreground", row ? "px-2 py-2 transition-colors hover:bg-muted/40" : "border border-border bg-card px-3 py-2.5", className),
      "data-yunui": "artifact-card",
      "data-variant": variant,
      children: [
        /* @__PURE__ */ jsx(IconTile, { size: row ? 32 : 36, children: icon ?? (kind ? /* @__PURE__ */ jsx(ArtifactKindIcon, { kind }) : /* @__PURE__ */ jsx(FileText, {})) }),
        onOpen ? /* @__PURE__ */ jsxs("button", { type: "button", onClick: onOpen, "aria-label": openLabel, className: "min-w-0 flex-1 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring", children: [
          /* @__PURE__ */ jsx("span", { className: "block truncate text-sm font-medium", children: title }),
          meta != null && /* @__PURE__ */ jsx("span", { className: "block truncate text-xs text-muted-foreground", children: meta })
        ] }) : /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("p", { className: "truncate text-sm font-medium", children: title }),
          meta != null && /* @__PURE__ */ jsx("p", { className: "truncate text-xs text-muted-foreground", children: meta })
        ] }),
        actions != null && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: actions })
      ]
    }
  );
}
function MistakeCard({ prompt, given, answer, explanation, meta, onResolve, renderText, labels, className }) {
  const text = (s) => renderText ? renderText(s) : s;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "mistake-card", className: cn("flex items-start gap-3 py-2", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("div", { className: "line-clamp-2 text-[13px] font-medium leading-6 [&_p]:m-0", children: text(prompt) }),
      /* @__PURE__ */ jsx(ResultLine, { correct: false, label: labels?.given ?? "Your answer", className: "mt-0.5", children: given ? text(given) : /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: labels?.noAnswer ?? "(no answer)" }) }),
      /* @__PURE__ */ jsxs(ResultLine, { correct: true, label: labels?.answer ?? "Answer", className: "mt-0.5", children: [
        text(answer),
        explanation && /* @__PURE__ */ jsx("div", { className: "text-muted-foreground [&_p]:m-0", children: text(explanation) })
      ] }),
      meta != null && /* @__PURE__ */ jsx("p", { className: "mt-1 text-[11px] text-muted-foreground", children: meta })
    ] }),
    onResolve && /* @__PURE__ */ jsx(IconButton, { size: "sm", className: "size-7", label: labels?.resolve ?? "I know this now", icon: /* @__PURE__ */ jsx(Check, { className: "size-4" }), onClick: onResolve })
  ] });
}

export { ArtifactCard, ArtifactKindIcon, ArtifactKindTile, MistakeCard, QuizCard };
//# sourceMappingURL=chunk-WF7IWX6M.js.map
//# sourceMappingURL=chunk-WF7IWX6M.js.map