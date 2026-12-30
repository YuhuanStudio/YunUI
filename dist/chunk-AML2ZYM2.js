"use client";
import { MermaidDiagram } from './chunk-PP7UFM3K.js';
import { rehypeChunkFade, CHUNK_TAG } from './chunk-PFVAFZ2F.js';
import { remarkCodeMeta, decodeCodeFilenameClass } from './chunk-J23FANCS.js';
import { ReplyTable } from './chunk-NPHKIOKB.js';
import { rehypeSanitizeMarkdown } from './chunk-GQAMXVMN.js';
import { Formula } from './chunk-FLR22BGH.js';
import { HTML, loadHtml } from './chunk-FQUULDRD.js';
import { loadMath } from './chunk-DA45PVWS.js';
import { ContentImage } from './chunk-N6PHEP3T.js';
import { CodeBlock, InlineCode } from './chunk-42PLKYJ4.js';
import { parseCalloutType, CalloutBlock } from './chunk-GNL32AAA.js';
import { useContentT } from './chunk-VIVUFUSZ.js';
import { TableActions } from './chunk-ZPERTE7L.js';
import { Kbd } from './chunk-GXS634PI.js';
import { useCopy } from './chunk-SGXM6LPG.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { createContext, useRef, useEffect, Suspense, useSyncExternalStore, useReducer, use, useContext, useMemo, useState } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkCjkFriendly from 'remark-cjk-friendly';
import rehypeSlug from 'rehype-slug';
import { Check, ExternalLink, Link2 } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var LinkHost = /* @__PURE__ */ createContext(void 0);
var PageHost = /* @__PURE__ */ createContext({ blockRemoteImages: false });
var CodeHost = /* @__PURE__ */ createContext({ diagramSize: () => void 0 });
var Unfinished = /* @__PURE__ */ createContext(false);
var INLINE_MATH = { displayMode: false, errorColor: "#cc0000" };
var DISPLAY_MATH = { displayMode: true, errorColor: "#cc0000" };
function MarkdownCode({ children, className: codeClass }) {
  const { onEdit, diagramSize } = useContext(CodeHost);
  const unfinished = useContext(Unfinished);
  const match = /language-(\w+)/.exec(codeClass || "");
  const language = match ? match[1] : "";
  const filenameClass = typeof codeClass === "string" ? codeClass.split(/\s+/).find((token) => token.startsWith("filename-")) : void 0;
  const filename = filenameClass ? decodeCodeFilenameClass(filenameClass) : void 0;
  const codeString = String(children).replace(/\n$/, "");
  if (/(^|\s)(math-inline|math-display|language-math)(\s|$)/.test(codeClass ?? "")) {
    return /* @__PURE__ */ jsx(Formula, { tex: String(children), options: codeClass.includes("math-inline") ? INLINE_MATH : DISPLAY_MATH });
  }
  if (language === "mermaid" && !unfinished) {
    return /* @__PURE__ */ jsx(MermaidDiagram, { chart: codeString, intrinsicSize: diagramSize(codeString) });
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
        onEdit,
        children: codeString
      }
    );
  }
  return /* @__PURE__ */ jsx(InlineCode, { children });
}
function MarkdownImage({ node: _node, ...props }) {
  const { blockRemoteImages, linkOrigin } = useContext(PageHost);
  if (blockRemoteImages && !isLocalImage(props.src, linkOrigin)) {
    return /* @__PURE__ */ jsx(RemoteImageLink, { src: props.src, alt: props.alt });
  }
  return /* @__PURE__ */ jsx(ContentImage, { ...props, srcSet: blockRemoteImages ? void 0 : props.srcSet });
}
var MarkdownLink = ({ href, children, node: _node, ...props }) => {
  const { linkOrigin } = useContext(PageHost);
  const renderLink = useContext(LinkHost);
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
      className: "text-foreground underline decoration-(--border-default) underline-offset-2 hover:decoration-(--text-primary) inline-flex items-center gap-0.5",
      ...props,
      children: [
        children,
        isExternal && /* @__PURE__ */ jsx(ExternalLink, { className: "w-3 h-3 inline-block ml-0.5" })
      ]
    }
  );
};
var Chunk = ({ className, children, "data-at": at }) => /* @__PURE__ */ jsx("span", { className, children }, at);
var ELEMENTS = {
  ...{ [CHUNK_TAG]: Chunk },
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
  pre: ({ children }) => /* @__PURE__ */ jsx(Fragment, { children }),
  blockquote: ({ children }) => {
    const childArray = React.Children.toArray(children);
    const firstEl = childArray.find((c) => React.isValidElement(c));
    if (React.isValidElement(firstEl)) {
      const paraKids = React.Children.toArray(firstEl.props.children);
      const leadStr = typeof paraKids[0] === "string" ? paraKids[0] : "";
      const { type: calloutType, title } = parseCalloutType(
        leadStr.split("\n")[0].trim()
      );
      if (calloutType) {
        const rest = leadStr.includes("\n") ? leadStr.slice(leadStr.indexOf("\n") + 1) : "";
        const body = [rest, ...paraKids.slice(1)];
        const hasFirstPara = rest !== "" || paraKids.length > 1;
        const otherBlocks = childArray.filter(
          (c) => c !== firstEl && React.isValidElement(c)
        );
        return /* @__PURE__ */ jsxs(CalloutBlock, { type: calloutType, title: title || void 0, children: [
          hasFirstPara && /* @__PURE__ */ jsx("p", { children: body }),
          otherBlocks
        ] });
      }
    }
    return /* @__PURE__ */ jsxs("blockquote", { className: "relative my-4 pl-5 text-soft", children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "absolute inset-y-0.5 left-(--line-x) w-(--line) rounded-(--line-end) bg-(--border-default)" }),
      children
    ] });
  },
  table: ({ children }) => /* @__PURE__ */ jsx(ReplyTable, { children }),
  thead: ({ children }) => /* @__PURE__ */ jsx("thead", { children }),
  // `style` carries the column's alignment
  th: ({ children, style }) => /* @__PURE__ */ jsx("th", { style, className: "px-3 py-2 text-left text-ui font-semibold text-foreground", children }),
  td: ({ children, style }) => (
    // the rule between rows starts at the text and ends before the edge: drawn by the cells, not as a border
    /* @__PURE__ */ jsx("td", { style, className: "bg-[linear-gradient(var(--border-hairline),var(--border-hairline))] bg-no-repeat [background-size:100%_1px] first:[background-position:12px_0] first:[background-size:calc(100%-12px)_1px] last:[background-size:calc(100%-12px)_1px] only:[background-size:calc(100%-24px)_1px] px-3 py-2 text-ui", children })
  ),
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
          // not a flex row: each piece of bold or code in the item would become a column of its own
          isTaskItem && "relative -ml-6 list-none pl-[26px]!"
        ),
        children
      }
    );
  },
  input: ({ node: _node, type, checked, ...props }) => {
    if (type === "checkbox") {
      return /* @__PURE__ */ jsxs("span", { "aria-hidden": "true", className: "absolute left-0 top-0.5 flex size-[18px]", children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "checkbox",
            checked,
            readOnly: true,
            tabIndex: -1,
            ...props,
            className: "peer pointer-events-none m-0 size-[18px] appearance-none rounded-md border-2 border-edge checked:border-primary checked:bg-primary"
          }
        ),
        /* @__PURE__ */ jsx(Check, { size: 13, strokeWidth: 3, className: "pointer-events-none absolute left-[2.5px] top-[2.5px] hidden text-primary-foreground peer-checked:block" })
      ] });
    }
    return /* @__PURE__ */ jsx("input", { type, ...props });
  },
  // design-ok: a rule the author wrote into the prose, not one dividing a surface
  hr: () => /* @__PURE__ */ jsx("hr", { className: "my-6 border-t border-hairline" }),
  kbd: ({ children }) => /* @__PURE__ */ jsx(Kbd, { children }),
  mark: ({ children }) => /* @__PURE__ */ jsx("mark", { className: "rounded-sm bg-warning-soft px-0.5 text-foreground", children }),
  details: ({ children }) => /* @__PURE__ */ jsx("details", { className: "my-4 overflow-hidden rounded-2xl border border-border bg-card px-3 open:pb-2", children }),
  summary: ({ children }) => /* @__PURE__ */ jsx("summary", { className: "-mx-3 cursor-pointer select-none px-3 py-2 font-medium transition-colors hover:bg-hover focus-ring-inset [details[open]>&]:mb-2", children }),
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
  del: ({ children }) => /* @__PURE__ */ jsx("del", { className: "text-muted-foreground line-through", children }),
  code: MarkdownCode,
  img: MarkdownImage,
  a: MarkdownLink
};
function MarkdownRenderer({
  content,
  className,
  urlTransform,
  linkOrigin,
  blockRemoteImages = false,
  onCodeEdit,
  renderLink,
  streaming = false,
  diagramSize,
  tableActions = true
}) {
  const offered = useContext(TableActions) && tableActions;
  const { blocks, open } = useMemo(() => splitBlocks(content), [content]);
  const maths = content.includes("$");
  useEffect(() => {
    if (maths) void loadMath();
  }, [maths]);
  const tags = HTML.test(content);
  useEffect(() => {
    if (tags) void loadHtml();
  }, [tags]);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);
  const latest = useRef({ onCodeEdit, diagramSize });
  useIsomorphicLayoutEffect(() => {
    latest.current = { onCodeEdit, diagramSize };
  });
  const editable = !!onCodeEdit;
  const codeHost = useMemo(() => ({
    onEdit: editable ? (payload) => latest.current.onCodeEdit?.(payload) : void 0,
    diagramSize: (chart) => latest.current.diagramSize?.(chart)
  }), [editable]);
  const pageHost = useMemo(() => ({ linkOrigin, blockRemoteImages }), [linkOrigin, blockRemoteImages]);
  const toUrl = useSettledTransform(urlTransform);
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
        "not-prose text-sm leading-relaxed text-foreground",
        className
      ),
      children: /* @__PURE__ */ jsx(TableActions.Provider, { value: offered, children: /* @__PURE__ */ jsx(LinkHost.Provider, { value: renderLink, children: /* @__PURE__ */ jsx(PageHost.Provider, { value: pageHost, children: /* @__PURE__ */ jsx(CodeHost.Provider, { value: codeHost, children: blocks.map((block, index) => /* @__PURE__ */ jsx(
        MarkdownBlock,
        {
          text: block.text,
          repeats: block.repeats,
          unfinished: streaming && open && index === blocks.length - 1,
          streaming,
          mounted,
          urlTransform: toUrl
        },
        index
      )) }) }) }) })
    }
  );
}
var never = () => () => {
};
function useHtmlParser(wanted) {
  const hydrating = useSyncExternalStore(never, () => false, () => true);
  const [, arrived] = useReducer((n) => n + 1, 0);
  const loading = wanted ? loadHtml() : void 0;
  const settled = loading;
  const ready = settled?.status === "fulfilled";
  useEffect(() => {
    if (!loading || ready) return;
    let gone = false;
    void loading.then(() => {
      if (!gone) arrived();
    });
    return () => {
      gone = true;
    };
  }, [loading, ready]);
  return loading && (hydrating ? use(loading) : settled?.value);
}
function Parsed({ html, text, repeats, streaming, fade, urlTransform }) {
  const raw = useHtmlParser(html);
  return /* @__PURE__ */ jsx(
    ReactMarkdown,
    {
      remarkPlugins: [remarkGfm, remarkCjkFriendly, ...text.includes("$") ? [remarkMath] : [], remarkCodeMeta],
      rehypePlugins: [
        // a second HTML parser over the block: only where there is HTML
        raw ?? rehypeTagsAsText,
        rehypeSlug,
        ...repeats ? [rehypeRepeatedAnchor(repeats)] : [],
        rehypeSanitizeMarkdown,
        ...streaming ? [rehypeChunkFade(fade)] : []
      ],
      urlTransform,
      components: ELEMENTS,
      children: text
    }
  );
}
var MarkdownBlock = /* @__PURE__ */ React.memo(function MarkdownBlock2({ text, repeats, unfinished, streaming, mounted, urlTransform }) {
  const fade = useRef(null);
  fade.current ??= { prev: mounted.current ? 0 : -1, total: 0, flip: false };
  if (!streaming) fade.current.prev = -1;
  useEffect(() => {
    const st = fade.current;
    if (!streaming) return;
    if (st.total !== st.prev) st.flip = !st.flip;
    st.prev = st.total;
  });
  const parsed = { text, repeats, streaming, fade: fade.current, urlTransform };
  return /* @__PURE__ */ jsx(Unfinished.Provider, { value: unfinished, children: /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx(Parsed, { html: false, ...parsed }), children: /* @__PURE__ */ jsx(Parsed, { html: HTML.test(text), ...parsed }) }) });
});
var LIST_ITEM = /^\s*([-+*]|\d{1,9}[.)])(\s|$)/;
function useSettledTransform(host) {
  const [state] = useState(() => ({ host, seen: /* @__PURE__ */ new Map(), run: void 0 }));
  const rewrite = (url) => defaultUrlTransform(host ? host(url) : url);
  if (state.host !== host) {
    state.host = host;
    for (const [url, was] of state.seen) {
      if (rewrite(url) === was) continue;
      state.run = void 0;
      state.seen.clear();
      break;
    }
  }
  return state.run ??= (url) => {
    const out = defaultUrlTransform(state.host ? state.host(url) : url);
    state.seen.set(url, out);
    return out;
  };
}
var rehypeTagsAsText = () => (tree) => {
  const walk = (node) => {
    if (node.type === "raw") node.type = "text";
    node.children?.forEach(walk);
  };
  walk(tree);
};
var rehypeRepeatedAnchor = (repeats) => () => (tree) => {
  const heading = tree.children?.find((node) => /^h[1-6]$/.test(node.tagName ?? ""));
  if (heading?.properties?.id) heading.properties.id = `${String(heading.properties.id)}-${repeats}`;
};
var VOID_TAG = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
function htmlDepth(line) {
  let depth = 0;
  for (const [, close, tag, self] of line.matchAll(/<(\/?)([A-Za-z][\w-]*)(?:"[^"]*"|'[^']*'|[^>"'])*?(\/?)>/g)) {
    if (!self && !VOID_TAG.test(tag)) depth += close ? -1 : 1;
  }
  return depth;
}
function splitBlocks(source) {
  const lines = source.split("\n");
  const blocks = [];
  const anchors = /* @__PURE__ */ new Map();
  const definitions = /* @__PURE__ */ new Map();
  let start = 0;
  let fence = "";
  let math = false;
  let blank = false;
  let list = false;
  let html = 0;
  let repeats = 0;
  let footnotes = false;
  const cut = (end) => {
    blocks.push({ text: lines.slice(start, end).join("\n").trimEnd(), repeats });
    start = end;
    list = false;
    html = 0;
    repeats = 0;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (fence) {
      if (trimmed.startsWith(fence) && trimmed === fence[0].repeat(trimmed.length)) fence = "";
      continue;
    }
    if (math) {
      if (trimmed.endsWith("$$")) math = false;
      continue;
    }
    if (!trimmed) {
      blank = true;
      continue;
    }
    const item = LIST_ITEM.test(line);
    if (blank && i > start && html <= 0 && !/^\s/.test(line) && !(item && list)) cut(i);
    const definition = /^ {0,3}\[([^\]\n]+)\]:/.exec(line)?.[1];
    if (definition?.startsWith("^")) footnotes = true;
    else if (definition && !definitions.has(definition.toLowerCase())) definitions.set(definition.toLowerCase(), line);
    if (html > 0 || /^ {0,3}<[A-Za-z!/?]/.test(line)) {
      html = /^ {0,3}<[!?]/.test(line) && !/(-->|\?>|>)\s*$/.test(line) ? Infinity : html + htmlDepth(line);
    }
    const heading = /^ {0,3}#{1,6}\s+(.*)/.exec(line)?.[1] ?? (/^ {0,3}(=+|-+)\s*$/.test(line) && !blank ? lines[i - 1] : void 0);
    if (heading !== void 0) {
      const anchor = heading.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
      const used = anchors.get(anchor) ?? 0;
      if (i <= start + 1) repeats = used;
      anchors.set(anchor, used + 1);
    }
    blank = false;
    list ||= item;
    fence = /^\s*(?:(?:[-+*]|\d{1,9}[.)])\s+|>\s*)*(`{3,}(?=[^`]*$)|~{3,})/.exec(line)?.[1] ?? "";
    math = !fence && trimmed.startsWith("$$") && !trimmed.slice(2).includes("$$");
  }
  const open = fence !== "";
  if (footnotes) return { blocks: [{ text: source, repeats: 0 }], open };
  cut(lines.length);
  if (definitions.size > 0) {
    for (const block of blocks) {
      const lower = block.text.toLowerCase();
      const used = [...definitions].filter(([id, line]) => lower.includes(`[${id}]`) && !block.text.includes(line));
      if (used.length > 0) block.text += `

${used.map(([, line]) => line).join("\n")}`;
    }
  }
  return { blocks, open };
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
      className: "text-foreground underline decoration-(--border-default) underline-offset-2 hover:decoration-(--text-primary) inline-flex items-center gap-0.5",
      children: [
        alt ? `${alt} (${host})` : host,
        /* @__PURE__ */ jsx(ExternalLink, { className: "w-3 h-3 inline-block ml-0.5" })
      ]
    }
  );
}
function HeadingAnchor({ id }) {
  const { state, copy } = useCopy();
  const copied = state === "copied";
  const t = useContentT();
  const handleClick = async (e) => {
    e.preventDefault();
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    if (!await copy(url)) window.location.hash = id;
  };
  return /* @__PURE__ */ jsx(
    "a",
    {
      href: `#${id}`,
      onClick: handleClick,
      className: cn(
        "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity rounded focus-ring",
        "text-muted-foreground hover:text-foreground",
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

export { MarkdownRenderer, splitBlocks };
//# sourceMappingURL=chunk-AML2ZYM2.js.map
//# sourceMappingURL=chunk-AML2ZYM2.js.map