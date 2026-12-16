"use client";

import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { Check, ChevronDown, CircleAlert, Copy, Loader2, RotateCcw, ShieldQuestion, Ban } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { TextShimmer } from "../primitives/text-shimmer";

export type ToolCallStatus = "running" | "success" | "error" | "approval" | "denied";

export interface ToolCallLabels {
  /** Spoken status words, announced when a call changes state. */
  running?: string;
  success?: string;
  error?: string;
  approval?: string;
  denied?: string;
  input?: string;
  output?: string;
  allow?: string;
  deny?: string;
  retry?: string;
  copy?: string;
  copied?: string;
  copyFailed?: string;
  showMore?: string;
  showLess?: string;
}

const DEFAULT_LABELS: Required<ToolCallLabels> = {
  running: "Running",
  success: "Done",
  error: "Failed",
  approval: "Waiting for approval",
  denied: "Denied",
  input: "Input",
  output: "Output",
  allow: "Allow",
  deny: "Deny",
  retry: "Retry",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  showMore: "Show more",
  showLess: "Show less",
};

export interface ToolCallProps {
  /** The call in plain words ("Searched issues in repo"). Shimmers while running. */
  title: string;
  status: ToolCallStatus;
  /** The tool's mark: an icon or logo, 16px. */
  mark?: ReactNode;
  /** Quiet meta beside the status ("4 results"). */
  summary?: string;
  /** Host-formatted duration ("1.2s"). Never invented by the component. */
  duration?: string;
  /** Why a call failed or was denied; shown under the title. */
  reason?: string;
  /** The arguments, verbatim. */
  input?: string;
  /** The result, verbatim. */
  output?: string;
  /** Lines shown before "Show more". @defaultValue 8 */
  maxLines?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onApprove?: () => void;
  onDeny?: () => void;
  onRetry?: () => void;
  labels?: ToolCallLabels;
  /** Stagger index inside an opening group. */
  index?: number;
  className?: string;
}

function StatusIcon({ status }: { status: ToolCallStatus }) {
  const common = "h-4 w-4 shrink-0";
  // Keyed so each state change replays the quick swap.
  switch (status) {
    case "running":
      return <span key="running" className="yunui-icon-swap"><Loader2 aria-hidden className={cn(common, "text-muted-foreground motion-safe:animate-spin")} /></span>;
    case "success":
      return <span key="success" className="yunui-icon-swap yunui-check-draw"><Check aria-hidden className={cn(common, "text-(--success)")} /></span>;
    case "error":
      return <span key="error" className="yunui-icon-swap"><CircleAlert aria-hidden className={cn(common, "text-(--error)")} /></span>;
    case "approval":
      return <span key="approval" className="yunui-icon-swap"><ShieldQuestion aria-hidden className={cn(common, "text-primary")} /></span>;
    default:
      return <span key="denied" className="yunui-icon-swap"><Ban aria-hidden className={cn(common, "text-muted-foreground")} /></span>;
  }
}

function CopyButton({ text, label, copiedLabel, failedLabel }: { text: string; label: string; copiedLabel: string; failedLabel: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1600);
  };
  const shown = state === "copied" ? copiedLabel : state === "failed" ? failedLabel : label;
  return (
    // Fixed-width slot: the label swaps in place so the row never changes width.
    <button type="button" onClick={onClick} className="inline-flex h-6 min-w-[4.5rem] items-center justify-center gap-1 rounded-md px-1.5 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span key={state} className="yunui-swap-in inline-flex items-center gap-1">
        {state === "copied" ? <Check aria-hidden className="h-3 w-3 text-(--success)" /> : <Copy aria-hidden className="h-3 w-3" />}
        {shown}
      </span>
      <span role="status" className="sr-only">{state === "idle" ? "" : shown}</span>
    </button>
  );
}

function Block({ title, text, maxLines, labels }: { title: string; text: string; maxLines: number; labels: Required<ToolCallLabels> }) {
  const [expanded, setExpanded] = useState(false);
  const lines = text.split("\n");
  const long = lines.length > maxLines;
  const shown = long && !expanded ? lines.slice(0, maxLines).join("\n") : text;
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-muted-foreground">{title}</span>
        <CopyButton text={text} label={labels.copy} copiedLabel={labels.copied} failedLabel={labels.copyFailed} />
      </div>
      <pre tabIndex={0} className="mt-1 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-muted/50 px-2.5 py-2 font-mono text-[11.5px] leading-relaxed text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{shown}</pre>
      {long ? (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)} className="mt-1 text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
          {expanded ? labels.showLess : labels.showMore}
        </button>
      ) : null}
    </div>
  );
}

/**
 * One tool call row for an agent transcript: the tool's mark and the call in plain
 * words, a live state while it runs, and the input and output one click away.
 * A call awaiting a decision shows inline Allow and Deny; a failed one shows its
 * reason and Retry. Presentational: the host owns status, text and every handler.
 * Interaction model studied from public documentation of Arc's tool-call row;
 * implementation is original.
 */
export function ToolCall({
  title,
  status,
  mark,
  summary,
  duration,
  reason,
  input,
  output,
  maxLines = 8,
  open,
  defaultOpen = false,
  onOpenChange,
  onApprove,
  onDeny,
  onRetry,
  labels,
  index = 0,
  className,
}: ToolCallProps) {
  const copy = mergeLabels(DEFAULT_LABELS, labels);
  const baseId = useId();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const controlled = open !== undefined;
  const isOpen = controlled ? open : internalOpen;
  const hasDetails = Boolean(input || output);
  const toggle = () => {
    if (!hasDetails) return;
    if (!controlled) setInternalOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };
  const statusText = { running: copy.running, success: copy.success, error: copy.error, approval: copy.approval, denied: copy.denied }[status];
  const meta = [summary, duration].filter(Boolean).join(" · ");

  // A polite announcement only when the state changes after mount.
  const [announce, setAnnounce] = useState("");
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setAnnounce(`${title}: ${statusText}`);
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  const detailsId = `${baseId}-details`;
  return (
    <div data-yunui="tool-call" data-status={status} style={{ ["--i" as string]: index }} className={cn("min-w-0 rounded-xl", status === "approval" && "ring-1 ring-primary/50", className)}>
      <div className="flex min-h-9 items-center gap-2 px-2 py-1">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={hasDetails ? isOpen : undefined}
          aria-controls={hasDetails ? detailsId : undefined}
          disabled={!hasDetails}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-md text-left text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
        >
          {mark ? <span className="flex h-4 w-4 shrink-0 items-center justify-center text-muted-foreground" aria-hidden>{mark}</span> : null}
          {status === "running" ? (
            <TextShimmer text={title} className="min-w-0 truncate text-foreground" />
          ) : (
            <span className={cn("min-w-0 truncate", status === "success" ? "text-foreground" : status === "denied" ? "text-muted-foreground line-through decoration-muted-foreground/40" : "text-foreground")}>{title}</span>
          )}
          {meta ? <span className="ml-auto shrink-0 pl-2 text-[11.5px] tabular-nums text-muted-foreground">{meta}</span> : null}
        </button>
        {status === "approval" ? (
          <span className="flex shrink-0 items-center gap-1">
            <button type="button" disabled={!onDeny} onClick={onDeny} className="h-7 rounded-lg px-2.5 text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{copy.deny}</button>
            <button type="button" disabled={!onApprove} onClick={onApprove} className="h-7 rounded-lg bg-foreground px-2.5 text-[12px] text-background transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{copy.allow}</button>
          </span>
        ) : null}
        {status === "error" && onRetry ? (
          <button type="button" onClick={onRetry} className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-border px-2.5 text-[12px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <RotateCcw aria-hidden className="h-3 w-3" />
            {copy.retry}
          </button>
        ) : null}
        <StatusIcon status={status} />
        {hasDetails ? <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-spring) ease-(--ease-spring)", isOpen && "rotate-180")} /> : null}
      </div>
      {reason ? <p className="px-2 pb-1.5 pl-8 text-[12px] leading-snug text-muted-foreground">{reason}</p> : null}
      {hasDetails ? (
        <div id={detailsId} data-open={isOpen} inert={!isOpen} aria-hidden={!isOpen} className="yunui-disclosure">
          <div>
            <div className="flex flex-col gap-2.5 px-2 pb-2.5 pt-1">
              {input ? <Block title={copy.input} text={input} maxLines={maxLines} labels={copy} /> : null}
              {output ? <Block title={copy.output} text={output} maxLines={maxLines} labels={copy} /> : null}
            </div>
          </div>
        </div>
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">{announce}</span>
    </div>
  );
}

export interface ToolCallGroupLabels {
  /** "Used 4 tools" once finished. */
  used?: (count: number) => string;
  /** "Using 3 tools" while any call is running. */
  using?: (count: number) => string;
  /** "Waiting for you" when a call needs a decision. */
  waiting?: string;
  /** "1 failed". */
  failed?: (count: number) => string;
}

const DEFAULT_GROUP_LABELS: Required<ToolCallGroupLabels> = {
  used: (n) => (n === 1 ? "Used 1 tool" : `Used ${n} tools`),
  using: (n) => (n === 1 ? "Using 1 tool" : `Using ${n} tools`),
  waiting: "Waiting for you",
  failed: (n) => `${n} failed`,
};

export interface ToolCallGroupProps {
  /** `ToolCall` elements of one assistant turn. */
  children: ReactNode;
  /** Overlapping marks of the tools used, shown in the header. */
  marks?: ReactNode;
  /** Host-formatted total duration. */
  duration?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Fold 450ms after every call has finished, unless the person opened or closed anything. @defaultValue true */
  autoCollapse?: boolean;
  labels?: ToolCallGroupLabels;
  className?: string;
}

/**
 * Several calls from one assistant turn under a quiet header. While the agent works
 * the header reads "Using 3 tools" with a shimmer; a call that needs a decision
 * opens a closed group; once every call has finished the list folds itself away so
 * the answer reads right under "Used 4 tools". Rows settle in 20ms apart when opened.
 */
export function ToolCallGroup({ children, marks, duration, open, defaultOpen, onOpenChange, autoCollapse = true, labels, className }: ToolCallGroupProps) {
  const copy = { ...DEFAULT_GROUP_LABELS, ...labels };
  const calls = Children.toArray(children).filter((c): c is ReactElement<ToolCallProps> => isValidElement(c));
  const statuses = calls.map((c) => c.props.status);
  const running = statuses.filter((s) => s === "running").length;
  const approval = statuses.filter((s) => s === "approval").length;
  const failed = statuses.filter((s) => s === "error").length;
  const busy = running > 0 || approval > 0;
  const baseId = useId();
  const controlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? busy);
  const touched = useRef(false);
  const isOpen = controlled ? open : internalOpen;
  const set = useCallback(
    (next: boolean) => {
      if (!controlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );

  // A call that needs a decision opens a closed group.
  useEffect(() => {
    if (approval > 0 && !isOpen) set(true);
  }, [approval]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fold after the last call finishes, unless the person touched the group.
  const wasBusy = useRef(busy);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (wasBusy.current && !busy && autoCollapse && !touched.current && isOpen) timer = setTimeout(() => set(false), 450);
    wasBusy.current = busy;
    return () => clearTimeout(timer);
  }, [busy]); // eslint-disable-line react-hooks/exhaustive-deps

  const headline = approval > 0 ? copy.waiting : running > 0 ? copy.using(calls.length) : copy.used(calls.length);
  const listId = `${baseId}-list`;
  return (
    <div data-yunui="tool-call-group" data-busy={busy || undefined} className={cn("min-w-0 rounded-2xl border border-border bg-card/40", className)}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => {
          touched.current = true;
          set(!isOpen);
        }}
        className="flex min-h-10 w-full items-center gap-2.5 rounded-2xl px-3 text-left text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {marks ? <span className="flex -space-x-1.5 text-muted-foreground" aria-hidden>{marks}</span> : null}
        {busy ? <TextShimmer text={headline} className="min-w-0 truncate text-foreground" /> : <span key="done" className="yunui-swap-in min-w-0 truncate text-foreground">{headline}</span>}
        <span className="ml-auto flex shrink-0 items-center gap-2 text-[11.5px] tabular-nums text-muted-foreground">
          {failed > 0 ? <span className="text-(--error)">{copy.failed(failed)}</span> : null}
          {duration && !busy ? <span>{duration}</span> : null}
        </span>
        <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-spring) ease-(--ease-spring)", isOpen && "rotate-180")} />
      </button>
      <div id={listId} data-open={isOpen} inert={!isOpen} aria-hidden={!isOpen} className="yunui-disclosure">
        <div>
          <div className="border-t border-border/70 py-1">
            {calls.map((call, i) => (
              <div key={call.key ?? i} className={isOpen ? "yunui-stagger-in" : undefined} style={{ ["--i" as string]: i }}>
                <Fragment>{call}</Fragment>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
