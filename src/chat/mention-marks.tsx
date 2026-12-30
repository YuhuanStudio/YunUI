"use client";

import * as React from "react";
import type { MentionSpan } from "./mention-inner";

/** A part of the plain words; `marked` is what an input method is still writing. */
function plain(text: string, from: number, to: number, marked?: readonly [number, number] | null) {
  if (!marked || marked[1] <= from || marked[0] >= to) return text.slice(from, to);
  const a = Math.max(from, marked[0]);
  const b = Math.min(to, marked[1]);
  return <>{text.slice(from, a)}<span className="underline underline-offset-4">{text.slice(a, b)}</span>{text.slice(b, to)}</>;
}

/**
 * A text with its mentions as quiet capsules, the same in the composer and in a sent message. The ground is painted
 * outwards and the icon lies over the `@`, so not one character moves: the text is as wide as without them, and
 * copying it gives `@Label`.
 */
export function MentionMarks({ text, spans, marked }: { text: string; spans: readonly MentionSpan[]; marked?: readonly [number, number] | null }) {
  const out: React.ReactNode[] = [];
  let done = 0;
  spans.forEach(({ start, end, mention }, index) => {
    out.push(<React.Fragment key={`t${index}`}>{plain(text, done, start, marked)}</React.Fragment>);
    out.push(
      <span key={index} data-yunui="mention" className="rounded-full bg-selected shadow-[-2px_0_0_var(--color-selected),2px_0_0_var(--color-selected)] [box-decoration-break:clone]">
        {mention.icon == null ? "@" : (
          <span className="relative">
            <span className="text-transparent">@</span>
            <span aria-hidden className="absolute inset-0 flex select-none items-center justify-center text-[0.8125em] leading-none [&>img]:size-[1em] [&>svg]:size-[1em]">{mention.icon}</span>
          </span>
        )}
        {text.slice(start + 1, end)}
      </span>,
    );
    done = end;
  });
  out.push(<React.Fragment key="end">{plain(text, done, text.length, marked)}</React.Fragment>);
  return <>{out}</>;
}
