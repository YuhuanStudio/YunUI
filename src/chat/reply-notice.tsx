"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Button } from "../primitives";
import { TextShimmer } from "../primitives/text-shimmer";

export type ReplyNoticeReason = "rate-limit" | "reconnecting" | "offline" | "unavailable" | "refused" | "stopped" | "failed";

export interface ReplyNoticeLabels {
  /** @defaultValue "Try again" */
  retry?: string;
  /** @defaultValue "Use another model" */
  useAnother?: string;
  /** @defaultValue "Continue" */
  continue?: string;
  /** @defaultValue "Dismiss" */
  dismiss?: string;
  /** The words of the countdown; `time` is "1:05". @defaultValue (time) => `Try again in ${time}` */
  wait?: (time: string) => string;
}

export interface ReplyNoticeProps {
  /** What happened. It picks the dot and the default words. */
  reason: ReplyNoticeReason;
  /** The words beside the dot, instead of the default for `reason`. */
  title?: string;
  /** More about it: a limit, which model, what the provider said. */
  detail?: React.ReactNode;
  /** When a rate limit lifts, in epoch milliseconds. It counts down, and `onRetry` waits for it. */
  retryAt?: number;
  onRetry?: () => void;
  onUseAnother?: () => void;
  onContinue?: () => void;
  onDismiss?: () => void;
  /** `dock` is a box for the space above the composer; `inline` is a line under a reply. @defaultValue "inline" */
  placement?: "inline" | "dock";
  labels?: ReplyNoticeLabels;
  className?: string;
}

const REASONS: Record<ReplyNoticeReason, { title: string; dot: string }> = {
  "rate-limit": { title: "Rate limit reached", dot: "bg-(--warning)" },
  reconnecting: { title: "Reconnecting…", dot: "bg-(--warning)" },
  offline: { title: "You are offline", dot: "bg-(--warning)" },
  unavailable: { title: "This model is unavailable", dot: "bg-(--error)" },
  refused: { title: "The model declined to answer", dot: "bg-faint" },
  stopped: { title: "Stopped part way", dot: "bg-faint" },
  failed: { title: "The reply failed", dot: "bg-(--error)" },
};

const clock = (ms: number) => {
  const all = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(all / 3600), minutes = Math.floor(all / 60) % 60, seconds = String(all % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
};

/** Writes the time left into its own text node, so a second going by renders nothing. */
function Countdown({ until, words, onDone }: { until: number; words: (time: string) => string; onDone: () => void }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const latest = React.useRef({ words, onDone });
  React.useLayoutEffect(() => { latest.current = { words, onDone }; });
  React.useLayoutEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const left = until - Date.now();
      if (left <= 0) return latest.current.onDone();
      if (ref.current) ref.current.textContent = latest.current.words(clock(left));
      // to the next whole second of what is left
      timer = setTimeout(tick, left % 1000 || 1000);
    };
    tick();
    return () => clearTimeout(timer);
  }, [until]);
  return <span ref={ref} data-yunui="reply-notice-countdown" className="whitespace-nowrap tabular-nums" />;
}

/**
 * Why a reply is not there, or not whole, and what can be done: a rate limit with its countdown, a lost connection,
 * a model that cannot be used, a refusal, a reply that stopped. A dot and words; the host decides what happened.
 */
export function ReplyNotice({ reason, title, detail, retryAt, onRetry, onUseAnother, onContinue, onDismiss, placement = "inline", labels, className }: ReplyNoticeProps) {
  const { title: fallback, dot } = REASONS[reason];
  const [over, setOver] = React.useState<number>();
  const waiting = retryAt !== undefined && over !== retryAt;
  const words = title ?? fallback;
  const dock = placement === "dock";
  const acts = Boolean(onRetry || onUseAnother || onContinue || onDismiss);
  return (
    <div
      data-yunui="reply-notice"
      data-reason={reason}
      data-placement={placement}
      className={cn("@container min-w-0 text-ui", dock && "mb-2 rounded-2xl border border-border bg-card py-1.5 pl-3 pr-1.5", className)}
    >
      {/* the title with its actions level at the right, what more there is to say under it; narrow, actions come last */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2 @md:grid-cols-[auto_minmax(0,1fr)_auto]">
        <span aria-hidden className={cn("mt-[11px] size-1.5 shrink-0 rounded-full", dot)} />
        <span role="status" className="flex min-h-7 min-w-0 items-center font-medium text-foreground [overflow-wrap:anywhere]">
          {reason === "reconnecting" ? <TextShimmer text={words} /> : words}
        </span>
        {detail || waiting ? (
          <p className="col-start-2 row-start-2 min-w-0 pb-1 leading-5 text-muted-foreground [overflow-wrap:anywhere] @md:col-span-2">
            {detail ? <span className="mr-1.5">{detail}</span> : null}
            {waiting ? <Countdown until={retryAt} words={labels?.wait ?? ((time) => `Try again in ${time}`)} onDone={() => setOver(retryAt)} /> : null}
          </p>
        ) : null}
        {acts ? (
          <div className="col-start-2 row-start-3 flex flex-wrap items-center gap-1 pt-0.5 @md:col-start-3 @md:row-start-1 @md:justify-end @md:pt-0">
            {onContinue ? <Button size="sm" variant="secondary" onClick={onContinue}>{labels?.continue ?? "Continue"}</Button> : null}
            {onRetry ? <Button size="sm" variant="secondary" disabled={waiting} onClick={onRetry}>{labels?.retry ?? "Try again"}</Button> : null}
            {onUseAnother ? <Button size="sm" variant="ghost" onClick={onUseAnother}>{labels?.useAnother ?? "Use another model"}</Button> : null}
            {onDismiss ? <Button size="sm" variant="ghost" onClick={onDismiss}>{labels?.dismiss ?? "Dismiss"}</Button> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
