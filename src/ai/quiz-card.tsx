"use client";

import * as React from "react";
import { BookMarked, Check, ClipboardCheck, FileText, Globe, NotebookPen, X } from "lucide-react";
import { cn } from "../lib/cn";
import { Button, IconButton, Input } from "../primitives";
import { Checkbox } from "../primitives/checkbox";
import { RadioGroup, RadioGroupItem } from "../primitives/radio-group";
import { IconTile } from "../patterns/brand-icons";

/*
 * QuizCard: an interactive quiz an assistant made (single choice, multiple choice, true/false,
 * short answer). The host owns the data and grading: it passes questions without answers,
 * keeps the answers (controlled), submits, and passes back results with the correct answer and
 * an explanation per question. Prompts and explanations can be rich (renderText, e.g. Markdown
 * with math). Every visible string has an English default and a `labels` override.
 *
 * ArtifactCard: a compact card for something an assistant produced (a note, a study guide, a
 * report), with a leading tile, a title, a meta line and host actions.
 */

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
  questions: (n) => `${n} questions`,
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

export function QuizCard({ title, intro, questions, answers, onAnswersChange, results, onSubmit, onRetry, submitting, renderText, actions, labels, className }: QuizCardProps) {
  const L = { ...DEFAULT_LABELS, ...labels };
  const text = (s: string) => (renderText ? renderText(s) : s);
  const graded = !!results;
  const byId = new Map((results ?? []).map((r) => [r.id, r]));
  const set = (id: string, v: QuizAnswer) => onAnswersChange({ ...answers, [id]: v });
  const missing = questions.filter((q) => answers[q.id] === undefined || answers[q.id] === null || answers[q.id] === "" || (Array.isArray(answers[q.id]) && !(answers[q.id] as number[]).length)).length;
  const right = (results ?? []).filter((r) => r.correct).length;

  return (
    <section className={cn("rounded-xl border border-border bg-card text-card-foreground", className)} data-yunui="quiz-card">
      <header className="flex min-h-11 items-center gap-2 px-4 pt-2">
        <h3 className="min-w-0 truncate text-sm font-semibold">{title}</h3>
        <p className="shrink-0 text-xs text-muted-foreground">{L.questions(questions.length)}</p>
        <span className="flex-1" />
        {graded && <p className={cn("shrink-0 text-xs font-medium tabular-nums", right === questions.length ? "text-success" : "text-foreground")}>{L.score(right, questions.length)}</p>}
        {actions}
      </header>
      {intro != null && <div className="px-4 pb-1 text-[13px] text-muted-foreground">{intro}</div>}
      <ol className="flex flex-col pb-1">
        {questions.map((q, i) => {
          const r = byId.get(q.id);
          const a = answers[q.id];
          const name = `quiz-${q.id}`;
          return (
            <li key={q.id} className="px-4 py-2.5" data-state={r ? (r.correct ? "correct" : "wrong") : undefined}>
              <div className="flex items-start gap-2">
                <span className="w-4 shrink-0 text-[13px] leading-6 text-muted-foreground tabular-nums">{i + 1}.</span>
                <div className="min-w-0 flex-1 text-[13px] font-medium leading-6 [&_p]:m-0">{text(q.prompt)}{q.type === "multi" && <span className="ml-2 inline-block text-xs font-normal text-muted-foreground">{L.multiHint}</span>}</div>
                {r && (
                  <span className={cn("inline-flex shrink-0 items-center gap-1 text-xs leading-6", r.correct ? "text-success" : "text-error")}>
                    {r.correct ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}
                    {r.correct ? L.correct : L.wrong}
                  </span>
                )}
              </div>
              {q.source != null && <p className="pl-6 text-[11px] text-muted-foreground">{q.source}</p>}
              <div className="mt-1 pl-4">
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
                  <Input value={typeof a === "string" ? a : ""} onChange={(e) => set(q.id, e.target.value)} disabled={graded} placeholder={L.shortPlaceholder} aria-label={`${i + 1}. ${q.prompt.slice(0, 60)}`} className="ml-2 h-8 w-[calc(100%-0.5rem)] max-w-sm text-[13px]" />
                )}
              </div>
              {r && (
                <div className="mt-1 ml-6 space-y-1 text-[13px] leading-relaxed text-muted-foreground">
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

/** One graded line: a small mark in the result's colour, then plain text. Colour says right or wrong once; the words stay quiet. */
function ResultLine({ correct, label, className, children }: { correct: boolean; label?: string; className?: string; children: React.ReactNode }) {
  const Mark = correct ? Check : X;
  return (
    <div data-result={correct ? "correct" : "wrong"} className={cn("flex items-start gap-1.5 text-xs leading-5", className)}>
      <Mark aria-hidden className={cn("mt-[3px] size-3.5 shrink-0", correct ? "text-success" : "text-error")} />
      {label && <span className="shrink-0 text-muted-foreground">{label}</span>}
      <div className="min-w-0 flex-1 text-foreground [&_p]:m-0">{children}</div>
    </div>
  );
}

/** One choice: a plain row that tints under the pointer and stays tinted while chosen. After grading only the icon has colour. */
function Option({ id, chosen, isAnswer, wrongPick, children }: { id: string; chosen: boolean; isAnswer: boolean; wrongPick: boolean; children: React.ReactNode }) {
  return (
    <label
      htmlFor={id}
      data-state={isAnswer ? "answer" : wrongPick ? "wrong" : chosen ? "chosen" : undefined}
      className={cn(
        "flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1 text-[13px] leading-6 transition-colors duration-(--dur-fast)",
        "hover:bg-muted/60 has-[:disabled]:cursor-default has-[:disabled]:hover:bg-transparent",
        chosen && "bg-muted/60 has-[:disabled]:hover:bg-muted/60",
      )}
    >
      {children}
      {isAnswer ? <Check aria-hidden className="mt-1 size-4 shrink-0 text-success" /> : wrongPick ? <X aria-hidden className="mt-1 size-4 shrink-0 text-error" /> : null}
    </label>
  );
}

/** What a stored study artifact is; picks its default mark. */
export type ArtifactKind = "note" | "pack" | "quiz" | "source";

const KIND_ICON: Record<ArtifactKind, React.ComponentType> = { note: NotebookPen, pack: BookMarked, quiz: ClipboardCheck, source: Globe };

/** The mark of an artifact kind (a bare icon), for places that bring their own tile. */
export function ArtifactKindIcon({ kind }: { kind: ArtifactKind }) {
  const Icon = KIND_ICON[kind] ?? FileText;
  return <Icon />;
}

/** The mark of an artifact kind in YunUI's rounded-square tile: one place that knows a note from a pack from a quiz. */
export function ArtifactKindTile({ kind, size = 36, className }: { kind: ArtifactKind; size?: number; className?: string }) {
  return (
    <IconTile size={size} className={className}>
      <ArtifactKindIcon kind={kind} />
    </IconTile>
  );
}

export interface ArtifactCardProps {
  title: React.ReactNode;
  /** What it is: its default mark (note, pack, quiz, source). `icon` wins when both are given. */
  kind?: ArtifactKind;
  /** `card` (default) is a bordered card; `row` is a borderless line for a list, with a smaller mark and a hover tint. */
  variant?: "card" | "row";
  /** "Study guide · 12 sections" */
  meta?: React.ReactNode;
  /** the leading mark (an icon); a document icon by default */
  icon?: React.ReactNode;
  /** host actions (open, export…) */
  actions?: React.ReactNode;
  onOpen?: () => void;
  openLabel?: string;
  className?: string;
}

/** A compact card for something an assistant produced: a note, a study guide, a report. */
export function ArtifactCard({ title, kind, variant = "card", meta, icon, actions, onOpen, openLabel, className }: ArtifactCardProps) {
  const row = variant === "row";
  return (
    <div
      className={cn("group flex items-center gap-3 rounded-xl text-card-foreground", row ? "px-2 py-2 transition-colors hover:bg-muted/40" : "border border-border bg-card px-3 py-2.5", className)}
      data-yunui="artifact-card"
      data-variant={variant}
    >
      <IconTile size={row ? 32 : 36}>{icon ?? (kind ? <ArtifactKindIcon kind={kind} /> : <FileText />)}</IconTile>
      {onOpen ? (
        <button type="button" onClick={onOpen} aria-label={openLabel} className="min-w-0 flex-1 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="block truncate text-sm font-medium">{title}</span>
          {meta != null && <span className="block truncate text-xs text-muted-foreground">{meta}</span>}
        </button>
      ) : (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{title}</p>
          {meta != null && <p className="truncate text-xs text-muted-foreground">{meta}</p>}
        </div>
      )}
      {actions != null && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  );
}


export interface MistakeCardLabels {
  /** "Your answer" */
  given?: string;
  /** "Answer" */
  answer?: string;
  /** shown when the question was left blank. Default "(no answer)". */
  noAnswer?: string;
  /** Accessible name of the resolve button. Default "I know this now". */
  resolve?: string;
}

export interface MistakeCardProps {
  prompt: string;
  /** What the student answered; empty = left blank. */
  given?: string | null;
  /** The correct answer, in the question's own terms. */
  answer: string;
  explanation?: string;
  /** A muted line: how often it was missed, the subject. */
  meta?: React.ReactNode;
  /** Mark it learned. The button shows only when given. */
  onResolve?: () => void;
  /** Render text (Markdown, math); plain by default. */
  renderText?: (text: string) => React.ReactNode;
  labels?: MistakeCardLabels;
  className?: string;
}

/**
 * One question the student got wrong: the prompt, what they answered and what was right (marked
 * the way `QuizCard` marks a graded question), and a way to say "I know this now".
 */
export function MistakeCard({ prompt, given, answer, explanation, meta, onResolve, renderText, labels, className }: MistakeCardProps) {
  const text = (s: string) => (renderText ? renderText(s) : s);
  return (
    <div data-yunui="mistake-card" className={cn("flex items-start gap-3 py-2", className)}>
      <div className="min-w-0 flex-1">
        <div className="line-clamp-2 text-[13px] font-medium leading-6 [&_p]:m-0">{text(prompt)}</div>
        <ResultLine correct={false} label={labels?.given ?? "Your answer"} className="mt-0.5">
          {given ? text(given) : <span className="text-muted-foreground">{labels?.noAnswer ?? "(no answer)"}</span>}
        </ResultLine>
        <ResultLine correct label={labels?.answer ?? "Answer"} className="mt-0.5">
          {text(answer)}
          {explanation && <div className="text-muted-foreground [&_p]:m-0">{text(explanation)}</div>}
        </ResultLine>
        {meta != null && <p className="mt-1 text-[11px] text-muted-foreground">{meta}</p>}
      </div>
      {onResolve && (
        <IconButton size="sm" className="size-7" label={labels?.resolve ?? "I know this now"} icon={<Check className="size-4" />} onClick={onResolve} />
      )}
    </div>
  );
}
