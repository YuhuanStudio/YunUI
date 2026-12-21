"use client";
import { useContentDarkMode, CodeBlock, InlineCode } from './chunk-BXFDJQGB.js';
export { CodeBlock, InlineCode } from './chunk-BXFDJQGB.js';
import { ImageLightbox } from './chunk-KHNZPBX5.js';
export { ImageLightbox } from './chunk-KHNZPBX5.js';
import { useContentT } from './chunk-FJ52MVRF.js';
import { Alert, TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './chunk-K5ATTQT7.js';
import './chunk-GSE44BC6.js';
import './chunk-GXUE57DC.js';
import './chunk-P6LU2FWV.js';
import './chunk-GWD5W5F5.js';
import { cn } from './chunk-VSS7ASN2.js';
import * as React2 from 'react';
import { useRef, useState, useEffect, useMemo } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkCjkFriendly from 'remark-cjk-friendly';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import { CheckCircle2, XOctagon, AlertTriangle, AlertCircle, Lightbulb, Info, ExternalLink, Link2 } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import katex from 'katex';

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
var config = {
  note: { variant: "info", icon: Info },
  tip: { variant: "success", icon: Lightbulb },
  important: { variant: "accent", icon: AlertCircle },
  warning: { variant: "warning", icon: AlertTriangle },
  caution: { variant: "error", icon: XOctagon },
  success: { variant: "success", icon: CheckCircle2 }
};
var defaultTitles = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
  success: "Success"
};
function CalloutBlock({
  type,
  title,
  children,
  className
}) {
  const t = useContentT();
  const c = config[type] || config.note;
  const Icon = c.icon;
  const displayTitle = title || t(type, defaultTitles[type] || defaultTitles.note);
  return /* @__PURE__ */ jsx(
    Alert,
    {
      variant: c.variant,
      title: displayTitle,
      icon: /* @__PURE__ */ jsx(Icon, { className: "h-4 w-4" }),
      className: cn("my-4 not-prose", className),
      children: /* @__PURE__ */ jsx("div", { className: "[&>p]:my-1 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0", children })
    }
  );
}
function parseCalloutType(text) {
  const match = text.match(
    /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|SUCCESS)\](?:\s+(.+))?$/i
  );
  if (match) {
    return {
      type: match[1].toLowerCase(),
      title: match[2] || null
    };
  }
  return { type: null, title: null };
}
var ContentImage = React2.memo(function ContentImage2({
  enableLightbox = true,
  zoomLabel,
  className,
  style,
  alt = "",
  src,
  srcSet,
  onError,
  onLoad,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  "aria-label": ariaLabel,
  ...rest
}) {
  const t = useContentT();
  const srcString = typeof src === "string" ? src : "";
  const srcSetString = typeof srcSet === "string" ? srcSet : void 0;
  const valid = Boolean(srcString && srcString !== "#" && srcString !== "undefined" && srcString !== "null");
  const generationRef = useRef({ src: srcString, srcSet: srcSetString, generation: 0 });
  if (generationRef.current.src !== srcString || generationRef.current.srcSet !== srcSetString) {
    generationRef.current = {
      src: srcString,
      srcSet: srcSetString,
      generation: generationRef.current.generation + 1
    };
  }
  const generation = generationRef.current.generation;
  const lightboxEpochRef = useRef({ enabled: enableLightbox, epoch: 0 });
  if (lightboxEpochRef.current.enabled !== enableLightbox) {
    lightboxEpochRef.current = {
      enabled: enableLightbox,
      epoch: lightboxEpochRef.current.epoch + 1
    };
  }
  const lightboxEpoch = lightboxEpochRef.current.epoch;
  const [status, setStatus] = useState(null);
  const [requestedGeneration, setRequestedGeneration] = useState(null);
  const [openState, setOpenState] = useState(null);
  const [insideLink, setInsideLink] = useState(false);
  const imgRef = useRef(null);
  const wrapperRef = useRef(null);
  const currentStatus = status?.generation === generation ? status.value : "loading";
  const loaded = currentStatus === "loaded";
  const failed = currentStatus === "failed";
  const canZoom = enableLightbox && loaded && !insideLink;
  const lightboxOpen = enableLightbox && openState?.generation === generation && openState.lightboxEpoch === lightboxEpoch;
  const accessibleZoomLabel = zoomLabel ?? `${t("zoomImage", "Zoom image")}${alt ? `: ${alt}` : ""}`;
  useEffect(() => {
    setInsideLink(Boolean(imgRef.current?.closest("a")));
    if (!wrapperRef.current || !valid) return;
    const root = wrapperRef.current.closest('[data-scroll-container="true"]');
    const image = imgRef.current;
    if (!image) return;
    if (typeof IntersectionObserver === "undefined") {
      setRequestedGeneration(generation);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (generationRef.current.generation !== generation || !image.isConnected) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRequestedGeneration(generation);
            observer.unobserve(entry.target);
            break;
          }
        }
      },
      { root, rootMargin: "300px 0px", threshold: 0.01 }
    );
    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, [srcString, valid, generation]);
  if (!valid) return null;
  const isCurrentImage = (event) => generationRef.current.generation === generation && event.currentTarget === imgRef.current;
  const handleLoad = (event) => {
    onLoad?.(event);
    if (isCurrentImage(event)) setStatus({ generation, value: "loaded" });
  };
  const handleError = (event) => {
    onError?.(event);
    if (isCurrentImage(event)) setStatus({ generation, value: "failed" });
  };
  const openPreview = (event) => {
    if (onClick) onClick(event);
    if (event.defaultPrevented || !canZoom || imgRef.current?.closest("a")) return;
    event.currentTarget.focus();
    event.stopPropagation();
    setOpenState({ generation, lightboxEpoch });
  };
  const handleKeyDown = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !canZoom || imgRef.current?.closest("a")) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.focus();
      setOpenState({ generation, lightboxEpoch });
    }
  };
  return /* @__PURE__ */ jsxs(
    "span",
    {
      ref: wrapperRef,
      className: "inline-block max-w-full overflow-hidden relative",
      style: {
        minHeight: loaded || failed ? "auto" : "200px",
        minWidth: loaded || failed ? "auto" : "200px"
      },
      children: [
        !loaded && !failed && /* @__PURE__ */ jsx("span", { className: "absolute inset-0 flex items-center justify-center bg-(--bg-elevated) rounded-xl", "aria-hidden": "true", children: /* @__PURE__ */ jsx("span", { className: "w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin block" }) }),
        failed && /* @__PURE__ */ jsx("span", { className: "inline-flex items-center justify-center bg-error-soft px-3 py-2 rounded-xl border border-error-soft text-center", children: /* @__PURE__ */ jsxs("span", { className: "text-error text-sm", children: [
          "\u{1F5BC}\uFE0F ",
          t("imageLoadingFailed", "Image failed to load")
        ] }) }),
        /* @__PURE__ */ jsx(
          "img",
          {
            ref: imgRef,
            alt,
            src: requestedGeneration === generation ? srcString : void 0,
            srcSet: requestedGeneration === generation ? srcSetString : void 0,
            className: cn(
              "max-w-full h-auto rounded-xl shadow-sm border border-(--border-hairline) transition-opacity duration-(--dur-slow)",
              loaded ? "opacity-100" : "opacity-0",
              canZoom && "cursor-zoom-in",
              canZoom && "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
              failed && "hidden",
              className
            ),
            style: { ...style, maxHeight: style?.maxHeight ?? "80vh" },
            role: loaded && !failed ? role ?? (canZoom ? "button" : void 0) : void 0,
            tabIndex: loaded && !failed ? tabIndex ?? (canZoom ? 0 : void 0) : void 0,
            "aria-label": ariaLabel ?? (canZoom ? accessibleZoomLabel : void 0),
            onLoad: handleLoad,
            onError: handleError,
            onClick: openPreview,
            onKeyDown: handleKeyDown,
            ...rest
          },
          generation
        ),
        enableLightbox && /* @__PURE__ */ jsx(
          ImageLightbox,
          {
            src: srcString,
            alt,
            label: t("imagePreview", "Image preview") + (alt ? `: ${alt}` : ""),
            isOpen: lightboxOpen,
            onClose: () => setOpenState(null)
          }
        )
      ]
    }
  );
});
var schema = {
  ...defaultSchema,
  clobberPrefix: "user-content-",
  tagNames: [...defaultSchema.tagNames ?? [], "mark", "abbr"],
  strip: [...defaultSchema.strip ?? [], "style", "iframe", "object", "embed", "svg", "math", "template", "form"],
  attributes: {
    ...defaultSchema.attributes,
    "*": (defaultSchema.attributes?.["*"] ?? []).filter((attribute) => attribute !== "tabIndex" && attribute !== "accessKey"),
    code: [[
      "className",
      /^language-[\w+-]+$/,
      "math-inline",
      "math-display",
      "showLineNumbers",
      /^\{[\d,-]+\}$/,
      /^filename-[A-Za-z0-9._~%\-]{1,1152}$/
    ]]
  }
};
function visit(node, callback) {
  callback(node);
  if ("children" in node) for (const child of node.children) visit(child, callback);
}
function rehypeSanitizeMarkdown() {
  const sanitize = rehypeSanitize(schema);
  return (tree) => {
    const ids = /* @__PURE__ */ new Set();
    visit(tree, (node) => {
      if (node.type === "element") {
        for (const key of ["id", "name"]) {
          const value = node.properties[key];
          if (typeof value === "string") ids.add(value);
        }
      }
    });
    const clean = sanitize(tree);
    const cleanIds = /* @__PURE__ */ new Set();
    visit(clean, (node) => {
      if (node.type !== "element") return;
      for (const key of ["id", "name"]) {
        const value = node.properties[key];
        if (typeof value === "string") cleanIds.add(value);
      }
    });
    visit(clean, (node) => {
      if (node.type !== "element") return;
      const href = node.properties.href;
      if (typeof href !== "string" || !href.startsWith("#")) return;
      let target;
      try {
        target = decodeURIComponent(href.slice(1));
      } catch {
        return;
      }
      const prefixed = `${schema.clobberPrefix}${target}`;
      if (ids.has(target) && cleanIds.has(prefixed)) node.properties.href = `#${encodeURIComponent(prefixed)}`;
    });
    return clean;
  };
}

// src/content/rehype-chunk-fade.ts
function rehypeChunkFade(state) {
  return () => (tree) => {
    let count = 0;
    const from = state.prev < 0 ? Number.POSITIVE_INFINITY : state.prev;
    const cls = state.flip ? "yunui-chunk-a" : "yunui-chunk-b";
    const walk = (node) => {
      if (!node.children) return;
      if (node.type === "element" && (node.tagName === "pre" || node.tagName === "code")) return;
      const next = [];
      for (const child of node.children) {
        if (child.type === "text" && typeof child.value === "string") {
          const start = count;
          count += child.value.length;
          if (count <= from) {
            next.push(child);
          } else {
            const cut = Math.max(0, from - start);
            if (cut > 0) next.push({ type: "text", value: child.value.slice(0, cut) });
            next.push({
              type: "element",
              tagName: "span",
              properties: { className: [cls] },
              children: [{ type: "text", value: child.value.slice(cut) }]
            });
          }
        } else {
          walk(child);
          next.push(child);
        }
      }
      node.children = next;
    };
    walk(tree);
    state.total = count;
  };
}

// src/content/remark-code-meta.ts
var MAX_META_LENGTH = 1024;
var MAX_FILENAME_LENGTH = 128;
var MAX_HIGHLIGHT_RANGES = 32;
var filenameClassPattern = /^filename-[A-Za-z0-9._~%\-]{1,1152}$/;
var languagePattern = /^[A-Za-z0-9_+-]{1,32}$/;
var highlightPattern = /^\{((?:\d{1,16}(?:-\d{1,16})?)(?:,\d{1,16}(?:-\d{1,16})?)*)\}$/;
var controlCharacterPattern = /[\u0000-\u001f\u007f]/;
function tokenizeMeta(meta) {
  if (meta.length > MAX_META_LENGTH) return [];
  const tokens = [];
  let token = "";
  let quote;
  let tokenStarted = false;
  const finishToken = () => {
    if (tokenStarted) tokens.push(token);
    token = "";
    tokenStarted = false;
  };
  for (let index = 0; index < meta.length; index += 1) {
    const character = meta[index];
    if (quote) {
      if (character === "\\" && index + 1 < meta.length) {
        const next = meta[index + 1];
        if (next === quote || next === "\\") {
          token += next;
          index += 1;
        } else {
          token += character;
        }
      } else if (character === quote) {
        quote = void 0;
      } else {
        token += character;
      }
      tokenStarted = true;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      tokenStarted = true;
    } else if (/\s/.test(character)) {
      finishToken();
    } else {
      token += character;
      tokenStarted = true;
    }
  }
  if (!quote) finishToken();
  return tokens;
}
function isHighlightRange(value) {
  const match = highlightPattern.exec(value);
  return Boolean(match && match[1].split(",").length <= MAX_HIGHLIGHT_RANGES);
}
function encodeFilename(value) {
  if (!value || value.length > MAX_FILENAME_LENGTH || controlCharacterPattern.test(value)) return void 0;
  try {
    const encoded = encodeURIComponent(value).replace(
      /[!'()*]/g,
      (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`
    );
    return encoded.length <= MAX_FILENAME_LENGTH * 9 ? encoded : void 0;
  } catch {
    return void 0;
  }
}
function decodeCodeFilenameClass(value) {
  if (!filenameClassPattern.test(value)) return void 0;
  try {
    const filename = decodeURIComponent(value.slice("filename-".length));
    if (!filename || filename.length > MAX_FILENAME_LENGTH || controlCharacterPattern.test(filename)) return void 0;
    return filename;
  } catch {
    return void 0;
  }
}
function parseFenceOptions(meta) {
  const options = { showLineNumbers: false };
  for (const token of tokenizeMeta(meta)) {
    if (token === "showLineNumbers") {
      options.showLineNumbers = true;
    } else if (!options.highlightRange && isHighlightRange(token)) {
      options.highlightRange = token;
    } else if (!options.filename && token.startsWith("filename=")) {
      const encoded = encodeFilename(token.slice("filename=".length));
      if (encoded) options.filename = encoded;
    }
  }
  return options;
}
function visit2(node, callback) {
  callback(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) visit2(child, callback);
  }
}
function remarkCodeMeta() {
  return (tree) => {
    visit2(tree, (node) => {
      if (node.type !== "code" || typeof node.meta !== "string") return;
      const options = parseFenceOptions(node.meta);
      if (!options.showLineNumbers && !options.highlightRange && !options.filename) return;
      const className = [];
      if (typeof node.lang === "string") {
        const language = node.lang.trim().split(/\s+/)[0];
        if (languagePattern.test(language)) className.push(`language-${language}`);
      }
      if (options.showLineNumbers) className.push("showLineNumbers");
      if (options.highlightRange) className.push(options.highlightRange);
      if (options.filename) className.push(`filename-${options.filename}`);
      const existing = node.data && typeof node.data === "object" ? node.data : {};
      node.data = {
        ...existing,
        hProperties: { className }
      };
    });
  };
}
function MarkdownRenderer({
  content,
  className,
  urlTransform,
  linkOrigin,
  blockRemoteImages = false,
  onCodeEdit,
  renderLink,
  streaming = false
}) {
  const fade = useRef({ prev: -1, total: 0, flip: false });
  if (!streaming) fade.current.prev = -1;
  useEffect(() => {
    const st = fade.current;
    if (!streaming) return;
    if (st.total !== st.prev) st.flip = !st.flip;
    st.prev = st.total;
  });
  const components = useMemo(
    () => ({
      p: ({ children }) => /* @__PURE__ */ jsx("div", { className: "mb-4 last:mb-0 leading-relaxed", children }),
      h1: ({ children, id }) => /* @__PURE__ */ jsxs(
        "h1",
        {
          id,
          className: "group flex items-center gap-2 text-2xl font-bold mt-8 mb-4 first:mt-0 scroll-mt-20",
          children: [
            children,
            id && /* @__PURE__ */ jsx(HeadingAnchor, { id })
          ]
        }
      ),
      h2: ({ children, id, className: headingClass }) => /* @__PURE__ */ jsxs(
        "h2",
        {
          id,
          className: cn("group flex items-center gap-2 text-xl font-bold mt-6 mb-3 scroll-mt-20", headingClass),
          children: [
            children,
            id && /* @__PURE__ */ jsx(HeadingAnchor, { id })
          ]
        }
      ),
      h3: ({ children, id }) => /* @__PURE__ */ jsxs(
        "h3",
        {
          id,
          className: "group flex items-center gap-2 text-lg font-semibold mt-5 mb-2 scroll-mt-20",
          children: [
            children,
            id && /* @__PURE__ */ jsx(HeadingAnchor, { id })
          ]
        }
      ),
      h4: ({ children, id }) => /* @__PURE__ */ jsxs(
        "h4",
        {
          id,
          className: "group flex items-center gap-2 text-base font-semibold mt-4 mb-2 scroll-mt-20",
          children: [
            children,
            id && /* @__PURE__ */ jsx(HeadingAnchor, { id })
          ]
        }
      ),
      h5: ({ children, id }) => /* @__PURE__ */ jsxs(
        "h5",
        {
          id,
          className: "group flex items-center gap-2 text-sm font-semibold mt-3 mb-1 scroll-mt-20",
          children: [
            children,
            id && /* @__PURE__ */ jsx(HeadingAnchor, { id })
          ]
        }
      ),
      h6: ({ children, id }) => /* @__PURE__ */ jsxs(
        "h6",
        {
          id,
          className: "group flex items-center gap-2 text-sm font-medium mt-3 mb-1 scroll-mt-20",
          children: [
            children,
            id && /* @__PURE__ */ jsx(HeadingAnchor, { id })
          ]
        }
      ),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      code: ({ children, className: codeClass }) => {
        const match = /language-(\w+)/.exec(codeClass || "");
        const language = match ? match[1] : "";
        const filenameClass = typeof codeClass === "string" ? codeClass.split(/\s+/).find((token) => token.startsWith("filename-")) : void 0;
        const filename = filenameClass ? decodeCodeFilenameClass(filenameClass) : void 0;
        const codeString = String(children).replace(/\n$/, "");
        if (language === "mermaid") {
          return /* @__PURE__ */ jsx(MermaidDiagram, { chart: codeString });
        }
        if (codeClass || codeString.includes("\n")) {
          const showLineNumbers = codeClass?.includes("showLineNumbers");
          const highlightMatch = codeClass?.match(/\{([^}]+)\}/);
          const highlightLines = highlightMatch ? parseLineHighlights(highlightMatch[1], codeString.split("\n").length) : [];
          return /* @__PURE__ */ jsx(
            CodeBlock,
            {
              language,
              showLineNumbers,
              highlightLines,
              filename,
              onEdit: onCodeEdit,
              children: codeString
            }
          );
        }
        return /* @__PURE__ */ jsx(InlineCode, { children });
      },
      pre: ({ children }) => /* @__PURE__ */ jsx(Fragment, { children }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      img: ({ node, ...props }) => {
        if (blockRemoteImages && !isLocalImage(props.src, linkOrigin)) {
          return /* @__PURE__ */ jsx(RemoteImageLink, { src: props.src, alt: props.alt });
        }
        return /* @__PURE__ */ jsx(ContentImage, { ...props, srcSet: blockRemoteImages ? void 0 : props.srcSet });
      },
      a: ({ href, children, node: _node, ...props }) => {
        let isExternal = Boolean(href && /^(https?:)?\/\//i.test(href));
        if (isExternal && linkOrigin) {
          try {
            isExternal = new URL(href, linkOrigin).origin !== new URL(linkOrigin).origin;
          } catch {
          }
        }
        const override = renderLink?.({ href, children, isExternal: Boolean(isExternal) });
        if (override !== void 0) return override;
        return /* @__PURE__ */ jsxs(
          "a",
          {
            href,
            target: isExternal ? "_blank" : void 0,
            rel: isExternal ? "noopener noreferrer" : void 0,
            className: "text-(--text-primary) underline decoration-(--border-default) underline-offset-2 hover:decoration-(--text-primary) inline-flex items-center gap-0.5",
            ...props,
            children: [
              children,
              isExternal && /* @__PURE__ */ jsx(ExternalLink, { className: "w-3 h-3 inline-block ml-0.5" })
            ]
          }
        );
      },
      blockquote: ({ children }) => {
        const childArray = React2.Children.toArray(children);
        const firstEl = childArray.find((c) => React2.isValidElement(c));
        if (React2.isValidElement(firstEl)) {
          const paraKids = React2.Children.toArray(firstEl.props.children);
          const leadStr = typeof paraKids[0] === "string" ? paraKids[0] : "";
          const { type: calloutType, title } = parseCalloutType(
            leadStr.split("\n")[0].trim()
          );
          if (calloutType) {
            const rest = leadStr.includes("\n") ? leadStr.slice(leadStr.indexOf("\n") + 1) : "";
            const body = [rest, ...paraKids.slice(1)];
            const hasFirstPara = rest !== "" || paraKids.length > 1;
            const otherBlocks = childArray.filter(
              (c) => c !== firstEl && React2.isValidElement(c)
            );
            return /* @__PURE__ */ jsxs(CalloutBlock, { type: calloutType, title: title || void 0, children: [
              hasFirstPara && /* @__PURE__ */ jsx("p", { children: body }),
              otherBlocks
            ] });
          }
        }
        return /* @__PURE__ */ jsx("blockquote", { className: "border-l-4 border-(--border-default) pl-4 my-4 italic text-(--text-secondary)", children });
      },
      table: ({ children }) => /* @__PURE__ */ jsx("div", { className: "card my-4 overflow-x-auto", tabIndex: 0, children: /* @__PURE__ */ jsx("table", { className: "min-w-full divide-y divide-(--border-hairline)", children }) }),
      thead: ({ children }) => /* @__PURE__ */ jsx("thead", { className: "bg-(--bg-elevated)", children }),
      th: ({ children }) => /* @__PURE__ */ jsx("th", { className: "px-4 py-2 text-left text-sm font-semibold text-(--text-primary)", children }),
      td: ({ children }) => /* @__PURE__ */ jsx("td", { className: "px-4 py-2 text-sm border-t border-(--border-hairline)", children }),
      ul: ({ children }) => /* @__PURE__ */ jsx("ul", { className: "my-3 ml-6 list-disc space-y-1 [&>li]:pl-1", children }),
      ol: ({ children, start }) => /* @__PURE__ */ jsx("ol", { start, className: "my-3 ml-6 list-decimal space-y-1 [&>li]:pl-1", children }),
      li: ({ children, className: liClass, id }) => {
        const isTaskItem = liClass?.includes("task-list-item");
        return /* @__PURE__ */ jsx(
          "li",
          {
            id,
            className: cn(
              "leading-relaxed",
              isTaskItem && "list-none -ml-6 flex items-start gap-2"
            ),
            children
          }
        );
      },
      input: ({ node: _node, type, checked, ...props }) => {
        if (type === "checkbox") {
          return /* @__PURE__ */ jsx(
            "input",
            {
              type: "checkbox",
              checked,
              readOnly: true,
              "aria-hidden": "true",
              tabIndex: -1,
              className: "mt-1 h-4 w-4 rounded border-(--border-hairline) accent-(--accent) focus:ring-ring",
              ...props
            }
          );
        }
        return /* @__PURE__ */ jsx("input", { type, ...props });
      },
      hr: () => /* @__PURE__ */ jsx("hr", { className: "my-6 border-t border-(--border-hairline)" }),
      kbd: ({ children }) => /* @__PURE__ */ jsx("kbd", { className: "px-1.5 py-0.5 text-xs font-mono bg-(--bg-elevated) border border-(--border-default) rounded shadow-sm", children }),
      mark: ({ children }) => /* @__PURE__ */ jsx("mark", { className: "bg-warning-soft text-(--text-primary) px-0.5 rounded", children }),
      details: ({ children }) => /* @__PURE__ */ jsx("details", { className: "card my-4 overflow-hidden group", children }),
      summary: ({ children }) => /* @__PURE__ */ jsx("summary", { className: "px-4 py-3 cursor-pointer select-none font-medium hover:bg-(--accent-subtle) transition-colors", children }),
      abbr: ({ children, title }) => /* @__PURE__ */ jsx(
        "abbr",
        {
          title,
          className: "border-b border-dotted border-(--text-tertiary) cursor-help",
          children
        }
      ),
      sub: ({ children }) => /* @__PURE__ */ jsx("sub", { className: "text-xs", children }),
      sup: ({ children }) => /* @__PURE__ */ jsx("sup", { className: "text-xs", children }),
      del: ({ children }) => /* @__PURE__ */ jsx("del", { className: "text-(--text-tertiary) line-through", children })
    }),
    [onCodeEdit, renderLink, linkOrigin, blockRemoteImages]
  );
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-yunui-streaming": streaming ? "true" : void 0,
      className: cn(
        // NOT prose. This renderer styles every element itself via the component
        // map below, so Tailwind Typography would double-style everything — the
        // table got a second frame + 28px dead-space margin, callout titles got
        // shoved off their icon, and code blocks looked different inside prose vs
        // out. `not-prose` makes our mappings the single source of truth, even
        // when a host app wraps the output in `.prose`.
        "not-prose text-sm leading-relaxed text-(--text-primary)",
        className
      ),
      children: /* @__PURE__ */ jsx(
        ReactMarkdown,
        {
          remarkPlugins: [remarkGfm, remarkCjkFriendly, remarkMath, remarkCodeMeta],
          rehypePlugins: [rehypeRaw, rehypeSlug, rehypeSanitizeMarkdown, rehypeKatex, ...streaming ? [rehypeChunkFade(fade.current)] : []],
          urlTransform: (url) => defaultUrlTransform(urlTransform ? urlTransform(url) : url),
          components,
          children: content
        }
      )
    }
  );
}
function isLocalImage(src, linkOrigin) {
  if (typeof src !== "string" || !src) return true;
  if (/^(data|blob):/i.test(src)) return true;
  if (src.startsWith("//")) return false;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(src)) return true;
  const origin = linkOrigin ?? (typeof window === "undefined" ? void 0 : window.location.origin);
  try {
    return origin !== void 0 && new URL(src).origin === new URL(origin).origin;
  } catch {
    return false;
  }
}
function RemoteImageLink({ src, alt }) {
  const href = typeof src === "string" ? src : "";
  let host = href;
  try {
    host = new URL(href, "http://invalid.invalid").host || href;
  } catch {
  }
  return /* @__PURE__ */ jsxs(
    "a",
    {
      href,
      target: "_blank",
      rel: "noopener noreferrer nofollow",
      "data-remote-image": "blocked",
      className: "text-(--text-primary) underline decoration-(--border-default) underline-offset-2 hover:decoration-(--text-primary) inline-flex items-center gap-0.5",
      children: [
        alt ? `${alt} (${host})` : host,
        /* @__PURE__ */ jsx(ExternalLink, { className: "w-3 h-3 inline-block ml-0.5" })
      ]
    }
  );
}
function HeadingAnchor({ id }) {
  const [copied, setCopied] = useState(false);
  const t = useContentT();
  const handleClick = async (e) => {
    e.preventDefault();
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    } catch {
      window.location.hash = id;
    }
  };
  return /* @__PURE__ */ jsx(
    "a",
    {
      href: `#${id}`,
      onClick: handleClick,
      className: cn(
        "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity rounded outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "text-(--text-tertiary) hover:text-(--text-primary)",
        copied && "text-success"
      ),
      "aria-label": t("linkToHeading", "Copy link to this heading"),
      children: /* @__PURE__ */ jsx(Link2, { className: "w-4 h-4" })
    }
  );
}
function parseLineHighlights(input, lineCount) {
  const lines = /* @__PURE__ */ new Set();
  for (const part of input.split(",")) {
    const trimmed = part.trim();
    if (trimmed.includes("-")) {
      const [start, end] = trimmed.split("-").map((n) => Number(n.trim()));
      if (Number.isSafeInteger(start) && Number.isSafeInteger(end) && start > 0 && end >= start) {
        for (let i = start; i <= Math.min(end, lineCount); i++) lines.add(i);
      }
    } else {
      const num = Number(trimmed);
      if (Number.isSafeInteger(num) && num > 0 && num <= lineCount) lines.add(num);
    }
  }
  return [...lines];
}
function MathRenderer({ math, block = false, className }) {
  const containerRef = useRef(null);
  const [error, setError] = useState("");
  const t = useContentT();
  useEffect(() => {
    if (!containerRef.current) return;
    try {
      katex.render(math, containerRef.current, {
        displayMode: block,
        throwOnError: false,
        // KaTeX writes this straight into inline styles, so it cannot be a
        // class. Read the live token instead of hardcoding a red that matches
        // neither theme; fall back only if the stylesheet has not loaded.
        errorColor: typeof window !== "undefined" && getComputedStyle(document.documentElement).getPropertyValue("--error").trim() || "#cc0000",
        strict: false,
        // trust:false — untrusted math must not enable \href{javascript:...},
        // \includegraphics, \htmlData etc. (KaTeX XSS surface).
        trust: false,
        macros: {
          "\\RR": "\\mathbb{R}",
          "\\NN": "\\mathbb{N}",
          "\\ZZ": "\\mathbb{Z}",
          "\\QQ": "\\mathbb{Q}",
          "\\CC": "\\mathbb{C}"
        }
      });
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("formulaRenderFailed", "Formula render failed")
      );
    }
  }, [math, block]);
  if (error) {
    return /* @__PURE__ */ jsx(
      "span",
      {
        className: cn(
          "text-error bg-error-soft px-1 rounded",
          block ? "block my-2 p-2 text-center" : "inline",
          className
        ),
        children: /* @__PURE__ */ jsxs("span", { className: "text-xs", children: [
          "\u26A0\uFE0F ",
          error
        ] })
      }
    );
  }
  if (block) {
    return /* @__PURE__ */ jsx(
      "div",
      {
        tabIndex: 0,
        className: cn(
          "my-4 py-4 overflow-x-auto text-center",
          "[&_.katex]:text-lg",
          className
        ),
        children: /* @__PURE__ */ jsx("span", { ref: containerRef })
      }
    );
  }
  return /* @__PURE__ */ jsx("span", { ref: containerRef, className: cn("inline-block align-middle", className) });
}
function InlineMath({ value }) {
  return /* @__PURE__ */ jsx(MathRenderer, { math: value, block: false });
}
function BlockMath({ value }) {
  return /* @__PURE__ */ jsx(MathRenderer, { math: value, block: true });
}
function InlineCitation({
  label,
  title,
  meta,
  description,
  icon,
  onOpen,
  className
}) {
  return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 180, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
    /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "data-inline-citation": true,
        onClick: onOpen,
        className: cn(
          "mx-1 inline-flex h-6 max-w-40 translate-y-[1px] items-center gap-1 rounded-full",
          "border border-border/60 bg-muted/55 px-2 text-[11px] font-medium leading-none",
          "text-(--text-secondary) transition-colors hover:border-border hover:bg-muted hover:text-(--text-primary)",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          className
        ),
        "aria-label": `${label}: ${title}${meta ? `, ${meta}` : ""}`,
        children: [
          icon ? /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center", children: icon }) : null,
          /* @__PURE__ */ jsx("span", { className: "truncate", children: label })
        ]
      }
    ) }),
    /* @__PURE__ */ jsx(
      TooltipContent,
      {
        side: "top",
        align: "start",
        sideOffset: 8,
        className: cn(
          "w-[min(340px,calc(100vw-24px))] rounded-2xl border border-border",
          // shadow-lg shadow-black/5 is the house overlay drop; shadow-xl was
          // heavier than every other popover in the system.
          "bg-popover p-3 text-popover-foreground shadow-lg shadow-black/5"
        ),
        children: /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-2.5", children: [
          icon ? /* @__PURE__ */ jsx("span", { className: "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-tile", children: icon }) : null,
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 text-xs font-semibold leading-snug", children: title }),
              onOpen ? /* @__PURE__ */ jsx(ExternalLink, { "aria-hidden": true, className: "mt-0.5 h-3 w-3 shrink-0 text-(--text-tertiary)" }) : null
            ] }),
            meta ? /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[10px] text-(--text-tertiary)", children: meta }) : null,
            description ? /* @__PURE__ */ jsx("p", { className: "mt-2 line-clamp-4 text-[11px] font-normal leading-relaxed text-(--text-secondary)", children: description }) : null
          ] })
        ] })
      }
    )
  ] }) });
}

export { BlockMath, CalloutBlock, ContentImage, InlineCitation, InlineMath, MarkdownRenderer, MathRenderer, MermaidDiagram, parseCalloutType };
//# sourceMappingURL=content.js.map
//# sourceMappingURL=content.js.map