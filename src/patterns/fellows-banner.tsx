"use client";

import { IconTile } from "../primitives/icon-tile";
import { GraduationCap, ArrowRight } from "lucide-react";
import { useYunUI } from "../adapters/context";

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
      className={`card p-4 flex flex-col gap-4 sm:flex-row sm:items-center hover:border-edge transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) group outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`}
    >
      {/* icon + text stay together; the CTA drops below them on mobile instead of
          squeezing the title into a narrow 3-line column beside it. */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <IconTile size={40}><GraduationCap /></IconTile>
        <div className="min-w-0">
          <h3 className="font-semibold text-sm">{title}</h3>
          <p className="text-ui text-muted-foreground">{description}</p>
          {features.length > 0 && (
            <p className="text-xs text-muted-foreground mt-1">{features.join(" · ")}</p>
          )}
        </div>
      </div>
      <span className="btn btn-secondary w-full shrink-0 sm:w-auto">
        {ctaText}
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
