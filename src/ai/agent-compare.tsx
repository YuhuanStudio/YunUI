"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Card } from "../primitives";
import { AgentReply, type AgentReplyProps } from "./agent-chat";

export interface AgentCompareColumn {
  id: string;
  /** A letter or short tag before the title ("A"). */
  tag?: React.ReactNode;
  title: React.ReactNode;
  /** Chips after the title: settings, generation stats, a verdict against column A. */
  meta?: React.ReactNode;
  /** The reply to show. Without it the column shows `placeholder`. */
  reply?: AgentReplyProps;
  /** Shown when there is no reply yet (queued, not run). */
  placeholder?: React.ReactNode;
  "data-testid"?: string;
}

export interface AgentCompareProps {
  columns: readonly AgentCompareColumn[];
  /** Summary rows under the columns: deltas, a verdict table. Host-owned. */
  children?: React.ReactNode;
  className?: string;
  "data-testid"?: string;
}

/**
 * N replies to one prompt, side by side: one column on a phone, two from md, three or four from xl. Each column is a
 * Card with a header line (tag, title, host chips) over an `AgentReply`, so reasoning, tools, sources and the answer
 * look exactly as they do in `AgentChat`. The host runs the models and supplies every reply and verdict.
 */
export function AgentCompare({ columns, children, className, "data-testid": testId }: AgentCompareProps) {
  const wide = columns.length === 3 ? "xl:grid-cols-3" : columns.length >= 4 ? "xl:grid-cols-4" : "";
  return (
    <div data-yunui="agent-compare" data-testid={testId} className={cn("space-y-4", className)}>
      <div className={cn("grid gap-3 md:grid-cols-2", wide)}>
        {columns.map((column) => (
          <Card key={column.id} className="min-w-0 space-y-3 p-4" data-testid={column["data-testid"]}>
            <div className="flex flex-wrap items-center gap-2">
              {column.tag != null ? <span className="text-xs font-medium text-muted-foreground">{column.tag}</span> : null}
              <span className="min-w-0 truncate text-sm font-semibold" title={typeof column.title === "string" ? column.title : undefined}>{column.title}</span>
              {column.meta}
            </div>
            {column.reply ? <AgentReply {...column.reply} /> : <p className="m-0 text-ui text-muted-foreground">{column.placeholder}</p>}
          </Card>
        ))}
      </div>
      {children}
    </div>
  );
}
