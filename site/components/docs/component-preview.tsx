"use client";

import { useState, type ReactNode } from "react";
import { SegmentedTray } from "yunui";
import { CodeBlock } from "yunui/patterns";

/**
 * ComponentPreview — a framed live preview with a Preview / Code toggle.
 *
 * Mirrors the marketing showcase's `Demo` look (dotted backdrop, pill toggle)
 * so the docs match the landing page pixel-for-pixel, and renders real YunUI
 * components passed as `children`. Pass `code` to enable the Code tab.
 */
export function ComponentPreview({
  title,
  description,
  code,
  children,
  contained,
  containedHeight = 220,
  compactPadding = false,
  bleed = false,
}: {
  title?: string;
  description?: string;
  code?: string;
  children: ReactNode;
  /** Frame `position:fixed` children (Navbar/Sidebar/Footer) so they resolve
   *  against the preview box instead of escaping over the docs page. */
  contained?: boolean;
  containedHeight?: number;
  /** Give full conversational workspaces the width they need on small screens. */
  compactPadding?: boolean;
  /** A demo that has a frame and a ground of its own (a canvas) stands alone, without the dotted preview. */
  bleed?: boolean;
}) {
  const [view, setView] = useState<"preview" | "code">("preview");
  const showCode = view === "code" && !!code;

  return (
    <div className="my-6 not-prose" data-docs-preview="">
      {(title || code) && (
        <div className="flex items-end justify-between gap-3 mb-3">
          <div className="min-w-0">
            {title && <p className="text-sm font-medium">{title}</p>}
            {description && <p className="text-caption mt-0.5">{description}</p>}
          </div>
          {code && (
            <SegmentedTray
              aria-label={title ? `${title}: view` : "View"}
              value={view}
              onChange={setView}
              options={[{ value: "preview", label: "Preview" }, { value: "code", label: "Code" }]}
              className="shrink-0"
            />
          )}
        </div>
      )}

      {showCode ? (
        <CodeBlock language="tsx" code={code!} />
      ) : bleed ? (
        <div>{children}</div>
      ) : (
        <div
          className={
            contained
              ? "relative overflow-hidden rounded-2xl border border-border"
              : `rounded-2xl border border-border ${compactPadding ? "p-2 sm:p-4" : "p-10"} flex flex-wrap items-center justify-center gap-4 min-h-[150px]`
          }
          style={{
            backgroundImage:
              "radial-gradient(var(--border-subtle) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
            // transform makes fixed descendants resolve against this box.
            ...(contained ? { transform: "translateZ(0)", height: containedHeight } : null),
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
