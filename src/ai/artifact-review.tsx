"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "../lib/cn";
import { ScrollPre } from "../lib/scroll-pre";
import { mergeLabels } from "../lib/merge-labels";
import { CodeLines, type CodeLine } from "../patterns/code-block";
import { NavStateIndicator } from "../patterns/nav-state-indicator";
import { Button } from "../primitives/button";
import { Kbd } from "../primitives/kbd";
import { IconAction, TextAction } from "../primitives/parts";
import { Squares, type Square } from "./agent-squares";
import { ChangeName, Counts } from "./change-name";
import type { ArtifactCardProps, ArtifactChange, ArtifactDecision, ArtifactReviewLabels } from "./artifact-card";

const DEFAULT_LABELS: Required<ArtifactReviewLabels> = {
  accept: "Accept",
  reject: "Reject",
  accepted: "Accepted",
  rejected: "Rejected",
  undo: "Undo",
  acceptAll: "Accept all",
  left: (left, total) => `${left} of ${total} left`,
  done: (accepted, rejected) => `${accepted} accepted, ${rejected} rejected`,
  hunk: (at, count) => `Change ${at} of ${count}`,
};

/** Lines of a change drawn before "Show all". */
const LINES_SHOWN = 200;

interface Unit {
  id: string;
  file: ArtifactChange;
  lines: readonly CodeLine[];
  /** A hunk of a file, or the file itself. */
  hunk?: { at: number; count: number; title?: React.ReactNode };
}

export function reviewUnits(files: readonly ArtifactChange[]): Unit[] {
  return files.flatMap((file): Unit[] =>
    file.hunks?.length
      ? file.hunks.map((hunk, at) => ({ id: hunk.id, file, lines: hunk.lines, hunk: { at, count: file.hunks!.length, title: hunk.title } }))
      : [{ id: file.id ?? file.name, file, lines: file.lines ?? [] }],
  );
}

function tally(lines: readonly CodeLine[]) {
  let added = 0;
  let removed = 0;
  for (const line of lines) {
    if (line.kind === "add") added += 1;
    else if (line.kind === "remove") removed += 1;
  }
  return { added, removed };
}

interface UnitProps {
  unit: Unit;
  decision: ArtifactDecision | undefined;
  current: boolean;
  disabled: boolean;
  words: Required<ArtifactReviewLabels>;
  marks: { add: string; remove: string; highlight: string };
  showAll?: (lines: number) => string;
  decide: (id: string, decision: ArtifactDecision | undefined) => void;
  choose: (id: string) => void;
  short: boolean;
}

/** One thing to answer: its own line of words with the two answers, and what it changes under it. */
const ReviewUnit = React.memo(function ReviewUnit({ unit, decision, current, disabled, words, marks, showAll, decide, choose, short }: UnitProps) {
  const { id, file, lines, hunk } = unit;
  const [open, setOpen] = React.useState(file.defaultOpen ?? (Boolean(hunk) || short));
  const [all, setAll] = React.useState(false);
  const bodyId = React.useId();
  const folds = !hunk && lines.length > 0;
  const shown = lines.length > 0 && (hunk ? true : open);
  const name = hunk ? `${file.name}, ${words.hunk(hunk.at + 1, hunk.count)}` : file.name;
  const counts = hunk || file.lines ? tally(lines) : { added: file.added ?? 0, removed: file.removed ?? 0 };
  const title = hunk ? (
    <>
      {/* a part of the file above it: its words start under the file's name */}
      <span aria-hidden className="w-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{hunk.title ?? words.hunk(hunk.at + 1, hunk.count)}</span>
    </>
  ) : (
    <ChangeName file={file} open={folds ? open : undefined} />
  );
  /** Both answers keep their places; the one given is lit, and pressed again it is taken back. */
  const answer = (which: ArtifactDecision, label: string, glyph: React.ReactNode, lit: string) => {
    const on = decision === which;
    return (
      <IconAction
        label={label}
        title={on ? words.undo : label}
        aria-pressed={on}
        disabled={disabled}
        onClick={() => decide(id, on ? undefined : which)}
        className={cn(on ? lit : decision && "opacity-50 hover:opacity-100")}
      >
        {glyph}
      </IconAction>
    );
  };
  return (
    <div data-yunui="artifact-review-unit" data-decision={decision ?? "left"}>
      <div
        data-review-row={id}
        role="group"
        aria-label={name}
        aria-current={current || undefined}
        aria-keyshortcuts="A R U ArrowUp ArrowDown"
        tabIndex={current ? 0 : -1}
        onFocus={() => choose(id)}
        onClick={() => choose(id)}
        className="relative flex min-h-8 min-w-0 items-center gap-2 rounded-xl ps-3 pe-1.5 focus-ring-inset"
      >
        <NavStateIndicator active={current} style={{ left: "auto", insetInlineStart: "var(--line-x)" }} />
        {folds ? (
          // design-ok: it fills its row, so it has the row's corners
          <button type="button" aria-expanded={open} aria-controls={shown ? bodyId : undefined} onClick={() => setOpen(!open)} className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-xl text-start focus-ring-inset">{title}</button>
        ) : title}
        <Counts {...counts} />
        <span className="flex shrink-0 items-center gap-0.5">
          {answer("rejected", words.reject, <X aria-hidden />, "bg-error-soft text-error hover:text-error")}
          {answer("accepted", words.accept, <Check aria-hidden />, "bg-success-soft text-success hover:bg-success-soft hover:text-success")}
        </span>
        {decision && <span className="sr-only">{decision === "accepted" ? words.accepted : words.rejected}</span>}
      </div>
      {shown && (
        <div id={bodyId} className={cn("mx-3 mb-2 mt-0.5 overflow-hidden rounded-xl bg-muted-soft transition-opacity duration-(--dur-base) motion-reduce:transition-none", decision === "rejected" && "opacity-50")}>
          <ScrollPre dir="ltr" aria-label={name} className="m-0 max-h-72 overflow-auto px-3 py-2 text-xs leading-5 focus-ring-inset">
            <CodeLines lines={all ? lines : lines.slice(0, LINES_SHOWN)} showLineNumbers marks={marks} />
          </ScrollPre>
          {!all && lines.length > LINES_SHOWN && <TextAction onClick={() => setAll(true)} className="mx-3 mb-1">{showAll?.(lines.length) ?? `Show all ${lines.length} lines`}</TextAction>}
        </div>
      )}
    </div>
  );
});

/**
 * The squares for what is answered and what is left. Up to nine changes there is a square each, in their order, in a
 * field of four or of nine; beyond that the nine are shares of the whole, and one stays faint while anything is left.
 */
function progress(answers: readonly (ArtifactDecision | undefined)[]): { side: 2 | 3; squares: Square[] } {
  const ink = (decision: ArtifactDecision | undefined): Square =>
    decision === undefined ? { ink: 0.3 } : { ink: 1, color: decision === "accepted" ? "var(--success)" : "var(--error)" };
  const total = answers.length;
  if (total <= 9) {
    const side = total <= 4 ? 2 : 3;
    return { side, squares: Array.from({ length: side * side }, (_, i) => (i < total ? ink(answers[i]) : { ink: 0.08 })) };
  }
  const count = (which: ArtifactDecision) => answers.filter((each) => each === which).length;
  const share = (n: number) => (n ? Math.max(1, Math.floor((9 * n) / total)) : 0);
  const left = total - count("accepted") - count("rejected");
  const rejected = share(count("rejected"));
  const accepted = left ? Math.min(share(count("accepted")), 8 - rejected) : 9 - rejected;
  return { side: 3, squares: Array.from({ length: 9 }, (_, i) => ink(i < accepted ? "accepted" : i < accepted + rejected ? "rejected" : undefined)) };
}

export function ArtifactReview({ files, review, changeLabels }: { files: readonly ArtifactChange[]; review: NonNullable<ArtifactCardProps["review"]>; changeLabels: ArtifactCardProps["changeLabels"] }) {
  const words = mergeLabels(DEFAULT_LABELS, review.labels);
  const units = React.useMemo(() => reviewUnits(files), [files]);
  const [own, setOwn] = React.useState<Readonly<Record<string, ArtifactDecision>>>(review.defaultDecisions ?? {});
  const decisions = review.decisions ?? own;
  const [chosen, setChosen] = React.useState<string | null>(null);
  const left = units.filter((unit) => !decisions[unit.id]);
  const current = units.find((unit) => unit.id === chosen)?.id ?? (left[0] ?? units[0])?.id;
  const root = React.useRef<HTMLDivElement>(null);
  const short = units.reduce((sum, unit) => sum + unit.lines.length, 0) <= 60;

  // one identity for the life of the card, so answering one change redraws that one
  const latest = React.useRef({ decisions, units, review });
  latest.current = { decisions, units, review };

  const focus = React.useCallback((id: string) => {
    setChosen(id);
    const row = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-review-row]") ?? []).find((each) => each.dataset.reviewRow === id);
    row?.focus({ preventScroll: true });
    row?.scrollIntoView?.({ block: "nearest" });
  }, []);

  const write = React.useCallback((ids: readonly string[], decision: ArtifactDecision | undefined) => {
    const { decisions: now, review: host } = latest.current;
    const next = { ...now };
    for (const id of ids) {
      if (decision) next[id] = decision;
      else delete next[id];
    }
    latest.current.decisions = next;
    setOwn(next);
    host.onDecisionsChange?.(next);
    host.onDecide?.(ids, decision);
  }, []);

  const decide = React.useCallback((id: string, decision: ArtifactDecision | undefined) => {
    if (latest.current.review.disabled) return;
    write([id], decision);
    if (!decision) return focus(id);
    // on to the next one that is still open, wherever it stands
    const { units: all, decisions: now } = latest.current;
    const at = all.findIndex((unit) => unit.id === id);
    const next = [...all.slice(at + 1), ...all.slice(0, at)].find((unit) => !now[unit.id]);
    focus(next?.id ?? id);
  }, [write, focus]);

  const step = (by: number) => {
    const at = units.findIndex((unit) => unit.id === current);
    const next = units[Math.min(units.length - 1, Math.max(0, at + by))];
    if (next) focus(next.id);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || current === undefined) return;
    const target = event.target as HTMLElement;
    // the arrows belong to the code while it has the focus
    const inCode = target.tagName === "PRE";
    const key = event.key.toLowerCase();
    if (key === "j" || key === "n" || (key === "arrowdown" && !inCode)) step(1);
    else if (key === "k" || key === "p" || (key === "arrowup" && !inCode)) step(-1);
    else if (key === "a") decide(current, "accepted");
    else if (key === "r") decide(current, "rejected");
    else if (key === "u") decide(current, undefined);
    else return;
    event.preventDefault();
  };

  const answers = units.map((unit) => decisions[unit.id]);
  const accepted = answers.filter((each) => each === "accepted").length;
  const rejected = answers.filter((each) => each === "rejected").length;
  const status = left.length ? words.left(left.length, units.length) : words.done(accepted, rejected);
  const marks = React.useMemo(() => ({ add: changeLabels?.added ?? "Added:", remove: changeLabels?.removed ?? "Removed:", highlight: "" }), [changeLabels?.added, changeLabels?.removed]);
  // labels are written inline by hosts: held while they say the same
  const held = React.useRef(words);
  if ((["accept", "reject", "accepted", "rejected", "undo"] as const).some((key) => held.current[key] !== words[key])) held.current = words;

  return (
    <div ref={root} data-yunui="artifact-review" className="group/review" onKeyDown={onKeyDown}>
      <div className="px-1">
        {files.map((file) => {
          const mine = units.filter((unit) => unit.file === file);
          const hunked = Boolean(file.hunks?.length);
          const open = mine.filter((unit) => !decisions[unit.id]).length;
          return (
            <section key={file.name} aria-label={file.name}>
              {hunked && (
                <div className="flex min-h-8 min-w-0 items-center gap-2 ps-3 pe-3">
                  <ChangeName
                    file={file}
                    beside={
                      // the foot of the card counts them too, so a narrow row leaves its room to the name
                      <span className="shrink-0 text-xs tabular-nums text-muted-foreground @max-[28rem]/card:sr-only">
                        {open ? words.left(open, mine.length) : words.done(mine.filter((unit) => decisions[unit.id] === "accepted").length, mine.filter((unit) => decisions[unit.id] === "rejected").length)}
                      </span>
                    }
                  />
                </div>
              )}
              {mine.map((unit) => (
                <ReviewUnit
                  key={unit.id}
                  unit={unit}
                  decision={decisions[unit.id]}
                  current={unit.id === current}
                  disabled={Boolean(review.disabled)}
                  words={held.current}
                  marks={marks}
                  showAll={changeLabels?.showAll}
                  decide={decide}
                  choose={setChosen}
                  short={short}
                />
              ))}
            </section>
          );
        })}
      </div>
      <div className="flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 pb-3 ps-4 pe-4 pt-1">
        <span aria-hidden className="flex w-4 shrink-0 justify-center"><Squares {...progress(answers)} cell={progress(answers).side === 2 ? 5 : 4} gap={progress(answers).side === 2 ? 2 : 1.5} /></span>
        <span role="status" aria-live="polite" className="min-w-0 flex-1 text-xs tabular-nums text-muted-foreground">
          <span key={status} className="yunui-swap-in inline-block">{status}</span>
        </span>
        {/* the keys, while the keyboard is in here and there is one */}
        <span aria-hidden className="hidden items-center gap-2 text-2xs text-muted-foreground opacity-0 group-has-[:focus-visible]/review:opacity-100 [@media(hover:hover)]:@min-[28rem]/card:flex">
          <span className="flex items-center gap-1"><Kbd>A</Kbd>{words.accept}</span>
          <span className="flex items-center gap-1"><Kbd>R</Kbd>{words.reject}</span>
        </span>
        <Button type="button" size="sm" variant="secondary" disabled={review.disabled} onClick={() => write(left.map((unit) => unit.id), "accepted")} className={cn("shrink-0", !left.length && "invisible")}>
          {words.acceptAll}
        </Button>
      </div>
    </div>
  );
}
