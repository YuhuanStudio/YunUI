"use client";
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import { useRef, useState, useEffect } from 'react';
import { cn } from '../lib/cn.js';
import { useContentT } from './use-content-t.js';
import { ImageLightbox } from './image-lightbox.js';
import { useContentDarkMode } from './use-content-dark-mode.js';

let mermaidSeq = 0;
const NEEDS_MANUAL_ROUGHENING = /* @__PURE__ */ new Set([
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
function MermaidDiagram({
  chart,
  className,
  enableZoom = true
}) {
  const containerRef = useRef(null);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const isDark = useContentDarkMode();
  const [zoomOpen, setZoomOpen] = useState(false);
  const t = useContentT();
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
          theme: isDark ? "dark" : "default",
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
        const { svg: renderedSvg } = await mermaid.render(diagramId, chart.trim());
        if (!cancelled) {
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
  if (error) {
    return /* @__PURE__ */ jsx(
      "div",
      {
        className: cn(
          "my-4 p-4 rounded-xl border bg-error-soft border-error-soft",
          className
        ),
        children: /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-error", children: "\u26A0\uFE0F" }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-error", children: t("mermaidError", "Diagram error") }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-(--text-tertiary) mt-1", children: error }),
            /* @__PURE__ */ jsxs("details", { className: "mt-2", children: [
              /* @__PURE__ */ jsx("summary", { className: "text-xs text-(--text-tertiary) cursor-pointer hover:text-(--text-primary)", children: t("viewSource", "View source") }),
              /* @__PURE__ */ jsx("pre", { className: "mt-2 p-2 bg-(--bg-elevated) rounded text-xs overflow-auto", tabIndex: 0, children: chart })
            ] })
          ] })
        ] })
      }
    );
  }
  if (isLoading) {
    return /* @__PURE__ */ jsx(
      "div",
      {
        className: cn(
          "card my-4 p-8 flex items-center justify-center",
          className
        ),
        children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-(--text-tertiary)", children: [
          /* @__PURE__ */ jsx("div", { className: "w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" }),
          /* @__PURE__ */ jsx("span", { className: "text-sm", children: t("renderingDiagram", "Rendering diagram\u2026") })
        ] })
      }
    );
  }
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: containerRef,
        onClick: enableZoom ? () => setZoomOpen(true) : void 0,
        onKeyDown: enableZoom ? (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setZoomOpen(true);
          }
        } : void 0,
        role: enableZoom ? "button" : void 0,
        "aria-label": enableZoom ? t("zoomDiagram", "Zoom diagram") : void 0,
        tabIndex: 0,
        className: cn(
          "mermaid-container card my-4 p-4 overflow-x-auto",
          "flex items-center justify-center",
          "[&_svg]:max-w-full [&_svg]:h-auto",
          enableZoom && "cursor-zoom-in",
          className
        ),
        dangerouslySetInnerHTML: { __html: svg }
      }
    ),
    enableZoom && /* @__PURE__ */ jsx(ImageLightbox, { isOpen: zoomOpen, onClose: () => setZoomOpen(false), children: /* @__PURE__ */ jsx(
      "div",
      {
        className: "bg-(--bg-card) rounded-2xl p-6 shadow-2xl border border-white/10 w-[86vw] max-w-[1100px] [&_svg]:!max-w-none [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[80vh]",
        dangerouslySetInnerHTML: { __html: svg }
      }
    ) })
  ] });
}

export { MermaidDiagram };
//# sourceMappingURL=mermaid-diagram.js.map
//# sourceMappingURL=mermaid-diagram.js.map