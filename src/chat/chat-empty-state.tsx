"use client";

import * as React from "react";
import { useId } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "../lib/cn";
import { EmptyState } from "../primitives";
import { SuggestionList } from "./suggestion-list";

export interface ChatEmptyStateProps {
  /** Who is speaking: the assistant's mark (e.g. a model avatar). A rounded-square sparkle tile by default; `null` for none. */
  avatar?: React.ReactNode;
  /** The greeting. */
  title: React.ReactNode;
  /** A line under it (what the assistant knows, what it can do). */
  subtitle?: React.ReactNode;
  /** Starter prompts, drawn as small centred pills. */
  suggestions?: readonly string[];
  onSuggest?: (text: string, index: number) => void;
  /** Show the suggestions but do not accept a pick, e.g. while a model loads. */
  disabled?: boolean;
  labels?: {
    /** Accessible name of the suggestions group. Default "Suggestions". */
    suggestions?: string;
  };
  className?: string;
  /** `data-testid` of the suggestions group. */
  suggestionsTestId?: string;
}

/**
 * The empty screen of a chat: who is speaking, a greeting, a line of context, and starter prompts. It is YunUI's
 * `EmptyState` with suggestions, and what `AgentChat` draws for its `empty` object. Presentational: the host writes
 * the greeting, decides the suggestions and handles the pick.
 */
export function ChatEmptyState({ avatar, title, subtitle, suggestions = [], onSuggest, disabled, labels, className, suggestionsTestId }: ChatEmptyStateProps) {
  const id = useId();
  return (
    <div data-yunui="chat-empty-state" className={cn("w-full", className)}>
      <EmptyState
        // the welcome of a whole pane: its words have more room than the note of a card
        className="py-6 [--state-width:32rem] [overflow-wrap:anywhere]"
        icon={avatar === undefined ? (
          <span className="flex size-9 items-center justify-center rounded-xl bg-foreground text-background">
            <Sparkles aria-hidden className="size-4" />
          </span>
        ) : avatar}
        title={title}
        description={subtitle}
        action={suggestions.length > 0 ? (
          <div role="group" aria-label={labels?.suggestions ?? "Suggestions"} data-testid={suggestionsTestId} className="w-full">
            <SuggestionList align="center" items={suggestions} onPick={onSuggest} disabled={disabled} idBase={`${id}-suggest`} />
          </div>
        ) : undefined}
      />
    </div>
  );
}
