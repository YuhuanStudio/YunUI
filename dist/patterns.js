"use client";
import { capabilityBadgeColor, capabilityIconColor } from './chunk-OZIDZFMF.js';
import { ImageLightbox } from './chunk-KHNZPBX5.js';
import { codeLineCount, previewCode, translateCodeBlockLabel, codeLineCountLabel, restoreCodeBlockScroll, scheduleCodeBlockScrollRestore, CODE_BLOCK_FOLD_THRESHOLD, captureCodeBlockScroll } from './chunk-FJ52MVRF.js';
import { useSlidingPill, Collapsible, CollapsibleTrigger, CollapsibleContent, Switch, MotionNumber } from './chunk-7CRD27PI.js';
import './chunk-AVXIR7ZQ.js';
import './chunk-J2FHO24F.js';
export { BRAND_ICONS, BrandTile, Footer, IconTile, Navbar, OAUTH_ICONS, OAuthButtons } from './chunk-HO4NK4ZE.js';
import './chunk-KFHKF7UQ.js';
import { Button, Card, Badge, Avatar, AvatarImage, AvatarFallback, IconButton, Spinner, Select, SelectTrigger, SelectValue, SelectContent, SelectItem, Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, ScrollFade, Table, TableHeader, TableRow, TableHead, TableBody, TableCell, Input } from './chunk-K5ATTQT7.js';
import './chunk-GSE44BC6.js';
import { useEscapeKey, useBodyScrollLock, useFocusTrap } from './chunk-GXUE57DC.js';
import { copyToClipboard } from './chunk-P6LU2FWV.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { cn } from './chunk-VSS7ASN2.js';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import React, { createContext, useState, useRef, useId, useMemo, useEffect, useCallback, isValidElement, cloneElement, useLayoutEffect, useContext } from 'react';
import { AlertCircle, RefreshCw, Check, Copy, Plus, FileText, ExternalLink, Calendar, Clock, User, ChevronLeft, ChevronRight, ArrowUp, PanelLeftClose, X, ArrowUpRight, ArrowDownRight, GraduationCap, ArrowRight, Award, Waves, SlidersHorizontal, Layers, Fingerprint, Ban, DatabaseZap, Image, Brain, Eye, Code, MessageSquare, XCircle, Zap, CheckCircle, FileCode, EyeOff, Sparkles, Loader2, LogOut, Globe, Pause, Play, Download, Grid, List, Bell, Trash2, Camera, Quote, ChevronDown, Info, CheckCircle2, AlertTriangle } from 'lucide-react';
import { createPortal } from 'react-dom';

function BackgroundEffects() {
  return /* @__PURE__ */ jsx("div", { className: "absolute inset-0 -z-10 h-full w-full pointer-events-none select-none overflow-hidden bg-(--bg-base)", children: /* @__PURE__ */ jsx(
    "div",
    {
      className: "absolute inset-0 h-full w-full",
      style: {
        backgroundImage: `radial-gradient(var(--text-secondary) 1px, transparent 1px)`,
        backgroundSize: "32px 32px",
        opacity: 0.12,
        maskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)"
      }
    }
  ) });
}
var useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
function tokenizeLine(line) {
  const tokens = [];
  let remaining = line;
  let pos = 0;
  while (pos < line.length) {
    if (/\s/.test(line[pos])) {
      const match = line.slice(pos).match(/^\s+/);
      if (match) {
        tokens.push({ type: "text", value: match[0] });
        pos += match[0].length;
        remaining = line.slice(pos);
        continue;
      }
    }
    const stringMatch = remaining.match(/^("([^"\\]|\\.)*"|'([^'\\]|\\.)*'|`([^`\\]|\\.)*`)/);
    if (stringMatch) {
      tokens.push({ type: "string", value: stringMatch[0] });
      pos += stringMatch[0].length;
      remaining = line.slice(pos);
      continue;
    }
    const commentMatch = remaining.match(/^(\/\/.*$|#.*$)/);
    if (commentMatch) {
      tokens.push({ type: "comment", value: commentMatch[0] });
      break;
    }
    const keywords = ["import", "from", "const", "let", "var", "return", "print", "def", "class", "function", "if", "else", "for", "while", "async", "await"];
    const keywordMatch = remaining.match(new RegExp(`^\\b(${keywords.join("|")})\\b`));
    if (keywordMatch) {
      tokens.push({ type: "keyword", value: keywordMatch[0] });
      pos += keywordMatch[0].length;
      remaining = line.slice(pos);
      continue;
    }
    const constantMatch = remaining.match(/^\b(True|False|None|null|undefined|TRUE|FALSE)\b/);
    if (constantMatch) {
      tokens.push({ type: "constant", value: constantMatch[0] });
      pos += constantMatch[0].length;
      remaining = line.slice(pos);
      continue;
    }
    const numberMatch = remaining.match(/^\b(\d+\.?\d*)\b/);
    if (numberMatch) {
      tokens.push({ type: "number", value: numberMatch[0] });
      pos += numberMatch[0].length;
      remaining = line.slice(pos);
      continue;
    }
    const funcMatch = remaining.match(/^(\w+)(\s*\()/);
    if (funcMatch) {
      tokens.push({ type: "function", value: funcMatch[1] });
      tokens.push({ type: "text", value: funcMatch[2] });
      pos += funcMatch[0].length;
      remaining = line.slice(pos);
      continue;
    }
    const textMatch = remaining.match(/^[^\s"'`]/);
    if (textMatch) {
      const match = remaining.match(/^[^\s"'`\w]+|\w+/);
      if (match) {
        tokens.push({ type: "text", value: match[0] });
        pos += match[0].length;
        remaining = line.slice(pos);
        continue;
      }
    }
    tokens.push({ type: "text", value: line[pos] });
    pos++;
    remaining = line.slice(pos);
  }
  return tokens;
}
function escapeHtml(text) {
  const htmlEntities = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "/": "&#x2F;",
    "`": "&#x60;",
    "=": "&#x3D;"
  };
  return text.replace(/[&<>"'`=/]/g, (char) => htmlEntities[char] || char);
}
function renderLine(line) {
  const tokens = tokenizeLine(line);
  return tokens.map((token) => {
    const escaped = escapeHtml(token.value);
    switch (token.type) {
      case "keyword":
        return `<span class="code-keyword">${escaped}</span>`;
      case "string":
        return `<span class="code-string">${escaped}</span>`;
      case "comment":
        return `<span class="code-comment">${escaped}</span>`;
      case "number":
        return `<span class="code-number">${escaped}</span>`;
      case "function":
        return `<span class="code-function">${escaped}</span>`;
      case "constant":
        return `<span class="code-constant">${escaped}</span>`;
      default:
        return escaped;
    }
  }).join("");
}
function highlightCode(code, showLineNumbers) {
  const lines = code.split("\n");
  return lines.map((line, i) => {
    const rendered = renderLine(line) || "<br />";
    const lineNumber = showLineNumbers ? `<span class="table-cell select-none text-right pr-4 w-8 text-(--text-tertiary) text-xs opacity-0 group-hover:opacity-100 transition-opacity">${i + 1}</span>` : "";
    return `<div class="table-row group">${lineNumber}<span class="table-cell">${rendered}</span></div>`;
  }).join("");
}
function CodeBlock({
  code,
  language = "text",
  filename,
  showLineNumbers = false,
  copyable = true,
  className,
  tabs
}) {
  const translate = useYunUI().useT("common");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeTabId, setActiveTabId] = useState(null);
  const codeRegionRef = useRef(null);
  const headerRef = useRef(null);
  const copyButtonRef = useRef(null);
  const disclosureRef = useRef(null);
  const disclosureScroll = useRef(null);
  const restoreExpandedFocus = useRef(false);
  const restoreDisclosureFocus = useRef(false);
  const codeBlockId = useId();
  const copyRequestRef = useRef(0);
  const copyTimeoutRef = useRef(null);
  const hasTabs = Boolean(tabs?.length);
  const activeTabData = hasTabs ? tabs?.find((tab) => tab.id === activeTabId) ?? tabs?.[0] : void 0;
  const resolvedActiveTabId = activeTabData?.id ?? null;
  const currentCode = activeTabData ? activeTabData.code : code;
  const currentLanguage = activeTabData?.language || language;
  const previousCopyPayloadRef = useRef(currentCode);
  const lineCount = codeLineCount(currentCode);
  const foldable = lineCount > CODE_BLOCK_FOLD_THRESHOLD;
  const shownCode = foldable && !expanded ? previewCode(currentCode) : currentCode;
  const highlightedHtml = useMemo(
    () => highlightCode(shownCode, showLineNumbers),
    [shownCode, showLineNumbers]
  );
  const codeRegionLabel = translateCodeBlockLabel(
    translate,
    "scrollRegion",
    `${currentLanguage} code, ${codeLineCountLabel(lineCount)}`,
    { language: currentLanguage, count: lineCount }
  );
  const copyFullLabel = translateCodeBlockLabel(translate, "copyFull", "Copy full code");
  const copyErrorLabel = translateCodeBlockLabel(
    translate,
    "copyError",
    "Clipboard access was denied. Select the code and copy it manually."
  );
  const scrollCueLabel = translateCodeBlockLabel(translate, "scrollHorizontally", "Scroll horizontally");
  const showAllLabel = translateCodeBlockLabel(
    translate,
    "showAll",
    `Show all ${lineCount} lines`,
    { count: lineCount }
  );
  const showLessLabel = translateCodeBlockLabel(translate, "showLess", "Show less");
  const tabGroupLabel = translateCodeBlockLabel(translate, "tabGroup", "Code sample formats");
  useIsomorphicLayoutEffect(() => {
    if (activeTabId !== resolvedActiveTabId) setActiveTabId(resolvedActiveTabId);
  }, [activeTabId, resolvedActiveTabId]);
  useIsomorphicLayoutEffect(() => {
    if (previousCopyPayloadRef.current === currentCode) return;
    previousCopyPayloadRef.current = currentCode;
    copyRequestRef.current += 1;
    setCopied(false);
    setCopyError(false);
    if (copyTimeoutRef.current !== null) clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = null;
  }, [currentCode]);
  useEffect(() => () => {
    copyRequestRef.current += 1;
    if (copyTimeoutRef.current !== null) clearTimeout(copyTimeoutRef.current);
  }, []);
  useIsomorphicLayoutEffect(() => {
    if (!disclosureScroll.current) return;
    const snapshot = disclosureScroll.current;
    if (expanded && restoreExpandedFocus.current) {
      restoreExpandedFocus.current = false;
      codeRegionRef.current?.focus({ preventScroll: true });
    }
    if (!expanded && restoreDisclosureFocus.current) {
      restoreDisclosureFocus.current = false;
      disclosureRef.current?.focus({ preventScroll: true });
    }
    restoreCodeBlockScroll(snapshot);
    return scheduleCodeBlockScrollRestore(snapshot, () => {
      if (disclosureScroll.current === snapshot) disclosureScroll.current = null;
    });
  }, [expanded]);
  const handleCopy = async () => {
    const requestId = ++copyRequestRef.current;
    const payload = currentCode;
    if (copyTimeoutRef.current !== null) clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = null;
    setCopied(false);
    setCopyError(false);
    if (!await copyToClipboard(payload)) {
      if (requestId !== copyRequestRef.current) return;
      setCopied(false);
      setCopyError(true);
      return;
    }
    if (requestId !== copyRequestRef.current) return;
    setCopied(true);
    copyTimeoutRef.current = setTimeout(() => {
      if (requestId !== copyRequestRef.current) return;
      setCopied(false);
      copyTimeoutRef.current = null;
    }, 2e3);
  };
  const handleTabChange = (id) => {
    setActiveTabId(id);
    setCopied(false);
    setCopyError(false);
  };
  const toggleExpanded = () => {
    const nextExpanded = !expanded;
    disclosureScroll.current = captureCodeBlockScroll(disclosureRef.current);
    restoreExpandedFocus.current = nextExpanded;
    restoreDisclosureFocus.current = !nextExpanded;
    setExpanded(nextExpanded);
  };
  const handleCodeKeyDown = (event) => {
    const region = event.currentTarget;
    if (foldable && expanded && event.key === "Tab") {
      const headerButtons = headerRef.current?.querySelectorAll("button");
      const previousControl = copyButtonRef.current ?? headerButtons?.[headerButtons.length - 1] ?? null;
      const nextControl = event.shiftKey ? previousControl : disclosureRef.current;
      if (nextControl) {
        event.preventDefault();
        nextControl.focus();
        return;
      }
    }
    const before = region.scrollLeft;
    if (event.key === "ArrowRight" && region.scrollWidth > region.clientWidth) {
      region.scrollLeft += 48;
    } else if (event.key === "ArrowLeft" && region.scrollWidth > region.clientWidth) {
      region.scrollLeft -= 48;
    } else {
      return;
    }
    if (region.scrollLeft !== before) event.preventDefault();
  };
  const legacyCopy = translate("copy");
  const legacyCopied = translate("copied");
  const copyText = !legacyCopy || legacyCopy === "copy" || legacyCopy.endsWith(".copy") ? "Copy" : legacyCopy;
  const copiedText = !legacyCopied || legacyCopied === "copied" || legacyCopied.endsWith(".copied") ? "Copied" : legacyCopied;
  return /* @__PURE__ */ jsxs("div", { className: cn("my-3 w-full min-w-0 overflow-hidden rounded-lg border border-(--border-hairline) bg-(--bg-base)", className), children: [
    /* @__PURE__ */ jsxs("div", { ref: headerRef, className: "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 border-b border-(--border-hairline) bg-(--bg-elevated) px-2 py-1.5", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-wrap items-center gap-1", children: [
        hasTabs ? /* @__PURE__ */ jsx("div", { role: "group", "aria-label": tabGroupLabel, className: "flex min-w-0 flex-1 flex-wrap items-center gap-1", children: tabs.map((tab) => /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "aria-pressed": activeTabData?.id === tab.id,
            onClick: () => handleTabChange(tab.id),
            className: cn(
              "min-h-6 min-w-0 max-w-full break-words rounded-md px-2 py-1 text-left text-xs font-medium leading-tight transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              activeTabData?.id === tab.id ? "bg-(--accent-subtle) text-(--text-primary)" : "text-(--text-secondary) hover:bg-(--accent-subtle)/50"
            ),
            children: tab.label
          },
          tab.id
        )) }) : /* @__PURE__ */ jsx("span", { className: cn("min-w-0 flex-1 truncate font-mono text-xs font-medium text-(--text-secondary)", !filename && "font-sans"), title: filename || currentLanguage, children: filename || currentLanguage }),
        filename && !hasTabs && /* @__PURE__ */ jsx("span", { className: "shrink-0 rounded bg-(--bg-base) px-1.5 py-0.5 text-[10px] text-(--text-secondary)", children: currentLanguage }),
        /* @__PURE__ */ jsx("span", { className: "shrink-0 text-[10px] text-(--text-secondary)", children: translateCodeBlockLabel(translate, "lineCount", codeLineCountLabel(lineCount), { count: lineCount }) }),
        currentCode.split("\n").some((line) => line.length > 72) && /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-[10px] text-(--text-secondary)", children: [
          scrollCueLabel,
          " ",
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\u2192" })
        ] })
      ] }),
      copyable && /* @__PURE__ */ jsxs(
        "button",
        {
          ref: copyButtonRef,
          type: "button",
          "aria-label": copied ? copiedText : copyFullLabel,
          onClick: handleCopy,
          className: "ml-auto inline-flex min-h-6 shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-(--text-secondary) transition-colors hover:bg-(--accent-subtle) outline-none focus-visible:ring-2 focus-visible:ring-ring",
          children: [
            copied ? /* @__PURE__ */ jsx(Check, { className: "h-3.5 w-3.5 text-(--success)" }) : /* @__PURE__ */ jsx(Copy, { className: "h-3.5 w-3.5" }),
            /* @__PURE__ */ jsx("span", { className: copied ? "text-(--success)" : "text-(--text-secondary)", children: copied ? copiedText : copyText })
          ]
        }
      )
    ] }),
    copyError && /* @__PURE__ */ jsx("p", { role: "alert", className: "border-b border-(--border-hairline) px-2 py-1 text-xs text-(--text-secondary)", children: copyErrorLabel }),
    /* @__PURE__ */ jsx(
      "pre",
      {
        ref: codeRegionRef,
        id: `${codeBlockId}-code`,
        tabIndex: 0,
        "aria-label": codeRegionLabel,
        onKeyDown: handleCodeKeyDown,
        className: cn("m-0 max-w-full overflow-x-auto overflow-y-hidden whitespace-pre bg-(--bg-base) px-2 py-2 font-mono text-sm leading-[1.5] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", showLineNumbers && "code-with-line-numbers"),
        children: /* @__PURE__ */ jsx("code", { className: "block font-mono text-(--text-primary)", dangerouslySetInnerHTML: { __html: highlightedHtml } })
      }
    ),
    foldable && /* @__PURE__ */ jsx(
      "button",
      {
        ref: disclosureRef,
        type: "button",
        "aria-expanded": expanded,
        "aria-controls": `${codeBlockId}-code`,
        onClick: toggleExpanded,
        className: "flex min-h-7 w-full items-center border-t border-(--border-hairline) px-2 py-1 text-left text-xs text-(--text-secondary) transition-colors hover:bg-(--accent-subtle) outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        children: expanded ? showLessLabel : showAllLabel
      }
    )
  ] });
}
function snippets(baseUrl, model, apiKey, prompt) {
  const j = (s) => JSON.stringify(s);
  const sq = (s) => `'${s.replace(/'/g, "\\'")}'`;
  return {
    python: `import openai

client = openai.OpenAI(
    base_url=${j(baseUrl)},
    api_key=${j(apiKey)}
)

response = client.chat.completions.create(
    model=${j(model)},
    messages=[{"role": "user", "content": ${j(prompt)}}]
)

print(response.choices[0].message.content)`,
    javascript: `import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: ${sq(baseUrl)},
  apiKey: ${sq(apiKey)}
});

const response = await client.chat.completions.create({
  model: ${sq(model)},
  messages: [{ role: 'user', content: ${sq(prompt)} }]
});

console.log(response.choices[0].message.content);`,
    curl: `curl ${baseUrl}/chat/completions \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": ${j(model)},
    "messages": [{"role": "user", "content": ${j(prompt)}}]
  }'`
  };
}
function CodeDemo({
  baseUrl = "https://api.example.com/v1",
  model = "deepseek-r1",
  apiKeyPlaceholder = "your_api_key",
  prompt = "Hello!",
  labels,
  className
} = {}) {
  const code = snippets(baseUrl, model, apiKeyPlaceholder, prompt);
  const tabs = [
    { id: "python", label: labels?.python ?? "Python", code: code.python, language: "python" },
    { id: "javascript", label: labels?.javascript ?? "Node.js", code: code.javascript, language: "javascript" },
    { id: "curl", label: labels?.curl ?? "cURL", code: code.curl, language: "bash" }
  ];
  return /* @__PURE__ */ jsx("div", { className: className ?? "w-full max-w-2xl mx-auto", children: /* @__PURE__ */ jsx(CodeBlock, { code: code.python, tabs }) });
}
function FAQ({ items, defaultOpenIndex = 0 }) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
  const faqs = items;
  return /* @__PURE__ */ jsx("div", { className: "max-w-3xl mx-auto space-y-4", children: faqs.map((faq, i) => /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "glass-card overflow-hidden transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
        openIndex === i ? "bg-card/60 ring-1 ring-(--accent-muted)" : "hover:bg-card/50"
      ),
      children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => setOpenIndex(openIndex === i ? null : i),
            "aria-expanded": openIndex === i,
            className: "w-full flex items-center justify-between p-6 text-left gap-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset rounded-[inherit]",
            children: [
              /* @__PURE__ */ jsx("span", { className: "font-semibold text-foreground flex-1 min-w-0", children: faq.question }),
              /* @__PURE__ */ jsx("span", { className: cn("text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard) shrink-0", openIndex === i ? "rotate-45" : ""), children: /* @__PURE__ */ jsx(Plus, { className: "w-5 h-5" }) })
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "motion-collapse", "data-open": openIndex === i, inert: openIndex !== i, children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("div", { className: "px-6 pb-6 text-muted-foreground text-sm leading-relaxed", children: faq.answer }) }) })
      ]
    },
    i
  )) });
}
var actionClass = cn(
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

// src/lib/format-date.ts
var DEFAULT_LOCALE = "en-US";
function toDate(input) {
  return input instanceof Date ? input : new Date(input);
}
function formatDate(input, locale = DEFAULT_LOCALE) {
  return toDate(input).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}
function formatLongDate(input, locale = DEFAULT_LOCALE) {
  return toDate(input).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}
function BlogCard({
  title,
  description,
  date,
  author,
  category,
  tags,
  readingTime,
  coverImage,
  url,
  variant = "default",
  locale
}) {
  const { Link } = useYunUI();
  const formattedDate = date ? formatDate(date, locale) : null;
  const isFeatured = variant === "featured";
  return /* @__PURE__ */ jsxs(Card, { hover: true, className: `group relative overflow-hidden h-full flex flex-col ${isFeatured ? "md:col-span-2" : ""}`, children: [
    /* @__PURE__ */ jsx(Link, { href: url, "aria-label": title, className: "absolute inset-0 z-0 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[inherit]" }),
    /* @__PURE__ */ jsx("div", { className: "aspect-video w-full overflow-hidden bg-muted flex-shrink-0", children: coverImage ? /* @__PURE__ */ jsx(
      "img",
      {
        src: coverImage,
        alt: title,
        className: "w-full h-full object-cover transition-transform duration-(--dur-slow) group-hover:scale-105"
      }
    ) : /* @__PURE__ */ jsx("div", { className: "w-full h-full flex items-center justify-center text-muted-foreground/30", children: /* @__PURE__ */ jsx("svg", { className: "w-12 h-12", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 1.5, d: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" }) }) }) }),
    /* @__PURE__ */ jsxs("div", { className: "p-5 flex flex-col flex-grow", children: [
      category && /* @__PURE__ */ jsx(Badge, { variant: "info", className: "mb-3 self-start", children: category }),
      /* @__PURE__ */ jsx("h2", { className: "font-semibold text-lg mb-2 line-clamp-2", children: title }),
      description && /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mb-4 line-clamp-2 flex-grow", children: description }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-4 text-xs text-muted-foreground mt-auto", children: [
        formattedDate && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(Calendar, { size: 12 }),
          formattedDate
        ] }),
        readingTime && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(Clock, { size: 12 }),
          readingTime,
          " min read"
        ] }),
        author?.name && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(User, { size: 12 }),
          author.name
        ] })
      ] }),
      tags && tags.length > 0 && /* @__PURE__ */ jsx("div", { className: "relative z-10 flex flex-wrap gap-1 mt-3", children: tags.slice(0, 3).map((tag) => /* @__PURE__ */ jsxs(
        Link,
        {
          href: `/blog?tag=${tag}`,
          className: "text-xs bg-muted px-2 py-0.5 rounded hover:bg-muted/80 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
          children: [
            "#",
            tag
          ]
        },
        tag
      )) })
    ] })
  ] });
}
function BlogPostHeader({
  title,
  description,
  date,
  author,
  category,
  tags,
  readingTime,
  coverImage
}) {
  const formattedDate = date ? formatLongDate(date) : null;
  return /* @__PURE__ */ jsxs("header", { className: "mb-12", children: [
    category && /* @__PURE__ */ jsx(Badge, { variant: "info", className: "mb-4", children: category }),
    /* @__PURE__ */ jsx("h1", { className: "heading-xl mb-4", children: title }),
    description && /* @__PURE__ */ jsx("p", { className: "text-xl text-muted-foreground mb-6", children: description }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-6 text-sm text-muted-foreground mb-6", children: [
      author?.name && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxs(Avatar, { className: "h-8 w-8", children: [
          author.avatar && /* @__PURE__ */ jsx(AvatarImage, { src: author.avatar, alt: author.name }),
          /* @__PURE__ */ jsx(AvatarFallback, { children: author.name[0] })
        ] }),
        /* @__PURE__ */ jsx("div", { children: author.url ? /* @__PURE__ */ jsx("a", { href: author.url, className: "hover:text-foreground font-medium", children: author.name }) : /* @__PURE__ */ jsx("span", { className: "font-medium", children: author.name }) })
      ] }),
      formattedDate && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ jsx(Calendar, { size: 14 }),
        formattedDate
      ] }),
      readingTime && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ jsx(Clock, { size: 14 }),
        readingTime,
        " min read"
      ] })
    ] }),
    coverImage && /* @__PURE__ */ jsx("div", { className: "aspect-video w-full overflow-hidden rounded-xl mb-8 bg-muted", children: /* @__PURE__ */ jsx("img", { src: coverImage, alt: title, className: "w-full h-full object-cover" }) }),
    tags && tags.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: tags.map((tag) => /* @__PURE__ */ jsxs(
      "a",
      {
        href: `/blog?tag=${tag}`,
        className: "text-xs bg-muted px-2 py-1 rounded hover:bg-muted/80 transition-colors",
        children: [
          "#",
          tag
        ]
      },
      tag
    )) })
  ] });
}
function BlogPagination({
  currentPage,
  totalPages,
  onPageChange,
  labels
}) {
  const handlePageChange = onPageChange;
  const previousLabel = labels?.previous ?? "Previous";
  const nextLabel = labels?.next ?? "Next";
  if (totalPages <= 1) return null;
  const maxVisible = 3;
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  const end = Math.min(totalPages, start + maxVisible - 1);
  start = Math.max(1, end - maxVisible + 1);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-1.5 sm:gap-2", children: [
    /* @__PURE__ */ jsxs(
      Button,
      {
        variant: "ghost",
        size: "sm",
        onClick: () => handlePageChange(currentPage - 1),
        disabled: currentPage === 1,
        "aria-label": previousLabel,
        children: [
          /* @__PURE__ */ jsx(ChevronLeft, { size: 16, "aria-hidden": true }),
          /* @__PURE__ */ jsx("span", { className: "ml-1 hidden sm:inline", children: previousLabel })
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
      start > 1 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "sm", onClick: () => handlePageChange(1), className: "w-8 h-8 p-0 justify-center text-sm", children: "1" }),
        start > 2 && /* @__PURE__ */ jsx("span", { className: "px-2 text-muted-foreground", children: "..." })
      ] }),
      pages.map((page) => /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => handlePageChange(page),
          "aria-current": page === currentPage ? "page" : void 0,
          className: `w-8 h-8 p-0 justify-center text-sm ${page === currentPage ? "font-semibold" : ""}`,
          style: page === currentPage ? { color: "var(--text-primary)" } : void 0,
          children: page
        },
        page
      )),
      end < totalPages && /* @__PURE__ */ jsxs(Fragment, { children: [
        end < totalPages - 1 && /* @__PURE__ */ jsx("span", { className: "px-2 text-muted-foreground", children: "..." }),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: () => handlePageChange(totalPages),
            className: "w-8 h-8 p-0 justify-center text-sm",
            children: totalPages
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs(
      Button,
      {
        variant: "ghost",
        size: "sm",
        onClick: () => handlePageChange(currentPage + 1),
        disabled: currentPage === totalPages,
        "aria-label": nextLabel,
        children: [
          /* @__PURE__ */ jsx("span", { className: "mr-1 hidden sm:inline", children: nextLabel }),
          /* @__PURE__ */ jsx(ChevronRight, { size: 16, "aria-hidden": true })
        ]
      }
    )
  ] });
}
var RING_RADIUS = 21;
var RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
function ReadingProgress({
  threshold = 600,
  bar = true,
  backToTop = true,
  labels,
  className = ""
}) {
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(false);
  const backToTopLabel = labels?.backToTop ?? "Back to top";
  useEffect(() => {
    let frame = 0;
    const measure2 = () => {
      frame = 0;
      const scrolled = window.scrollY;
      const reach = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(reach > 0 ? Math.min(100, scrolled / reach * 100) : 0);
      setShow(scrolled > threshold);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure2);
    };
    measure2();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [threshold]);
  if (!bar && !backToTop) return null;
  const interactive = backToTop;
  const Tag = interactive ? "button" : "div";
  return /* @__PURE__ */ jsxs(
    Tag,
    {
      ...interactive ? {
        type: "button",
        "aria-label": backToTopLabel,
        onClick: () => window.scrollTo({ top: 0, behavior: "smooth" })
      } : { "aria-hidden": true },
      className: (
        // The canonical YunUI elevated-overlay surface (same recipe as menus &
        // dropdowns): translucent popover + backdrop blur, hairline border, the
        // house shadow and focus ring. House colour classes bridge to the token
        // system through @theme.
        "group fixed bottom-6 right-6 z-50 grid h-12 w-12 place-items-center rounded-full border border-border bg-popover text-muted-foreground shadow-lg shadow-black/5 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) " + (interactive ? "hover:-translate-y-0.5 hover:bg-popover hover:text-foreground hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " : "pointer-events-none ") + (show ? "translate-y-0 scale-100 opacity-100 " : "pointer-events-none translate-y-3 scale-90 opacity-0 ") + className
      ),
      children: [
        bar && /* @__PURE__ */ jsxs(
          "svg",
          {
            viewBox: "0 0 48 48",
            className: "absolute inset-0 h-full w-full -rotate-90",
            "aria-hidden": "true",
            children: [
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: "24",
                  cy: "24",
                  r: RING_RADIUS,
                  fill: "none",
                  strokeWidth: "2",
                  style: { stroke: "var(--border)" }
                }
              ),
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: "24",
                  cy: "24",
                  r: RING_RADIUS,
                  fill: "none",
                  strokeWidth: "2.5",
                  strokeLinecap: "round",
                  className: "transition-[stroke-dashoffset] duration-(--dur-fast) ease-out",
                  style: { stroke: "var(--accent)" },
                  strokeDasharray: RING_CIRCUMFERENCE,
                  strokeDashoffset: RING_CIRCUMFERENCE * (1 - progress / 100)
                }
              )
            ]
          }
        ),
        backToTop && /* @__PURE__ */ jsx(ArrowUp, { size: 17, strokeWidth: 2, className: "relative transition-transform duration-(--dur-base) group-hover:-translate-y-0.5" })
      ]
    }
  );
}
function SimplePagination({
  currentPage,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
  labels
}) {
  const canPrev = hasPrevious ?? currentPage > 1;
  const previousLabel = labels?.previous ?? "Previous";
  const nextLabel = labels?.next ?? "Next";
  const pageNode = labels?.page ? labels.page(currentPage) : `Page ${currentPage}`;
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-1.5 sm:gap-2", children: [
    /* @__PURE__ */ jsxs(Button, { variant: "ghost", size: "sm", onClick: onPrevious, disabled: !canPrev, "aria-label": previousLabel, children: [
      /* @__PURE__ */ jsx(ChevronLeft, { size: 16, "aria-hidden": true }),
      /* @__PURE__ */ jsx("span", { className: "ml-1 hidden sm:inline", children: previousLabel })
    ] }),
    /* @__PURE__ */ jsx("span", { className: "px-3 text-sm font-medium tabular-nums whitespace-nowrap", children: pageNode }),
    /* @__PURE__ */ jsxs(Button, { variant: "ghost", size: "sm", onClick: onNext, disabled: !hasNext, "aria-label": nextLabel, children: [
      /* @__PURE__ */ jsx("span", { className: "mr-1 hidden sm:inline", children: nextLabel }),
      /* @__PURE__ */ jsx(ChevronRight, { size: 16, "aria-hidden": true })
    ] })
  ] });
}
function CategoryFilter({
  categories,
  selectedCategory,
  onSelect,
  allLabel = "All Posts"
}) {
  const handleCategoryClick = onSelect;
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-2 mb-8", children: [
    /* @__PURE__ */ jsx(
      Button,
      {
        variant: "ghost",
        size: "sm",
        onClick: () => handleCategoryClick(null),
        "aria-pressed": !selectedCategory,
        className: !selectedCategory ? "font-semibold" : "",
        style: !selectedCategory ? { background: "var(--bg-elevated)", color: "var(--text-primary)" } : void 0,
        children: allLabel
      }
    ),
    categories.map((category) => /* @__PURE__ */ jsx(
      Button,
      {
        variant: "ghost",
        size: "sm",
        onClick: () => handleCategoryClick(category),
        "aria-pressed": selectedCategory === category,
        className: selectedCategory === category ? "font-semibold" : "",
        style: selectedCategory === category ? { background: "var(--bg-elevated)", color: "var(--text-primary)" } : void 0,
        children: category
      },
      category
    ))
  ] });
}
function NavStateIndicator({
  active,
  running,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "span",
    {
      "aria-hidden": "true",
      "data-active": active || void 0,
      "data-running": running || void 0,
      className: cn("nav-state-indicator", className),
      ...props
    }
  );
}
function matchStrength(item, currentPath, homeHref) {
  let best = -1;
  for (const prefix of [item.href, ...item.match ?? []]) {
    if (currentPath === prefix) best = Math.max(best, prefix.length);
    else if (prefix !== homeHref && currentPath.startsWith(prefix.replace(/\/$/, "") + "/")) {
      best = Math.max(best, prefix.length);
    }
  }
  return best;
}
function Sidebar({
  appName,
  logoSrc = "/favicon.ico",
  homeHref = "/",
  sections,
  currentPath = "",
  isOpen = false,
  onClose,
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  footer,
  footerItems,
  closeLabel = "Close",
  loading = false,
  scrollStorageKey = "yunui-sidebar-scroll",
  layout = "fixed",
  header,
  children,
  className,
  role = "navigation",
  ariaLabel = "Main navigation"
}) {
  const { Link, Image } = useYunUI();
  const navRef = useRef(null);
  const navPill = useSlidingPill(".nav-item.active", [currentPath, loading]);
  const footerPill = useSlidingPill(".nav-item.active", [currentPath, loading]);
  const Outer = role === "navigation" ? "nav" : "aside";
  const Inner = role === "navigation" ? "div" : "nav";
  const renderItem = (item) => {
    const active = strongestMatch >= 0 && matchStrength(item, currentPath, homeHref) === strongestMatch;
    const Icon = item.icon;
    const content = /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(NavStateIndicator, { active }),
      Icon && /* @__PURE__ */ jsx(Icon, { size: 18, strokeWidth: 1.75, className: "shrink-0" }),
      /* @__PURE__ */ jsx("span", { className: "flex-1 min-w-0 truncate", children: item.label })
    ] });
    const className2 = `nav-item ${active ? "active" : ""}`;
    return onNavigate ? /* @__PURE__ */ jsx(
      "a",
      {
        href: item.href,
        onClick: (e) => {
          e.preventDefault();
          onNavigate(item.href);
          onClose?.();
        },
        className: className2,
        children: content
      },
      item.href
    ) : /* @__PURE__ */ jsx(Link, { href: item.href, onClick: () => onClose?.(), className: className2, children: content }, item.href);
  };
  const strongestMatch = useMemo(
    () => sections.reduce(
      (best, section) => section.items.reduce((inner, item) => Math.max(inner, matchStrength(item, currentPath, homeHref)), best),
      (footerItems ?? []).reduce((best, item) => Math.max(best, matchStrength(item, currentPath, homeHref)), -1)
    ),
    [sections, footerItems, currentPath, homeHref]
  );
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const saved = sessionStorage.getItem(scrollStorageKey);
    if (saved) nav.scrollTop = parseInt(saved, 10);
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        sessionStorage.setItem(scrollStorageKey, String(nav.scrollTop));
      });
    };
    nav.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      nav.removeEventListener("scroll", onScroll);
    };
  }, [scrollStorageKey]);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    layout === "fixed" && isOpen && /* @__PURE__ */ jsx(
      "div",
      {
        className: "fixed inset-0 bg-black/20 z-40 lg:hidden",
        onClick: onClose,
        "aria-hidden": "true"
      }
    ),
    /* @__PURE__ */ jsxs(
      Outer,
      {
        role: role === "navigation" ? void 0 : role,
        "aria-label": ariaLabel,
        className: cn(
          "min-w-64 w-64 bg-(--bg-window) border-r border-(--border-hairline) flex flex-col",
          layout === "fixed" ? "fixed inset-y-0 left-0 z-50 h-dvh transition-transform duration-(--dur-base) ease-(--ease-standard)" : "relative z-0 h-full min-w-0 w-full",
          layout === "fixed" && (isOpen ? "translate-x-0" : collapsed ? "-translate-x-full" : "-translate-x-full lg:translate-x-0"),
          className
        ),
        children: [
          header !== void 0 ? header : /* @__PURE__ */ jsx("div", { className: "py-3 px-3 shrink-0", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center py-2 pl-0 pr-1 gap-2", children: [
            /* @__PURE__ */ jsxs(Link, { href: homeHref, className: "flex-1 min-w-0 flex items-center gap-2.5 rounded-lg pl-3 pr-3 py-1.5 hover:bg-foreground/5 transition-colors duration-(--dur-base)", children: [
              /* @__PURE__ */ jsx(Image, { src: logoSrc, alt: appName, width: 36, height: 36, className: "shrink-0" }),
              /* @__PURE__ */ jsx("span", { className: "font-semibold text-[18px] truncate", children: appName })
            ] }),
            onToggleCollapse && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("div", { className: "h-4 w-px bg-(--border-hairline) shrink-0" }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: onToggleCollapse,
                  className: "hidden lg:flex shrink-0 p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
                  "aria-label": closeLabel,
                  children: /* @__PURE__ */ jsx(PanelLeftClose, { size: 18 })
                }
              )
            ] }),
            onClose && /* @__PURE__ */ jsx(IconButton, { icon: /* @__PURE__ */ jsx(X, { size: 20 }), label: closeLabel, onClick: onClose, className: "lg:hidden" })
          ] }) }),
          children != null ? /* @__PURE__ */ jsx("div", { className: "flex min-h-0 flex-1 flex-col", children }) : /* @__PURE__ */ jsxs(
            Inner,
            {
              ref: (node) => {
                navRef.current = node;
                navPill.containerRef.current = node;
              },
              className: "relative flex-1 overflow-y-auto py-3 px-3",
              children: [
                /* @__PURE__ */ jsx("span", { ref: navPill.pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
                loading ? /* @__PURE__ */ jsx("div", { className: "space-y-2", children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ jsx("div", { className: "skeleton h-9 rounded-lg" }, i)) }) : sections.map((section, i) => /* @__PURE__ */ jsxs("div", { className: i > 0 ? "mt-4" : "", children: [
                  section.title && /* @__PURE__ */ jsx("div", { className: "nav-section", children: section.title }),
                  section.items.map(renderItem)
                ] }, i))
              ]
            }
          ),
          footerItems && footerItems.length > 0 && !loading && children == null && /* @__PURE__ */ jsxs("div", { ref: footerPill.containerRef, className: "relative shrink-0 px-3 pb-1", children: [
            /* @__PURE__ */ jsx("span", { ref: footerPill.pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
            footerItems.map(renderItem)
          ] }),
          footer && /* @__PURE__ */ jsx("div", { className: "p-3 shrink-0", children: footer })
        ]
      }
    )
  ] });
}
function PageHeader({ title, description, actions, className }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("h1", { className: "heading-xl", children: title }),
      description && /* @__PURE__ */ jsx("p", { className: "text-body mt-1", children: description })
    ] }),
    actions && /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2 shrink-0", children: actions })
  ] });
}
function PageLayout({
  children,
  navbar,
  footer,
  hideFooter = false,
  transparentBg = false,
  mainClassName,
  mainId = "main-content",
  className
}) {
  return /* @__PURE__ */ jsxs("div", { className: cn("min-h-dvh flex flex-col relative", !transparentBg && "bg-background", className), children: [
    navbar,
    /* @__PURE__ */ jsx("main", { id: mainId, className: cn("flex-1 pt-28", mainClassName), children }),
    !hideFooter && footer
  ] });
}
function PageLoadingState({ message, compact }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-center justify-center", compact ? "py-5" : "py-16"), children: [
    /* @__PURE__ */ jsx(Spinner, { size: compact ? "md" : "lg" }),
    message && /* @__PURE__ */ jsx("span", { className: "ml-3 text-muted-foreground", children: message })
  ] });
}
function PageErrorState({ message, onRetry, retryLabel = "Retry", compact }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "alert",
      className: cn("mx-auto flex w-full max-w-sm flex-col items-center justify-center px-4 text-center", compact ? "py-5" : "py-12"),
      children: [
        /* @__PURE__ */ jsx("span", { className: "mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-error-soft", children: /* @__PURE__ */ jsx(AlertCircle, { size: 20, className: "text-error", "aria-hidden": "true" }) }),
        /* @__PURE__ */ jsx("div", { className: "max-w-full text-sm font-medium leading-6 text-foreground", children: message }),
        onRetry && /* @__PURE__ */ jsx(
          Button,
          {
            type: "button",
            variant: "outline",
            size: "sm",
            onClick: onRetry,
            className: "mt-4 min-w-20",
            children: retryLabel
          }
        )
      ]
    }
  );
}
function PageEmptyState({ icon: Icon, title, description, action, compact }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col items-center justify-center text-center", compact ? "py-5" : "py-16"), children: [
    Icon && /* @__PURE__ */ jsx("span", { className: cn("mb-3 flex items-center justify-center rounded-xl bg-tile text-muted-foreground", compact ? "size-9" : "size-11"), children: /* @__PURE__ */ jsx(Icon, { size: compact ? 18 : 22, "aria-hidden": "true" }) }),
    /* @__PURE__ */ jsx("div", { className: "font-medium mb-1", children: title }),
    description && /* @__PURE__ */ jsx("div", { className: "text-caption", children: description }),
    action && /* @__PURE__ */ jsx("div", { className: "mt-4", children: action })
  ] });
}
var SEMANTIC_TONES = {
  warning: { card: "border-warning-soft bg-warning-soft", value: "text-warning" },
  success: { card: "border-success-soft bg-success-soft", value: "text-success" },
  info: { card: "border-info-soft bg-info-soft", value: "text-info" },
  error: { card: "border-error-soft bg-error-soft", value: "text-error" },
  // No `.text-accent` helper exists (unlike the four status tones), so the
  // value colour reads the token directly rather than a dead utility class.
  accent: { card: "border-accent-soft bg-accent-soft", value: "text-(--accent)" }
};
var TONES = {
  ...SEMANTIC_TONES,
  // Legacy colour-named aliases.
  amber: SEMANTIC_TONES.warning,
  emerald: SEMANTIC_TONES.success,
  blue: SEMANTIC_TONES.info,
  red: SEMANTIC_TONES.error,
  purple: SEMANTIC_TONES.accent
};
function StatCard({ icon: Icon, label, value: rawValue, subtext, trend, tone, delay = 0, inline = false, valueFirst = false, compact = false, className }) {
  const toneCfg = tone ? TONES[tone] : void 0;
  const showTopRow = Boolean(Icon || trend);
  const surface = compact ? "card p-4" : "stat-card p-5";
  const topRow = showTopRow ? /* @__PURE__ */ jsxs("div", { className: "yunui-stat-toprow flex items-start justify-between mb-4", children: [
    Icon ? /* @__PURE__ */ jsx("div", { className: "yunui-stat-icon w-10 h-10 rounded-xl bg-tile flex items-center justify-center", children: /* @__PURE__ */ jsx(Icon, { size: 20, strokeWidth: 1.5, className: "text-muted-foreground" }) }) : /* @__PURE__ */ jsx("span", {}),
    trend && /* @__PURE__ */ jsxs(
      "div",
      {
        className: cn(
          "flex items-center gap-1 text-xs font-medium",
          trend.neutral ? "text-muted-foreground" : trend.positive ? "text-success" : "text-error"
        ),
        children: [
          (trend.direction ?? (trend.positive ? "up" : "down")) === "up" ? /* @__PURE__ */ jsx(ArrowUpRight, { size: 14 }) : /* @__PURE__ */ jsx(ArrowDownRight, { size: 14 }),
          trend.label ?? `${Math.abs(trend.value).toFixed(1)}%`
        ]
      }
    )
  ] }) : null;
  const mutedInk = toneCfg ? "text-foreground/75" : "text-muted-foreground";
  const value = typeof rawValue === "string" || typeof rawValue === "number" ? /* @__PURE__ */ jsx(MotionNumber, { value: rawValue }) : rawValue;
  if (inline) {
    return /* @__PURE__ */ jsxs("div", { className: cn("card p-4", toneCfg?.card, className), children: [
      /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-2 text-sm", mutedInk), children: [
        Icon && /* @__PURE__ */ jsx(Icon, { size: 18 }),
        /* @__PURE__ */ jsx("span", { children: label })
      ] }),
      /* @__PURE__ */ jsx("div", { className: cn("yunui-stat-value text-2xl font-semibold mt-2", toneCfg?.value ?? "text-foreground"), children: value })
    ] });
  }
  if (valueFirst) {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: cn(surface, "animate-enter", toneCfg?.card, className),
        style: delay ? { animationDelay: `${delay}ms` } : void 0,
        children: [
          topRow,
          /* @__PURE__ */ jsx("div", { className: cn("yunui-stat-value text-2xl font-semibold mb-1", toneCfg?.value), children: value }),
          /* @__PURE__ */ jsx("div", { className: cn("text-sm", mutedInk), children: label }),
          subtext && /* @__PURE__ */ jsx("div", { title: typeof subtext === "string" ? subtext : void 0, className: cn("yunui-stat-sub text-xs mt-1", toneCfg ? "text-foreground/75" : "text-muted-foreground"), children: subtext })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(surface, "animate-enter", toneCfg?.card, className),
      style: delay ? { animationDelay: `${delay}ms` } : void 0,
      children: [
        topRow,
        /* @__PURE__ */ jsx("div", { className: "text-label mb-1", children: label }),
        /* @__PURE__ */ jsx("div", { className: cn("yunui-stat-value text-2xl font-semibold tracking-tight", toneCfg?.value), children: value }),
        subtext && /* @__PURE__ */ jsx("div", { title: typeof subtext === "string" ? subtext : void 0, className: "yunui-stat-sub text-caption mt-1", children: subtext })
      ]
    }
  );
}
function FellowsBanner({
  title,
  description,
  ctaText,
  features = [],
  href = "/fellows",
  className = ""
}) {
  const { Link } = useYunUI();
  return /* @__PURE__ */ jsxs(
    Link,
    {
      href,
      className: `card p-5 flex flex-col gap-4 sm:flex-row sm:items-center border-2 border-primary/20 bg-linear-to-r from-primary/5 to-transparent hover:border-primary/40 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) group outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`,
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 flex-1 min-w-0", children: [
          /* @__PURE__ */ jsx("div", { className: "p-3 bg-primary/10 rounded-xl shrink-0", children: /* @__PURE__ */ jsx(GraduationCap, { className: "w-6 h-6 text-primary" }) }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx("h3", { className: "font-semibold text-sm", children: title }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: description }),
            features.length > 0 && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground mt-1", children: features.join(" \xB7 ") })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("span", { className: "shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary/10 text-primary text-sm font-medium group-hover:bg-primary/15 transition-colors", children: [
          ctaText,
          /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4 transition-transform group-hover:translate-x-0.5" })
        ] })
      ]
    }
  );
}
function ErrorFallback({
  error,
  onRetry,
  labels
}) {
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center min-h-100 p-8", children: [
    /* @__PURE__ */ jsx("div", { className: "w-16 h-16 rounded-full bg-error-soft flex items-center justify-center mb-4", children: /* @__PURE__ */ jsx(AlertCircle, { size: 32, className: "text-error" }) }),
    /* @__PURE__ */ jsx("h2", { className: "text-xl font-semibold mb-2", children: labels?.title ?? "Something went wrong" }),
    /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-center mb-4 max-w-md", children: error?.message || labels?.message || "An unexpected error occurred." }),
    /* @__PURE__ */ jsxs(Button, { variant: "secondary", onClick: onRetry, className: "whitespace-nowrap", children: [
      /* @__PURE__ */ jsx(RefreshCw, { size: 16 }),
      labels?.retry ?? "Try again"
    ] })
  ] });
}
var ErrorBoundary = class extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }
  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };
  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return /* @__PURE__ */ jsx(ErrorFallback, { error: this.state.error, onRetry: this.handleRetry, labels: this.props.labels });
    }
    return this.props.children;
  }
};
function AccountLockedCard({
  appName,
  logoSrc = "/favicon.ico",
  icon,
  title,
  subtitle,
  appeal,
  backLabel,
  onBack,
  onMount,
  loading = false,
  children
}) {
  const { Image } = useYunUI();
  useEffect(() => {
    onMount?.();
  }, []);
  return /* @__PURE__ */ jsx("div", { className: "min-h-dvh bg-background flex items-center justify-center px-6", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-sm", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-2.5 mb-8", children: [
      /* @__PURE__ */ jsx(Image, { src: logoSrc, alt: appName, width: 32, height: 32 }),
      /* @__PURE__ */ jsx("span", { className: "font-semibold text-[15px]", children: appName })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "p-6 bg-card border border-border rounded-xl", children: [
      /* @__PURE__ */ jsx("div", { className: "mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-error-soft", children: icon }),
      /* @__PURE__ */ jsx("h1", { className: "text-xl font-semibold mb-2 text-center", children: title }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mb-5 text-center", children: subtitle }),
      children,
      /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mb-6 text-center", children: appeal }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: onBack,
          disabled: loading,
          className: "w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          children: backLabel
        }
      )
    ] })
  ] }) });
}
function MediaPageHeader({ title, description, isSyncing, syncError, onSync, stats }) {
  const t = useYunUI().useT("components.mediaPageHeader");
  return /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("h1", { className: "heading-xl", children: title }),
        /* @__PURE__ */ jsx("p", { className: "text-body mt-1", children: description })
      ] }),
      /* @__PURE__ */ jsxs(Button, { variant: "ghost", size: "sm", onClick: onSync, disabled: isSyncing, className: "text-muted-foreground hover:text-(--text-primary) active:text-(--text-primary) shrink-0 self-start sm:self-auto", children: [
        /* @__PURE__ */ jsx(RefreshCw, { size: 16, className: isSyncing ? "animate-spin" : "" }),
        /* @__PURE__ */ jsx("span", { className: "ml-2", children: isSyncing ? t("syncing") : t("sync") })
      ] })
    ] }),
    syncError && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 p-3 rounded-lg bg-error-soft border border-error-soft text-error text-sm", children: [
      /* @__PURE__ */ jsx(AlertCircle, { size: 16 }),
      /* @__PURE__ */ jsx("span", { children: syncError })
    ] }),
    stats && stats.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground", children: stats.map((stat, index) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ jsx("span", { className: "font-medium text-foreground", children: stat.value }),
      /* @__PURE__ */ jsx("span", { children: stat.label })
    ] }, index)) })
  ] });
}
function MediaEmptyState({ icon: Icon, title, description, action }) {
  return /* @__PURE__ */ jsxs("div", { className: "empty-state py-16", children: [
    /* @__PURE__ */ jsx(Icon, { size: 40, className: "text-muted-foreground/40 mb-3" }),
    /* @__PURE__ */ jsx("div", { className: "font-medium mb-1", children: title }),
    /* @__PURE__ */ jsx("div", { className: "text-caption", children: description }),
    action && /* @__PURE__ */ jsx("div", { className: "mt-4", children: action })
  ] });
}
function MediaLoadingState({ message }) {
  const t = useYunUI().useT("components.mediaPageHeader");
  const displayMessage = message ?? t("loading");
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center py-16", children: [
    /* @__PURE__ */ jsx(RefreshCw, { size: 24, className: "animate-spin text-muted-foreground" }),
    /* @__PURE__ */ jsx("span", { className: "ml-3 text-muted-foreground", children: displayMessage })
  ] });
}
function MediaErrorState({ message, onRetry }) {
  const t = useYunUI().useT("components.mediaPageHeader");
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center py-16 text-center", children: [
    /* @__PURE__ */ jsx(AlertCircle, { size: 40, className: "text-error opacity-50 mb-3" }),
    /* @__PURE__ */ jsx("div", { className: "font-medium text-error mb-1", children: t("error") }),
    /* @__PURE__ */ jsx("div", { className: "text-caption mb-4", children: message }),
    onRetry && /* @__PURE__ */ jsxs(Button, { variant: "outline", size: "sm", onClick: onRetry, children: [
      /* @__PURE__ */ jsx(RefreshCw, { size: 14, className: "mr-2" }),
      t("retry")
    ] })
  ] });
}
function FellowBadge({ variant = "inline", className = "" }) {
  const t = useYunUI().useT("components.badges");
  if (variant === "pill") {
    return /* @__PURE__ */ jsxs("span", { className: `badge inline-flex items-center gap-1 text-xs bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 ${className}`, children: [
      /* @__PURE__ */ jsx(Award, { size: 11, className: "text-amber-600" }),
      t("fellow")
    ] });
  }
  return /* @__PURE__ */ jsxs("span", { className: `inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 ${className}`, children: [
    /* @__PURE__ */ jsx(Award, { size: 10, className: "text-amber-600" }),
    t("fellow")
  ] });
}
function CapabilityBadge({ capability, short = false }) {
  const t = useYunUI().useT("components.badges");
  const configs = {
    chat: { icon: MessageSquare, iconColor: capabilityIconColor("chat"), color: capabilityBadgeColor("chat"), labelKey: "chat" },
    streaming: { icon: Waves, iconColor: capabilityIconColor("streaming"), color: capabilityBadgeColor("streaming"), labelKey: "streaming" },
    function_calling: { icon: Code, iconColor: capabilityIconColor("function_calling"), color: capabilityBadgeColor("function_calling"), labelKey: "functionCalling" },
    vision: { icon: Eye, iconColor: capabilityIconColor("vision"), color: capabilityBadgeColor("vision"), labelKey: "vision" },
    thinking: { icon: Brain, iconColor: capabilityIconColor("thinking"), color: capabilityBadgeColor("thinking"), labelKey: "thinking" },
    image_edit: { icon: Image, iconColor: capabilityIconColor("image_edit"), color: capabilityBadgeColor("image_edit"), labelKey: "imageEdit" },
    // Whether the model CAN reuse a cached prompt — a separate question from what caching
    // costs. An unquoted or zero cache price says nothing about the capability.
    prompt_caching: { icon: DatabaseZap, iconColor: capabilityIconColor("prompt_caching"), color: capabilityBadgeColor("prompt_caching"), labelKey: "promptCaching" },
    context_caching: { icon: DatabaseZap, iconColor: capabilityIconColor("context_caching"), color: capabilityBadgeColor("context_caching"), labelKey: "contextCaching" },
    negative_prompt: { icon: Ban, iconColor: capabilityIconColor("negative_prompt"), color: capabilityBadgeColor("negative_prompt"), labelKey: "negativePrompt" },
    seed_control: { icon: Fingerprint, iconColor: capabilityIconColor("seed_control"), color: capabilityBadgeColor("seed_control"), labelKey: "seedControl" },
    lora: { icon: Layers, iconColor: capabilityIconColor("lora"), color: capabilityBadgeColor("lora"), labelKey: "loraSupport" },
    guidance_scale: { icon: SlidersHorizontal, iconColor: capabilityIconColor("guidance_scale"), color: capabilityBadgeColor("guidance_scale"), labelKey: "guidanceScale" },
    strength: { icon: SlidersHorizontal, iconColor: capabilityIconColor("strength"), color: capabilityBadgeColor("strength"), labelKey: "strength" },
    batch: { icon: Waves, iconColor: capabilityIconColor("batch"), color: capabilityBadgeColor("batch"), labelKey: "batchGeneration" }
  };
  const config = configs[capability];
  if (!config) return null;
  const Icon = config.icon;
  return /* @__PURE__ */ jsxs("span", { className: `badge inline-flex items-center gap-1 text-xs ${config.color}`, children: [
    /* @__PURE__ */ jsx(Icon, { size: 10, className: config.iconColor }),
    t(config.labelKey)
  ] });
}
function StatusBadge({ status, size = "sm" }) {
  const t = useYunUI().useT("components.badges");
  const configs = {
    pending: { icon: Clock, color: "badge-warning", labelKey: "pending" },
    approved: { icon: CheckCircle, color: "badge-success", labelKey: "approved" },
    auto_approved: { icon: Zap, color: "badge-info", labelKey: "autoApproved" },
    rejected: { icon: XCircle, color: "badge-error", labelKey: "rejected" }
  };
  const config = configs[status];
  if (!config) return null;
  const Icon = config.icon;
  return /* @__PURE__ */ jsxs("span", { className: `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`, children: [
    /* @__PURE__ */ jsx(Icon, { size: size === "sm" ? 12 : 14 }),
    t(config.labelKey)
  ] });
}
function SourceBadge({ source, showIcon = true }) {
  const t = useYunUI().useT("common.badge");
  const configs = {
    yaml: { icon: FileCode, color: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20", label: t("yaml") },
    api: { icon: FileText, color: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20", label: t("api") }
  };
  const config = configs[source.toLowerCase()];
  if (!config) return null;
  const Icon = config.icon;
  return /* @__PURE__ */ jsxs("span", { className: `badge flex items-center gap-1 ${config.color}`, children: [
    showIcon && /* @__PURE__ */ jsx(Icon, { size: 10 }),
    config.label
  ] });
}
function ActiveBadge({ isActive }) {
  const t = useYunUI().useT("components.badges");
  return /* @__PURE__ */ jsxs("span", { className: `badge flex items-center gap-1 ${isActive ? "badge-success" : ""}`, children: [
    isActive ? /* @__PURE__ */ jsx(Eye, { size: 10 }) : /* @__PURE__ */ jsx(EyeOff, { size: 10 }),
    isActive ? t("active") : t("inactive")
  ] });
}
function DeprecatedBadge({ isDeprecated }) {
  const t = useYunUI().useT("components.badges");
  if (!isDeprecated) return null;
  return /* @__PURE__ */ jsx("span", { className: "badge", children: t("deprecated") });
}
function FeatureLockedState({ icon, title, description, noteTitle, noteText, className }) {
  return /* @__PURE__ */ jsx("div", { className: cn("flex items-center justify-center min-h-[60vh]", className), children: /* @__PURE__ */ jsxs("div", { className: "text-center max-w-md mx-auto p-8", children: [
    /* @__PURE__ */ jsx("div", { className: "w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4", children: icon ?? /* @__PURE__ */ jsx(Sparkles, { className: "w-8 h-8 text-muted-foreground" }) }),
    /* @__PURE__ */ jsx("h2", { className: "text-2xl font-semibold mb-2", children: title }),
    description && /* @__PURE__ */ jsx("p", { className: "text-muted-foreground mb-6", children: description }),
    (noteTitle || noteText) && /* @__PURE__ */ jsx("div", { className: "card p-4 bg-muted/30 border border-dashed border-border", children: /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3 text-sm text-muted-foreground", children: [
      /* @__PURE__ */ jsx(AlertCircle, { className: "w-5 h-5 shrink-0 mt-0.5" }),
      /* @__PURE__ */ jsxs("div", { className: "text-left", children: [
        noteTitle && /* @__PURE__ */ jsx("p", { className: "font-medium mb-1", children: noteTitle }),
        noteText && /* @__PURE__ */ jsx("p", { children: noteText })
      ] })
    ] }) })
  ] }) });
}
function SessionItem({
  icon,
  name,
  detail,
  ip,
  time,
  current,
  inactive,
  selected,
  running,
  onRevoke,
  revoking,
  labels,
  currentLabel,
  inactiveLabel,
  runningLabel,
  revokeLabel,
  variant = "card",
  actionIcon,
  className
}) {
  if (variant === "row") {
    const action = labels?.revoke ?? revokeLabel;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "session-item-row",
        "data-selected": selected || void 0,
        "data-running": running || void 0,
        "aria-busy": running || void 0,
        className: cn("group/session flex min-w-0 items-center gap-2", inactive && "opacity-50", className),
        children: [
          /* @__PURE__ */ jsx("span", { className: "flex size-4 shrink-0 items-center justify-center text-foreground", children: icon ?? (selected ? /* @__PURE__ */ jsx(Check, { size: 14, "aria-hidden": true }) : null) }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: name }),
          running && (labels?.running ?? runningLabel) != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? runningLabel }),
          time != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-[11px] text-(--text-tertiary)", children: time }),
          !current && onRevoke && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
                onRevoke();
              },
              disabled: revoking,
              "aria-label": action,
              title: action,
              className: "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-(--text-tertiary) opacity-0 transition-colors outline-none hover:bg-error-soft hover:text-error focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover/session:opacity-100 [@media(hover:none)]:opacity-100",
              children: revoking ? /* @__PURE__ */ jsx(Loader2, { size: 14, className: "animate-spin" }) : actionIcon ?? /* @__PURE__ */ jsx(LogOut, { size: 14 })
            }
          )
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-selected": selected || void 0,
      "data-running": running || void 0,
      "aria-busy": running || void 0,
      className: cn(
        "relative flex items-start gap-3 overflow-hidden rounded-lg bg-(--bg-elevated) p-2",
        selected && "text-foreground",
        inactive && "opacity-50",
        className
      ),
      children: [
        (selected || running) && /* @__PURE__ */ jsx(
          NavStateIndicator,
          {
            active: true,
            running,
            "data-session-activity-rail": true
          }
        ),
        running && (labels?.running ?? runningLabel) != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.running ?? runningLabel }),
        icon != null && /* @__PURE__ */ jsx("div", { className: "w-8 h-8 rounded-lg bg-tile flex items-center justify-center shrink-0", children: icon }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "block min-w-0 flex-1 truncate text-xs font-medium", children: name }),
            current && /* @__PURE__ */ jsx("span", { className: "text-[10px] px-1.5 py-0.5 rounded-full badge-success shrink-0", children: labels?.current ?? currentLabel }),
            inactive && /* @__PURE__ */ jsx("span", { className: "text-[10px] px-1.5 py-0.5 rounded-full badge-neutral shrink-0", children: labels?.inactive ?? inactiveLabel })
          ] }),
          detail && /* @__PURE__ */ jsx("div", { className: "text-[10px] text-(--text-tertiary) mt-0.5 truncate", children: detail }),
          (ip != null || time != null) && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-2 mt-1 text-[10px] text-(--text-tertiary)", children: [
            ip != null && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-0.5", children: [
              /* @__PURE__ */ jsx(Globe, { size: 8 }),
              ip
            ] }),
            time != null && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-0.5", children: [
              /* @__PURE__ */ jsx(Clock, { size: 8 }),
              time
            ] })
          ] })
        ] }),
        !current && onRevoke && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onRevoke,
            disabled: revoking,
            "aria-label": labels?.revoke ?? revokeLabel,
            title: labels?.revoke ?? revokeLabel,
            className: "p-1.5 hover:bg-error-soft rounded text-(--text-tertiary) hover:text-error transition-colors shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring",
            children: revoking ? /* @__PURE__ */ jsx(Loader2, { size: 12, className: "animate-spin" }) : /* @__PURE__ */ jsx(LogOut, { size: 12 })
          }
        )
      ]
    }
  );
}
function MetricBar({ icon, label, value, percentage, color, className }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-3", className), children: [
    icon === false ? null : icon != null ? icon : /* @__PURE__ */ jsx("div", { className: "w-3 h-3 rounded-full shrink-0", style: { backgroundColor: color } }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-1 gap-2", children: [
        /* @__PURE__ */ jsx("span", { className: "text-sm font-medium truncate", children: label }),
        value != null && /* @__PURE__ */ jsx("span", { className: "text-sm text-muted-foreground shrink-0", children: value })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "h-1.5 bg-muted rounded-full overflow-hidden", children: /* @__PURE__ */ jsx(
        "div",
        {
          role: "progressbar",
          "aria-label": typeof label === "string" ? label : void 0,
          "aria-valuenow": Math.max(0, Math.min(100, percentage)),
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          className: cn("yunui-bar-fill h-full rounded-full transition-[width] duration-(--dur-slow) ease-(--ease-standard)", !color && "bg-primary"),
          style: { width: `${percentage > 0 ? Math.max(3, Math.min(100, percentage)) : 0}%`, backgroundColor: color }
        }
      ) })
    ] })
  ] });
}
var fmtTime = (s) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};
function AudioPlayer({ src, title, downloadName, autoPlay = false, labels, className }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  useEffect(() => {
    setPlaying(false);
    setCurrent(0);
    setDuration(0);
  }, [src]);
  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
    } else {
      el.pause();
    }
  };
  const seek = (e) => {
    const el = audioRef.current;
    if (!el) return;
    const t = Number(e.target.value);
    el.currentTime = t;
    setCurrent(t);
  };
  const pct = duration > 0 ? current / duration * 100 : 0;
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-2 rounded-xl border border-border bg-card p-3", className), children: [
    title && /* @__PURE__ */ jsx("div", { className: "truncate text-sm font-medium", children: title }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: toggle,
          "aria-label": playing ? labels?.pause ?? "Pause" : labels?.play ?? "Play",
          className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition-opacity hover:opacity-90",
          children: playing ? /* @__PURE__ */ jsx(Pause, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(Play, { className: "h-4 w-4 translate-x-px" })
        }
      ),
      /* @__PURE__ */ jsx(
        "input",
        {
          type: "range",
          min: 0,
          max: duration || 0,
          step: "any",
          value: current,
          onChange: seek,
          "aria-label": labels?.seek ?? "Seek",
          className: "h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-muted accent-[var(--color-accent)]",
          style: {
            background: `linear-gradient(to right, var(--color-accent) ${pct}%, var(--color-muted) ${pct}%)`
          }
        }
      ),
      /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: [
        fmtTime(current),
        " / ",
        fmtTime(duration)
      ] }),
      downloadName && /* @__PURE__ */ jsx(
        "a",
        {
          href: src,
          download: downloadName,
          "aria-label": labels?.download ?? "Download audio",
          className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
          children: /* @__PURE__ */ jsx(Download, { className: "h-4 w-4" })
        }
      )
    ] }),
    /* @__PURE__ */ jsx(
      "audio",
      {
        ref: audioRef,
        src,
        autoPlay,
        onPlay: () => setPlaying(true),
        onPause: () => setPlaying(false),
        onTimeUpdate: (e) => setCurrent(e.currentTarget.currentTime),
        onLoadedMetadata: (e) => setDuration(e.currentTarget.duration),
        onEnded: () => setPlaying(false),
        className: "hidden"
      }
    )
  ] });
}
var DEFAULT_LABELS = {
  starting: "Starting\u2026",
  processing: "Processing\u2026",
  failed: "Generation failed",
  expired: "Media expired",
  download: "Download",
  delete: "Delete",
  gridView: "Grid view",
  listView: "List view"
};
function isUrlExpired(url) {
  try {
    const expires = new URL(url).searchParams.get("Expires");
    if (expires) {
      const ts = parseInt(expires, 10);
      return Date.now() / 1e3 > ts - 60;
    }
  } catch {
    return true;
  }
  return false;
}
function MediaBody({
  item,
  labels
}) {
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const kind = item.kind ?? "image";
  const status = item.status ?? "completed";
  const isExpired = useMemo(() => {
    if (!item.url || item.url.startsWith("data:") || item.url.startsWith("blob:")) return false;
    return isUrlExpired(item.url);
  }, [item.url]);
  const isProcessing = status === "pending" || status === "processing";
  const showError = isExpired || loadFailed || status === "failed";
  if (isProcessing) {
    return /* @__PURE__ */ jsxs("div", { className: "flex h-full w-full flex-col items-center justify-center gap-2 bg-muted", children: [
      /* @__PURE__ */ jsx(Spinner, { size: "lg" }),
      /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: status === "pending" ? labels.starting : labels.processing }),
      item.progress !== void 0 && item.progress > 0 && /* @__PURE__ */ jsx("div", { className: "mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-muted-foreground/20", children: /* @__PURE__ */ jsx(
        "div",
        {
          className: "h-full bg-primary transition-[width] duration-(--dur-slow) ease-(--ease-standard)",
          style: { width: `${Math.min(item.progress, 95)}%` }
        }
      ) })
    ] });
  }
  if (showError) {
    return /* @__PURE__ */ jsxs("div", { className: "flex h-full w-full flex-col items-center justify-center gap-1 bg-muted px-3 text-center", children: [
      /* @__PURE__ */ jsx(AlertCircle, { size: 22, className: "text-error" }),
      /* @__PURE__ */ jsx("span", { className: "text-xs text-error", children: status === "failed" ? labels.failed : labels.expired }),
      item.error && /* @__PURE__ */ jsx("span", { className: "mt-0.5 max-w-[85%] truncate text-xs text-error", children: item.error })
    ] });
  }
  if (kind === "audio") {
    return /* @__PURE__ */ jsx("div", { className: "flex h-full w-full items-center bg-muted/40 px-3", children: /* @__PURE__ */ jsx(AudioPlayer, { src: item.url, className: "w-full" }) });
  }
  if (kind === "video") {
    return (
      // eslint-disable-next-line jsx-a11y/media-has-caption
      /* @__PURE__ */ jsx(
        "video",
        {
          src: item.url,
          controls: true,
          className: "h-full w-full bg-black object-contain",
          onLoadedData: () => setLoading(false),
          onError: () => {
            setLoading(false);
            setLoadFailed(true);
          }
        }
      )
    );
  }
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    loading && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 animate-pulse bg-muted" }),
    /* @__PURE__ */ jsx(
      "img",
      {
        src: item.url,
        alt: typeof item.prompt === "string" ? item.prompt : "",
        className: cn("h-full w-full object-cover", loading && "opacity-0"),
        onLoad: () => setLoading(false),
        onError: () => {
          setLoading(false);
          setLoadFailed(true);
        }
      }
    )
  ] });
}
function MediaCard({
  item,
  index,
  view,
  onDownload,
  onDelete,
  onPreview,
  labels
}) {
  const status = item.status ?? "completed";
  const kind = item.kind ?? "image";
  const isProcessing = status === "pending" || status === "processing";
  const isDone = status === "completed";
  const canPreview = Boolean(onPreview) && isDone && kind === "image";
  const modelShort = item.model?.split("/").pop();
  const caption = /* @__PURE__ */ jsxs("div", { className: cn(view === "list" ? "min-w-0 flex-1" : "p-3"), children: [
    item.prompt !== void 0 && /* @__PURE__ */ jsx("div", { className: "line-clamp-2 text-sm", children: item.prompt }),
    (modelShort || item.meta) && /* @__PURE__ */ jsxs("div", { className: "mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground", children: [
      modelShort && /* @__PURE__ */ jsx("span", { className: "truncate", children: modelShort }),
      modelShort && item.meta && /* @__PURE__ */ jsx("span", { className: "text-muted-foreground/40", children: "\u2022" }),
      item.meta
    ] })
  ] });
  const overlayBtn = "flex h-9 w-9 items-center justify-center rounded-full bg-card text-foreground shadow-md ring-1 ring-border backdrop-blur transition hover:scale-105 disabled:pointer-events-none disabled:opacity-40";
  const actions = (onDownload || onDelete) && (view === "grid" ? /* @__PURE__ */ jsxs("div", { className: "absolute inset-0 flex items-center justify-center gap-2.5 bg-foreground/0 opacity-0 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) group-hover:bg-foreground/30 group-hover:opacity-100", children: [
    onDownload && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: overlayBtn,
        disabled: !isDone,
        "aria-label": labels.download,
        onClick: (e) => {
          e.stopPropagation();
          onDownload(item);
        },
        children: /* @__PURE__ */ jsx(Download, { size: 18 })
      }
    ),
    onDelete && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: cn(overlayBtn, "text-error"),
        "aria-label": labels.delete,
        onClick: (e) => {
          e.stopPropagation();
          onDelete(item);
        },
        children: /* @__PURE__ */ jsx(Trash2, { size: 18 })
      }
    )
  ] }) : /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
    onDownload && /* @__PURE__ */ jsx(
      Button,
      {
        size: "icon",
        variant: "ghost",
        disabled: !isDone,
        "aria-label": labels.download,
        onClick: (e) => {
          e.stopPropagation();
          onDownload(item);
        },
        children: /* @__PURE__ */ jsx(Download, { size: 16 })
      }
    ),
    onDelete && /* @__PURE__ */ jsx(
      Button,
      {
        size: "icon",
        variant: "ghost",
        "aria-label": labels.delete,
        onClick: (e) => {
          e.stopPropagation();
          onDelete(item);
        },
        children: /* @__PURE__ */ jsx(Trash2, { size: 16, className: "text-error" })
      }
    )
  ] }));
  if (kind === "audio") {
    const showError = status === "failed";
    return /* @__PURE__ */ jsxs("div", { className: "card space-y-2.5 p-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          item.prompt !== void 0 && /* @__PURE__ */ jsx("div", { className: "line-clamp-2 text-sm", children: item.prompt }),
          (modelShort || item.meta) && /* @__PURE__ */ jsxs("div", { className: "mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground", children: [
            modelShort && /* @__PURE__ */ jsx("span", { className: "truncate", children: modelShort }),
            modelShort && item.meta && /* @__PURE__ */ jsx("span", { className: "text-muted-foreground/40", children: "\u2022" }),
            item.meta
          ] })
        ] }),
        (onDownload || onDelete) && /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center gap-1", children: [
          onDownload && /* @__PURE__ */ jsx(
            Button,
            {
              size: "icon",
              variant: "ghost",
              disabled: !isDone,
              "aria-label": labels.download,
              onClick: () => onDownload(item),
              children: /* @__PURE__ */ jsx(Download, { size: 16 })
            }
          ),
          onDelete && /* @__PURE__ */ jsx(
            Button,
            {
              size: "icon",
              variant: "ghost",
              "aria-label": labels.delete,
              onClick: () => onDelete(item),
              children: /* @__PURE__ */ jsx(Trash2, { size: 16, className: "text-error" })
            }
          )
        ] })
      ] }),
      isProcessing ? /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 py-2 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ jsx(Spinner, { size: "sm" }),
        " ",
        status === "pending" ? labels.starting : labels.processing
      ] }) : showError ? /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 py-2 text-xs text-error", children: [
        /* @__PURE__ */ jsx(AlertCircle, { size: 14 }),
        " ",
        labels.failed,
        item.error ? `: ${item.error}` : ""
      ] }) : /* @__PURE__ */ jsx(AudioPlayer, { src: item.url, className: "w-full" })
    ] });
  }
  if (view === "list") {
    return /* @__PURE__ */ jsxs("div", { className: "card flex items-center gap-3 p-3", children: [
      /* @__PURE__ */ jsx("div", { className: "relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted", children: /* @__PURE__ */ jsx(MediaBody, { item, labels }) }),
      caption,
      actions
    ] });
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "card group animate-enter overflow-hidden",
        canPreview && "cursor-pointer"
      ),
      style: { animationDelay: `${Math.min(index, 10) * 50}ms` },
      onClick: () => canPreview && onPreview?.(item),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "relative aspect-square", children: [
          /* @__PURE__ */ jsx(MediaBody, { item, labels }),
          !isProcessing && actions
        ] }),
        caption
      ]
    }
  );
}
function MediaGallery({
  items,
  viewMode,
  onViewModeChange,
  onDownload,
  onDelete,
  onPreview,
  title,
  empty,
  labels,
  className
}) {
  const [internalView, setInternalView] = useState("grid");
  const view = viewMode ?? internalView;
  const setView = onViewModeChange ?? setInternalView;
  const showToggle = Boolean(onViewModeChange) || items.length > 0;
  const l = { ...DEFAULT_LABELS, ...labels };
  const [lightbox, setLightbox] = useState(null);
  const handlePreview = (item) => {
    if (onPreview) onPreview(item);
    else setLightbox(item);
  };
  return /* @__PURE__ */ jsxs("div", { className, children: [
    /* @__PURE__ */ jsx(
      ImageLightbox,
      {
        src: lightbox?.url,
        alt: typeof lightbox?.prompt === "string" ? lightbox.prompt : "",
        isOpen: lightbox !== null,
        onClose: () => setLightbox(null)
      }
    ),
    (title || showToggle) && /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between gap-3", children: [
      title ? /* @__PURE__ */ jsx("h2", { className: "heading-md", children: title }) : /* @__PURE__ */ jsx("span", {}),
      showToggle && /* @__PURE__ */ jsxs("div", { className: "flex gap-1", children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: () => setView("grid"),
            "aria-label": l.gridView,
            "aria-pressed": view === "grid",
            className: cn(
              "rounded-lg p-2 transition-colors",
              view === "grid" ? "bg-muted" : "hover:bg-muted/50"
            ),
            children: /* @__PURE__ */ jsx(Grid, { size: 16 })
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: () => setView("list"),
            "aria-label": l.listView,
            "aria-pressed": view === "list",
            className: cn(
              "rounded-lg p-2 transition-colors",
              view === "list" ? "bg-muted" : "hover:bg-muted/50"
            ),
            children: /* @__PURE__ */ jsx(List, { size: 16 })
          }
        )
      ] })
    ] }),
    items.length === 0 ? empty ?? null : view === "grid" ? /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4", children: items.map((item, i) => /* @__PURE__ */ jsx(
      MediaCard,
      {
        item,
        index: i,
        view: "grid",
        onDownload,
        onDelete,
        onPreview: handlePreview,
        labels: l
      },
      item.id
    )) }) : /* @__PURE__ */ jsx("div", { className: "space-y-2", children: items.map((item, i) => /* @__PURE__ */ jsx(
      MediaCard,
      {
        item,
        index: i,
        view: "list",
        onDownload,
        onDelete,
        onPreview: handlePreview,
        labels: l
      },
      item.id
    )) })
  ] });
}
var TONES2 = {
  // Token-driven, matching Alert/Badge: the raw `blue/amber/red/green-500`
  // palette these used to carry is not the same colour as `--info`/`--warning`/
  // `--error`/`--success`, so a Banner and an Alert reading the same severity
  // rendered as two different hues and neither followed a brand theme.
  info: {
    bg: "bg-info-soft",
    border: "border-info-soft",
    text: "text-info",
    icon: "text-info",
    dismissHover: "hover:bg-info-soft",
    defaultIcon: /* @__PURE__ */ jsx(Info, { size: 16 })
  },
  warning: {
    bg: "bg-warning-soft",
    border: "border-warning-soft",
    text: "text-warning",
    icon: "text-warning",
    dismissHover: "hover:bg-warning-soft",
    defaultIcon: /* @__PURE__ */ jsx(AlertTriangle, { size: 16 })
  },
  critical: {
    bg: "bg-error-soft",
    border: "border-error-soft",
    text: "text-error",
    icon: "text-error",
    dismissHover: "hover:bg-error-soft",
    defaultIcon: /* @__PURE__ */ jsx(AlertCircle, { size: 16 })
  },
  success: {
    bg: "bg-success-soft",
    border: "border-success-soft",
    text: "text-success",
    icon: "text-success",
    dismissHover: "hover:bg-success-soft",
    defaultIcon: /* @__PURE__ */ jsx(CheckCircle2, { size: 16 })
  },
  neutral: {
    bg: "bg-muted/40",
    border: "border-border",
    text: "text-foreground",
    icon: "text-muted-foreground",
    dismissHover: "hover:bg-muted",
    defaultIcon: /* @__PURE__ */ jsx(Info, { size: 16 })
  }
};
function Banner({
  tone = "info",
  icon,
  title,
  description,
  meta,
  actions,
  dismissible,
  onDismiss,
  dismissLabel,
  role,
  className
}) {
  const t = TONES2[tone];
  const resolvedIcon = icon === void 0 ? t.defaultIcon : icon;
  return /* @__PURE__ */ jsx("div", { role, className: cn("card", t.bg, t.border, className), children: /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5", children: [
    resolvedIcon != null && /* @__PURE__ */ jsx("span", { className: cn("shrink-0", t.icon), "aria-hidden": "true", children: resolvedIcon }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-[10rem] flex-1", children: [
      /* @__PURE__ */ jsx("span", { className: cn("text-sm font-medium", t.text), children: title }),
      description && /* @__PURE__ */ jsx("span", { className: cn("text-sm ml-2 hidden sm:inline opacity-70", t.text), children: description })
    ] }),
    meta != null && /* @__PURE__ */ jsx("span", { className: "text-[10px] text-muted-foreground shrink-0", children: meta }),
    actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-2 max-sm:w-full sm:shrink-0", children: actions }),
    dismissible && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: onDismiss,
        "aria-label": dismissLabel,
        className: cn("p-1 rounded-lg transition-colors shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring", t.dismissHover),
        children: /* @__PURE__ */ jsx(X, { size: 14, className: "text-muted-foreground/70" })
      }
    )
  ] }) });
}
function NotificationBell({ count = 0, max = 99, label, icon, onClick, className }) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick,
      "aria-label": label,
      className: cn(
        "relative flex items-center justify-center rounded-lg px-2 py-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      ),
      children: [
        icon ?? /* @__PURE__ */ jsx(Bell, { size: 18 }),
        count > 0 && /* @__PURE__ */ jsx("span", { className: "absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-(--error) text-[10px] font-bold text-pure-white px-1", children: count > max ? `${max}+` : count })
      ]
    }
  );
}
function NotificationItem({
  icon,
  iconClassName,
  title,
  body,
  time,
  unread,
  href,
  onSelect,
  dismissible,
  onDismiss,
  dismissLabel,
  className
}) {
  const { Link } = useYunUI();
  const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
    icon != null && /* @__PURE__ */ jsx("div", { className: cn("shrink-0 rounded-lg p-1.5", iconClassName ?? "bg-tile"), children: icon }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsx("p", { className: cn("text-sm leading-snug truncate", unread ? "font-medium" : "text-muted-foreground"), children: title }),
      body && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground mt-0.5 line-clamp-1", children: body })
    ] }),
    time != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 self-center text-[10px] text-muted-foreground", children: time })
  ] });
  const rowClass = cn("flex items-center gap-2.5 px-3 py-2.5", dismissible ? "pr-9" : "pr-3");
  return /* @__PURE__ */ jsxs("div", { className: cn("group/notif relative rounded-xl hover:bg-foreground/5 transition-colors", className), children: [
    href ? /* @__PURE__ */ jsx(Link, { href, onClick: onSelect, className: rowClass, children: inner }) : /* @__PURE__ */ jsx("button", { type: "button", onClick: onSelect, className: cn(rowClass, "w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset rounded-xl"), children: inner }),
    dismissible && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        "aria-label": dismissLabel,
        onClick: (e) => {
          e.stopPropagation();
          e.preventDefault();
          onDismiss?.();
        },
        className: "absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-lg opacity-0 group-hover/notif:opacity-100 group-focus-within/notif:opacity-100 hover:bg-muted transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring",
        children: /* @__PURE__ */ jsx(Trash2, { size: 12, className: "text-muted-foreground/40 hover:text-error" })
      }
    )
  ] });
}
function NotificationPanel({
  title,
  unreadCount = 0,
  loading,
  empty,
  labels,
  unreadLabel,
  loadingLabel,
  emptyLabel,
  footer,
  children,
  className
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "w-80 sm:w-[400px] rounded-2xl border border-border bg-popover shadow-lg shadow-black/5",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between px-4 py-3", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold", children: title }),
          unreadCount > 0 && /* @__PURE__ */ jsxs("span", { className: "text-[10px] font-medium text-primary", children: [
            unreadCount,
            labels?.unread ?? unreadLabel ? /* @__PURE__ */ jsxs(Fragment, { children: [
              " ",
              labels?.unread ?? unreadLabel
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "max-h-[400px] overflow-y-auto px-2 pb-2 flex flex-col gap-1", children: loading ? /* @__PURE__ */ jsx("div", { className: "p-4 text-center text-sm text-muted-foreground", children: labels?.loading ?? loadingLabel }) : empty ? /* @__PURE__ */ jsxs("div", { className: "p-6 text-center", children: [
          /* @__PURE__ */ jsx(Bell, { size: 24, className: "mx-auto mb-2 text-muted-foreground/40" }),
          /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: labels?.empty ?? emptyLabel })
        ] }) : children }),
        footer && /* @__PURE__ */ jsx("div", { className: "text-center text-xs text-muted-foreground hover:text-foreground transition-colors [&>a]:block [&>a]:py-2.5", children: footer })
      ]
    }
  );
}
function SettingRow({ title, description, control, stack = true, divider = true, className }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-stack": stack ? "sm" : "never",
      className: cn(
        "flex gap-4",
        divider ? "py-3 border-b border-border last:border-0" : "py-3.5",
        stack ? "flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4" : "items-center justify-between",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("div", { className: "text-sm font-medium", children: title }),
          description && /* @__PURE__ */ jsx("div", { className: "text-xs text-(--text-tertiary) mt-0.5 leading-relaxed whitespace-normal wrap-break-word", children: description })
        ] }),
        control != null && /* @__PURE__ */ jsx("div", { className: cn(stack ? "min-w-0 sm:shrink-0" : "shrink-0"), children: control })
      ]
    }
  );
}
function SettingsGroup({ title, footer, action, children, className }) {
  return /* @__PURE__ */ jsxs("section", { className: cn("flex flex-col gap-2", className), children: [
    (title != null || action != null) && /* @__PURE__ */ jsxs("div", { className: "flex min-h-6 items-end justify-between gap-3 px-1", children: [
      title != null && /* @__PURE__ */ jsx("h3", { className: "text-xs font-medium text-muted-foreground", children: title }),
      action
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex-1 rounded-2xl border border-border bg-muted/30 px-4", children }),
    footer != null && /* @__PURE__ */ jsx("p", { className: "px-1 text-xs leading-relaxed text-(--text-tertiary)", children: footer })
  ] });
}
function SettingsShell({
  header,
  groups,
  value,
  onValueChange,
  children,
  navigationLabel = "Settings",
  className,
  sidebarClassName,
  contentClassName
}) {
  const items = groups.flatMap((group) => group.items);
  const activeItem = items.find((item) => item.key === value);
  const ActiveIcon = activeItem?.icon;
  return /* @__PURE__ */ jsxs("div", { className: cn("flex h-full min-h-0", className), children: [
    /* @__PURE__ */ jsxs(
      "aside",
      {
        className: cn(
          "hidden w-56 shrink-0 flex-col border-r border-border bg-muted/15 sm:flex",
          sidebarClassName
        ),
        children: [
          /* @__PURE__ */ jsx("div", { className: "shrink-0 px-6 pb-4 pt-6", children: header }),
          /* @__PURE__ */ jsx(
            "nav",
            {
              "aria-label": navigationLabel,
              className: "min-h-0 flex-1 overflow-y-auto px-3 pb-5",
              children: groups.map((group, groupIndex) => /* @__PURE__ */ jsxs(
                "section",
                {
                  "aria-label": typeof group.label === "string" ? group.label : void 0,
                  className: cn(groupIndex > 0 && "mt-4 border-t border-border/70 pt-4"),
                  children: [
                    group.label ? /* @__PURE__ */ jsx("div", { className: "px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground", children: group.label }) : null,
                    /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-1", children: group.items.map((item) => {
                      const Icon = item.icon;
                      const active = item.key === value;
                      return /* @__PURE__ */ jsxs(
                        "button",
                        {
                          type: "button",
                          className: cn(
                            "nav-item w-full text-left",
                            active && "active"
                          ),
                          "aria-current": active ? "page" : void 0,
                          onClick: () => onValueChange(item.key),
                          children: [
                            /* @__PURE__ */ jsx(NavStateIndicator, { active }),
                            Icon ? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, size: 18, strokeWidth: 1.75, className: "shrink-0" }) : null,
                            /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-left", children: item.label })
                          ]
                        },
                        item.key
                      );
                    }) })
                  ]
                },
                group.key
              ))
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-col", children: [
      /* @__PURE__ */ jsxs("div", { className: "shrink-0 border-b border-border px-4 pb-3 pt-4 sm:hidden", children: [
        /* @__PURE__ */ jsx("div", { className: "mb-3", children: header }),
        /* @__PURE__ */ jsxs(Select, { value, onValueChange, children: [
          /* @__PURE__ */ jsx(SelectTrigger, { "aria-label": navigationLabel, className: "h-10 bg-background", children: /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
            ActiveIcon ? /* @__PURE__ */ jsx(ActiveIcon, { "aria-hidden": true, size: 16, strokeWidth: 1.75, className: "shrink-0 text-muted-foreground" }) : null,
            /* @__PURE__ */ jsx(SelectValue, {})
          ] }) }),
          /* @__PURE__ */ jsx(SelectContent, { className: "bg-popover backdrop-blur-none", children: groups.map((group) => /* @__PURE__ */ jsxs("div", { children: [
            group.label ? /* @__PURE__ */ jsx("div", { className: "px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground", children: group.label }) : null,
            group.items.map((item) => /* @__PURE__ */ jsx(SelectItem, { value: item.key, children: item.label }, item.key))
          ] }, group.key)) })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: cn("min-h-0 flex-1 overflow-hidden", contentClassName), children })
    ] })
  ] });
}
function LinkRow({ icon, title, description, href, external, className }) {
  const { Link } = useYunUI();
  const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
    icon != null && /* @__PURE__ */ jsx("span", { className: "text-(--text-tertiary) shrink-0", children: icon }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsx("div", { className: "text-sm font-medium truncate", children: title }),
      description && /* @__PURE__ */ jsx("div", { className: "text-xs text-(--text-tertiary) truncate", children: description })
    ] }),
    /* @__PURE__ */ jsx(ChevronRight, { size: 16, className: "text-(--text-muted) shrink-0" })
  ] });
  const cls = cn(
    "flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-(--bg-elevated) transition-colors",
    className
  );
  if (external) {
    return /* @__PURE__ */ jsx("a", { href, target: "_blank", rel: "noopener noreferrer", className: cls, children: inner });
  }
  return /* @__PURE__ */ jsx(Link, { href, className: cls, children: inner });
}
function ConnectedAccountRow({
  icon,
  badge,
  avatarUrl,
  name,
  subname,
  detail,
  time,
  onUnlink,
  unlinking,
  unlinkLabel,
  className
}) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-3 p-3 rounded-xl bg-(--bg-elevated) border border-border", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "relative shrink-0", children: [
      avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        /* @__PURE__ */ jsx("img", { src: avatarUrl, alt: "", className: "w-9 h-9 rounded-full object-cover ring-2 ring-border" })
      ) : /* @__PURE__ */ jsx("div", { className: "w-9 h-9 rounded-xl bg-tile flex items-center justify-center [&>svg]:size-[18px]", children: icon }),
      badge != null && /* @__PURE__ */ jsx("div", { className: "absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-md bg-(--bg-elevated) border border-border flex items-center justify-center [&>svg]:size-3", children: badge })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsx("span", { className: "text-sm font-medium capitalize", children: name }),
        subname != null && /* @__PURE__ */ jsxs("span", { className: "text-xs text-(--text-secondary) truncate", children: [
          "\xB7 ",
          subname
        ] })
      ] }),
      detail != null && /* @__PURE__ */ jsx("div", { className: "line-clamp-2 text-xs text-(--text-tertiary)", children: detail }),
      time != null && /* @__PURE__ */ jsxs("div", { className: "text-[10px] text-(--text-tertiary) flex items-center gap-1 mt-0.5", children: [
        /* @__PURE__ */ jsx(Clock, { size: 8 }),
        time
      ] })
    ] }),
    onUnlink && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: onUnlink,
        disabled: unlinking,
        title: unlinkLabel,
        "aria-label": unlinkLabel,
        className: "p-1.5 hover:bg-error-soft rounded text-(--text-tertiary) hover:text-error transition-colors shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        children: unlinking ? /* @__PURE__ */ jsx(Loader2, { size: 14, className: "animate-spin" }) : /* @__PURE__ */ jsx(X, { size: 14 })
      }
    )
  ] });
}
function AvatarUploader({
  src,
  fallback,
  size = 48,
  uploading,
  onSelectFile,
  label,
  className
}) {
  const inputRef = useRef(null);
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: () => inputRef.current?.click(),
      "aria-label": label,
      className: cn("relative group cursor-pointer shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring", className),
      style: { width: size, height: size },
      children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            ref: inputRef,
            type: "file",
            accept: "image/*",
            className: "hidden",
            onChange: (e) => {
              const file = e.target.files?.[0];
              if (file) onSelectFile?.(file);
              e.target.value = "";
            }
          }
        ),
        src ? (
          // eslint-disable-next-line @next/next/no-img-element
          /* @__PURE__ */ jsx("img", { src, alt: "", className: "w-full h-full rounded-full object-cover ring-2 ring-border group-hover:ring-primary transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)" })
        ) : /* @__PURE__ */ jsx("div", { className: "w-full h-full rounded-full bg-linear-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground font-semibold ring-2 ring-border group-hover:ring-primary transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)", style: { fontSize: size * 0.36 }, children: fallback }),
        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 rounded-full bg-black/50 sm:opacity-0 sm:group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex items-center justify-center", children: uploading ? /* @__PURE__ */ jsx(Loader2, { size: Math.round(size / 3), className: "text-pure-white animate-spin" }) : /* @__PURE__ */ jsx(Camera, { size: Math.round(size / 3), className: "text-pure-white" }) })
      ]
    }
  );
}
function Eyebrow({ icon, children, className, ...props }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "inline-flex items-center gap-2 rounded-full border border-(--accent-muted) bg-(--accent-subtle) px-3 py-1",
        className
      ),
      ...props,
      children: [
        icon,
        /* @__PURE__ */ jsx("span", { className: "text-xs font-medium", children })
      ]
    }
  );
}
function SectionHeading({
  badge,
  icon,
  title,
  subtitle,
  align = "center",
  animate = true,
  className,
  ...props
}) {
  const enter = animate ? "animate-enter" : void 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn("mb-16", align === "center" ? "text-center" : "text-left", className),
      ...props,
      children: [
        badge != null && /* @__PURE__ */ jsx(Eyebrow, { icon, className: cn("mb-4", enter), children: badge }),
        /* @__PURE__ */ jsx(
          "h2",
          {
            className: cn("heading-xl mb-4 text-balance", enter),
            style: animate ? { animationDelay: "100ms" } : void 0,
            children: title
          }
        ),
        subtitle != null && /* @__PURE__ */ jsx(
          "p",
          {
            className: cn(
              "text-body text-lg text-pretty",
              align === "center" && "mx-auto max-w-2xl",
              enter
            ),
            style: animate ? { animationDelay: "200ms" } : void 0,
            children: subtitle
          }
        )
      ]
    }
  );
}
function FeatureCard({
  icon,
  title,
  description,
  delay,
  children,
  className,
  style,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "group relative h-full overflow-hidden rounded-2xl border border-border bg-card/50 p-8 shadow-sm backdrop-blur-xl",
        "transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) hover:-translate-y-1 hover:shadow-xl",
        delay != null && "animate-enter",
        className
      ),
      style: delay != null ? { animationDelay: `${delay}ms`, ...style } : style,
      ...props,
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            className: "pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-foreground/15 to-transparent"
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            className: "pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-foreground/5 blur-3xl opacity-0 transition-opacity duration-(--dur-slow) group-hover:opacity-100"
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "relative", children: [
          icon && /* @__PURE__ */ jsx("div", { className: "feature-icon mb-5 transition-transform duration-(--dur-base) group-hover:scale-105", children: icon }),
          /* @__PURE__ */ jsx("h3", { className: "heading-md mb-3", children: title }),
          description != null && /* @__PURE__ */ jsx("p", { className: "text-body leading-relaxed", children: description }),
          children
        ] })
      ]
    }
  );
}
function MembershipCard({
  brand,
  badge,
  watermark,
  label,
  status,
  stats = [],
  chip = true,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "group relative w-full max-w-md mx-auto lg:mx-0 aspect-[1.586/1] min-h-56 rounded-[20px]",
        "bg-foreground/80 backdrop-blur-2xl border border-background/15 text-background",
        "shadow-2xl overflow-hidden select-none animate-enter",
        "transition-transform duration-(--dur-slow) hover:-translate-y-1",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx("div", { className: "absolute -top-1/3 -left-1/4 w-2/3 h-2/3 rounded-full bg-background/15 blur-3xl" }),
        /* @__PURE__ */ jsx("div", { className: "absolute -bottom-1/3 -right-1/4 w-1/2 h-2/3 rounded-full bg-background/8 blur-3xl" }),
        watermark != null && /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "absolute -right-8 -bottom-9 opacity-[0.06]", children: watermark }),
        /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute top-0 -left-1/3 h-full w-1/3 -skew-x-12 bg-background/15 blur-xl translate-x-[-200%] group-hover:translate-x-[450%] transition-transform duration-[900ms] ease-out" }),
        /* @__PURE__ */ jsxs("div", { className: "relative h-full flex flex-col justify-between p-6 sm:p-7", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
            brand != null && /* @__PURE__ */ jsx("span", { className: "text-sm font-semibold tracking-tight", children: brand }),
            badge != null && /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background/15 text-[11px] font-medium", children: [
              badge.icon,
              badge.label
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-end justify-between gap-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              label != null && /* @__PURE__ */ jsx("div", { className: "text-[10px] uppercase tracking-[0.22em] opacity-50 mb-1.5", children: label }),
              status != null && /* @__PURE__ */ jsx("div", { className: "text-lg font-medium leading-tight", children: status })
            ] }),
            chip && /* @__PURE__ */ jsx("div", { className: "hidden sm:block w-9 h-7 rounded-md bg-background/15 border border-background/10 shrink-0" })
          ] }),
          stats.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex items-end gap-6", children: stats.map((stat, i) => /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-base font-semibold tabular-nums leading-none", children: stat.value }),
            /* @__PURE__ */ jsx("div", { className: "text-[11px] opacity-50 mt-1", children: stat.label })
          ] }, i)) })
        ] })
      ]
    }
  );
}
function CTASection({
  title,
  body,
  actions,
  eyebrow,
  animate = true,
  className,
  ...props
}) {
  const enter = animate ? "animate-enter" : void 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        // `isolate` is load-bearing: the radial wash below is `-z-10`, and `relative`
        // alone is NOT a stacking context — without this the wash escapes to the
        // root and disappears the moment a consumer nests this in an opaque box.
        "relative isolate overflow-hidden rounded-3xl border border-border p-12 text-center md:p-16",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            className: "absolute inset-0 -z-10",
            style: {
              background: "radial-gradient(70% 120% at 50% 0%, var(--accent-subtle), transparent 70%)"
            }
          }
        ),
        eyebrow != null && /* @__PURE__ */ jsx("div", { className: cn("mb-4", enter), children: eyebrow }),
        /* @__PURE__ */ jsx("h2", { className: cn("heading-xl mb-4 text-balance", enter), children: title }),
        body != null && /* @__PURE__ */ jsx(
          "p",
          {
            className: cn("text-body mx-auto mb-8 max-w-xl text-lg text-pretty", enter),
            style: animate ? { animationDelay: "100ms" } : void 0,
            children: body
          }
        ),
        actions != null && /* @__PURE__ */ jsx(
          "div",
          {
            className: cn("flex flex-wrap items-center justify-center gap-3", enter),
            style: animate ? { animationDelay: "200ms" } : void 0,
            children: actions
          }
        )
      ]
    }
  );
}
function PullQuote({
  children,
  cite,
  showIcon = true,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs("figure", { className: cn("mx-auto max-w-4xl text-center", className), ...props, children: [
    showIcon && /* @__PURE__ */ jsx(Quote, { "aria-hidden": true, className: "mx-auto mb-6 h-8 w-8 text-muted-foreground/30" }),
    /* @__PURE__ */ jsx("blockquote", { className: "bg-linear-to-r from-foreground to-muted-foreground/70 bg-clip-text text-2xl leading-snug font-semibold tracking-tight text-balance text-transparent md:text-3xl", children }),
    cite != null && /* @__PURE__ */ jsx("figcaption", { className: "text-caption mt-6", children: cite })
  ] });
}
function MarketingHero({
  badge,
  title,
  subtitle,
  actions,
  facts,
  scrollToId,
  scrollLabel = "Scroll down",
  fullHeight = true,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: cn(
        // `isolate` is load-bearing: the radial wash below is `-z-10`, and `relative`
        // alone is NOT a stacking context, so the wash would escape to the root
        // and vanish behind any opaque ancestor a consumer wraps this in.
        "relative isolate flex flex-col items-center justify-center px-6 pt-32 pb-28",
        fullHeight && "min-h-dvh",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            className: "absolute inset-0 -z-10",
            style: {
              background: "radial-gradient(60% 50% at 50% 30%, var(--accent-subtle), transparent 70%)"
            }
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "relative z-10 mx-auto w-full max-w-6xl text-center", children: [
          badge != null && /* @__PURE__ */ jsx("div", { className: "mb-8 animate-enter", children: badge }),
          /* @__PURE__ */ jsx(
            "h1",
            {
              className: "mb-6 animate-enter text-4xl font-bold tracking-tight text-balance sm:text-5xl md:text-6xl lg:text-7xl",
              style: { animationDelay: "100ms" },
              children: title
            }
          ),
          subtitle != null && /* @__PURE__ */ jsx(
            "p",
            {
              className: "mx-auto mb-10 max-w-2xl animate-enter text-lg leading-relaxed text-pretty text-muted-foreground md:text-xl",
              style: { animationDelay: "300ms" },
              children: subtitle
            }
          ),
          actions != null && /* @__PURE__ */ jsx(
            "div",
            {
              className: "flex animate-enter flex-col items-center justify-center gap-4 sm:flex-row",
              style: { animationDelay: "400ms" },
              children: actions
            }
          ),
          facts && facts.length > 0 && /* @__PURE__ */ jsx(
            "div",
            {
              className: "mt-8 flex animate-enter flex-wrap items-center justify-center gap-2",
              style: { animationDelay: "500ms" },
              children: facts.map((fact, i) => /* @__PURE__ */ jsx(
                "span",
                {
                  className: "rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm",
                  children: fact
                },
                i
              ))
            }
          )
        ] }),
        scrollToId && /* @__PURE__ */ jsx(
          "a",
          {
            href: `#${scrollToId}`,
            "aria-label": scrollLabel,
            className: "absolute bottom-8 left-1/2 z-10 -translate-x-1/2 animate-bounce text-muted-foreground/60 transition-colors hover:text-foreground",
            children: /* @__PURE__ */ jsx(ChevronDown, { className: "h-5 w-5" })
          }
        )
      ]
    }
  );
}
function HeroAccent({ children }) {
  return /* @__PURE__ */ jsx("span", { className: "bg-linear-to-r from-foreground via-foreground to-muted-foreground/70 bg-clip-text text-transparent", children });
}
function ProseArticle({ children, prose = true, className, ...props }) {
  return /* @__PURE__ */ jsx("article", { className: cn("mx-auto max-w-3xl px-6 py-16", className), ...props, children: prose ? /* @__PURE__ */ jsx("div", { className: "prose prose-neutral dark:prose-invert max-w-none", children }) : children });
}
function BackLink({ href, children, className }) {
  const { Link } = useYunUI();
  return /* @__PURE__ */ jsxs(
    Link,
    {
      href,
      className: cn(
        "mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground",
        className
      ),
      children: [
        /* @__PURE__ */ jsx(ChevronLeft, { size: 16, "aria-hidden": true }),
        children
      ]
    }
  );
}
function AuthShell({
  brand,
  homeHref,
  title,
  subtitle,
  error,
  icon,
  children,
  footer,
  centered = false,
  width = "sm",
  className,
  cardClassName,
  ...props
}) {
  const { Link } = useYunUI();
  const brandRowClass = "flex items-center justify-center gap-2.5 mb-8";
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn(
        "min-h-dvh bg-background flex items-center justify-center px-6",
        className
      ),
      ...props,
      children: /* @__PURE__ */ jsxs("div", { className: cn("w-full", width === "sm" ? "max-w-sm" : "max-w-md"), children: [
        brand != null && (homeHref ? /* @__PURE__ */ jsx(Link, { href: homeHref, className: brandRowClass, children: brand }) : /* @__PURE__ */ jsx("div", { className: brandRowClass, children: brand })),
        /* @__PURE__ */ jsxs(
          "div",
          {
            className: cn(
              "p-6 bg-card border border-border rounded-xl",
              centered && "text-center",
              cardClassName
            ),
            children: [
              icon != null && /* @__PURE__ */ jsx("div", { className: "flex justify-center mb-4", children: icon }),
              title != null && /* @__PURE__ */ jsx(
                "h1",
                {
                  className: cn(
                    "text-xl font-semibold text-center",
                    subtitle != null ? "mb-2" : "mb-6"
                  ),
                  children: title
                }
              ),
              subtitle != null && /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-sm text-center mb-6", children: subtitle }),
              error ? /* @__PURE__ */ jsx("div", { className: "mb-4 p-3 bg-error-soft text-error text-sm rounded-lg border border-error-soft", children: error }) : null,
              children
            ]
          }
        ),
        footer != null && /* @__PURE__ */ jsx("div", { className: "mt-6 text-center text-sm text-muted-foreground", children: footer })
      ] })
    }
  );
}
function TableState({
  children,
  loading = false,
  surface = "plain",
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "flex items-center justify-center gap-2 p-8 text-center text-sm text-muted-foreground",
        surface === "card" && "card",
        className
      ),
      ...props,
      children: [
        loading && /* @__PURE__ */ jsx(Loader2, { "aria-hidden": true, className: "h-4 w-4 animate-spin" }),
        children
      ]
    }
  );
}
function StatGrid({ children, columns = 4, className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn(
        "grid grid-cols-2 gap-4",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-3",
        columns === 4 && "sm:grid-cols-4",
        className
      ),
      ...props,
      children
    }
  );
}
function DashboardPage({
  children,
  width = "7xl",
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn(
        "mx-auto space-y-6",
        width === "5xl" && "max-w-5xl",
        width === "6xl" && "max-w-6xl",
        width === "7xl" && "max-w-7xl",
        className
      ),
      ...props,
      children
    }
  );
}
function SectionRow({ title, action, className, ...props }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("mb-4 flex items-center justify-between gap-3", className), ...props, children: [
    /* @__PURE__ */ jsx("h2", { className: "yunui-section-title text-sm font-semibold text-foreground", children: title }),
    action
  ] });
}
function SectionNav({ items, offset = 112, label = "Sections", className }) {
  const [active, setActive] = useState(items[0]?.id ?? null);
  useEffect(() => {
    if (items.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      {
        // Shrink the viewport to a band just under the header: without it a
        // section counts as visible while it is still behind the navbar.
        rootMargin: `-${offset}px 0px -55% 0px`,
        threshold: 0
      }
    );
    for (const item of items) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [items, offset]);
  if (items.length === 0) return null;
  return /* @__PURE__ */ jsx("nav", { "aria-label": label, className, children: /* @__PURE__ */ jsx("ul", { className: "space-y-0.5", children: items.map((item) => {
    const isActive = item.id === active;
    return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
      "a",
      {
        href: `#${item.id}`,
        "aria-current": isActive ? "true" : void 0,
        className: cn(
          "group flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors",
          isActive ? "bg-foreground/5 font-medium text-foreground" : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
        ),
        children: [
          /* @__PURE__ */ jsx("span", { className: "truncate", children: item.label }),
          item.count !== void 0 && /* @__PURE__ */ jsx(
            "span",
            {
              className: cn(
                "shrink-0 text-xs tabular-nums",
                isActive ? "text-foreground" : "text-muted-foreground"
              ),
              children: item.count
            }
          )
        ]
      }
    ) }, item.id);
  }) }) });
}
var DEFAULT_WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
function parts(date) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
}
function pad(n) {
  return String(n).padStart(2, "0");
}
function monthShape(year, month) {
  return {
    days: new Date(Date.UTC(year, month, 0)).getUTCDate(),
    firstDay: new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
  };
}
function ArchiveCalendar({
  dates,
  href,
  maxMonths = 24,
  weekdays = DEFAULT_WEEKDAYS,
  formatMonth = (year, month) => `${year}-${String(month).padStart(2, "0")}`,
  formatCount,
  formatDayLabel = (date) => date,
  className = ""
}) {
  const { Link } = useYunUI();
  const have = new Set(dates);
  const sorted = [...dates].sort();
  const newest = parts(sorted.at(-1) ?? "");
  const oldest = parts(sorted[0] ?? "");
  if (!newest || !oldest) return null;
  const span = (newest.y - oldest.y) * 12 + (newest.m - oldest.m) + 1;
  const grid = [];
  for (let back = 0; back < Math.min(span, maxMonths); back++) {
    const month = newest.m - back;
    grid.push({
      year: newest.y + Math.floor((month - 1) / 12),
      month: ((month - 1) % 12 + 12) % 12 + 1
    });
  }
  return /* @__PURE__ */ jsx("div", { className: `grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${className}`, children: grid.map(({ year, month }) => {
    const { days, firstDay } = monthShape(year, month);
    const cells = [
      ...Array.from({ length: firstDay }, () => null),
      ...Array.from({ length: days }, (_, i) => i + 1)
    ];
    const filled = cells.filter(
      (day) => day && have.has(`${year}-${pad(month)}-${pad(day)}`)
    ).length;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-baseline justify-between", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold tracking-tight tabular-nums", children: formatMonth(year, month) }),
        formatCount && /* @__PURE__ */ jsx("span", { className: "text-caption tabular-nums", children: formatCount(filled) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-7 gap-1", role: "presentation", children: [
        weekdays.map((label, i) => /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            className: "text-caption grid h-6 place-items-center text-[0.6875rem]",
            children: label
          },
          `${label}-${i}`
        )),
        cells.map((day, i) => {
          if (!day) return /* @__PURE__ */ jsx("div", { "aria-hidden": true }, `pad-${i}`);
          const date = `${year}-${pad(month)}-${pad(day)}`;
          if (!have.has(date)) {
            return /* @__PURE__ */ jsx(
              "div",
              {
                className: "text-muted-foreground grid h-8 place-items-center text-xs tabular-nums",
                children: day
              },
              date
            );
          }
          return /* @__PURE__ */ jsx(
            Link,
            {
              href: href(date),
              className: "border-border hover:border-(--accent) hover:text-(--accent) grid h-8 place-items-center rounded-md border text-xs font-medium tabular-nums transition-colors",
              "aria-label": formatDayLabel(date),
              children: day
            },
            date
          );
        })
      ] })
    ] }, `${year}-${month}`);
  }) });
}
var toneColor = {
  neutral: "var(--text-secondary)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--error)",
  info: "var(--info)"
};
function StatusPill({
  label,
  value,
  valueMinCh,
  tone = "neutral",
  dot = true,
  icon,
  help,
  flat = false,
  asChild = false,
  className,
  children,
  ...rest
}) {
  const color = toneColor[tone];
  const rootClass = cn(
    "inline-flex items-center gap-1.5 whitespace-nowrap leading-none",
    flat ? "text-xs" : "rounded-full border border-border bg-(--bg-elevated) px-2.5 py-1 text-[11px] yunui-fine-print",
    className
  );
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    icon != null ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "inline-flex shrink-0 items-center [&>svg]:size-[11px]", style: { color }, children: icon }) : dot ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 shrink-0 rounded-full", style: { backgroundColor: color } }) : null,
    /* @__PURE__ */ jsx("span", { style: { color: tone === "neutral" ? "var(--text-secondary)" : color }, children: label }),
    value != null && /* @__PURE__ */ jsx(
      "span",
      {
        className: cn(flat ? "tabular-nums" : "font-mono font-medium tabular-nums", valueMinCh != null && "inline-block text-left"),
        style: { color: tone === "neutral" ? flat ? "var(--text-secondary)" : "var(--text-primary)" : color, minWidth: valueMinCh != null ? `${valueMinCh}ch` : void 0 },
        children: value
      }
    ),
    help != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: help })
  ] });
  const child = asChild && isValidElement(children) ? children : null;
  const pill = child ? cloneElement(child, {
    ...rest,
    "data-tone": tone,
    "data-flat": flat ? "" : void 0,
    className: cn(rootClass, child.props.className),
    children: content
  }) : /* @__PURE__ */ jsx("li", { ...rest, "data-tone": tone, "data-flat": flat ? "" : void 0, className: rootClass, children: content });
  if (help == null) return pill;
  return /* @__PURE__ */ jsxs(Tooltip, { children: [
    /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: pill }),
    /* @__PURE__ */ jsx(TooltipContent, { className: "max-w-xs whitespace-normal", children: help })
  ] });
}
function StatusPillBar({ ariaLabel, live = false, children, className }) {
  const items = Array.isArray(children) ? children.flat(Infinity).filter(Boolean) : children;
  if (items == null || items === false || Array.isArray(items) && items.length === 0) return null;
  return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 300, children: /* @__PURE__ */ jsx(
    "ul",
    {
      "aria-label": ariaLabel,
      role: live ? "status" : void 0,
      className: cn("m-0 flex list-none flex-wrap items-center gap-2 px-6 pb-3 pt-1", className),
      children
    }
  ) });
}
var PHONE_MAX = 639;
var GAP = 8;
var MARGIN = 12;
var DISMISS_PX = 64;
function measure(anchor, width) {
  if (!anchor || typeof window === "undefined") return null;
  const rect = anchor.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const phone = vw <= PHONE_MAX;
  const cardWidth = phone ? vw - MARGIN * 2 : Math.min(width, vw - MARGIN * 2);
  const left = phone ? MARGIN : Math.min(Math.max(MARGIN, rect.left), vw - cardWidth - MARGIN);
  const bottom = Math.max(MARGIN, vh - rect.top + GAP);
  const maxHeight = Math.max(160, Math.min(vh * 0.7, vh - bottom - MARGIN));
  const originX = Math.min(Math.max(rect.left + rect.width / 2 - left, 0), cardWidth);
  return { phone, left, width: phone ? null : cardWidth, bottom, maxHeight, originX };
}
function StatusIsland({ open, onClose, anchorRef, label, width = 360, children, className }) {
  const [mounted, setMounted] = useState(false);
  const [present, setPresent] = useState(open);
  const [shown, setShown] = useState(false);
  const [place, setPlace] = useState(null);
  const [drag, setDrag] = useState(0);
  const panelRef = useRef(null);
  const dragRef = useRef(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => setPlace(measure(anchorRef.current, width));
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, anchorRef, width]);
  useEffect(() => {
    if (open) {
      setPresent(true);
      const id2 = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id2);
    }
    setShown(false);
    setDrag(0);
    const id = window.setTimeout(() => setPresent(false), 150);
    return () => window.clearTimeout(id);
  }, [open]);
  useEffect(() => {
    if (wasOpen.current && !open) anchorRef.current?.focus?.();
    wasOpen.current = open;
  }, [open, anchorRef]);
  useEscapeKey(onClose, open);
  useBodyScrollLock(open && !!place?.phone, { pin: true });
  useEffect(() => {
    if (!open || !place?.phone) return;
    const onMove = (event) => {
      if (!event.cancelable) return;
      const target = event.target;
      const inScroller = !!target && !!panelRef.current?.querySelector("[data-yunui=scroll-fade]")?.contains(target);
      if (dragRef.current || !inScroller) event.preventDefault();
    };
    document.addEventListener("touchmove", onMove, { passive: false, capture: true });
    return () => document.removeEventListener("touchmove", onMove, true);
  }, [open, place?.phone]);
  useFocusTrap(panelRef, open && mounted && present && place !== null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event) => {
      const target = event.target;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [open, onClose, anchorRef]);
  const down = useCallback((event) => {
    if (!event.target.closest("[data-island-drag]")) return;
    dragRef.current = { id: event.pointerId, y: event.clientY };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }, []);
  const move = useCallback((event) => {
    const d = dragRef.current;
    if (!d || d.id !== event.pointerId) return;
    setDrag(Math.max(0, event.clientY - d.y));
  }, []);
  const up = useCallback(
    (event) => {
      const d = dragRef.current;
      if (!d || d.id !== event.pointerId) return;
      dragRef.current = null;
      const dy = event.clientY - d.y;
      if (dy > DISMISS_PX) onClose();
      else setDrag(0);
    },
    [onClose]
  );
  if (!mounted || !present || !place) return null;
  const style = {
    left: place.left,
    bottom: place.bottom,
    width: place.width ?? void 0,
    right: place.phone ? MARGIN : void 0,
    maxHeight: place.maxHeight,
    transformOrigin: `${place.originX}px 100%`,
    zIndex: 60
  };
  const visible = shown && open;
  const inner = drag > 0 ? { transform: `translateY(${drag}px)`, transition: "none", opacity: Math.max(0.4, 1 - drag / 240) } : {};
  return createPortal(
    /* @__PURE__ */ jsxs(Fragment, { children: [
      place.phone && /* @__PURE__ */ jsx(
        "div",
        {
          "aria-hidden": true,
          "data-yunui": "status-island-scrim",
          className: cn(
            "fixed inset-0 touch-none bg-black/25 transition-opacity duration-(--dur-fast) ease-out motion-reduce:transition-none",
            visible ? "opacity-100" : "opacity-0"
          ),
          style: { zIndex: 59, opacity: visible ? Math.max(0.2, 1 - drag / 240) : 0 }
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          ref: panelRef,
          role: "dialog",
          "aria-modal": "false",
          "aria-label": label,
          tabIndex: -1,
          "data-yunui": "status-island",
          "data-state": visible ? "open" : "closed",
          "data-placement": place.phone ? "phone" : "desktop",
          onPointerDown: down,
          onPointerMove: move,
          onPointerUp: up,
          onPointerCancel: up,
          className: "fixed touch-pan-y overscroll-contain outline-none",
          style,
          children: /* @__PURE__ */ jsxs(
            "div",
            {
              className: cn(
                "flex flex-col overflow-hidden rounded-[22px] border border-border bg-background text-foreground shadow-xl shadow-black/15 transition-[opacity,scale,transform] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none",
                visible ? "scale-100 opacity-100" : "scale-95 opacity-0",
                className
              ),
              style: { ...inner, maxHeight: place.maxHeight },
              children: [
                place.phone && /* @__PURE__ */ jsx("div", { "data-island-drag": true, className: "flex shrink-0 touch-none justify-center pb-0.5 pt-2", "aria-hidden": true, children: /* @__PURE__ */ jsx("span", { className: "h-1 w-9 rounded-full bg-border" }) }),
                /* @__PURE__ */ jsx(ScrollFade, { className: "flex min-h-0 flex-1 flex-col gap-2 overscroll-contain p-2.5", children })
              ]
            }
          )
        }
      )
    ] }),
    document.body
  );
}
function StatusIslandHeader({ indicator, title, tag, subtitle, action, className }) {
  return /* @__PURE__ */ jsxs("div", { "data-island-drag": true, className: cn("flex touch-none items-center gap-3 px-2 pb-0.5 pt-1.5", className), children: [
    indicator != null && /* @__PURE__ */ jsx("span", { className: "inline-flex shrink-0 items-center", children: indicator }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-baseline gap-2", children: [
        /* @__PURE__ */ jsx("span", { className: "truncate text-base font-semibold text-foreground", children: title }),
        tag != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs text-muted-foreground", children: tag })
      ] }),
      subtitle != null && /* @__PURE__ */ jsx("div", { className: "truncate text-xs tabular-nums text-muted-foreground", children: subtitle })
    ] }),
    action != null && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: action })
  ] });
}
function StatusIslandCard({ title, note, children, className, ...rest }) {
  return /* @__PURE__ */ jsxs("section", { className: cn("rounded-2xl bg-(--bg-elevated) px-3.5 py-3", className), "data-island-card": "", ...rest, children: [
    (title != null || note != null) && /* @__PURE__ */ jsxs("header", { className: "mb-2 flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 text-xs font-medium text-muted-foreground", children: title }),
      note != null && /* @__PURE__ */ jsx("span", { className: "truncate text-xs tabular-nums text-muted-foreground", children: note })
    ] }),
    children
  ] });
}
function StatusIslandMetric({ label, value, unit, title, className }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-baseline justify-between gap-3 py-0.5 text-[13px]", className), title, children: [
    /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: label }),
    /* @__PURE__ */ jsxs("span", { className: "tabular-nums text-foreground", children: [
      value,
      unit != null && /* @__PURE__ */ jsx("span", { "data-slot": "unit", className: "text-xs text-muted-foreground", children: unit })
    ] })
  ] });
}
var GroupContext = createContext(false);
function StatusIslandNavGroup({ children, className }) {
  return /* @__PURE__ */ jsx(GroupContext.Provider, { value: true, children: /* @__PURE__ */ jsx(
    "div",
    {
      "data-island-group": "",
      className: cn("overflow-hidden rounded-2xl bg-(--bg-elevated) [&>*+*]:border-t [&>*+*]:border-(--border-hairline)", className),
      children
    }
  ) });
}
function StatusIslandNavRow({ label, detail, href, onClick, className }) {
  const grouped = useContext(GroupContext);
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "shrink-0 text-[13px] font-semibold text-foreground", children: label }),
    detail != null && /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-xs tabular-nums text-muted-foreground", children: detail }),
    /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true, size: 14, className: "ml-auto shrink-0 text-muted-foreground" })
  ] });
  const cls = cn(
    "flex min-h-10 w-full items-center gap-2.5 px-3.5 py-2 text-left no-underline transition-colors duration-(--dur-fast) ease-out focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-accent)",
    grouped ? "hover:bg-foreground/[0.04] active:bg-foreground/[0.06]" : "rounded-2xl bg-(--bg-elevated) hover:bg-foreground/[0.04] active:bg-foreground/[0.06]",
    className
  );
  if (href != null)
    return /* @__PURE__ */ jsx("a", { href, className: cls, onClick, children: body });
  return /* @__PURE__ */ jsx("button", { type: "button", className: cls, onClick, children: body });
}
function DisclosureCard({
  title,
  summary,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
  children
}) {
  const [internal, setInternal] = useState(defaultOpen);
  const isOpen = open ?? internal;
  const setOpen = (next) => {
    if (open === void 0) setInternal(next);
    onOpenChange?.(next);
  };
  return /* @__PURE__ */ jsxs(
    Collapsible,
    {
      open: isOpen,
      onOpenChange: setOpen,
      "data-yunui": "disclosure-card",
      "data-state": isOpen ? "open" : "closed",
      className: cn("rounded-[20px] border border-(--border-hairline) bg-(--bg-card) p-3", className),
      children: [
        /* @__PURE__ */ jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            className: "flex w-full cursor-pointer items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
            children: [
              /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs font-medium text-(--text-primary)", children: title }),
              !isOpen && summary != null ? /* @__PURE__ */ jsx("span", { "data-slot": "summary", className: "min-w-0 flex-1 truncate text-[0.8125rem] leading-snug text-(--text-tertiary)", children: summary }) : /* @__PURE__ */ jsx("span", { className: "flex-1" }),
              /* @__PURE__ */ jsx(
                ChevronDown,
                {
                  "aria-hidden": "true",
                  size: 10,
                  strokeWidth: 2.5,
                  className: cn(
                    "shrink-0 text-(--text-muted) transition-transform duration-(--dur-base) ease-out motion-reduce:transition-none",
                    !isOpen && "-rotate-90"
                  )
                }
              )
            ]
          }
        ) }),
        /* @__PURE__ */ jsx(CollapsibleContent, { children: /* @__PURE__ */ jsx("div", { className: "pt-3", children }) })
      ]
    }
  );
}
var TONE_COLOR = {
  neutral: "var(--text-primary)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)"
};
var clampStyle = (lines) => ({
  display: "-webkit-box",
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: Math.max(1, Math.floor(lines)),
  overflow: "hidden"
});
function DetailRow({ label, value, tone = "neutral", mono = true, maxLines = 3, title, className }) {
  const fullText = title ?? (typeof value === "string" || typeof value === "number" ? String(value) : void 0);
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "detail-row", "data-tone": tone, className: cn("flex items-baseline gap-3", className), children: [
    /* @__PURE__ */ jsx("dt", { className: "shrink-0 whitespace-nowrap text-[0.8125rem] leading-snug text-(--text-tertiary)", children: label }),
    /* @__PURE__ */ jsx(
      "dd",
      {
        title: fullText,
        className: cn(
          "yunui-fine-print m-0 min-w-0 flex-1 break-words text-right text-[11px] leading-snug",
          mono && "font-mono font-medium tabular-nums"
        ),
        style: { ...clampStyle(maxLines), color: TONE_COLOR[tone] },
        children: value
      }
    )
  ] });
}
function DetailList({ children, ariaLabel, className }) {
  return /* @__PURE__ */ jsx("dl", { "data-yunui": "detail-list", "aria-label": ariaLabel, className: cn("m-0 flex flex-col gap-2", className), children });
}
function Figure({ label, value, unit, className }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "figure", className: cn("flex min-w-0 flex-col gap-0.5", className), children: [
    /* @__PURE__ */ jsx("span", { className: "text-[0.8125rem] leading-snug text-(--text-tertiary)", children: label }),
    /* @__PURE__ */ jsxs("span", { className: "flex items-baseline gap-1", children: [
      /* @__PURE__ */ jsx("span", { className: "font-mono text-sm font-medium leading-tight tabular-nums text-(--text-primary)", children: value }),
      unit != null ? /* @__PURE__ */ jsx("span", { className: "yunui-fine-print text-[11px] text-(--text-tertiary)", children: unit }) : null
    ] })
  ] });
}
function WorkspaceLayout({
  list,
  detail,
  detailWidth = 360,
  stackDetail = false,
  scroll = false,
  detailLabel,
  className
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "workspace-layout",
      className: cn("flex min-w-0 flex-col gap-4 xl:min-h-0 xl:flex-row", scroll && "xl:h-full", className),
      style: { "--workspace-detail-width": `${detailWidth}px` },
      children: [
        /* @__PURE__ */ jsx("div", { "data-slot": "list", className: cn("min-w-0 xl:flex-1", scroll && "xl:min-h-0 xl:overflow-y-auto"), children: list }),
        /* @__PURE__ */ jsx(
          "aside",
          {
            "data-slot": "detail",
            "aria-label": detailLabel,
            className: cn(
              "min-w-0 xl:block xl:w-(--workspace-detail-width) xl:shrink-0",
              stackDetail ? "block" : "hidden",
              scroll && "xl:min-h-0 xl:overflow-y-auto"
            ),
            children: detail
          }
        )
      ]
    }
  );
}
function GroupLabel({ title, description, action, as: Title = "h3", className }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "group-label", className: cn("flex items-end justify-between gap-3 px-1 pb-2", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx(Title, { className: "text-label m-0", children: title }),
      description != null ? /* @__PURE__ */ jsx("p", { className: "m-0 mt-0.5 text-[0.8125rem] leading-snug text-(--text-tertiary)", children: description }) : null
    ] }),
    action != null ? /* @__PURE__ */ jsx("div", { className: "shrink-0", children: action }) : null
  ] });
}
var TERMINATORS = /* @__PURE__ */ new Set([".", "!", "?", "\u3002", "\uFF01", "\uFF1F"]);
function collapseRepeatedMessage(fullText) {
  const trimmed = fullText.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return trimmed;
  const prefix = new Array(words.length).fill(0);
  let matched = 0;
  for (let index = 1; index < words.length; index += 1) {
    while (matched > 0 && words[index] !== words[matched]) matched = prefix[matched - 1];
    if (words[index] === words[matched]) matched += 1;
    prefix[index] = matched;
  }
  const period = words.length - prefix[words.length - 1];
  if (period >= words.length || words.length % period !== 0) return trimmed;
  const last = words[period - 1];
  if (!TERMINATORS.has(last[last.length - 1])) return trimmed;
  return words.slice(0, period).join(" ");
}
function boundedMessage(fullText, maximumLines = 3) {
  return {
    text: collapseRepeatedMessage(fullText),
    title: fullText,
    style: {
      display: "-webkit-box",
      WebkitBoxOrient: "vertical",
      WebkitLineClamp: Math.max(1, Math.floor(maximumLines)),
      overflow: "hidden",
      overflowWrap: "anywhere"
    }
  };
}
function BoundedText({ text, maxLines = 3, as: Tag = "p", className }) {
  const bounded = boundedMessage(text, maxLines);
  return /* @__PURE__ */ jsx(Tag, { "data-yunui": "bounded-text", title: bounded.title, style: bounded.style, className: cn("m-0 min-w-0", className), children: bounded.text });
}
var BASE = "block w-full rounded-md px-1.5 py-1 text-left transition-colors duration-(--dur-fast) ease-out motion-reduce:transition-none hover:bg-accent-subtle";
var FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-(--border-strong) focus-visible:ring-offset-0";
function HoverRow(props) {
  if (typeof props.onClick === "function") {
    const { className: className2, type = "button", ...rest2 } = props;
    return /* @__PURE__ */ jsx("button", { type, "data-yunui": "hover-row", className: cn(BASE, FOCUS, "cursor-pointer", className2), ...rest2 });
  }
  const { className, ...rest } = props;
  return /* @__PURE__ */ jsx("div", { "data-yunui": "hover-row", className: cn(BASE, className), ...rest });
}
var TONE_VAR = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
var defaultFormat = (t) => `${Math.round(t * 10) / 10} ms`;
var spanColor = (s) => s.color ?? TONE_VAR[s.tone ?? "accent"];
var markerColor = (m) => m.color ?? (m.tone ? TONE_VAR[m.tone] : "var(--color-foreground)");
var TICKS = 4;
function TraceTimeline({
  tracks,
  spans,
  markers = [],
  duration,
  formatTime = defaultFormat,
  label,
  labels,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  view: viewProp,
  defaultView = "timeline",
  onViewChange,
  className
}) {
  const uid = useId();
  const [expandedState, setExpandedState] = useState(defaultExpanded ?? []);
  const expanded = expandedProp ?? expandedState;
  const [viewState, setViewState] = useState(defaultView);
  const view = viewProp ?? viewState;
  const finite = (n) => n != null && Number.isFinite(n);
  const validSpans = useMemo(
    () => spans.filter((s) => finite(s.start) && (s.end == null || finite(s.end))),
    [spans]
  );
  const axis = useMemo(() => {
    if (finite(duration) && duration > 0) return duration;
    let max = 0;
    for (const s of validSpans) max = Math.max(max, s.end ?? s.start);
    for (const m of markers) if (finite(m.at)) max = Math.max(max, m.at);
    return max || 1;
  }, [duration, validSpans, markers]);
  const byTrack = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const t of tracks) map.set(t.id, []);
    for (const s of validSpans) map.get(s.track)?.push(s);
    for (const list of map.values()) list.sort((a, b) => a.start - b.start);
    return map;
  }, [tracks, validSpans]);
  const [active, setActive] = useState(null);
  const refs = useRef(/* @__PURE__ */ new Map());
  const firstId = useMemo(() => {
    for (const t of tracks) {
      const first = byTrack.get(t.id)?.[0];
      if (first) return first.id;
    }
    return null;
  }, [tracks, byTrack]);
  const tabbable = active && validSpans.some((s) => s.id === active) ? active : firstId;
  const setExpanded = useCallback(
    (next) => {
      if (expandedProp === void 0) setExpandedState(next);
      onExpandedChange?.(next);
    },
    [expandedProp, onExpandedChange]
  );
  const toggle = (span) => {
    if (span.detail == null) return;
    setExpanded(expanded.includes(span.id) ? expanded.filter((id) => id !== span.id) : [...expanded, span.id]);
  };
  const focusSpan = (id) => {
    if (!id) return;
    setActive(id);
    refs.current.get(id)?.focus();
  };
  const onKeyDown = (e, span) => {
    const row = byTrack.get(span.track) ?? [];
    const i = row.findIndex((s) => s.id === span.id);
    const trackIdx = tracks.findIndex((t) => t.id === span.track);
    const neighbour = (dir) => {
      for (let k = trackIdx + dir; k >= 0 && k < tracks.length; k += dir) {
        const list = byTrack.get(tracks[k].id) ?? [];
        if (!list.length) continue;
        return list.reduce(
          (best, s) => Math.abs(s.start - span.start) < Math.abs(best.start - span.start) ? s : best
        );
      }
      return void 0;
    };
    let target;
    if (e.key === "ArrowRight") target = row[i + 1];
    else if (e.key === "ArrowLeft") target = row[i - 1];
    else if (e.key === "Home") target = row[0];
    else if (e.key === "End") target = row[row.length - 1];
    else if (e.key === "ArrowDown") target = neighbour(1);
    else if (e.key === "ArrowUp") target = neighbour(-1);
    else return;
    e.preventDefault();
    focusSpan(target?.id);
  };
  const setView = (v) => {
    if (viewProp === void 0) setViewState(v);
    onViewChange?.(v);
  };
  const L = {
    view: labels?.view ?? "View",
    timeline: labels?.timeline ?? "Timeline",
    table: labels?.table ?? "Table",
    track: labels?.track ?? "Track",
    span: labels?.span ?? "Span",
    start: labels?.start ?? "Start",
    end: labels?.end ?? "End",
    duration: labels?.duration ?? "Duration",
    marker: labels?.marker ?? "Marker",
    running: labels?.running ?? "running",
    expand: labels?.expand ?? "Press Enter to show details"
  };
  const pct = (t) => Math.min(100, Math.max(0, t / axis * 100));
  const spanEnd = (s) => s.end ?? axis;
  const rowLabel = (id) => tracks.find((t) => t.id === id)?.label;
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-2", className), role: "group", "aria-label": label, children: [
    /* @__PURE__ */ jsx("div", { className: "flex items-center justify-end", children: /* @__PURE__ */ jsx("div", { role: "group", "aria-label": L.view, className: "inline-flex rounded-lg bg-muted p-0.5 text-xs", children: ["timeline", "table"].map((v) => /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        "aria-pressed": view === v,
        onClick: () => setView(v),
        className: cn(
          "rounded-md px-2.5 py-1 font-medium text-muted-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
          view === v && "bg-background text-foreground shadow-sm"
        ),
        children: L[v]
      },
      v
    )) }) }),
    view === "table" ? /* @__PURE__ */ jsxs(Table, { children: [
      /* @__PURE__ */ jsx(TableHeader, { children: /* @__PURE__ */ jsxs(TableRow, { children: [
        /* @__PURE__ */ jsx(TableHead, { children: L.track }),
        /* @__PURE__ */ jsx(TableHead, { children: L.span }),
        /* @__PURE__ */ jsx(TableHead, { children: L.start }),
        /* @__PURE__ */ jsx(TableHead, { children: L.end }),
        /* @__PURE__ */ jsx(TableHead, { children: L.duration })
      ] }) }),
      /* @__PURE__ */ jsxs(TableBody, { children: [
        tracks.flatMap(
          (t) => (byTrack.get(t.id) ?? []).map((s) => /* @__PURE__ */ jsxs(TableRow, { children: [
            /* @__PURE__ */ jsx(TableCell, { children: t.label }),
            /* @__PURE__ */ jsx(TableCell, { children: s.label }),
            /* @__PURE__ */ jsx(TableCell, { className: "tabular-nums", children: formatTime(s.start) }),
            /* @__PURE__ */ jsx(TableCell, { className: "tabular-nums", children: s.end == null ? L.running : formatTime(s.end) }),
            /* @__PURE__ */ jsx(TableCell, { className: "tabular-nums", children: s.end == null ? "\u2014" : formatTime(s.end - s.start) })
          ] }, s.id))
        ),
        markers.filter((m) => finite(m.at)).map((m) => /* @__PURE__ */ jsxs(TableRow, { children: [
          /* @__PURE__ */ jsx(TableCell, { children: m.track ? rowLabel(m.track) : "\u2014" }),
          /* @__PURE__ */ jsxs(TableCell, { children: [
            L.marker,
            ": ",
            m.label
          ] }),
          /* @__PURE__ */ jsx(TableCell, { className: "tabular-nums", children: formatTime(m.at) }),
          /* @__PURE__ */ jsx(TableCell, { children: "\u2014" }),
          /* @__PURE__ */ jsx(TableCell, { children: "\u2014" })
        ] }, `m-${m.id}`))
      ] })
    ] }) : /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("div", { className: "min-w-[32rem]", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-end gap-3 pb-1", children: [
        /* @__PURE__ */ jsx("div", { className: "w-24 shrink-0" }),
        /* @__PURE__ */ jsx("div", { className: "yunui-fine-print relative h-4 flex-1 text-[10px] tabular-nums text-muted-foreground", "aria-hidden": true, children: Array.from({ length: TICKS + 1 }, (_, i) => /* @__PURE__ */ jsx(
          "span",
          {
            className: cn(
              "absolute top-0",
              i === 0 ? "" : i === TICKS ? "-translate-x-full" : "-translate-x-1/2"
            ),
            style: { left: `${i / TICKS * 100}%` },
            children: formatTime(axis * i / TICKS)
          },
          i
        )) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "flex flex-col", children: tracks.map((t) => {
        const row = byTrack.get(t.id) ?? [];
        const open = row.filter((s) => s.detail != null && expanded.includes(s.id));
        return /* @__PURE__ */ jsxs("div", { className: "border-t border-border/60 py-1.5", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsx("div", { className: "w-24 shrink-0 truncate text-xs font-medium text-muted-foreground", children: t.label }),
            /* @__PURE__ */ jsxs("div", { className: "relative h-7 flex-1 rounded-md bg-muted/40", children: [
              markers.filter((m) => finite(m.at) && (!m.track || m.track === t.id)).map((m) => /* @__PURE__ */ jsx(
                "span",
                {
                  "data-trace-marker": m.id,
                  title: `${m.label} \xB7 ${formatTime(m.at)}`,
                  className: "pointer-events-auto absolute inset-y-0 z-10 w-px",
                  style: { left: `${pct(m.at)}%`, backgroundColor: markerColor(m) },
                  children: /* @__PURE__ */ jsx(
                    "span",
                    {
                      "aria-hidden": true,
                      className: "absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45",
                      style: { backgroundColor: markerColor(m) }
                    }
                  )
                },
                m.id
              )),
              row.map((s) => {
                const left = pct(s.start);
                const width = Math.max(pct(spanEnd(s)) - left, 0.4);
                const c = spanColor(s);
                const isOpen = open.includes(s);
                const expandable = s.detail != null;
                const name = `${s.label}, ${formatTime(s.start)} \u2013 ${s.end == null ? L.running : formatTime(s.end)}${s.end == null ? "" : ` (${formatTime(s.end - s.start)})`}`;
                return /* @__PURE__ */ jsx(
                  "button",
                  {
                    ref: (el) => {
                      if (el) refs.current.set(s.id, el);
                      else refs.current.delete(s.id);
                    },
                    type: "button",
                    "data-trace-span": s.id,
                    "data-open-ended": s.end == null ? "" : void 0,
                    tabIndex: tabbable === s.id ? 0 : -1,
                    "aria-label": name,
                    "aria-description": expandable ? L.expand : void 0,
                    "aria-expanded": expandable ? isOpen : void 0,
                    "aria-controls": expandable && isOpen ? `${uid}-${s.id}` : void 0,
                    title: name,
                    onFocus: () => setActive(s.id),
                    onClick: () => toggle(s),
                    onKeyDown: (e) => onKeyDown(e, s),
                    className: cn(
                      "yunui-fine-print absolute inset-y-0.5 flex min-w-0 items-center overflow-hidden rounded-md border-l-2 px-1.5 text-left text-[11px] font-medium text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      s.end == null && "border-r border-dashed",
                      expandable ? "cursor-pointer" : "cursor-default"
                    ),
                    style: {
                      left: `${left}%`,
                      width: `${width}%`,
                      borderColor: c,
                      backgroundColor: `color-mix(in srgb, ${c} ${isOpen ? 34 : 20}%, transparent)`
                    },
                    children: /* @__PURE__ */ jsx("span", { className: "truncate", children: s.label })
                  },
                  s.id
                );
              })
            ] })
          ] }),
          open.map((s) => /* @__PURE__ */ jsxs(
            "div",
            {
              id: `${uid}-${s.id}`,
              role: "region",
              "aria-label": s.label,
              className: "mt-1.5 ml-27 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground",
              children: [
                /* @__PURE__ */ jsxs("div", { className: "mb-1 flex items-center gap-2 font-medium text-foreground", children: [
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      "aria-hidden": true,
                      className: "h-2 w-2 shrink-0 rounded-full",
                      style: { backgroundColor: spanColor(s) }
                    }
                  ),
                  s.label,
                  /* @__PURE__ */ jsxs("span", { className: "font-normal tabular-nums text-muted-foreground", children: [
                    formatTime(s.start),
                    " \u2013",
                    " ",
                    s.end == null ? L.running : formatTime(s.end)
                  ] })
                ] }),
                s.detail
              ]
            },
            s.id
          ))
        ] }, t.id);
      }) })
    ] }) }),
    view === "timeline" && markers.some((m) => finite(m.at)) && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-x-4 gap-y-1", children: markers.filter((m) => finite(m.at)).map((m) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsx(
        "span",
        {
          "aria-hidden": true,
          className: "h-1.5 w-1.5 shrink-0 rotate-45",
          style: { backgroundColor: markerColor(m) }
        }
      ),
      /* @__PURE__ */ jsx("span", { children: m.label }),
      /* @__PURE__ */ jsx("span", { className: "font-medium tabular-nums text-foreground/80", children: formatTime(m.at) })
    ] }, m.id)) })
  ] });
}
var probability = (logprob) => Number.isFinite(logprob) ? Math.min(1, Math.max(0, Math.exp(logprob))) : 0;
function confidenceBand(logprob) {
  const p = probability(logprob);
  return p >= 0.9 ? "high" : p >= 0.5 ? "medium" : p >= 0.2 ? "low" : "veryLow";
}
function summarizeConfidence(tokens, lowestCount = 3) {
  if (tokens.length === 0) return { count: 0, meanProbability: null, below50: 0, lowest: [] };
  let sum = 0;
  let below = 0;
  for (const t of tokens) {
    const p = probability(t.logprob);
    sum += p;
    if (p < 0.5) below += 1;
  }
  const lowest = tokens.map((t, i) => [i, t.logprob]).sort((a, b) => a[1] - b[1]).slice(0, lowestCount).map(([i]) => i);
  return { count: tokens.length, meanProbability: sum / tokens.length, below50: below, lowest };
}
var BAND_STYLE = {
  high: void 0,
  medium: "underline decoration-(--border-strong) decoration-dotted underline-offset-4",
  low: "bg-[color-mix(in_srgb,var(--warning)_20%,transparent)]",
  veryLow: "bg-[color-mix(in_srgb,var(--error)_26%,transparent)]"
};
function TokenConfidence({ tokens, labels, maxTokens = 4e3, className }) {
  const shown = tokens.slice(0, maxTokens);
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "token-confidence", className: cn("rounded-2xl bg-(--bg-elevated) px-4 py-3", className), children: [
    /* @__PURE__ */ jsxs("header", { className: "mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 text-base font-semibold", children: labels.title }),
      /* @__PURE__ */ jsx("p", { className: "m-0 text-xs tabular-nums text-muted-foreground", children: labels.summary })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "m-0 whitespace-pre-wrap break-words text-[13px] leading-7", "data-testid": "token-confidence-text", children: shown.map((t, i) => {
      const band = confidenceBand(t.logprob);
      const p = probability(t.logprob);
      return /* @__PURE__ */ jsx(
        "span",
        {
          "data-band": band,
          title: labels.describe(t, p),
          className: cn("rounded-sm", BAND_STYLE[band]),
          children: t.token
        },
        i
      );
    }) }),
    /* @__PURE__ */ jsx("ul", { className: "m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-muted-foreground", children: ["high", "medium", "low", "veryLow"].map((band) => /* @__PURE__ */ jsxs("li", { className: "inline-flex items-center gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("inline-block size-3 rounded-sm border border-border", BAND_STYLE[band]) }),
      labels.legend[band]
    ] }, band)) }),
    labels.note != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-2 text-xs text-muted-foreground", children: labels.note })
  ] });
}
function MediaInspector({ src, alt, result, boxes, activeId, onActiveChange, labels, caption, className }) {
  const hasBoxes = !!boxes && boxes.length > 0;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "media-inspector", className: cn("grid gap-3 sm:grid-cols-2", className), children: [
    /* @__PURE__ */ jsxs("section", { className: "min-w-0 rounded-2xl bg-(--bg-elevated) p-3", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 mb-2 text-xs font-medium text-muted-foreground", children: labels.preview }),
      /* @__PURE__ */ jsxs("div", { className: "relative mx-auto w-fit max-w-full overflow-hidden rounded-lg", children: [
        /* @__PURE__ */ jsx("img", { src, alt, className: "block max-h-80 max-w-full object-contain" }),
        hasBoxes && boxes.map((b) => /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "aria-label": b.label ?? b.id,
            "data-active": activeId === b.id ? "" : void 0,
            onMouseEnter: () => onActiveChange?.(b.id),
            onMouseLeave: () => onActiveChange?.(null),
            onFocus: () => onActiveChange?.(b.id),
            onBlur: () => onActiveChange?.(null),
            className: cn(
              "absolute rounded-sm border border-(--border-strong) bg-transparent p-0 outline-none transition-colors duration-(--dur-fast) focus-visible:outline-2 focus-visible:outline-(--color-accent)",
              activeId === b.id && "bg-[color-mix(in_srgb,var(--color-accent)_25%,transparent)]"
            ),
            style: { left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }
          },
          b.id
        ))
      ] }),
      caption != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-2 text-xs tabular-nums text-muted-foreground", children: caption })
    ] }),
    /* @__PURE__ */ jsxs("section", { className: "min-w-0 rounded-2xl bg-(--bg-elevated) p-3", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 mb-2 text-xs font-medium text-muted-foreground", children: labels.result }),
      /* @__PURE__ */ jsx("div", { className: "max-h-80 overflow-y-auto text-[13px] leading-6", children: result }),
      !hasBoxes && labels.noBoxes != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-2 text-xs text-muted-foreground", children: labels.noBoxes })
    ] })
  ] });
}
var DOT = {
  idle: "var(--text-muted)",
  connecting: "var(--warning)",
  open: "var(--success)",
  closed: "var(--text-muted)",
  error: "var(--error)"
};
function StreamHealth({ title, state, stateLabel, rows, note, action, className }) {
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "stream-health", "data-state": state, className: cn("rounded-2xl bg-(--bg-elevated) px-4 py-3", className), children: [
    /* @__PURE__ */ jsxs("header", { className: "mb-2 flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("h3", { className: "m-0 text-base font-semibold", children: title }),
        /* @__PURE__ */ jsxs("p", { className: "m-0 flex items-center gap-1.5 text-xs text-muted-foreground", children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 shrink-0 rounded-full", style: { backgroundColor: DOT[state] } }),
          stateLabel
        ] })
      ] }),
      action != null && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: action })
    ] }),
    /* @__PURE__ */ jsx("dl", { className: "m-0 grid gap-y-1", children: rows.map((r, i) => /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between gap-3 text-[13px]", children: [
      /* @__PURE__ */ jsxs("dt", { className: "text-muted-foreground", children: [
        r.label,
        r.source != null && /* @__PURE__ */ jsx("span", { className: "ml-1.5 text-xs opacity-70", children: r.source })
      ] }),
      /* @__PURE__ */ jsxs("dd", { className: "m-0 tabular-nums", title: r.value == null ? r.unknownTitle : void 0, children: [
        r.value == null ? "\u2014" : r.value,
        r.value != null && r.unit != null && /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: r.unit })
      ] })
    ] }, i)) }),
    note != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-2 text-xs text-muted-foreground", children: note })
  ] });
}
function RankedList({ items, ariaLabel, empty, className }) {
  if (!items.length) return empty != null ? /* @__PURE__ */ jsx("div", { className: "py-3 text-sm text-muted-foreground", children: empty }) : null;
  return /* @__PURE__ */ jsx("ol", { "data-yunui": "ranked-list", "aria-label": ariaLabel, className: cn("flex flex-col divide-y divide-border", className), children: items.map((it, i) => /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-3 py-2 text-sm", children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "w-5 shrink-0 text-right text-xs tabular-nums text-muted-foreground", children: i + 1 }),
    /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("span", { className: "block truncate", children: it.title }),
      it.subtitle != null && /* @__PURE__ */ jsx("span", { className: "block truncate text-xs text-muted-foreground", children: it.subtitle })
    ] }),
    it.badges,
    it.value != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: it.value })
  ] }, it.id)) });
}
function QuotaRow({ name, subtitle, badges, limits = [], blocked, onBlockedChange, blockLabel, blockText, className }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "quota-row", "data-blocked": blocked || void 0, className: cn("flex flex-wrap items-center gap-3 py-2.5", blocked && "opacity-80", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 basis-48", children: [
      /* @__PURE__ */ jsxs("p", { className: "flex items-center gap-2 truncate text-sm font-medium", children: [
        /* @__PURE__ */ jsx("span", { className: "truncate", children: name }),
        badges
      ] }),
      subtitle != null && /* @__PURE__ */ jsx("p", { className: "truncate text-xs text-muted-foreground", children: subtitle })
    ] }),
    limits.map((l) => /* @__PURE__ */ jsx(
      Input,
      {
        type: "number",
        min: l.min ?? 0,
        step: l.step,
        defaultValue: l.value ?? "",
        placeholder: l.placeholder,
        "aria-label": l.ariaLabel,
        className: "h-8 w-20",
        onBlur: (e) => l.onCommit(e.target.value === "" ? null : Number(e.target.value))
      },
      l.id
    )),
    onBlockedChange && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [
      blockText ?? "Pause",
      /* @__PURE__ */ jsx(Switch, { label: blockLabel ?? "Pause", checked: !!blocked, onCheckedChange: onBlockedChange })
    ] })
  ] });
}

export { AccountLockedCard, ActiveBadge, ArchiveCalendar, AudioPlayer, AuthShell, AvatarUploader, BackLink, BackgroundEffects, Banner, BlogCard, BlogPagination, BlogPostHeader, BoundedText, CTASection, CapabilityBadge, CategoryFilter, CodeBlock, CodeDemo, ConnectedAccountRow, DashboardPage, DeprecatedBadge, DetailList, DetailRow, DisclosureCard, ErrorBoundary, Eyebrow, FAQ, FeatureCard, FeatureLockedState, FellowBadge, FellowsBanner, Figure, GroupLabel, HeroAccent, HoverRow, LLMCopyButton, LinkRow, MarketingHero, MediaEmptyState, MediaErrorState, MediaGallery, MediaInspector, MediaLoadingState, MediaPageHeader, MembershipCard, MetricBar, NavStateIndicator, NotificationBell, NotificationItem, NotificationPanel, PageEmptyState, PageErrorState, PageHeader, PageLayout, PageLoadingState, ProseArticle, PullQuote, QuotaRow, RankedList, ReadingProgress, SectionHeading, SectionNav, SectionRow, SessionItem, SettingRow, SettingsGroup, SettingsShell, Sidebar, SimplePagination, SourceBadge, StatCard, StatGrid, StatusBadge, StatusIsland, StatusIslandCard, StatusIslandHeader, StatusIslandMetric, StatusIslandNavGroup, StatusIslandNavRow, StatusPill, StatusPillBar, StreamHealth, TableState, TokenConfidence, TraceTimeline, ViewOptions, WorkspaceLayout, boundedMessage, collapseRepeatedMessage, confidenceBand, probability, summarizeConfidence };
//# sourceMappingURL=patterns.js.map
//# sourceMappingURL=patterns.js.map