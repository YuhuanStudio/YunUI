"use client";
import { useContentDarkMode } from './chunk-YYRWZR4N.js';
import { afterPaint } from './chunk-7XJA2CCG.js';
import { ImageLightbox } from './chunk-IQ3TESCR.js';
import { useContentT } from './chunk-QPMVBPIE.js';
import { ScrollFade } from './chunk-B5X4YZD7.js';
import { StateMessage } from './chunk-XBUFKA7T.js';
import { Chevron, disclosureClass } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useId, useEffect } from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var mermaidSeq = 0;
var NEEDS_MANUAL_ROUGHENING = /* @__PURE__ */ new Set([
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
  "packet-beta"
]);
function diagramType(chart) {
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
function needsManualRoughening(chart) {
  return NEEDS_MANUAL_ROUGHENING.has(diagramType(chart));
}
function roughenSvg(svg, id) {
  const vb = svg.match(/viewBox="([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)"/);
  if (!vb) return svg;
  const [, mx, my, w, h] = vb.map(Number);
  const pad = 12;
  const fid = `${id}-rough`;
  const defs = `<defs><filter id="${fid}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="${mx - pad}" y="${my - pad}" width="${w + pad * 2}" height="${h + pad * 2}"><feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter></defs><style>#${id} path,#${id} rect,#${id} circle,#${id} ellipse,#${id} line,#${id} polygon,#${id} polyline{filter:url(#${fid})}#${id} text,#${id} tspan{filter:none}</style>`;
  return svg.replace(/(<svg\b[^>]*>)/, `$1${defs}`);
}
var LEAST_SCALE = 0.75;
var drawnSizes = /* @__PURE__ */ new Map();
function sizeOf(svg) {
  const box = /viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/.exec(svg);
  return box ? { width: Number(box[1]), height: Number(box[2]) } : void 0;
}
function MermaidDiagram({
  chart,
  className,
  enableZoom = true,
  intrinsicSize
}) {
  const containerRef = useRef(null);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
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
      const diagramId = `yunui-mermaid-${mermaidSeq += 1}`;
      try {
        const mermaid = (await import('mermaid')).default;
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
          gantt: { barHeight: 20, barGap: 4 }
        });
        await afterPaint();
        if (cancelled) return;
        const { svg: renderedSvg } = await mermaid.render(diagramId, chart.trim());
        if (!cancelled) {
          const size2 = sizeOf(renderedSvg);
          if (size2) drawnSizes.set(chart, size2);
          setSvg(
            needsManualRoughening(chart) ? roughenSvg(renderedSvg, diagramId) : renderedSvg
          );
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : t("diagramRenderFailed", "Failed to render diagram")
          );
          setIsLoading(false);
        }
      }
    }
    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [chart, isDark]);
  const frame = "my-4 min-w-0 rounded-2xl border border-border bg-card";
  if (error) {
    return /* @__PURE__ */ jsxs("div", { className: cn(frame, "p-2", className), children: [
      /* @__PURE__ */ jsx(StateMessage, { status: "error", size: "panel", title: t("mermaidError", "Diagram error"), description: /* @__PURE__ */ jsx("span", { className: "[overflow-wrap:anywhere]", children: error }) }),
      /* @__PURE__ */ jsxs("button", { type: "button", "aria-expanded": sourceOpen, "aria-controls": sourceId, onClick: () => setSourceOpen((open) => !open), className: cn(disclosureClass, "text-xs text-muted-foreground"), children: [
        /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: t("viewSource", "View source") }),
        /* @__PURE__ */ jsx(Chevron, { open: sourceOpen })
      ] }),
      /* @__PURE__ */ jsx("pre", { id: sourceId, hidden: !sourceOpen, className: "m-0 mt-1 overflow-auto rounded-xl bg-muted p-2 font-mono text-xs focus-ring-inset", tabIndex: 0, children: chart })
    ] });
  }
  if (isLoading && !svg) {
    const wait = /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "panel", title: t("renderingDiagram", "Rendering diagram\u2026") });
    const size2 = intrinsicSize ?? drawnSizes.get(chart);
    return size2 ? (
      // An empty drawing of the same size in the same box, so it takes exactly the room the diagram will.
      /* @__PURE__ */ jsxs("div", { className: cn("mermaid-container relative overflow-hidden p-4", frame, "flex items-center justify-center [&_svg]:h-auto", className), children: [
        /* @__PURE__ */ jsx("svg", { "aria-hidden": "true", width: "100%", viewBox: `0 0 ${size2.width} ${size2.height}`, style: { maxWidth: size2.width, minWidth: size2.width * LEAST_SCALE } }),
        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 flex items-center justify-center", children: wait })
      ] })
    ) : /* @__PURE__ */ jsx("div", { className: cn(frame, className), children: wait });
  }
  const size = intrinsicSize ?? sizeOf(svg);
  const least = size ? Math.round(size.width * LEAST_SCALE) : void 0;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: containerRef,
        onClick: enableZoom ? () => setZoomOpen(true) : void 0,
        className: cn("mermaid-container p-4", frame, enableZoom && "cursor-zoom-in", className),
        children: /* @__PURE__ */ jsx(
          ScrollFade,
          {
            axis: "x",
            onKeyDown: enableZoom ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setZoomOpen(true);
              }
            } : void 0,
            role: enableZoom ? "button" : void 0,
            "aria-label": enableZoom ? t("zoomDiagram", "Zoom diagram") : void 0,
            tabIndex: enableZoom ? 0 : void 0,
            children: /* @__PURE__ */ jsx("div", { className: "[&_svg]:mx-auto [&_svg]:block [&_svg]:h-auto [&_svg]:max-w-full", style: { minWidth: least }, dangerouslySetInnerHTML: { __html: svg } })
          }
        )
      }
    ),
    enableZoom && /* @__PURE__ */ jsx(ImageLightbox, { isOpen: zoomOpen, onClose: () => setZoomOpen(false), children: /* @__PURE__ */ jsx("div", { className: "bg-card rounded-2xl p-6 shadow-overlay border border-border w-[86vw] max-w-[1100px]", children: /* @__PURE__ */ jsx(ScrollFade, { axis: "x", children: /* @__PURE__ */ jsx(
      "div",
      {
        className: "[&_svg]:!max-w-none [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[80vh] [&_svg]:min-w-(--least)",
        style: { ["--least"]: `${least ?? 0}px` },
        dangerouslySetInnerHTML: { __html: svg }
      }
    ) }) }) })
  ] });
}

export { MermaidDiagram };
//# sourceMappingURL=chunk-BJ63V7CT.js.map
//# sourceMappingURL=chunk-BJ63V7CT.js.map