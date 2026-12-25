"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import katex from "katex";
import { AlertCircle } from "lucide-react";
import { cn } from "../lib/cn";
import { useContentT } from "./use-content-t";

export interface MathRendererProps {
  math: string;
  block?: boolean;
  className?: string;
}

/**
 * Render a LaTeX expression with KaTeX. Requires `katex/dist/katex.min.css` to
 * be imported by the host app.
 */
export function MathRenderer({ math, block = false, className }: MathRendererProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [error, setError] = useState<string>("");
  const t = useContentT();

  useEffect(() => {
    if (!containerRef.current) return;

    try {
      katex.render(math, containerRef.current, {
        displayMode: block,
        throwOnError: false,
        // KaTeX writes this straight into inline styles, so it cannot be a class. The variable itself, so it
        // follows the theme and costs no style read per formula.
        errorColor: "var(--error)",
        strict: false,
        // trust:false — untrusted math must not enable \href{javascript:...},
        // \includegraphics, \htmlData etc. (KaTeX XSS surface).
        trust: false,
        macros: {
          "\\RR": "\\mathbb{R}",
          "\\NN": "\\mathbb{N}",
          "\\ZZ": "\\mathbb{Z}",
          "\\QQ": "\\mathbb{Q}",
          "\\CC": "\\mathbb{C}",
        },
      });
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("formulaRenderFailed", "Formula render failed"),
      );
    }
    // `t` omitted on purpose — only read in the catch fallback; an unstable
    // host translator would otherwise retrigger this effect every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [math, block]);

  if (error) {
    return (
      <span
        className={cn(
          "items-center gap-1 rounded-full border surface-error px-1.5 text-xs text-error [overflow-wrap:anywhere]",
          block ? "my-2 flex justify-center py-2" : "inline-flex",
          className,
        )}
      >
        <AlertCircle aria-hidden className="size-3 shrink-0" />
        {error}
      </span>
    );
  }

  if (block) {
    return (
      <div
        /* A long display equation scrolls sideways; without this the tail of
           it is pointer-only. WCAG 2.1.1. */
        tabIndex={0}
        className={cn(
          "my-4 overflow-x-auto rounded-md py-4 text-center focus-ring-inset",
          "[&_.katex]:text-lg",
          className,
        )}
      >
        <span ref={containerRef} />
      </div>
    );
  }

  return (
    <span ref={containerRef} className={cn("inline-block align-middle", className)} />
  );
}

/** Inline math (`$…$`) — used by the markdown renderer's math plugin. */
export function InlineMath({ value }: { value: string }) {
  return <MathRenderer math={value} block={false} />;
}

/** Block/display math (`$$…$$`) — used by the markdown renderer's math plugin. */
export function BlockMath({ value }: { value: string }) {
  return <MathRenderer math={value} block />;
}
