"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Button } from "../primitives";

/**
 * Tappable suggestions: the starter prompts of an empty chat and the follow-ups under an answer, as
 * YunUI's small secondary buttons. Shared by `ChatEmptyState`, `AgentChat` and `StreamingText`, so a
 * suggestion looks the same everywhere. Internal: hosts use one of those three.
 */
export function SuggestionList({ items, onPick, idBase, disabled, align = "start", className }: {
  items: readonly string[];
  onPick?: (text: string, index: number) => void;
  idBase: string;
  disabled?: boolean;
  /** `start` wraps them along the text; `center` stacks them under a centred heading. */
  align?: "start" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "flex w-full flex-col items-stretch gap-1.5 sm:items-center" : "flex flex-wrap gap-1.5", className)}>
      {items.map((text, index) => (
        <Button
          key={`${idBase}-${index}`}
          size="sm"
          variant="secondary"
          className={cn("h-auto max-w-full justify-start whitespace-normal py-1.5 text-left", align === "center" && "sm:justify-center sm:text-center")}
          disabled={disabled || !onPick}
          onClick={() => onPick?.(text, index)}
        >
          {text}
        </Button>
      ))}
    </div>
  );
}
