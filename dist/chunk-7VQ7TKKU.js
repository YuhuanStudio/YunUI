"use client";
import { CopyAction } from './chunk-QOWRJLW4.js';
import { useCopy } from './chunk-SYYXWRZU.js';
import { FileText, ExternalLink } from 'lucide-react';
import { useCallback } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var linkClass = "inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 text-2xs font-medium text-muted-foreground no-underline transition-colors hover:bg-hover hover:text-foreground focus-ring";
function LLMCopyButton({ markdownUrl, labels }) {
  const { state, copy } = useCopy();
  const copied = state === "copied";
  const handleCopy = useCallback(async () => {
    let text = window.location.origin + markdownUrl;
    try {
      const res = await fetch(markdownUrl);
      if (res.ok) text = await res.text();
    } catch {
    }
    await copy(text);
  }, [markdownUrl, copy]);
  return /* @__PURE__ */ jsx(CopyAction, { copied, onClick: handleCopy, title: labels?.title ?? "Copy as Markdown for LLM", children: copied ? labels?.copied ?? "Copied" : labels?.copy ?? "Copy" });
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
//# sourceMappingURL=chunk-7VQ7TKKU.js.map
//# sourceMappingURL=chunk-7VQ7TKKU.js.map