"use client";
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import * as React from 'react';
import { useRef, useEffect, useMemo, useState } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkCjkFriendly from 'remark-cjk-friendly';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import { ExternalLink, Link2 } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { useContentT } from './use-content-t.js';
import { CodeBlock, InlineCode } from './code-block.js';
import { MermaidDiagram } from './mermaid-diagram.js';
import { parseCalloutType, CalloutBlock } from './callout-block.js';
import { ContentImage } from './content-image.js';
import { rehypeSanitizeMarkdown } from './sanitize-markdown.js';
import { rehypeChunkFade } from './rehype-chunk-fade.js';
import { decodeCodeFilenameClass, remarkCodeMeta } from './remark-code-meta.js';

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

export { MarkdownRenderer };
//# sourceMappingURL=markdown-renderer.js.map
//# sourceMappingURL=markdown-renderer.js.map