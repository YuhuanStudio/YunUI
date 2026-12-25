"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { Check, Copy, FileText, ExternalLink } from 'lucide-react';
import { useState, useCallback } from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var actionClass = /* @__PURE__ */ cn(
  "inline-flex items-center gap-1.5 px-2 py-1 text-xs",
  "text-muted-foreground hover:text-accent-foreground transition-colors rounded-md hover:bg-accent"
);
function LLMCopyButton({ markdownUrl, labels }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = useCallback(async () => {
    try {
      const res = await fetch(markdownUrl);
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    } catch {
      await navigator.clipboard.writeText(window.location.origin + markdownUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    }
  }, [markdownUrl]);
  return /* @__PURE__ */ jsxs("button", { type: "button", onClick: handleCopy, title: labels?.title ?? "Copy as Markdown for LLM", className: actionClass, children: [
    copied ? /* @__PURE__ */ jsx(Check, { className: "size-3" }) : /* @__PURE__ */ jsx(Copy, { className: "size-3" }),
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
        className: cn(actionClass, "no-underline"),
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
        className: cn(actionClass, "no-underline"),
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
//# sourceMappingURL=chunk-BNH4NY42.js.map
//# sourceMappingURL=chunk-BNH4NY42.js.map