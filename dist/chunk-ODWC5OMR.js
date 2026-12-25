"use client";
import { TextAction } from './chunk-XYEYUS2E.js';
import { copyToClipboard } from './chunk-KCOW537J.js';
import { Check, Copy, FileText, ExternalLink } from 'lucide-react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var linkClass = "inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 text-2xs font-medium text-muted-foreground no-underline transition-colors hover:bg-hover hover:text-foreground focus-ring";
function LLMCopyButton({ markdownUrl, labels }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const handleCopy = useCallback(async () => {
    let text = window.location.origin + markdownUrl;
    try {
      const res = await fetch(markdownUrl);
      if (res.ok) text = await res.text();
    } catch {
    }
    if (!await copyToClipboard(text)) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2e3);
  }, [markdownUrl]);
  return /* @__PURE__ */ jsxs(TextAction, { onClick: handleCopy, title: labels?.title ?? "Copy as Markdown for LLM", children: [
    copied ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true }),
    copied ? labels?.copied ?? "Copied" : labels?.copy ?? "Copy"
  ] });
}
function ViewOptions({ markdownUrl, githubUrl, labels }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(
      "a",
      {
        href: markdownUrl,
        target: "_blank",
        rel: "noreferrer noopener",
        className: linkClass,
        title: labels?.markdownTitle ?? "View as Markdown",
        children: [
          /* @__PURE__ */ jsx(FileText, { className: "size-3" }),
          labels?.markdown ?? "Markdown"
        ]
      }
    ),
    githubUrl && /* @__PURE__ */ jsxs(
      "a",
      {
        href: githubUrl,
        target: "_blank",
        rel: "noreferrer noopener",
        className: linkClass,
        title: labels?.githubTitle ?? "Edit on GitHub",
        children: [
          /* @__PURE__ */ jsx(ExternalLink, { className: "size-3" }),
          labels?.github ?? "GitHub"
        ]
      }
    )
  ] });
}

export { LLMCopyButton, ViewOptions };
//# sourceMappingURL=chunk-ODWC5OMR.js.map
//# sourceMappingURL=chunk-ODWC5OMR.js.map