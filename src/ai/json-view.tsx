"use client";

import * as React from "react";
import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";
import { TextAction } from "../primitives/parts";
import { CopyButton } from "../primitives/copy-button";
import { useCopy } from "../lib/use-copy";

export interface JsonViewLabels {
  copy?: string;
  copied?: string;
  expandAll?: string;
  collapseAll?: string;
  /** The count on a closed object or array. */
  items?: (count: number) => string;
}

export interface JsonViewProps {
  /** A parsed value, or JSON text. Text that does not parse renders as plain text under `invalid`. */
  value: unknown;
  /** Levels open at first. @defaultValue 2 */
  defaultDepth?: number;
  labels?: JsonViewLabels;
  /** Shown above a text value that is not valid JSON. */
  invalid?: React.ReactNode;
  /** Called with the pretty-printed text after the copy button. The default writes to the clipboard. */
  onCopy?: (text: string) => void | Promise<void>;
  className?: string;
}

const DEFAULT_LABELS: Required<JsonViewLabels> = {
  copy: "Copy",
  copied: "Copied",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  items: (n) => `${n} ${n === 1 ? "item" : "items"}`,
};

function parse(value: unknown): { ok: true; data: unknown } | { ok: false; text: string } {
  if (typeof value !== "string") return { ok: true, data: value };
  try {
    return { ok: true, data: JSON.parse(value) };
  } catch {
    return { ok: false, text: value };
  }
}

const isBranch = (v: unknown): v is Record<string, unknown> | unknown[] => typeof v === "object" && v !== null;

function Scalar({ value }: { value: unknown }) {
  if (typeof value === "string") return <span className="text-success break-words">{JSON.stringify(value)}</span>;
  if (typeof value === "number") return <span className="text-info">{String(value)}</span>;
  if (typeof value === "boolean") return <span className="text-warning">{String(value)}</span>;
  return <span className="text-muted-foreground">null</span>;
}

function Node({ name, value, depth, open, items }: { name?: string; value: unknown; depth: number; open: number; items: (count: number) => string }) {
  const [isOpen, setOpen] = useState(depth < open);
  const label = name !== undefined ? <span className="text-foreground">{JSON.stringify(name)}<span className="text-muted-foreground">: </span></span> : null;
  if (!isBranch(value)) {
    return <div className="pl-4">{label}<Scalar value={value} /></div>;
  }
  const entries: [string, unknown][] = Array.isArray(value) ? value.map((v, i) => [String(i), v]) : Object.entries(value);
  const [openMark, closeMark] = Array.isArray(value) ? ["[", "]"] : ["{", "}"];
  const summary = items(entries.length);
  return (
    <div className="pl-4">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setOpen(!isOpen)}
        className="-ml-4 inline-flex min-h-6 items-center gap-1 rounded-md pr-1 text-left hover:bg-hover focus-ring-inset"
      >
        <ChevronRight aria-hidden className={cn("size-3 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-90")} />
        {label}
        <span className="text-muted-foreground">{openMark}{isOpen ? "" : ` ${summary} ${closeMark}`}</span>
      </button>
      {isOpen ? (
        <>
          {entries.map(([key, child]) => (
            <Node key={key} name={Array.isArray(value) ? undefined : key} value={child} depth={depth + 1} open={open} items={items} />
          ))}
          <div className="text-muted-foreground">{closeMark}</div>
        </>
      ) : null}
    </div>
  );
}

/**
 * A structured (JSON) reply, pretty-printed as a collapsible tree with copy, for answers the host asked the model to
 * return as JSON. Siblings followed: CodeBlock's mono 12px listing and copy affordance, TokenConfidence's quiet
 * elevated surface; value colours are the status helpers (text-success / text-info / text-warning), so every theme follows.
 */
export function JsonView({ value, defaultDepth = 2, labels, invalid, onCopy, className }: JsonViewProps) {
  const copy = { ...DEFAULT_LABELS, ...labels };
  const parsed = useMemo(() => parse(value), [value]);
  const { state, copy: copyText } = useCopy(1500);
  const copied = state === "copied";
  const [version, setVersion] = useState(0);
  const [depth, setDepth] = useState(defaultDepth);
  // Written out only when it is copied: a large value was stringified on every render.
  // A host writer that throws tells the reader itself.
  const doCopy = () => {
    const text = parsed.ok ? (JSON.stringify(parsed.data, null, 2) ?? "") : parsed.text;
    return copyText(onCopy ? () => onCopy(text) : text);
  };
  return (
    <section data-yunui="json-view" className={cn("min-w-0 rounded-2xl border border-border bg-card px-3 py-2", className)}>
      <div className="mb-1 flex flex-wrap items-center justify-end gap-1">
        {parsed.ok ? (
          <>
            <TextAction onClick={() => { setDepth(99); setVersion((v) => v + 1); }}>{copy.expandAll}</TextAction>
            <TextAction onClick={() => { setDepth(0); setVersion((v) => v + 1); }}>{copy.collapseAll}</TextAction>
          </>
        ) : null}
        <CopyButton copied={copied} onClick={doCopy}>{copied ? copy.copied : copy.copy}</CopyButton>
      </div>
      {parsed.ok ? (
        <div className="overflow-x-auto font-mono text-xs leading-6" key={version}>
          <Node value={parsed.data} depth={0} open={depth} items={copy.items} />
        </div>
      ) : (
        <>
          {invalid ? <p className="mb-1 text-xs text-warning">{invalid}</p> : null}
          <pre className="m-0 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-5">{parsed.text}</pre>
        </>
      )}
    </section>
  );
}
