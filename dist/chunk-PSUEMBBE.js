"use client";
import { IconTile } from './chunk-QIVY7LN5.js';
import { RadioGroup, RadioGroupItem } from './chunk-QIRW4LEZ.js';
import { Input } from './chunk-IJPFQWOH.js';
import { Checkbox } from './chunk-LRGXNVPD.js';
import { Badge } from './chunk-SP7DUSTN.js';
import { Button } from './chunk-FPLQ3UT3.js';
import { cn } from './chunk-HB7CGNBN.js';
import { ClipboardCheck, Check, X, Globe, BookMarked, NotebookPen, FileText } from 'lucide-react';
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
var letter = (i) => String.fromCharCode(65 + i);
function QuizCard({ title, intro, questions, answers, onAnswersChange, results, onSubmit, onRetry, submitting, renderText, actions, labels, className }) {
  const L = { ...DEFAULT_LABELS, ...labels };
  const text = (s) => renderText ? renderText(s) : s;
  const graded = !!results;
  const byId = new Map((results ?? []).map((r) => [r.id, r]));
  const set = (id, v) => onAnswersChange({ ...answers, [id]: v });
  const missing = questions.filter((q) => answers[q.id] === void 0 || answers[q.id] === null || answers[q.id] === "" || Array.isArray(answers[q.id]) && !answers[q.id].length).length;
  const right = (results ?? []).filter((r) => r.correct).length;
  return /* @__PURE__ */ jsxs("section", { className: cn("rounded-2xl border border-border bg-card text-card-foreground", className), "data-yunui": "quiz-card", children: [
    /* @__PURE__ */ jsxs("header", { className: "flex items-center gap-3 border-b border-border px-4 py-3", children: [
      /* @__PURE__ */ jsx(IconTile, { size: 32, children: /* @__PURE__ */ jsx(ClipboardCheck, {}) }),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsx("h3", { className: "truncate text-sm font-semibold", children: title }),
        /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: L.questions(questions.length) })
      ] }),
      graded && /* @__PURE__ */ jsx(Badge, { variant: right === questions.length ? "success" : "outline", className: "shrink-0 tabular-nums", children: L.score(right, questions.length) }),
      actions
    ] }),
    intro != null && /* @__PURE__ */ jsx("div", { className: "px-4 pt-3 text-sm text-muted-foreground", children: intro }),
    /* @__PURE__ */ jsx("ol", { className: "flex flex-col divide-y divide-border", children: questions.map((q, i) => {
      const r = byId.get(q.id);
      const a = answers[q.id];
      const name = `quiz-${q.id}`;
      return /* @__PURE__ */ jsxs("li", { className: "px-4 py-4", "data-state": r ? r.correct ? "correct" : "wrong" : void 0, children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsxs("span", { className: "mt-0.5 w-5 shrink-0 text-sm font-medium text-muted-foreground tabular-nums", children: [
            i + 1,
            "."
          ] }),
          /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1 text-sm leading-relaxed [&_p]:m-0", children: text(q.prompt) }),
          r && /* @__PURE__ */ jsxs("span", { className: cn("inline-flex shrink-0 items-center gap-1 text-xs font-medium", r.correct ? "text-success" : "text-error"), children: [
            r.correct ? /* @__PURE__ */ jsx(Check, { className: "size-3.5", "aria-hidden": true }) : /* @__PURE__ */ jsx(X, { className: "size-3.5", "aria-hidden": true }),
            r.correct ? L.correct : L.wrong
          ] })
        ] }),
        q.source != null && /* @__PURE__ */ jsx("p", { className: "mt-1 pl-7 text-[11px] text-muted-foreground", children: q.source }),
        /* @__PURE__ */ jsx("div", { className: "mt-3 pl-7", children: q.type === "single" || q.type === "truefalse" ? /* @__PURE__ */ jsx(
          RadioGroup,
          {
            value: a === null || a === void 0 ? "" : String(q.type === "truefalse" ? a ? 1 : 0 : a),
            onValueChange: (v) => set(q.id, q.type === "truefalse" ? v === "1" : Number(v)),
            disabled: graded,
            "aria-label": q.prompt.slice(0, 80),
            className: "gap-1.5",
            children: (q.type === "truefalse" ? [L.trueLabel, L.falseLabel] : q.choices ?? []).map((c, k) => {
              const value = q.type === "truefalse" ? k === 0 ? 1 : 0 : k;
              const chosen = q.type === "truefalse" ? a === (k === 0) : a === k;
              const isAnswer = r?.answer !== void 0 && (q.type === "truefalse" ? r.answer === (k === 0) : r.answer === k);
              return /* @__PURE__ */ jsxs(Option, { id: `${name}-${k}`, chosen, isAnswer: graded && isAnswer, wrongPick: graded && chosen && !isAnswer, mark: q.type === "single" ? letter(k) : void 0, children: [
                /* @__PURE__ */ jsx(RadioGroupItem, { value: String(value), id: `${name}-${k}`, className: "mt-0.5 shrink-0" }),
                /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 [&_p]:m-0", children: q.type === "single" ? text(c) : c })
              ] }, k);
            })
          }
        ) : q.type === "multi" ? /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1.5", role: "group", "aria-label": `${q.prompt.slice(0, 60)} \xB7 ${L.multiHint}`, children: [
          /* @__PURE__ */ jsx("p", { className: "text-[11px] text-muted-foreground", children: L.multiHint }),
          (q.choices ?? []).map((c, k) => {
            const list = Array.isArray(a) ? a : [];
            const chosen = list.includes(k);
            const isAnswer = Array.isArray(r?.answer) && r.answer.includes(k);
            return /* @__PURE__ */ jsxs(Option, { id: `${name}-${k}`, chosen, isAnswer: graded && isAnswer, wrongPick: graded && chosen && !isAnswer, mark: letter(k), children: [
              /* @__PURE__ */ jsx(Checkbox, { id: `${name}-${k}`, checked: chosen, disabled: graded, onCheckedChange: (on) => set(q.id, on ? [...list, k].sort() : list.filter((x) => x !== k)), className: "mt-0.5 shrink-0" }),
              /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 [&_p]:m-0", children: text(c) })
            ] }, k);
          })
        ] }) : /* @__PURE__ */ jsx(Input, { value: typeof a === "string" ? a : "", onChange: (e) => set(q.id, e.target.value), disabled: graded, placeholder: L.shortPlaceholder, "aria-label": `${i + 1}. ${q.prompt.slice(0, 60)}`, className: "h-9" }) }),
        r && /* @__PURE__ */ jsxs(ResultNote, { correct: r.correct, className: "mt-3 ml-7 text-sm", children: [
          q.type === "short" && r.answer !== void 0 && /* @__PURE__ */ jsxs("p", { className: "text-xs", children: [
            /* @__PURE__ */ jsxs("span", { className: "font-medium", children: [
              L.answerIs,
              "\uFF1A"
            ] }),
            String(r.answer)
          ] }),
          r.feedback && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: r.feedback }),
          r.explanation && /* @__PURE__ */ jsx("div", { className: "mt-1 text-[13px] leading-relaxed text-foreground/90 [&_p]:m-0", children: text(r.explanation) })
        ] })
      ] }, q.id);
    }) }),
    /* @__PURE__ */ jsxs("footer", { className: "flex items-center justify-end gap-3 border-t border-border px-4 py-3", children: [
      !graded && missing > 0 && /* @__PURE__ */ jsx("span", { className: "mr-auto text-xs text-muted-foreground", children: L.unanswered(missing) }),
      graded ? onRetry && /* @__PURE__ */ jsx(Button, { size: "sm", variant: "secondary", onClick: onRetry, children: L.retry }) : /* @__PURE__ */ jsx(Button, { size: "sm", variant: "primary", onClick: onSubmit, disabled: submitting, children: submitting ? L.submitting : L.submit })
    ] })
  ] });
}
function ResultNote({ correct, className, children }) {
  return /* @__PURE__ */ jsx("div", { className: cn("rounded-lg border px-3 py-2", correct ? "border-success-soft bg-success-soft" : "border-error-soft bg-error-soft", className), children });
}
function Option({ id, chosen, isAnswer, wrongPick, mark, children }) {
  return /* @__PURE__ */ jsxs(
    "label",
    {
      htmlFor: id,
      "data-state": isAnswer ? "answer" : wrongPick ? "wrong" : chosen ? "chosen" : void 0,
      className: cn(
        "flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors",
        "border-border hover:bg-muted/40 has-[:disabled]:cursor-default has-[:disabled]:hover:bg-transparent",
        chosen && "border-foreground/40 bg-muted/40",
        isAnswer && "border-[color:var(--success)] bg-success-soft",
        wrongPick && "border-[color:var(--error)] bg-error-soft"
      ),
      children: [
        mark && /* @__PURE__ */ jsx("span", { className: "mt-px w-4 shrink-0 text-xs font-medium text-muted-foreground", children: mark }),
        children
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
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "mistake-card", className: cn("flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted/40", className), children: [
    /* @__PURE__ */ jsx(IconTile, { size: 32, children: /* @__PURE__ */ jsx(ClipboardCheck, {}) }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("div", { className: "line-clamp-2 text-sm [&_p]:m-0", children: text(prompt) }),
      /* @__PURE__ */ jsxs(ResultNote, { correct: false, className: "mt-1.5 py-1.5 text-xs", children: [
        /* @__PURE__ */ jsxs("span", { className: "font-medium", children: [
          labels?.given ?? "Your answer",
          "\uFF1A"
        ] }),
        given ? text(given) : labels?.noAnswer ?? "(no answer)"
      ] }),
      /* @__PURE__ */ jsxs(ResultNote, { correct: true, className: "mt-1 py-1.5 text-xs", children: [
        /* @__PURE__ */ jsxs("span", { className: "font-medium", children: [
          labels?.answer ?? "Answer",
          "\uFF1A"
        ] }),
        text(answer),
        explanation && /* @__PURE__ */ jsx("div", { className: "mt-1 text-foreground/90 [&_p]:m-0", children: text(explanation) })
      ] }),
      meta != null && /* @__PURE__ */ jsx("p", { className: "mt-1 text-[11px] text-muted-foreground", children: meta })
    ] }),
    onResolve && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        "aria-label": labels?.resolve ?? "I know this now",
        title: labels?.resolve ?? "I know this now",
        onClick: onResolve,
        className: "shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        children: /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-4" })
      }
    )
  ] });
}

export { ArtifactCard, ArtifactKindIcon, ArtifactKindTile, MistakeCard, QuizCard };
//# sourceMappingURL=chunk-PSUEMBBE.js.map
//# sourceMappingURL=chunk-PSUEMBBE.js.map