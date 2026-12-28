"use client";
import { warmPatterns, grammarPatterns } from './chunk-Q7MVMEWH.js';
import { useContentDarkMode } from './chunk-YYRWZR4N.js';
import { afterPaint } from './chunk-7XJA2CCG.js';
import { useContentT } from './chunk-VQJ77RLL.js';
import { CodeLines, codeLinesText } from './chunk-PYJUVJSA.js';
import { useCodeBlock, codeBlockText, CodeHeader, CodeName, CodeCopy, CodeCopyError, codeLineClass, CodeFold, codeFrameClass } from './chunk-36IOFNOW.js';
import { codeLineCount, previewCode, CODE_BLOCK_FOLD_THRESHOLD } from './chunk-2JACFU5A.js';
import { revealHidden } from './chunk-7IMUBBTO.js';
import { TextAction } from './chunk-NHSJQR4H.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import { useState, useRef, useId, useMemo, useCallback, useEffect } from 'react';
import { Edit3 } from 'lucide-react';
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
var regexCache = /* @__PURE__ */ new Map();
var constructRegex;
function getContentHighlighter() {
  contentHighlighterPromise ??= Promise.all([import('shiki/core'), import('shiki/engine/javascript')]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine, defaultJavaScriptRegexConstructor }]) => {
    constructRegex = (pattern) => defaultJavaScriptRegexConstructor(pattern, { target: "auto" });
    return createHighlighterCore({ engine: createJavaScriptRegexEngine({ cache: regexCache }) });
  });
  contentHighlighterPromise.catch(() => {
    contentHighlighterPromise = void 0;
  });
  return contentHighlighterPromise;
}
async function ensureLanguage(highlighter, language) {
  if (language === "plaintext" || !languageLoadPromises.has(language) && highlighter.getLoadedLanguages().includes(language)) {
    return;
  }
  let pending = languageLoadPromises.get(language);
  if (!pending) {
    pending = (async () => {
      const registration = (await shikiLanguages[language]()).default;
      await highlighter.loadLanguage(registration);
      await warmPatterns(grammarPatterns(registration.at(-1)), regexCache, constructRegex);
    })();
    languageLoadPromises.set(language, pending);
    pending.catch(() => languageLoadPromises.delete(language));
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
    pending.catch(() => themeLoadPromises.delete(theme));
  }
  await pending;
}
function withPlainTail(html, tail, numbered) {
  const [rest, ...lines] = tail.split("\n").map((line) => line.replace(/&/g, "&amp;").replace(/</g, "&lt;"));
  const more = lines.map((line, i) => `
<span class="line"${numbered ? ` data-line="${numbered + i + 1}"` : ""}>${line}</span>`);
  return html.replace(/<\/span><\/code><\/pre>\s*$/, () => `${rest}</span>${more.join("")}</code></pre>`);
}
async function highlightToHtml(code, options) {
  const highlighter = await getContentHighlighter();
  await Promise.all([
    ensureLanguage(highlighter, options.lang),
    ensureTheme(highlighter, "github-light-default"),
    ensureTheme(highlighter, "github-dark-default")
  ]);
  return highlighter.codeToHtml(code, { ...options, themes: { light: "github-light-default", dark: "github-dark-default" }, defaultColor: false });
}
var WRAPPED_NUMBERS = "[&_.line]:pl-[2.375rem] [&_.line]:-indent-[2.375rem] [&_.line]:before:indent-0";
var HIGHLIGHT_EVERY_MS = 200;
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
  lines,
  wrap = false,
  onCopy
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
  const { copyState, copy, expanded, toggle, onCodeKey, overflows, headerRef, copyRef, disclosureRef } = useCodeBlock({
    payload: code,
    foldable,
    defaultExpanded,
    region: () => codeSurfaceRef.current?.querySelector("pre.yunui-code-scroll"),
    settled: !isLoading,
    drawn: highlightedCode
  });
  const copied = copyState === "copied";
  const fullCode = () => ready && children === void 0 ? codeLinesText(codeSurfaceRef.current) : code;
  const shownCode = revealHidden(foldable && !expanded ? previewCode(code) : code);
  const displayLanguage = (Object.prototype.hasOwnProperty.call(languageNames, language.toLowerCase()) ? languageNames[language.toLowerCase()] : language.toUpperCase()) || "CODE";
  const text = codeBlockText((key, fallback, vars) => t(`codeBlock.${key}`, fallback, vars), displayLanguage, lineCount);
  const codeRegionLabel = text.region;
  const editLabel = t("edit", "Edit");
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
  const latest = useRef({ code: "", language: "", showLineNumbers: false, highlightLines, label: "" });
  const pending = useRef(void 0);
  const lastRun = useRef(-HIGHLIGHT_EVERY_MS);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(pending.current);
      pending.current = void 0;
    };
  }, []);
  const highlight = useCallback(async () => {
    const job = latest.current;
    await afterPaint();
    let html;
    try {
      html = await highlightToHtml(job.code, {
        lang: resolveShikiLanguage(job.language || "plaintext"),
        transformers: [
          {
            pre(node) {
              node.properties.tabIndex = 0;
              node.properties["aria-label"] = job.label;
              node.properties.class = `${node.properties.class || ""} yunui-code-scroll`.trim();
            }
          },
          {
            line(node, line) {
              if (job.showLineNumbers) node.properties["data-line"] = line;
              if (job.highlightLines.includes(line)) {
                node.properties["class"] = `${node.properties["class"] || ""} highlighted-line`;
              }
            }
          }
        ]
      });
    } catch {
      if (alive.current) setIsLoading(true);
      return;
    }
    if (!alive.current || !latest.current.code.startsWith(job.code)) return;
    const since = latest.current.code.slice(job.code.length);
    if (since) html = withPlainTail(html, since, job.showLineNumbers ? job.code.split("\n").length : void 0);
    setHighlightedCode(html);
    setIsLoading(false);
  }, []);
  useIsomorphicLayoutEffect(() => {
    latest.current = { code: shownCode, language, showLineNumbers, highlightLines, label: codeRegionLabel };
  });
  useEffect(() => {
    if (ready || !near) return;
    if (pending.current !== void 0) return;
    pending.current = setTimeout(() => {
      pending.current = void 0;
      lastRun.current = performance.now();
      void highlight();
    }, Math.max(0, lastRun.current + HIGHLIGHT_EVERY_MS - performance.now()));
  }, [ready, near, shownCode, language, showLineNumbers, highlightKey, codeRegionLabel, highlight]);
  const handleCopy = async () => {
    if (await copy(fullCode())) onCopy?.();
  };
  const toggleExpanded = () => {
    setIsLoading(true);
    toggle();
  };
  const handleCodeKeyDown = (event) => {
    const region = event.target;
    if (region instanceof HTMLElement && region.tagName === "PRE" && region.hasAttribute("tabindex")) onCodeKey(event, region);
  };
  return /* @__PURE__ */ jsxs("div", { className: cn(codeFrameClass, className), children: [
    /* @__PURE__ */ jsx(
      CodeHeader,
      {
        headerRef,
        language: filename ? displayLanguage : void 0,
        lineCount: text.lineCount,
        scrollCue: overflows && text.scrollCue,
        actions: /* @__PURE__ */ jsxs(Fragment, { children: [
          onEdit && /* @__PURE__ */ jsxs(TextAction, { size: "md", className: "text-soft", onClick: handleEdit, "aria-label": editLabel, children: [
            /* @__PURE__ */ jsx(Edit3, { "aria-hidden": true }),
            editLabel
          ] }),
          /* @__PURE__ */ jsx(CodeCopy, { buttonRef: copyRef, copied, onCopy: handleCopy, labels: { copy: t("copy", "Copy"), copied: t("copied", "Copied"), full: text.copyFull, done: t("codeBlock.copied", t("copied", "Copied")) } })
        ] }),
        children: /* @__PURE__ */ jsx(CodeName, { filename, language: displayLanguage })
      }
    ),
    copyState === "failed" && /* @__PURE__ */ jsx(CodeCopyError, { children: text.copyError }),
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: codeSurfaceRef,
        id: `${codeBlockId}-code`,
        onKeyDownCapture: handleCodeKeyDown,
        className: cn("min-w-0", codeLineClass, wrap && "[&_pre]:whitespace-pre-wrap! [&_code]:w-full! [&_code]:min-w-0! [&_.line]:whitespace-pre-wrap! [&_pre]:[overflow-wrap:anywhere]", showLineNumbers && !ready && "code-with-line-numbers", wrap && showLineNumbers && !ready && WRAPPED_NUMBERS),
        children: lines ? /* @__PURE__ */ jsx("pre", { className: "yunui-code-scroll m-0 px-3 py-2 font-mono text-sm focus-ring-inset", tabIndex: 0, "aria-label": codeRegionLabel, children: /* @__PURE__ */ jsx(
          CodeLines,
          {
            lines,
            showLineNumbers,
            marks: text.marks,
            wrap
          }
        ) }) : isLoading ? /* @__PURE__ */ jsx(
          "pre",
          {
            className: "yunui-code-scroll m-0 px-3 py-2 font-mono text-sm focus-ring-inset",
            tabIndex: 0,
            "aria-label": codeRegionLabel,
            children: /* @__PURE__ */ jsx("code", { children: shownCode })
          }
        ) : /* @__PURE__ */ jsx(
          "div",
          {
            className: cn("shiki-wrapper not-fumadocs-codeblock text-sm [&_code]:bg-transparent! [&_pre]:bg-transparent! [&_pre]:px-3! [&_pre]:py-2!", isDark ? "[&_pre]:text-(--shiki-dark) [&_span]:text-(--shiki-dark) [&_span]:[font-style:var(--shiki-dark-font-style)]" : "[&_pre]:text-(--shiki-light) [&_span]:text-(--shiki-light) [&_span]:[font-style:var(--shiki-light-font-style)]"),
            dangerouslySetInnerHTML: { __html: highlightedCode }
          }
        )
      }
    ),
    foldable && /* @__PURE__ */ jsx(CodeFold, { buttonRef: disclosureRef, expanded, controls: `${codeBlockId}-code`, onToggle: toggleExpanded, children: expanded ? text.showLess : text.showAll })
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

export { CodeBlock, InlineCode };
//# sourceMappingURL=chunk-FGUI5IIL.js.map
//# sourceMappingURL=chunk-FGUI5IIL.js.map