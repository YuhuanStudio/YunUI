"use client";

import { useHtml } from "../lib/use-html";
import * as React from "react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { useContentT } from "./use-content-t";
import { ImageLightbox } from "./image-lightbox";
import { useContentDarkMode } from "./use-content-dark-mode";
import { afterPaint } from "./after-paint";
import { Chevron, disclosureClass } from "../primitives/parts";
import { ScrollFade } from "../primitives/scroll-fade";
import { StateMessage } from "../primitives/state-message";

export interface MermaidDiagramProps {
  chart: string;
  className?: string;
  /** Click the diagram to open a full-screen zoomable view. @defaultValue true */
  enableZoom?: boolean;
  /**
   * What the drawing shows, in words. The drawing is then an image of that name; the zoom button and the viewer are
   * named after it too.
   */
  label?: string;
  /** The drawing's own width and height (its SVG `viewBox`), to hold its room before it is first drawn. */
  intrinsicSize?: { width: number; height: number };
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
  const wobble =
    `<feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="7" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>`;
  const filter = (name: string, x: number, y: number, width: number, height: number) =>
    `<filter id="${name}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="${x}" y="${y}" width="${width}" height="${height}">${wobble}</filter>`;
  const defs =
    `<defs>${filter(fid, mx - pad, my - pad, w + pad * 2, h + pad * 2)}</defs>` +
    `<style>` +
    `#${id} path,#${id} rect,#${id} circle,#${id} ellipse,#${id} line,#${id} polygon,#${id} polyline{filter:url(#${fid})}` +
    `#${id} text,#${id} tspan{filter:none}` +
    `</style>`;
  // Insert right after the opening <svg …> tag.
  return cropped(svg.replace(/(<svg\b[^>]*>)/, `$1${defs}`), fid, pad, filter);
}

/**
 * Gives each shape a filter cropped to its own box. The noise is laid out in the drawing's coordinates, so the pixels
 * are the same; a region the size of the whole diagram on every one of a few hundred shapes was filtered each time the
 * diagram came into view, over 100 ms in WebKit. A shape with no box (inside a marker) keeps the whole region.
 */
function cropped(svg: string, fid: string, pad: number, filter: (name: string, x: number, y: number, width: number, height: number) => string): string {
  const host = document.createElement("div");
  // laid out, so that shapes can be measured, and nowhere to be seen
  host.style.cssText = "position:absolute;left:-10000px;top:0;width:1px;height:1px;overflow:hidden;visibility:hidden";
  host.innerHTML = svg;
  document.body.appendChild(host);
  try {
    const regions = new Map<string, string>();
    let added = "";
    for (const shape of host.querySelectorAll<SVGGraphicsElement>("path,rect,circle,ellipse,line,polygon,polyline")) {
      const box = shape.getBBox?.();
      if (!box || (!box.width && !box.height)) continue;
      const region = [Math.floor(box.x - pad), Math.floor(box.y - pad), Math.ceil(box.width + pad * 2) + 1, Math.ceil(box.height + pad * 2) + 1] as const;
      let name = regions.get(region.join());
      if (!name) {
        regions.set(region.join(), (name = `${fid}-${regions.size + 1}`));
        added += filter(name, ...region);
      }
      shape.style.filter = `url(#${name})`;
    }
    const first = added && host.querySelector("svg > defs");
    if (first) first.innerHTML += added;
    return first ? host.innerHTML : svg;
  } finally {
    host.remove();
  }
}

/** A drawing is never shown smaller than this share of its own size: below it the labels cannot be read. */
const LEAST_SCALE = 0.75;

type Size = { width: number; height: number };
/** A source that changes (an answer arriving) is drawn at most this often. */
const DRAW_EVERY_MS = 300;
/** Sizes kept, the oldest given up first: a streamed source leaves one per partial drawing. */
const SIZES_KEPT = 50;

/** The size each chart was last drawn at, so one drawn before holds its room while it is drawn again. */
const drawnSizes = new Map<string, Size>();
function sizeOf(svg: string): Size | undefined {
  const box = /viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/.exec(svg);
  return box ? { width: Number(box[1]), height: Number(box[2]) } : undefined;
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
  intrinsicSize,
  label,
}: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");
  const drawing = useHtml(svg);
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const pageDark = useContentDarkMode();
  // The theme the drawing is in. A change of the page's theme reaches a diagram out of sight only when it nears the
  // view: drawing is tens to hundreds of milliseconds apiece, in one piece, and nobody is looking.
  const [isDark, setDrawnDark] = useState(pageDark);
  /** What this diagram has drawn, by theme and source: going back to a theme draws nothing. */
  const kept = useRef(new Map<string, string>());
  const [zoomOpen, setZoomOpen] = useState(false);
  const t = useContentT();
  const [sourceOpen, setSourceOpen] = useState(false);
  // What a diagram above the reader took before it was drawn again: it may grow, but it must not give room back there,
  // or the page moves under the reader (WebKit does not anchor scrolling).
  const [held, setHeld] = useState<number>();
  const sourceId = useId();

  // The newest source, what was drawn last, and when: a source that keeps growing neither starts a drawing per token
  // nor throws away every finished one.
  const latest = useRef(chart);
  latest.current = chart;
  const drawn = useRef("");
  const lastDraw = useRef(-DRAW_EVERY_MS);
  const unmounted = useRef(false);
  useEffect(() => {
    unmounted.current = false;
    return () => { unmounted.current = true; };
  }, []);

  useEffect(() => {
    if (pageDark === isDark) return;
    const node = containerRef.current;
    // nothing drawn yet, or no way to tell what is in sight: draw in the page's theme straight away
    if (!drawn.current || !node || typeof IntersectionObserver === "undefined") return setDrawnDark(pageDark);
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setDrawnDark(pageDark);
    }, { rootMargin: "300px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [pageDark, isDark]);

  useEffect(() => {
    const had = kept.current.get(`${isDark}\n${chart}`);
    if (had !== undefined) {
      drawn.current = chart;
      setSvg(had);
      setError("");
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    // the theme changed, or the source is no continuation of what this run draws
    const stale = () => unmounted.current || (cancelled && !(latest.current !== chart && latest.current.startsWith(chart)));
    let failure: ReturnType<typeof setTimeout> | undefined;

    async function renderDiagram() {
      lastDraw.current = performance.now();
      setIsLoading(true);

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

        await afterPaint();
        if (stale()) return;
        const { svg: renderedSvg } = await mermaid.render(diagramId, chart.trim());

        // a longer source that finished first stands
        if (!stale() && !(cancelled && drawn.current.startsWith(chart))) {
          drawn.current = chart;
          setError("");
          // Native `handDrawn` already roughens the supported types cleanly;
          // applying our displacement filter on top would double-distort them
          // (tear fills off borders). Only roughen the types mermaid leaves
          // perfectly straight, so EVERY diagram ends up hand-drawn.
          const size = sizeOf(renderedSvg);
          if (size) {
            drawnSizes.set(chart, size);
            if (drawnSizes.size > SIZES_KEPT) drawnSizes.delete(drawnSizes.keys().next().value!);
          }
          const frame = containerRef.current;
          setHeld(frame && frame.getBoundingClientRect().bottom <= 0 ? frame.offsetHeight : undefined);
          const made = needsManualRoughening(chart) ? roughenSvg(renderedSvg, diagramId) : renderedSvg;
          // the two themes of the source as it is; one still arriving leaves no trail
          for (const key of kept.current.keys()) if (!key.endsWith(`\n${chart}`)) kept.current.delete(key);
          kept.current.set(`${isDark}\n${chart}`, made);
          setSvg(made);
          setIsLoading(false);
        }
      } catch (err) {
        if (cancelled) return;
        // Half a source rarely parses: the drawing of what came before it stays, and the complaint waits until the
        // source has stopped changing.
        if (drawn.current && chart.startsWith(drawn.current)) return;
        failure = setTimeout(() => {
          setError(
            err instanceof Error
              ? err.message
              : t("diagramRenderFailed", "Failed to render diagram"),
          );
          setIsLoading(false);
        }, DRAW_EVERY_MS);
      }
    }

    const wait = setTimeout(renderDiagram, Math.max(0, lastDraw.current + DRAW_EVERY_MS - performance.now()));

    return () => {
      cancelled = true;
      clearTimeout(wait);
      clearTimeout(failure);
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
    const wait = <StateMessage status="loading" size="panel" title={t("renderingDiagram", "Rendering diagram…")} />;
    const size = intrinsicSize ?? drawnSizes.get(chart);
    return size ? (
      // An empty drawing of the same size in the same box, so it takes exactly the room the diagram will.
      <div ref={containerRef} className={cn("mermaid-container relative p-4", frame, className)}>
        {/* Built as the drawing is, so a narrow column's scrollbar is there from the start. */}
        <ScrollFade axis="x" className="w-full min-w-0" tabIndex={-1}>
          <div style={{ minWidth: Math.round(size.width * LEAST_SCALE) }}>
            <svg aria-hidden="true" width="100%" viewBox={`0 0 ${size.width} ${size.height}`} className="mx-auto block h-auto" style={{ maxWidth: size.width }} />
          </div>
        </ScrollFade>
        <div className="absolute inset-0 flex items-center justify-center">{wait}</div>
      </div>
    ) : (
      <div ref={containerRef} className={cn(frame, className)}>{wait}</div>
    );
  }

  const size = intrinsicSize ?? sizeOf(svg);
  const least = size ? Math.round(size.width * LEAST_SCALE) : undefined;

  return (
    <>
      <div
        ref={containerRef}
        onClick={enableZoom ? () => setZoomOpen(true) : undefined}
        style={held ? { minHeight: held } : undefined}
        className={cn("mermaid-container p-4", frame, enableZoom && "cursor-zoom-in", className)}
      >
        {/* A narrow column scrolls sideways rather than shrink the labels past reading. */}
        <ScrollFade
          axis="x"
          // the whole frame: as a flex item (content.css) it shrank to the least width and drew every diagram small
          className="w-full min-w-0"
          // The scroller is the control itself, so the arrow keys move it and Enter opens it.
          onKeyDown={enableZoom ? (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setZoomOpen(true);
            }
          } : undefined}
          role={enableZoom ? "button" : undefined}
          aria-label={enableZoom ? `${t("zoomDiagram", "Zoom diagram")}${label ? `: ${label}` : ""}` : undefined}
          tabIndex={enableZoom ? 0 : undefined}
        >
          <div role={label ? "img" : undefined} aria-label={label || undefined} className="[&_svg]:mx-auto [&_svg]:block [&_svg]:h-auto [&_svg]:max-w-full" style={{ minWidth: least }} dangerouslySetInnerHTML={drawing} />
        </ScrollFade>
      </div>
      {enableZoom && (
        <ImageLightbox isOpen={zoomOpen} onClose={() => setZoomOpen(false)} label={label}>
          {/* Theme-matched panel so a light-theme diagram (dark strokes) stays
              readable on the lightbox's dark backdrop, and vice-versa. */}
          <div className="bg-card rounded-2xl p-6 shadow-overlay border border-border w-[86vw] max-w-[1100px]">
            <ScrollFade axis="x">
              <div
                role={label ? "img" : undefined}
                aria-label={label || undefined}
                className="[&_svg]:!max-w-none [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[80vh] [&_svg]:min-w-(--least)"
                style={{ ["--least" as string]: `${least ?? 0}px` }}
                dangerouslySetInnerHTML={drawing}
              />
            </ScrollFade>
          </div>
        </ImageLightbox>
      )}
    </>
  );
}
