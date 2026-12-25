"use client";

import * as React from "react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { useContentT } from "./use-content-t";
import { ImageLightbox } from "./image-lightbox";
import { useContentDarkMode } from "./use-content-dark-mode";
import { Chevron, disclosureClass } from "../primitives/parts";
import { StateMessage } from "../primitives/state-message";

export interface MermaidDiagramProps {
  chart: string;
  className?: string;
  /** Click the diagram to open a full-screen zoomable view. @defaultValue true */
  enableZoom?: boolean;
}

let mermaidSeq = 0;

// Diagram types mermaid's `look: "handDrawn"` does NOT roughen — these render
// perfectly straight, so we post-process them ourselves (roughenSvg). Everything
// else (flowchart, state, class, ER, requirement, C4, block…) is left to native
// handDrawn, which looks better and must NOT be filtered on top.
const NEEDS_MANUAL_ROUGHENING = new Set([
  "sequenceDiagram",
  "gantt",
  "pie",
  "journey",
  "gitGraph",
  "timeline",
  "mindmap",
  "quadrantChart",
  "xychart-beta",
  "sankey-beta",
  "packet-beta",
]);

/** First diagram-type keyword of a chart, skipping frontmatter and `%%` directives. */
function diagramType(chart: string): string {
  const lines = chart.trim().split("\n");
  let i = 0;
  if (lines[0]?.trim() === "---") {
    i = 1;
    while (i < lines.length && lines[i].trim() !== "---") i++;
    i++;
  }
  for (; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l || l.startsWith("%%")) continue;
    return l.split(/[\s:({]/)[0];
  }
  return "";
}

function needsManualRoughening(chart: string): boolean {
  return NEEDS_MANUAL_ROUGHENING.has(diagramType(chart));
}

/**
 * Give EVERY diagram a hand-drawn (Excalidraw-like) feel. Mermaid's native
 * `look: "handDrawn"` only roughens some diagram types (flowchart, state, class,
 * ER) and leaves sequence / gantt / pie / journey perfectly straight. So we also
 * inject an SVG turbulence-displacement filter and apply it to the stroke/shape
 * elements only — never `<text>` — so lines and boxes wobble like a sketch while
 * labels stay crisp. Scoped to this diagram's id so filters never leak across
 * diagrams, and self-contained (ships in the SVG) so it works in any host.
 */
function roughenSvg(svg: string, id: string): string {
  // The filter region must be in userSpaceOnUse: thin `<line>`/lifeline elements
  // have a zero-area bounding box, so an objectBoundingBox region collapses and
  // they render blank. Derive a tight whole-diagram region from the viewBox.
  const vb = svg.match(/viewBox="([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)"/);
  if (!vb) return svg;
  const [, mx, my, w, h] = vb.map(Number) as unknown as number[];
  const pad = 12;
  const fid = `${id}-rough`;
  const defs =
    `<defs><filter id="${fid}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" ` +
    `x="${mx - pad}" y="${my - pad}" width="${w + pad * 2}" height="${h + pad * 2}">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="7" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>` +
    `</filter></defs>` +
    `<style>` +
    `#${id} path,#${id} rect,#${id} circle,#${id} ellipse,#${id} line,#${id} polygon,#${id} polyline{filter:url(#${fid})}` +
    `#${id} text,#${id} tspan{filter:none}` +
    `</style>`;
  // Insert right after the opening <svg …> tag.
  return svg.replace(/(<svg\b[^>]*>)/, `$1${defs}`);
}

/**
 * Render a Mermaid diagram (flowchart, sequence, gantt, …). The `mermaid`
 * library is loaded on demand the first time a diagram renders, so it never
 * ships in the initial bundle. Re-themes automatically for light/dark.
 */
export function MermaidDiagram({
  chart,
  className,
  enableZoom = true,
}: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const isDark = useContentDarkMode();
  const [zoomOpen, setZoomOpen] = useState(false);
  const t = useContentT();
  const [sourceOpen, setSourceOpen] = useState(false);
  const sourceId = useId();

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      setIsLoading(true);
      setError("");

      // Fresh id per attempt — reusing an id across re-renders (e.g. the
      // theme observer firing) can make mermaid v11's render() hang on the
      // stale temp element it left in the DOM.
      const diagramId = `yunui-mermaid-${(mermaidSeq += 1)}`;

      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? "dark" : "neutral",
          // Native rough.js hand-drawn look — clean output for the types it
          // supports (flowchart, state, class, ER, requirement, C4, block…).
          look: "handDrawn",
          handDrawnSeed: 1,
          // "strict" (not "loose"): diagram source here is untrusted LLM/chat output.
          // "loose" enables HTML labels + relaxes Mermaid's internal DOMPurify, so a
          // label like <img src=x onerror=...> executes when the SVG is injected via
          // dangerouslySetInnerHTML. "strict" sanitizes labels and disables htmlLabels.
          securityLevel: "strict",
          fontFamily: '"Comic Sans MS", "Segoe Print", ui-rounded, system-ui, sans-serif',
          flowchart: { curve: "basis", padding: 20 },
          sequence: { diagramMarginX: 20, diagramMarginY: 20 },
          gantt: { barHeight: 20, barGap: 4 },
        });

        const { svg: renderedSvg } = await mermaid.render(diagramId, chart.trim());

        if (!cancelled) {
          // Native `handDrawn` already roughens the supported types cleanly;
          // applying our displacement filter on top would double-distort them
          // (tear fills off borders). Only roughen the types mermaid leaves
          // perfectly straight, so EVERY diagram ends up hand-drawn.
          setSvg(
            needsManualRoughening(chart)
              ? roughenSvg(renderedSvg, diagramId)
              : renderedSvg,
          );
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : t("diagramRenderFailed", "Failed to render diagram"),
          );
          setIsLoading(false);
        }
      }
    }

    renderDiagram();

    return () => {
      cancelled = true;
    };
    // `t` is intentionally omitted: it's only read in the catch fallback, and a
    // host adapter that returns a fresh translator each render would otherwise
    // retrigger this effect endlessly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chart, isDark]);

  const frame = "my-4 min-w-0 rounded-2xl border border-border bg-card";

  if (error) {
    return (
      <div className={cn(frame, "p-2", className)}>
        <StateMessage status="error" size="panel" title={t("mermaidError", "Diagram error")} description={<span className="[overflow-wrap:anywhere]">{error}</span>} />
        <button type="button" aria-expanded={sourceOpen} aria-controls={sourceId} onClick={() => setSourceOpen((open) => !open)} className={cn(disclosureClass, "text-xs text-muted-foreground")}>
          <span className="min-w-0 flex-1 truncate">{t("viewSource", "View source")}</span>
          <Chevron open={sourceOpen} />
        </button>
        <pre id={sourceId} hidden={!sourceOpen} className="m-0 mt-1 overflow-auto rounded-xl bg-muted p-2 font-mono text-xs focus-ring-inset" tabIndex={0}>
          {chart}
        </pre>
      </div>
    );
  }

  // a diagram already drawn stays while its next version renders, so a theme change does not blink
  if (isLoading && !svg) {
    return (
      <div className={cn(frame, className)}>
        <StateMessage status="loading" size="panel" title={t("renderingDiagram", "Rendering diagram…")} />
      </div>
    );
  }

  return (
    <>
      <div
        ref={containerRef}
        onClick={enableZoom ? () => setZoomOpen(true) : undefined}
        onKeyDown={enableZoom ? (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setZoomOpen(true);
          }
        } : undefined}
        role={enableZoom ? "button" : undefined}
        aria-label={enableZoom ? t("zoomDiagram", "Zoom diagram") : undefined}
        /* Unconditional, and it fixes two things at once. With zoom on, a
           role="button" that cannot be tabbed to is a control a keyboard user
           can see and never operate; with zoom off, the container still scrolls
           sideways and its right-hand edge would be pointer-only. */
        tabIndex={0}
        className={cn(
          "mermaid-container overflow-x-auto overflow-y-hidden p-4 focus-ring",
          frame,
          "flex items-center justify-center",
          "[&_svg]:max-w-full [&_svg]:h-auto",
          enableZoom && "cursor-zoom-in",
          className,
        )}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {enableZoom && (
        <ImageLightbox isOpen={zoomOpen} onClose={() => setZoomOpen(false)}>
          {/* Theme-matched panel so a light-theme diagram (dark strokes) stays
              readable on the lightbox's dark backdrop, and vice-versa. */}
          <div
            className="bg-card rounded-2xl p-6 shadow-overlay border border-border w-[86vw] max-w-[1100px] [&_svg]:!max-w-none [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[80vh]"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </ImageLightbox>
      )}
    </>
  );
}
