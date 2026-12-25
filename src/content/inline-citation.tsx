"use client";

import * as React from "react";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../primitives";
import { cn } from "../lib/cn";
import { sourceChipActionClass, sourceChipClass } from "../chat/source-parts";

export interface InlineCitationProps {
  /** Compact label shown beside the supported claim. */
  label: string;
  /** Full source title shown in the evidence preview. */
  title: string;
  /** Exact source location, for example a hostname or PDF page. */
  meta?: string;
  /** Bounded source excerpt that substantiates the adjacent claim. */
  description?: string;
  /** Optional source icon or favicon. */
  icon?: React.ReactNode;
  /** Open a document location or external URL. */
  onOpen?: () => void;
  className?: string;
}

/**
 * Claim-adjacent evidence marker for grounded AI content.
 *
 * The compact trigger stays in the reading flow. Hover/focus previews the
 * concrete source and clicking delegates navigation to the host application.
 */
export function InlineCitation({
  label,
  title,
  meta,
  description,
  icon,
  onOpen,
  className,
}: InlineCitationProps) {
  const [open, setOpen] = useState(false);
  return (
    <TooltipProvider delayDuration={180}>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <button
            type="button"
            data-inline-citation
            // with nowhere to go, a press shows the source: a touch screen has no hover
            onPointerDown={onOpen ? undefined : (event) => event.preventDefault()}
            onClick={onOpen ?? ((event) => { event.preventDefault(); setOpen(true); })}
            className={cn(sourceChipClass, sourceChipActionClass, "mx-1 max-w-40 align-middle", className)}
            aria-label={`${label}: ${title}${meta ? `, ${meta}` : ""}`}
          >
            {icon ? <span className="flex size-3 shrink-0 items-center justify-center overflow-hidden [&>*]:max-h-3 [&>*]:max-w-3">{icon}</span> : null}
            <span className="truncate">{label}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          align="start"
          sideOffset={8}
          className="w-[min(340px,calc(100vw-24px))] rounded-2xl border border-border bg-popover p-3 text-foreground shadow-raised [overflow-wrap:anywhere]"
        >
          <div className="flex min-w-0 items-start gap-2">
            {icon ? (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-tile">
                {icon}
              </span>
            ) : null}
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2">
                <span className="min-w-0 flex-1 text-ui font-semibold leading-snug">{title}</span>
                {onOpen ? <ExternalLink aria-hidden className="mt-0.5 size-3 shrink-0 text-muted-foreground" /> : null}
              </div>
              {meta ? <div className="mt-0.5 text-2xs text-muted-foreground">{meta}</div> : null}
              {description ? (
                <p className="mt-2 line-clamp-4 text-xs font-normal leading-relaxed text-soft">
                  {description}
                </p>
              ) : null}
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
