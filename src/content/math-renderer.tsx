"use client";

import * as React from "react";
import { Suspense, use, useMemo, useRef, type ComponentPropsWithoutRef } from "react";
import { loadMath } from "./math-engine";
import { AlertCircle } from "lucide-react";
import { cn } from "../lib/cn";
import { useScrollableTabStop } from "../lib/hooks";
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
export function MathRenderer(props: MathRendererProps) {
  return (
    <Suspense fallback={<code className={cn("font-mono text-[0.92em] [overflow-wrap:anywhere]", props.block && "my-4 block py-4 text-center", props.className)}>{props.math}</code>}>
      <Typeset {...props} />
    </Suspense>
  );
}

function Typeset({ math, block = false, className }: MathRendererProps) {
  // once KaTeX is in, this reads it without suspending
  const katex = use(loadMath());
  const t = useContentT();
  // Drawn while rendering, not in an effect: a formula that appears a frame late starts at no height and
  // pushes everything under it down. The server's HTML holds it too.
  const { html, error } = useMemo(() => {
    if (!katex) return { html: "", error: math };
    try {
      return {
        html: katex.renderToString(math, {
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
        }),
        error: "",
      };
    } catch (err) {
      return { html: "", error: err instanceof Error ? err.message : t("formulaRenderFailed", "Formula render failed") };
    }
    // `t` omitted on purpose — only read in the catch fallback; an unstable
    // host translator would otherwise redraw every formula on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [katex, math, block]);
  const drawn = useMemo(() => ({ __html: html }), [html]);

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
      <Display
        className={cn(
          "my-4 overflow-x-auto rounded-md py-4 text-center focus-ring-inset",
          "[&_.katex]:text-lg",
          className,
        )}
      >
        <span dangerouslySetInnerHTML={drawn} />
      </Display>
    );
  }

  return (
    <span className={cn("inline-block align-middle", className)} dangerouslySetInnerHTML={drawn} />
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

/** A long equation scrolls sideways: a stop for Tab while it does, or its tail is for the pointer only (WCAG 2.1.1). */
function Display(props: ComponentPropsWithoutRef<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  return <div ref={ref} tabIndex={useScrollableTabStop(ref)} {...props} />;
}
