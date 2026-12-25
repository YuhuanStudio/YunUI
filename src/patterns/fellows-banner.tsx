"use client";

import { IconTile } from "../primitives/icon-tile";
import { GraduationCap, ArrowRight } from "lucide-react";
import { useYunUI } from "../adapters/context";
import { Button } from "../primitives/button";

export interface FellowsBannerProps {
  title: string;
  description: string;
  ctaText: string;
  /** Pre-resolved feature labels, rendered as a "·"-joined list. */
  features?: string[];
  href?: string;
  className?: string;
}

export function FellowsBanner({
  title,
  description,
  ctaText,
  features = [],
  href = "/fellows",
  className = "",
}: FellowsBannerProps) {
  const { Link } = useYunUI();
  return (
    <Link
      href={href}
      className={`card group flex flex-col gap-3 p-4 hover:border-edge focus-ring sm:flex-row sm:items-center ${className}`}
    >
      {/* icon + text stay together; the CTA drops below them on mobile instead of
          squeezing the title into a narrow 3-line column beside it. */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <IconTile size={32}><GraduationCap /></IconTile>
        <div className="min-w-0">
          <h3 className="font-semibold text-sm">{title}</h3>
          <p className="text-ui text-muted-foreground">{description}</p>
          {features.length > 0 && (
            <p className="mt-1 text-2xs text-muted-foreground">{features.join(" · ")}</p>
          )}
        </div>
      </div>
      {/* The whole card is the link; this only looks like its button. */}
      <Button asChild variant="secondary" size="sm" className="w-full shrink-0 sm:w-auto">
        <span>
          {ctaText}
          <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </span>
      </Button>
    </Link>
  );
}
