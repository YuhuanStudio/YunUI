"use client";
import { useContentDarkMode } from './chunk-YYRWZR4N.js';
import { CodeLines, codeLinesText } from './chunk-BE4QC2LT.js';
import { codeHeaderClass } from './chunk-TVYQ5JX7.js';
import { codeLineCount, previewCode, codeLineCountLabel, restoreCodeBlockScroll, scheduleCodeBlockScrollRestore, CODE_BLOCK_FOLD_THRESHOLD, captureCodeBlockScroll } from './chunk-LJGBPNNP.js';
import { useContentT } from './chunk-E5RZNAEW.js';
import { TextAction, Chevron, disclosureClass } from './chunk-4JOKVHAR.js';
import { copyToClipboard } from './chunk-KCOW537J.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useRef, useId, useMemo, useEffect, useCallback, useLayoutEffect } from 'react';
import { Edit3, Check, Copy } from 'lucide-react';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { jsxs, jsx } from 'react/jsx-runtime';

var NO_HIGHLIGHT_LINES = [];
var useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
var languageNames = {
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  tsx: "TSX",
  jsx: "JSX",
  py: "Python",
  python: "Python",
  rb: "Ruby",
  ruby: "Ruby",
  go: "Go",
  rust: "Rust",
  rs: "Rust",
  cpp: "C++",
  c: "C",
  java: "Java",
  kotlin: "Kotlin",
  kt: "Kotlin",
  swift: "Swift",
  php: "PHP",
  sql: "SQL",
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  sass: "Sass",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  xml: "XML",
  md: "Markdown",
  markdown: "Markdown",
  bash: "Bash",
  sh: "Shell",
  shell: "Shell",
  zsh: "Zsh",
  powershell: "PowerShell",
  ps1: "PowerShell",
  dockerfile: "Dockerfile",
  docker: "Docker",
  graphql: "GraphQL",
  vue: "Vue",
  svelte: "Svelte",
  diff: "Diff",
  plaintext: "Plain Text",
  text: "Plain Text"
};
var langExtMap = {
  typescript: "ts",
  javascript: "js",
  python: "py",
  bash: "sh",
  shell: "sh",
  markdown: "md"
};
var shikiLanguages = {
  bash: () => import('shiki/langs/bash.mjs'),
  c: () => import('shiki/langs/c.mjs'),
  cpp: () => import('shiki/langs/cpp.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  diff: () => import('shiki/langs/diff.mjs'),
  dockerfile: () => import('shiki/langs/dockerfile.mjs'),
  go: () => import('shiki/langs/go.mjs'),
  graphql: () => import('shiki/langs/graphql.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  java: () => import('shiki/langs/java.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  jsx: () => import('shiki/langs/jsx.mjs'),
  kotlin: () => import('shiki/langs/kotlin.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs'),
  php: () => import('shiki/langs/php.mjs'),
  powershell: () => import('shiki/langs/powershell.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  ruby: () => import('shiki/langs/ruby.mjs'),
  rust: () => import('shiki/langs/rust.mjs'),
  sass: () => import('shiki/langs/sass.mjs'),
  scss: () => import('shiki/langs/scss.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
  svelte: () => import('shiki/langs/svelte.mjs'),
  swift: () => import('shiki/langs/swift.mjs'),
  tsx: () => import('shiki/langs/tsx.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
  vue: () => import('shiki/langs/vue.mjs'),
  xml: () => import('shiki/langs/xml.mjs'),
  yaml: () => import('shiki/langs/yaml.mjs')
};
var shikiLanguageAliases = {
  cxx: "cpp",
  docker: "dockerfile",
  js: "javascript",
  kt: "kotlin",
  md: "markdown",
  py: "python",
  rb: "ruby",
  rs: "rust",
  sh: "bash",
  shell: "bash",
  ts: "typescript",
  yml: "yaml",
  zsh: "bash"
};
var shikiThemes = {
  "github-dark-default": () => import('shiki/themes/github-dark-default.mjs'),
  "github-light-default": () => import('shiki/themes/github-light-default.mjs')
};
var contentHighlighterPromise;
var languageLoadPromises = /* @__PURE__ */ new Map();
var themeLoadPromises = /* @__PURE__ */ new Map();
function getContentHighlighter() {
  contentHighlighterPromise ??= createHighlighterCore({
    // The JavaScript regex engine avoids a WASM payload and is sufficient for
    // browser-side highlighting of the curated grammar set above.
    engine: createJavaScriptRegexEngine()
  });
  return contentHighlighterPromise;
}
async function ensureLanguage(highlighter, language) {
  if (language === "plaintext" || highlighter.getLoadedLanguages().includes(language)) {
    return;
  }
  let pending = languageLoadPromises.get(language);
  if (!pending) {
    pending = (async () => {
      const registration = (await shikiLanguages[language]()).default;
      await highlighter.loadLanguage(registration);
    })();
    languageLoadPromises.set(language, pending);
  }
  await pending;
}
async function ensureTheme(highlighter, theme) {
  if (highlighter.getLoadedThemes().includes(theme)) return;
  let pending = themeLoadPromises.get(theme);
  if (!pending) {
    pending = (async () => {
      const registration = (await shikiThemes[theme]()).default;
      await highlighter.loadTheme(registration);
    })();
    themeLoadPromises.set(theme, pending);
  }
  await pending;
}
async function highlightToHtml(code, options) {
  const highlighter = await getContentHighlighter();
  const language = options.lang;
  const theme = options.theme;
  await Promise.all([
    ensureLanguage(highlighter, language),
    ensureTheme(highlighter, theme)
  ]);
  return highlighter.codeToHtml(code, options);
}
function resolveShikiLanguage(language) {
  const normalized = language.trim().toLowerCase();
  if (!normalized || normalized === "text" || normalized === "plaintext") {
    return "plaintext";
  }
  if (Object.prototype.hasOwnProperty.call(shikiLanguages, normalized)) return normalized;
  return Object.prototype.hasOwnProperty.call(shikiLanguageAliases, normalized) ? shikiLanguageAliases[normalized] : "plaintext";
}
function CodeBlock({
  children,
  language = "plaintext",
  showLineNumbers = false,
  highlightLines = NO_HIGHLIGHT_LINES,
  filename,
  className,
  defaultExpanded = false,
  onEdit,
  lines
}) {
  const ready = lines !== void 0;
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [highlightedCode, setHighlightedCode] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const isDark = useContentDarkMode();
  const t = useContentT();
  const copyRequestRef = useRef(0);
  const copyTimeoutRef = useRef(null);
  const codeSurfaceRef = useRef(null);
  const copyButtonRef = useRef(null);
  const disclosureRef = useRef(null);
  const restoreExpandedFocus = useRef(false);
  const restoreDisclosureFocus = useRef(false);
  const disclosureScroll = useRef(null);
  const codeBlockId = useId();
  const highlightKey = highlightLines.join(",");
  const code = useMemo(
    () => typeof children === "string" ? children : String(children ?? ""),
    [children]
  );
  const previousCopyPayloadRef = useRef(code);
  const lineCount = lines ? lines.length : codeLineCount(code);
  const foldable = !ready && lineCount > CODE_BLOCK_FOLD_THRESHOLD;
  const fullCode = () => ready && children === void 0 ? codeLinesText(codeSurfaceRef.current) : code;
  const shownCode = foldable && !expanded ? previewCode(code) : code;
  const displayLanguage = (Object.prototype.hasOwnProperty.call(languageNames, language.toLowerCase()) ? languageNames[language.toLowerCase()] : language.toUpperCase()) || "CODE";
  const codeRegionLabel = t(
    "codeBlock.scrollRegion",
    `${displayLanguage} code, ${codeLineCountLabel(lineCount)}`,
    { language: displayLanguage, count: lineCount }
  );
  const copyFullLabel = t("codeBlock.copyFull", "Copy full code");
  const editLabel = t("edit", "Edit");
  const copyErrorLabel = t(
    "codeBlock.copyError",
    "Clipboard access was denied. Select the code and copy it manually."
  );
  const scrollCueLabel = t("codeBlock.scrollHorizontally", "Scroll horizontally");
  const showAllLabel = t(
    "codeBlock.showAll",
    `Show all ${lineCount} lines`,
    { count: lineCount }
  );
  const showLessLabel = t("codeBlock.showLess", "Show less");
  useIsomorphicLayoutEffect(() => {
    if (previousCopyPayloadRef.current === code) return;
    previousCopyPayloadRef.current = code;
    copyRequestRef.current += 1;
    setCopied(false);
    setCopyError(false);
    if (copyTimeoutRef.current !== null) clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = null;
  }, [code]);
  useEffect(() => () => {
    copyRequestRef.current += 1;
    if (copyTimeoutRef.current !== null) clearTimeout(copyTimeoutRef.current);
  }, []);
  const handleEdit = useCallback(() => {
    if (!onEdit) return;
    const ext = langExtMap[language?.toLowerCase()] || language || "txt";
    onEdit({ code: fullCode(), language, filename: filename || `snippet.${ext}` });
  }, [onEdit, code, language, filename, ready, children]);
  useEffect(() => {
    if (ready) return;
    let cancelled = false;
    async function highlight() {
      try {
        const theme = isDark ? "github-dark-default" : "github-light-default";
        const lang = resolveShikiLanguage(language || "plaintext");
        const html = await highlightToHtml(shownCode, {
          lang,
          theme,
          transformers: [
            {
              pre(node) {
                node.properties.tabIndex = 0;
                node.properties["aria-label"] = codeRegionLabel;
                node.properties.class = `${node.properties.class || ""} yunui-code-scroll`.trim();
              }
            },
            {
              line(node, line) {
                if (showLineNumbers) node.properties["data-line"] = line;
                if (highlightLines.includes(line)) {
                  node.properties["class"] = `${node.properties["class"] || ""} highlighted-line`;
                }
              }
            }
          ]
        });
        if (!cancelled) {
          setHighlightedCode(html);
          setIsLoading(false);
        }
      } catch {
        if (!cancelled) {
          setHighlightedCode(
            `<pre class="shiki yunui-code-scroll" tabindex="0" aria-label="${escapeHtml(codeRegionLabel)}"><code>${escapeHtml(shownCode)}</code></pre>`
          );
          setIsLoading(false);
        }
      }
    }
    highlight();
    return () => {
      cancelled = true;
    };
  }, [ready, shownCode, language, isDark, showLineNumbers, highlightKey, codeRegionLabel]);
  const handleCopy = async () => {
    const requestId = ++copyRequestRef.current;
    const payload = fullCode();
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
  const toggleExpanded = () => {
    const nextExpanded = !expanded;
    disclosureScroll.current = captureCodeBlockScroll(disclosureRef.current);
    restoreExpandedFocus.current = nextExpanded;
    restoreDisclosureFocus.current = !nextExpanded;
    setIsLoading(true);
    setExpanded(nextExpanded);
  };
  useIsomorphicLayoutEffect(() => {
    const snapshot = disclosureScroll.current;
    if (!snapshot) return;
    if (!expanded && restoreDisclosureFocus.current) {
      restoreDisclosureFocus.current = false;
      disclosureRef.current?.focus({ preventScroll: true });
    }
    if (expanded && !isLoading && restoreExpandedFocus.current) {
      const codeRegion = codeSurfaceRef.current?.querySelector("pre.yunui-code-scroll");
      if (codeRegion) {
        restoreExpandedFocus.current = false;
        codeRegion.focus({ preventScroll: true });
      }
    }
    restoreCodeBlockScroll(snapshot);
    return scheduleCodeBlockScrollRestore(snapshot, () => {
      if (disclosureScroll.current === snapshot && !isLoading) disclosureScroll.current = null;
    });
  }, [expanded, isLoading, highlightedCode]);
  const handleCodeKeyDown = useCallback((event) => {
    const region = event.target;
    if (!(region instanceof HTMLElement) || region.tagName !== "PRE" || region.tabIndex < 0) return;
    if (foldable && expanded && event.key === "Tab") {
      const nextControl = event.shiftKey ? copyButtonRef.current : disclosureRef.current;
      if (nextControl) {
        event.preventDefault();
        nextControl.focus();
      }
      return;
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
  }, [expanded, foldable]);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "my-3 w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-background",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("div", { className: codeHeaderClass, children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              className: cn(
                "min-w-0 truncate text-xs font-medium text-soft",
                filename && "font-mono"
              ),
              title: filename || displayLanguage,
              children: filename || displayLanguage
            }
          ),
          filename && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground max-sm:hidden", children: displayLanguage }),
          /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs tabular-nums text-muted-foreground max-sm:hidden", children: t("codeBlock.lineCount", codeLineCountLabel(lineCount), { count: lineCount }) }),
          !ready && code.split("\n").some((line) => line.length > 72) && /* @__PURE__ */ jsxs("span", { className: "shrink-0 text-2xs text-muted-foreground max-sm:hidden", children: [
            scrollCueLabel,
            " ",
            /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\u2192" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "ml-auto flex shrink-0 items-center gap-1", children: [
            onEdit && /* @__PURE__ */ jsxs(TextAction, { size: "md", className: "text-soft", onClick: handleEdit, "aria-label": editLabel, children: [
              /* @__PURE__ */ jsx(Edit3, { "aria-hidden": true }),
              editLabel
            ] }),
            /* @__PURE__ */ jsxs(
              TextAction,
              {
                ref: copyButtonRef,
                size: "md",
                onClick: handleCopy,
                className: copied ? "text-success hover:text-success" : "text-soft",
                "aria-label": copied ? t("codeBlock.copied", t("copied", "Copied")) : copyFullLabel,
                children: [
                  copied ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true }),
                  copied ? t("copied", "Copied") : t("copy", "Copy")
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsx(
          "div",
          {
            ref: codeSurfaceRef,
            id: `${codeBlockId}-code`,
            onKeyDownCapture: handleCodeKeyDown,
            className: cn("min-w-0", showLineNumbers && !ready && "code-with-line-numbers"),
            children: lines ? /* @__PURE__ */ jsx("pre", { className: "yunui-code-scroll m-0 px-3 py-2 font-mono text-sm leading-6! focus-ring-inset", tabIndex: 0, "aria-label": codeRegionLabel, children: /* @__PURE__ */ jsx(
              CodeLines,
              {
                lines,
                showLineNumbers,
                marks: {
                  add: t("codeBlock.addedLine", "Added:"),
                  remove: t("codeBlock.removedLine", "Removed:"),
                  highlight: t("codeBlock.highlightedLine", "Highlighted:")
                }
              }
            ) }) : isLoading ? /* @__PURE__ */ jsx(
              "pre",
              {
                className: "yunui-code-scroll m-0 px-3 py-2 font-mono text-sm leading-6! focus-ring-inset",
                tabIndex: 0,
                "aria-label": codeRegionLabel,
                children: /* @__PURE__ */ jsx("code", { children: shownCode })
              }
            ) : /* @__PURE__ */ jsx(
              "div",
              {
                className: "shiki-wrapper not-fumadocs-codeblock text-sm [&_code]:bg-transparent! [&_pre]:bg-transparent! [&_pre]:px-3! [&_pre]:py-2!",
                dangerouslySetInnerHTML: { __html: highlightedCode }
              }
            )
          }
        ),
        copyError && /* @__PURE__ */ jsx("p", { role: "alert", className: "border-t border-hairline px-3 py-1.5 text-xs text-error", children: copyErrorLabel }),
        foldable && /* @__PURE__ */ jsxs(
          "button",
          {
            ref: disclosureRef,
            type: "button",
            "aria-expanded": expanded,
            "aria-controls": `${codeBlockId}-code`,
            onClick: toggleExpanded,
            className: cn(disclosureClass, "rounded-none border-t border-hairline px-3 text-xs text-soft"),
            children: [
              /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: expanded ? showLessLabel : showAllLabel }),
              /* @__PURE__ */ jsx(Chevron, { open: expanded })
            ]
          }
        )
      ]
    }
  );
}
function InlineCode({
  children,
  className
}) {
  return /* @__PURE__ */ jsx(
    "code",
    {
      className: cn(
        "yunui-inline-code px-[3px] py-px rounded-sm text-[0.92em] font-mono",
        "bg-(--accent-subtle) text-foreground",
        "wrap-break-word",
        className
      ),
      children
    }
  );
}
function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

export { CodeBlock, InlineCode };
//# sourceMappingURL=chunk-YOAMHAA5.js.map
//# sourceMappingURL=chunk-YOAMHAA5.js.map