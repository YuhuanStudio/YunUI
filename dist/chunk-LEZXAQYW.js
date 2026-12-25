"use client";
import { useContentDarkMode } from './chunk-YYRWZR4N.js';
import { afterPaint } from './chunk-7XJA2CCG.js';
import { CodeLines, codeLinesText } from './chunk-ZBI6AYPQ.js';
import { useCodeBlock, CodeHeader, CodeName, CodeCopy, CodeCopyError, CodeFold, codeFrameClass } from './chunk-I6PWDMYP.js';
import { codeLineCount, previewCode, codeLineCountLabel, CODE_BLOCK_FOLD_THRESHOLD } from './chunk-5OJ24ZUI.js';
import { useContentT } from './chunk-E5RZNAEW.js';
import { TextAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useRef, useId, useMemo, useCallback, useEffect } from 'react';
import { Edit3 } from 'lucide-react';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var NO_HIGHLIGHT_LINES = [];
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
  const [highlightedCode, setHighlightedCode] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const isDark = useContentDarkMode();
  const t = useContentT();
  const codeSurfaceRef = useRef(null);
  const codeBlockId = useId();
  const highlightKey = highlightLines.join(",");
  const code = useMemo(
    () => typeof children === "string" ? children : String(children ?? ""),
    [children]
  );
  const lineCount = lines ? lines.length : codeLineCount(code);
  const foldable = !ready && lineCount > CODE_BLOCK_FOLD_THRESHOLD;
  const { copyState, copy, expanded, toggle, onCodeKey, headerRef, copyRef, disclosureRef } = useCodeBlock({
    payload: code,
    foldable,
    defaultExpanded,
    region: () => codeSurfaceRef.current?.querySelector("pre.yunui-code-scroll"),
    settled: !isLoading,
    drawn: highlightedCode
  });
  const copied = copyState === "copied";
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
  const handleEdit = useCallback(() => {
    if (!onEdit) return;
    const ext = langExtMap[language?.toLowerCase()] || language || "txt";
    onEdit({ code: fullCode(), language, filename: filename || `snippet.${ext}` });
  }, [onEdit, code, language, filename, ready, children]);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const surface = codeSurfaceRef.current;
    if (ready || near || !surface) return;
    if (typeof IntersectionObserver === "undefined") return setNear(true);
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setNear(true);
    }, { rootMargin: "600px 0px" });
    observer.observe(surface);
    return () => observer.disconnect();
  }, [ready, near]);
  useEffect(() => {
    if (ready || !near) return;
    let cancelled = false;
    async function highlight() {
      try {
        const theme = isDark ? "github-dark-default" : "github-light-default";
        const lang = resolveShikiLanguage(language || "plaintext");
        await afterPaint();
        if (cancelled) return;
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
  }, [ready, near, shownCode, language, isDark, showLineNumbers, highlightKey, codeRegionLabel]);
  const handleCopy = () => copy(fullCode());
  const toggleExpanded = () => {
    setIsLoading(true);
    toggle();
  };
  const handleCodeKeyDown = (event) => {
    const region = event.target;
    if (region instanceof HTMLElement && region.tagName === "PRE" && region.tabIndex >= 0) onCodeKey(event, region);
  };
  return /* @__PURE__ */ jsxs("div", { className: cn(codeFrameClass, className), children: [
    /* @__PURE__ */ jsx(
      CodeHeader,
      {
        headerRef,
        language: filename ? displayLanguage : void 0,
        lineCount: t("codeBlock.lineCount", codeLineCountLabel(lineCount), { count: lineCount }),
        scrollCue: !ready && code.split("\n").some((line) => line.length > 72) && scrollCueLabel,
        actions: /* @__PURE__ */ jsxs(Fragment, { children: [
          onEdit && /* @__PURE__ */ jsxs(TextAction, { size: "md", className: "text-soft", onClick: handleEdit, "aria-label": editLabel, children: [
            /* @__PURE__ */ jsx(Edit3, { "aria-hidden": true }),
            editLabel
          ] }),
          /* @__PURE__ */ jsx(CodeCopy, { buttonRef: copyRef, copied, onCopy: handleCopy, labels: { copy: t("copy", "Copy"), copied: t("copied", "Copied"), full: copyFullLabel, done: t("codeBlock.copied", t("copied", "Copied")) } })
        ] }),
        children: /* @__PURE__ */ jsx(CodeName, { filename, language: displayLanguage })
      }
    ),
    copyState === "failed" && /* @__PURE__ */ jsx(CodeCopyError, { children: copyErrorLabel }),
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
    foldable && /* @__PURE__ */ jsx(CodeFold, { buttonRef: disclosureRef, expanded, controls: `${codeBlockId}-code`, onToggle: toggleExpanded, children: expanded ? showLessLabel : showAllLabel })
  ] });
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
//# sourceMappingURL=chunk-LEZXAQYW.js.map
//# sourceMappingURL=chunk-LEZXAQYW.js.map