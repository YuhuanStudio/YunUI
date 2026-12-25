"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button } from "../../primitives/button";
import { Checkbox } from "../../primitives/checkbox";
import { Input } from "../../primitives/input";
import { RadioGroup, RadioGroupItem } from "../../primitives/radio-group";
import { ResultLine } from "./result-line";

export type QuizAnswer = number | number[] | boolean | string | null;

export interface QuizQuestionView {
  id: string;
  type: "single" | "multi" | "truefalse" | "short";
  prompt: string;
  choices?: string[];
  /** where it came from ("講義.pdf p.3"), shown small under the prompt */
  source?: React.ReactNode;
}

export interface QuizResultItem {
  id: string;
  correct: boolean;
  /** the correct answer, in the question's own terms (index / indexes / boolean / text) */
  answer?: QuizAnswer;
  explanation?: string;
  /** a grader's note (short answers) */
  feedback?: string;
}

export interface QuizCardLabels {
  questions?: (n: number) => string;
  submit?: string;
  submitting?: string;
  retry?: string;
  score?: (right: number, total: number) => string;
  correct?: string;
  wrong?: string;
  answerIs?: string;
  yourAnswer?: string;
  trueLabel?: string;
  falseLabel?: string;
  shortPlaceholder?: string;
  unanswered?: (n: number) => string;
  multiHint?: string;
}

const DEFAULT_LABELS: Required<QuizCardLabels> = {
  questions: (n) => `${n} ${n === 1 ? "question" : "questions"}`,
  submit: "Submit",
  submitting: "Grading…",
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
  multiHint: "Select all that apply",
};

export interface QuizCardProps {
  title: React.ReactNode;
  intro?: React.ReactNode;
  questions: QuizQuestionView[];
  answers: Record<string, QuizAnswer>;
  onAnswersChange: (answers: Record<string, QuizAnswer>) => void;
  /** set after grading: answers lock and each question shows right / wrong, the answer and the explanation */
  results?: QuizResultItem[] | null;
  onSubmit: () => void;
  onRetry?: () => void;
  submitting?: boolean;
  /** render a prompt / choice / explanation (Markdown, math); plain text by default */
  renderText?: (text: string) => React.ReactNode;
  /** extra controls in the header (export, open in a panel…) */
  actions?: React.ReactNode;
  labels?: QuizCardLabels;
  className?: string;
}

/**
 * A learning component: a quiz an assistant made (single choice, multiple choice, true or false, short answer). The host
 * owns the data and grading: it passes questions without answers, keeps the answers (controlled), submits, and passes
 * back a result per question. Prompts and explanations can be rich (`renderText`, e.g. Markdown with math).
 */
export function QuizCard({ title, intro, questions, answers, onAnswersChange, results, onSubmit, onRetry, submitting, renderText, actions, labels, className }: QuizCardProps) {
  const L = { ...DEFAULT_LABELS, ...labels };
  const text = (s: string) => (renderText ? renderText(s) : s);
  const graded = !!results;
  const byId = new Map((results ?? []).map((r) => [r.id, r]));
  const set = (id: string, v: QuizAnswer) => onAnswersChange({ ...answers, [id]: v });
  const missing = questions.filter((q) => answers[q.id] === undefined || answers[q.id] === null || answers[q.id] === "" || (Array.isArray(answers[q.id]) && !(answers[q.id] as number[]).length)).length;
  const right = (results ?? []).filter((r) => r.correct).length;

  return (
    <section className={cn("min-w-0 rounded-2xl border border-border bg-card text-foreground", className)} data-yunui="quiz-card">
      <header className="flex min-h-11 items-center gap-2 px-4 pt-2">
        <h3 title={typeof title === "string" ? title : undefined} className="min-w-0 truncate text-sm font-semibold">{title}</h3>
        <p className="shrink-0 text-xs text-muted-foreground">{L.questions(questions.length)}</p>
        <span className="flex-1" />
        {graded && <p className={cn("shrink-0 text-xs font-medium tabular-nums", right === questions.length ? "text-success" : "text-foreground")}>{L.score(right, questions.length)}</p>}
        {actions}
      </header>
      {intro != null && <div className="px-4 pb-1 text-ui text-muted-foreground">{intro}</div>}
      <ol className="flex flex-col pb-1">
        {questions.map((q, i) => {
          const r = byId.get(q.id);
          const a = answers[q.id];
          const name = `quiz-${q.id}`;
          return (
            <li key={q.id} className="px-4 py-2.5" data-state={r ? (r.correct ? "correct" : "wrong") : undefined}>
              <div className="flex items-start gap-2">
                <span className="w-5 shrink-0 text-ui leading-6 text-muted-foreground tabular-nums">{i + 1}.</span>
                <div className="min-w-0 flex-1 text-ui font-medium leading-6 [&_p]:m-0">{text(q.prompt)}{q.type === "multi" && <span className="ml-2 inline-block text-xs font-normal text-muted-foreground">{L.multiHint}</span>}</div>
                {r && (
                  <span className={cn("inline-flex shrink-0 items-center gap-1 text-xs leading-6", r.correct ? "text-success" : "text-error")}>
                    {r.correct ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}
                    {r.correct ? L.correct : L.wrong}
                  </span>
                )}
              </div>
              {q.source != null && <p className="pl-7 text-2xs text-muted-foreground">{q.source}</p>}
              <div className="mt-1 pl-5">
                {q.type === "single" || q.type === "truefalse" ? (
                  <RadioGroup
                    value={a === null || a === undefined ? "" : String(q.type === "truefalse" ? (a ? 1 : 0) : a)}
                    onValueChange={(v) => set(q.id, q.type === "truefalse" ? v === "1" : Number(v))}
                    disabled={graded}
                    aria-label={q.prompt.slice(0, 80)}
                    className={q.type === "truefalse" ? "flex flex-wrap gap-1" : "gap-0"}
                  >
                    {(q.type === "truefalse" ? [L.trueLabel, L.falseLabel] : (q.choices ?? [])).map((c, k) => {
                      const value = q.type === "truefalse" ? (k === 0 ? 1 : 0) : k;
                      const chosen = q.type === "truefalse" ? a === (k === 0) : a === k;
                      const isAnswer = r?.answer !== undefined && (q.type === "truefalse" ? r.answer === (k === 0) : r.answer === k);
                      return (
                        <Option key={k} id={`${name}-${k}`} chosen={chosen} isAnswer={graded && isAnswer} wrongPick={graded && chosen && !isAnswer}>
                          <RadioGroupItem value={String(value)} id={`${name}-${k}`} className="mt-[3px] shrink-0" />
                          <span className="min-w-0 flex-1 [&_p]:m-0">{q.type === "single" ? text(c as string) : c}</span>
                        </Option>
                      );
                    })}
                  </RadioGroup>
                ) : q.type === "multi" ? (
                  <div className="flex flex-col" role="group" aria-label={`${q.prompt.slice(0, 60)} · ${L.multiHint}`}>
                    {(q.choices ?? []).map((c, k) => {
                      const list = Array.isArray(a) ? a : [];
                      const chosen = list.includes(k);
                      const isAnswer = Array.isArray(r?.answer) && (r!.answer as number[]).includes(k);
                      return (
                        <Option key={k} id={`${name}-${k}`} chosen={chosen} isAnswer={graded && isAnswer} wrongPick={graded && chosen && !isAnswer}>
                          <Checkbox id={`${name}-${k}`} checked={chosen} disabled={graded} onCheckedChange={(on) => set(q.id, on ? [...list, k].sort() : list.filter((x) => x !== k))} className="mt-[3px] shrink-0" />
                          <span className="min-w-0 flex-1 [&_p]:m-0">{text(c)}</span>
                        </Option>
                      );
                    })}
                  </div>
                ) : (
                  <Input value={typeof a === "string" ? a : ""} onChange={(e) => set(q.id, e.target.value)} disabled={graded} placeholder={L.shortPlaceholder} aria-label={`${i + 1}. ${q.prompt.slice(0, 60)}`} className="ml-2 w-[calc(100%-0.5rem)] max-w-sm" />
                )}
              </div>
              {r && (
                <div className="mt-1 ml-7 space-y-1 text-ui leading-relaxed text-muted-foreground">
                  {q.type === "short" && r.answer !== undefined && <ResultLine correct label={L.answerIs}>{String(r.answer)}</ResultLine>}
                  {r.feedback && <p className="text-xs">{r.feedback}</p>}
                  {r.explanation && <div className="[&_p]:m-0">{text(r.explanation)}</div>}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <footer className="flex items-center justify-end gap-3 px-4 pb-3 pt-1">
        {!graded && missing > 0 && <span className="mr-auto text-xs text-muted-foreground">{L.unanswered(missing)}</span>}
        {graded ? (
          onRetry && (
            <Button size="sm" variant="secondary" onClick={onRetry}>
              {L.retry}
            </Button>
          )
        ) : (
          <Button size="sm" variant="primary" onClick={onSubmit} disabled={submitting}>
            {submitting ? L.submitting : L.submit}
          </Button>
        )}
      </footer>
    </section>
  );
}

/** One choice: a row that tints under the pointer. The radio or checkbox alone marks what is chosen; after grading only the icon has colour. */
function Option({ id, chosen, isAnswer, wrongPick, children }: { id: string; chosen: boolean; isAnswer: boolean; wrongPick: boolean; children: React.ReactNode }) {
  return (
    <label
      htmlFor={id}
      data-state={isAnswer ? "answer" : wrongPick ? "wrong" : chosen ? "chosen" : undefined}
      className="flex min-h-8 cursor-pointer items-start gap-2.5 rounded-xl px-2 py-1 text-ui leading-6 transition-colors duration-(--dur-fast) hover:bg-hover has-[:disabled]:cursor-default has-[:disabled]:hover:bg-transparent"
    >
      {children}
      {isAnswer ? <Check aria-hidden className="mt-1 size-4 shrink-0 text-success" /> : wrongPick ? <X aria-hidden className="mt-1 size-4 shrink-0 text-error" /> : null}
    </label>
  );
}
