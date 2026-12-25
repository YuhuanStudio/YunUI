"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/cn";
import { IconAction } from "../../primitives/parts";
import { ResultLine } from "./result-line";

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
  /** What the person answered; empty = left blank. */
  given?: string | null;
  /** The correct answer, in the question's own terms. */
  answer: string;
  explanation?: string;
  /** A muted line: how often it was missed, the topic. */
  meta?: React.ReactNode;
  /** Mark it learned. The button shows only when given. */
  onResolve?: () => void;
  /** Render text (Markdown, math); plain by default. */
  renderText?: (text: string) => React.ReactNode;
  labels?: MistakeCardLabels;
  className?: string;
}

/**
 * A learning component. One question answered wrongly: the prompt, what was answered and what was right (marked
 * the way `QuizCard` marks a graded question), and a way to say "I know this now".
 */
export function MistakeCard({ prompt, given, answer, explanation, meta, onResolve, renderText, labels, className }: MistakeCardProps) {
  const text = (s: string) => (renderText ? renderText(s) : s);
  return (
    <div data-yunui="mistake-card" className={cn("flex items-start gap-3 py-2", className)}>
      <div className="min-w-0 flex-1">
        <div className="line-clamp-2 text-ui font-medium leading-6 [&_p]:m-0">{text(prompt)}</div>
        <ResultLine correct={false} label={labels?.given ?? "Your answer"} className="mt-0.5">
          {given ? text(given) : <span className="text-muted-foreground">{labels?.noAnswer ?? "(no answer)"}</span>}
        </ResultLine>
        <ResultLine correct label={labels?.answer ?? "Answer"} className="mt-0.5">
          {text(answer)}
        </ResultLine>
        {/* Level with the labels above, not with the answer's text: a second line starts under the first. */}
        {explanation && <div className="mt-0.5 pl-5 text-xs leading-5 text-muted-foreground [&_p]:m-0">{text(explanation)}</div>}
        {meta != null && <p className="mt-1 text-2xs text-muted-foreground">{meta}</p>}
      </div>
      {onResolve && (
        <IconAction size="md" label={labels?.resolve ?? "I know this now"} onClick={onResolve}>
          <Check aria-hidden />
        </IconAction>
      )}
    </div>
  );
}
