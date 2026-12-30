"use client";
import { useContentDarkMode } from './chunk-YYRWZR4N.js';
import { afterPaint } from './chunk-7XJA2CCG.js';
import { ImageLightbox } from './chunk-FX64MMLM.js';
import { useContentT } from './chunk-VIVUFUSZ.js';
import { useHtml } from './chunk-MCXWJXX7.js';
import { ScrollFade } from './chunk-XTWS34KR.js';
import { StateMessage } from './chunk-GA6GKSEF.js';
import { Chevron, disclosureClass } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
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
  const wobble = `<feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>`;
  const filter = (name, x, y, width, height) => `<filter id="${name}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="${x}" y="${y}" width="${width}" height="${height}">${wobble}</filter>`;
  const defs = `<defs>${filter(fid, mx - pad, my - pad, w + pad * 2, h + pad * 2)}</defs><style>#${id} path,#${id} rect,#${id} circle,#${id} ellipse,#${id} line,#${id} polygon,#${id} polyline{filter:url(#${fid})}#${id} text,#${id} tspan{filter:none}</style>`;
  return cropped(svg.replace(/(<svg\b[^>]*>)/, `$1${defs}`), fid, pad, filter);
}
function cropped(svg, fid, pad, filter) {
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-10000px;top:0;width:1px;height:1px;overflow:hidden;visibility:hidden";
  host.innerHTML = svg;
  document.body.appendChild(host);
  try {
    const regions = /* @__PURE__ */ new Map();
    let added = "";
    for (const shape of host.querySelectorAll("path,rect,circle,ellipse,line,polygon,polyline")) {
      const box = shape.getBBox?.();
      if (!box || !box.width && !box.height) continue;
      const region = [Math.floor(box.x - pad), Math.floor(box.y - pad), Math.ceil(box.width + pad * 2) + 1, Math.ceil(box.height + pad * 2) + 1];
      let name = regions.get(region.join());
      if (!name) {
        regions.set(region.join(), name = `${fid}-${regions.size + 1}`);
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
var LEAST_SCALE = 0.75;
var DRAW_EVERY_MS = 300;
var SIZES_KEPT = 50;
var drawnSizes = /* @__PURE__ */ new Map();
function sizeOf(svg) {
  const box = /viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/.exec(svg);
  return box ? { width: Number(box[1]), height: Number(box[2]) } : void 0;
}
function MermaidDiagram({
  chart,
  className,
  enableZoom = true,
  intrinsicSize,
  label
}) {
  const containerRef = useRef(null);
  const [svg, setSvg] = useState("");
  const drawing = useHtml(svg);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const pageDark = useContentDarkMode();
  const [isDark, setDrawnDark] = useState(pageDark);
  const kept = useRef(/* @__PURE__ */ new Map());
  const [zoomOpen, setZoomOpen] = useState(false);
  const t = useContentT();
  const [sourceOpen, setSourceOpen] = useState(false);
  const [held, setHeld] = useState();
  const sourceId = useId();
  const latest = useRef(chart);
  latest.current = chart;
  const drawn = useRef("");
  const lastDraw = useRef(-DRAW_EVERY_MS);
  const unmounted = useRef(false);
  useEffect(() => {
    unmounted.current = false;
    return () => {
      unmounted.current = true;
    };
  }, []);
  useEffect(() => {
    if (pageDark === isDark) return;
    const node = containerRef.current;
    if (!drawn.current || !node || typeof IntersectionObserver === "undefined") return setDrawnDark(pageDark);
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setDrawnDark(pageDark);
    }, { rootMargin: "300px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [pageDark, isDark]);
  useEffect(() => {
    const had = kept.current.get(`${isDark}
${chart}`);
    if (had !== void 0) {
      drawn.current = chart;
      setSvg(had);
      setError("");
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    const stale = () => unmounted.current || cancelled && !(latest.current !== chart && latest.current.startsWith(chart));
    let failure;
    async function renderDiagram() {
      lastDraw.current = performance.now();
      setIsLoading(true);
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
        if (stale()) return;
        const { svg: renderedSvg } = await mermaid.render(diagramId, chart.trim());
        if (!stale() && !(cancelled && drawn.current.startsWith(chart))) {
          drawn.current = chart;
          setError("");
          const size2 = sizeOf(renderedSvg);
          if (size2) {
            drawnSizes.set(chart, size2);
            if (drawnSizes.size > SIZES_KEPT) drawnSizes.delete(drawnSizes.keys().next().value);
          }
          const frame2 = containerRef.current;
          setHeld(frame2 && frame2.getBoundingClientRect().bottom <= 0 ? frame2.offsetHeight : void 0);
          const made = needsManualRoughening(chart) ? roughenSvg(renderedSvg, diagramId) : renderedSvg;
          for (const key of kept.current.keys()) if (!key.endsWith(`
${chart}`)) kept.current.delete(key);
          kept.current.set(`${isDark}
${chart}`, made);
          setSvg(made);
          setIsLoading(false);
        }
      } catch (err) {
        if (cancelled) return;
        if (drawn.current && chart.startsWith(drawn.current)) return;
        failure = setTimeout(() => {
          setError(
            err instanceof Error ? err.message : t("diagramRenderFailed", "Failed to render diagram")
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
      /* @__PURE__ */ jsxs("div", { ref: containerRef, className: cn("mermaid-container relative p-4", frame, className), children: [
        /* @__PURE__ */ jsx(ScrollFade, { axis: "x", className: "w-full min-w-0", tabIndex: -1, children: /* @__PURE__ */ jsx("div", { style: { minWidth: Math.round(size2.width * LEAST_SCALE) }, children: /* @__PURE__ */ jsx("svg", { "aria-hidden": "true", width: "100%", viewBox: `0 0 ${size2.width} ${size2.height}`, className: "mx-auto block h-auto", style: { maxWidth: size2.width } }) }) }),
        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 flex items-center justify-center", children: wait })
      ] })
    ) : /* @__PURE__ */ jsx("div", { ref: containerRef, className: cn(frame, className), children: wait });
  }
  const size = intrinsicSize ?? sizeOf(svg);
  const least = size ? Math.round(size.width * LEAST_SCALE) : void 0;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: containerRef,
        onClick: enableZoom ? () => setZoomOpen(true) : void 0,
        style: held ? { minHeight: held } : void 0,
        className: cn("mermaid-container p-4", frame, enableZoom && "cursor-zoom-in", className),
        children: /* @__PURE__ */ jsx(
          ScrollFade,
          {
            axis: "x",
            className: "w-full min-w-0",
            onKeyDown: enableZoom ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setZoomOpen(true);
              }
            } : void 0,
            role: enableZoom ? "button" : void 0,
            "aria-label": enableZoom ? `${t("zoomDiagram", "Zoom diagram")}${label ? `: ${label}` : ""}` : void 0,
            tabIndex: enableZoom ? 0 : void 0,
            children: /* @__PURE__ */ jsx("div", { role: label ? "img" : void 0, "aria-label": label || void 0, className: "[&_svg]:mx-auto [&_svg]:block [&_svg]:h-auto [&_svg]:max-w-full", style: { minWidth: least }, dangerouslySetInnerHTML: drawing })
          }
        )
      }
    ),
    enableZoom && /* @__PURE__ */ jsx(ImageLightbox, { isOpen: zoomOpen, onClose: () => setZoomOpen(false), label, children: /* @__PURE__ */ jsx("div", { className: "bg-card rounded-2xl p-6 shadow-overlay border border-border w-[86vw] max-w-[1100px]", children: /* @__PURE__ */ jsx(ScrollFade, { axis: "x", children: /* @__PURE__ */ jsx(
      "div",
      {
        role: label ? "img" : void 0,
        "aria-label": label || void 0,
        className: "[&_svg]:!max-w-none [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[80vh] [&_svg]:min-w-(--least)",
        style: { ["--least"]: `${least ?? 0}px` },
        dangerouslySetInnerHTML: drawing
      }
    ) }) }) })
  ] });
}

export { MermaidDiagram };
//# sourceMappingURL=chunk-C5MKT7PR.js.map
//# sourceMappingURL=chunk-C5MKT7PR.js.map