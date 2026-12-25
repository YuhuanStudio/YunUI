"use client";

import * as React from "react";
import { CornerDownRight } from "lucide-react";
import { cn } from "../lib/cn";
import { Button } from "../primitives";

/**
 * Tappable suggestions: the starter prompts of an empty chat (centred pills) and the follow-ups under an answer
 * (quiet lines). Shared by `ChatEmptyState`, `AgentChat` and `StreamingText`. Internal: hosts use one of those three.
 */
export function SuggestionList({ items, onPick, idBase, disabled, align = "start", className }: {
  items: readonly string[];
  onPick?: (text: string, index: number) => void;
  idBase: string;
  disabled?: boolean;
  /** `start` lists them along the text; `center` wraps them under a centred heading. */
  align?: "start" | "center";
  className?: string;
}) {
  const centred = align === "center";
  return (
    <div className={cn("flex min-w-0", centred ? "w-full flex-wrap justify-center gap-1.5" : "-ml-2 flex-col items-start", className)}>
      {items.map((text, index) => (
        <Button
          key={`${idBase}-${index}`}
          size="sm"
          variant={centred ? "outline" : "ghost"}
          className={cn("h-auto min-h-7 max-w-full whitespace-normal py-1 [overflow-wrap:anywhere]", centred ? "rounded-full px-3 text-center" : "justify-start gap-2 px-2 text-left")}
          disabled={disabled || !onPick}
          onClick={() => onPick?.(text, index)}
        >
          {centred ? null : <CornerDownRight aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />}
          {text}
        </Button>
      ))}
    </div>
  );
}
