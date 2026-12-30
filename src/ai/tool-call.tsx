"use client";

import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { Check, Copy, RotateCw } from "lucide-react";
import { cn } from "../lib/cn";
import { ScrollPre } from "../lib/scroll-pre";
import { mergeLabels } from "../lib/merge-labels";
import { Button } from "../primitives/button";
import { TextAction } from "../primitives/parts";
import { useCopy } from "../lib/use-copy";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { RevealedText } from "../lib/reveal-hidden";
import { agentIndent, agentMonoClass, onAnswerKey, AgentDecision, AgentDisclosure, AgentRowLine, AgentStatus, stateMark, type AgentRowState } from "./agent-row";

/** `warning`: it finished, but not cleanly (a command that ended with a non-zero exit code); say why in `reason`. */
export type ToolCallStatus = "running" | "success" | "warning" | "error" | "approval" | "denied";

export interface ToolCallLabels {
  /** Spoken status words, announced when a call changes state. */
  running?: string;
  success?: string;
  warning?: string;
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
  warning: "Done with warnings",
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
  /** The tool's mark: an icon or logo, drawn at 14px. */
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
  /** The result drawn by the host, instead of `output`: a `CommandOutput`, a table. */
  outputContent?: ReactNode;
  /** Lines shown before "Show more". While the call waits for approval nothing is cut: the box scrolls. @defaultValue 8 */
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

const ROW_STATE: Record<ToolCallStatus, AgentRowState> = { running: "running", success: "done", warning: "warning", error: "failed", approval: "waiting", denied: "cancelled" };

/** A call that waits tells the group round it, which may hold it inside a wrapper of the host's own. */
const Waits = createContext<(() => () => void) | null>(null);

function CopyButton({ text, label, copiedLabel, failedLabel }: { text: string; label: string; copiedLabel: string; failedLabel: string }) {
  const { state, copy } = useCopy(1600, { revertFailed: true });
  const shown = state === "copied" ? copiedLabel : state === "failed" ? failedLabel : label;
  return (
    // Fixed-width slot: the label swaps in place so the row never changes width.
    <TextAction onClick={() => copy(text)} className="min-w-[4.5rem]">
      <span key={state} className="yunui-swap-in inline-flex items-center gap-1">
        {state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        {shown}
      </span>
      <span role="status" className="sr-only">{state === "idle" ? "" : shown}</span>
    </TextAction>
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
        <span className="text-2xs font-medium text-muted-foreground">{title}</span>
        <CopyButton text={text} label={labels.copy} copiedLabel={labels.copied} failedLabel={labels.copyFailed} />
      </div>
      <ScrollPre className={cn(agentMonoClass, "mt-1")}><RevealedText>{shown}</RevealedText></ScrollPre>
      {long ? (
        <TextAction aria-expanded={expanded} onClick={() => setExpanded((v) => !v)} className="mt-1">
          {expanded ? labels.showLess : labels.showMore}
        </TextAction>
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
  outputContent,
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
  // What is being asked is never folded away, nor cut, while it waits for the person.
  const waits = status === "approval";
  const isOpen = waits || (controlled ? open : internalOpen);
  const ask = useContext(Waits);
  useIsomorphicLayoutEffect(() => (waits ? ask?.() : undefined), [waits, ask]);
  const hasDetails = Boolean(input || output || outputContent != null);
  const toggle = () => {
    if (!hasDetails) return;
    if (!controlled) setInternalOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };
  const statusText = { running: copy.running, success: copy.success, warning: copy.warning, error: copy.error, approval: copy.approval, denied: copy.denied }[status];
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
  const state = ROW_STATE[status];
  // A call with no glyph of its own wears the waiting mark while it waits: it is not left to a dot after a wrapped title.
  const waitsBare = !mark && status === "approval";
  const indent = agentIndent(Boolean(mark) || waitsBare);
  return (
    <div data-yunui="tool-call" data-status={status} onKeyDown={status === "approval" ? onAnswerKey : undefined} style={{ ["--i" as string]: index }} className={cn("min-w-0", className)}>
      <AgentRowLine
        mark={mark ? <span aria-hidden className="flex [&_img]:size-3.5 [&_svg]:size-3.5">{mark}</span> : waitsBare ? stateMark("waiting") : undefined}
        title={title}
        live={status === "running"}
        marked={status === "approval"}
        titleClassName={status === "denied" ? "text-muted-foreground" : status === "approval" ? "whitespace-normal! break-words leading-5" : undefined}
        status={<AgentStatus marked={waitsBare} state={state} label={statusText} />}
        meta={meta}
        as={waits ? "div" : "button"}
        open={hasDetails && !waits ? isOpen : undefined}
        onClick={toggle}
        disabled={!hasDetails}
        aria-expanded={hasDetails ? isOpen : undefined}
        aria-controls={hasDetails ? detailsId : undefined}
      />
      {reason || (status === "error" && onRetry) ? (
        <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 pb-1 pr-2", indent)}>
          {reason ? <p className="m-0 min-w-0 break-words text-xs text-muted-foreground">{reason}</p> : null}
          {status === "error" && onRetry ? (
            <Button type="button" size="sm" variant="outline" onClick={onRetry}>
              <RotateCw aria-hidden className="size-3.5" />
              {copy.retry}
            </Button>
          ) : null}
        </div>
      ) : null}
      {hasDetails ? (
        <AgentDisclosure id={detailsId} open={isOpen}>
          <div className={cn("flex flex-col gap-2 pb-2 pr-2 pt-1", indent)}>
            {input ? <Block title={copy.input} text={input} maxLines={waits ? Infinity : maxLines} labels={copy} /> : null}
            {outputContent ?? (output ? <Block title={copy.output} text={output} maxLines={waits ? Infinity : maxLines} labels={copy} /> : null)}
          </div>
        </AgentDisclosure>
      ) : null}
      {/* after what is asked, so it is read before it is answered */}
      {status === "approval" ? (
        <div className={cn("pb-1.5 pr-2 pt-0.5", indent)}>
          <AgentDecision allowLabel={copy.allow} denyLabel={copy.deny} onAllow={onApprove} onDeny={onDeny} />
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
  /** "1 warning". */
  warned?: (count: number) => string;
}

const DEFAULT_GROUP_LABELS: Required<ToolCallGroupLabels> = {
  used: (n) => (n === 1 ? "Used 1 tool" : `Used ${n} tools`),
  using: (n) => (n === 1 ? "Using 1 tool" : `Using ${n} tools`),
  waiting: "Waiting for you",
  failed: (n) => `${n} failed`,
  warned: (n) => (n === 1 ? "1 warning" : `${n} warnings`),
};

export interface ToolCallGroupProps {
  /** `ToolCall` elements of one assistant turn. */
  children: ReactNode;
  /** Overlapping marks of the tools used, shown in the header. */
  marks?: ReactNode;
  /** What stands at the end of the header once finished: a host-formatted total time, or a node (`+9 −1` in colour). */
  duration?: ReactNode;
  /**
   * These calls are one round of a longer run ("Round 2"): the header reads the round, then the number of calls, and
   * stands on its own line with no card around the group.
   */
  round?: ReactNode;
  /** What the round used (tokens, cost), at the end of the header. Words, not controls: the header is a button. */
  usage?: ReactNode;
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
export function ToolCallGroup({ children, marks, duration, round, usage, open, defaultOpen, onOpenChange, autoCollapse = true, labels, className }: ToolCallGroupProps) {
  const copy = { ...DEFAULT_GROUP_LABELS, ...labels };
  const calls = Children.toArray(children).filter((c): c is ReactElement<ToolCallProps> => isValidElement(c));
  const statuses = calls.map((c) => c.props.status);
  const running = statuses.filter((s) => s === "running").length;
  // calls inside a wrapper of the host's own say for themselves that they wait
  const [asked, setAsked] = useState(0);
  const ask = useCallback(() => {
    setAsked((n) => n + 1);
    return () => setAsked((n) => n - 1);
  }, []);
  const approval = Math.max(statuses.filter((s) => s === "approval").length, asked);
  const failed = statuses.filter((s) => s === "error").length;
  const warned = statuses.filter((s) => s === "warning").length;
  const busy = running > 0 || approval > 0;
  const baseId = useId();
  const controlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? busy);
  const touched = useRef(false);
  const isOpen = approval > 0 || (controlled ? open : internalOpen);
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
  const hasRound = round != null && round !== "" && round !== false;
  const total = busy ? undefined : duration;
  const meta = usage == null || usage === false ? total : total == null || total === "" ? usage : <>{usage} · {total}</>;
  return (
    <div data-yunui="tool-call-group" data-busy={busy || undefined} className={cn("min-w-0", !hasRound && "rounded-2xl border border-border bg-card p-1", className)}>
      <AgentRowLine
        mark={marks ? <span className="flex -space-x-1.5 [&_svg]:size-3.5" aria-hidden>{marks}</span> : undefined}
        title={hasRound ? round : headline}
        note={hasRound ? headline : undefined}
        live={busy && approval === 0}
        marked={approval > 0}
        titleClassName={busy ? undefined : "yunui-swap-in"}
        status={failed > 0 || warned > 0 ? (
          <>
            {failed > 0 ? <AgentStatus state="failed" label={copy.failed(failed)} /> : null}
            {warned > 0 ? <AgentStatus state="warning" label={copy.warned(warned)} /> : null}
          </>
        ) : null}
        meta={meta}
        open={approval > 0 ? undefined : isOpen}
        disabled={approval > 0}
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => {
          touched.current = true;
          set(!isOpen);
        }}
      />
      {/* a wrapper cannot be read from outside: it is built while closed, to hear whether its call waits */}
      <AgentDisclosure id={listId} open={isOpen} keep={calls.some((call) => call.type !== ToolCall)}>
        <div className="mt-1 pl-[1.375rem]">
          <Waits.Provider value={ask}>
          {calls.map((call, i) => (
            <div key={call.key ?? i} className={isOpen ? "yunui-stagger-in" : undefined} style={{ ["--i" as string]: i }}>
              <Fragment>{call}</Fragment>
            </div>
          ))}
          </Waits.Provider>
        </div>
      </AgentDisclosure>
    </div>
  );
}
