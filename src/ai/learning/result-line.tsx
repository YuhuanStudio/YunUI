"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "../../lib/cn";

/** One graded line: a small mark in the result's colour, then plain text. Colour says right or wrong once; the words stay quiet. */
export function ResultLine({ correct, label, className, children }: { correct: boolean; label?: string; className?: string; children: React.ReactNode }) {
  const Mark = correct ? Check : X;
  return (
    <div data-result={correct ? "correct" : "wrong"} className={cn("flex items-start gap-1.5 text-xs leading-5", className)}>
      <Mark aria-hidden className={cn("mt-[3px] size-3.5 shrink-0", correct ? "text-success" : "text-error")} />
      {label && <span className="shrink-0 text-muted-foreground">{label}</span>}
      <div className="min-w-0 flex-1 text-foreground [&_p]:m-0">{children}</div>
    </div>
  );
}
