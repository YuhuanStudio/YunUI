"use client";

import * as React from "react";
import { useState, useEffect, useMemo, useCallback, useRef, useId } from "react";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { Edit3 } from "lucide-react";
import type { HighlighterGeneric, ShikiTransformer } from "shiki/core";
import { revealHidden } from "../lib/reveal-hidden";
import { cn } from "../lib/cn";
import { CodeCopy, CodeCopyError, CodeFold, CodeHeader, CodeName, codeBlockText, codeFrameClass, codeLineClass, useCodeBlock } from "../patterns/code-block-shell";
import { CodeLines, codeLinesText, type CodeLine } from "../patterns/code-block";
import { TextAction } from "../primitives/parts";
import { useContentT } from "./use-content-t";
import { useContentDarkMode } from "./use-content-dark-mode";
import { afterPaint } from "./after-paint";
import { grammarPatterns, warmPatterns } from "./warm-grammar";
import {
  CODE_BLOCK_FOLD_THRESHOLD,
  codeLineCount,
  previewCode,
} from "../lib/code-block";

export interface CodeBlockEditPayload {
  code: string;
  language: string;
  filename: string;
}

export interface CodeBlockProps {
  /** The code. With `lines` it is optional and only what gets copied and edited. */
  children?: string;
  /** Lines the host has already highlighted: Shiki is not loaded, `highlightLines` is ignored and nothing folds. */
  lines?: readonly CodeLine[];
  language?: string;
  showLineNumbers?: boolean;
  highlightLines?: number[];
  filename?: string;
  className?: string;
  /**
   * Show a long block (more than 16 lines) fully on first render instead of folded
   * behind "Show all". The disclosure stays, so the reader can still fold it.
   * Read once on mount.
   * @defaultValue false
   */
  defaultExpanded?: boolean;
  /** Long lines wrap instead of scrolling sideways. @defaultValue false */
  wrap?: boolean;
  /** Called after a copy that succeeded. */
  onCopy?: () => void;
  /**
   * When provided, an "Edit" button appears in the header and calls this with
   * the code payload (e.g. to open it in an editor/workspace). Hidden if unset.
   */
  onEdit?: (payload: CodeBlockEditPayload) => void;
}

const NO_HIGHLIGHT_LINES: number[] = [];

const languageNames: Record<string, string> = {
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
  text: "Plain Text",
};

const langExtMap: Record<string, string> = {
  typescript: "ts",
  javascript: "js",
  python: "py",
  bash: "sh",
  shell: "sh",
  markdown: "md",
};

// Do not import Shiki's top-level bundle here. That entry registers every
// grammar and theme, so application bundlers emit hundreds of language chunks
// even when a page only contains a JavaScript snippet. Keep the common LLM/code
// output languages explicit and lazy; an unknown fence still renders safely as
// plaintext instead of turning the entire language catalogue into app weight.
const shikiLanguages = {
  bash: () => import("shiki/langs/bash.mjs"),
  c: () => import("shiki/langs/c.mjs"),
  cpp: () => import("shiki/langs/cpp.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
  dockerfile: () => import("shiki/langs/dockerfile.mjs"),
  go: () => import("shiki/langs/go.mjs"),
  graphql: () => import("shiki/langs/graphql.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  java: () => import("shiki/langs/java.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  kotlin: () => import("shiki/langs/kotlin.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  php: () => import("shiki/langs/php.mjs"),
  powershell: () => import("shiki/langs/powershell.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  ruby: () => import("shiki/langs/ruby.mjs"),
  rust: () => import("shiki/langs/rust.mjs"),
  sass: () => import("shiki/langs/sass.mjs"),
  scss: () => import("shiki/langs/scss.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  svelte: () => import("shiki/langs/svelte.mjs"),
  swift: () => import("shiki/langs/swift.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  vue: () => import("shiki/langs/vue.mjs"),
  xml: () => import("shiki/langs/xml.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
} as const;

type ShikiLanguage = keyof typeof shikiLanguages;

const shikiLanguageAliases: Record<string, ShikiLanguage> = {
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
  zsh: "bash",
};

/*
 * The `-default` variants, not plain `github-dark` / `github-light`. These are
 * the themes GitHub itself moved to, and the older pair has a token colour that
 * fails WCAG AA in each mode — measured against each theme's own background:
 *
 *   github-light   #e36209 (constants/numbers)  3.49:1
 *   github-dark    #6a737d (comments)           3.93:1
 *
 * Both are text, both are below the 4.5:1 floor, and axe flagged the light one
 * on every page with a code sample. The `-default` variants have no failing
 * text token in either mode, and are visually near-identical.
 */
const shikiThemes = {
  "github-dark-default": () => import("shiki/themes/github-dark-default.mjs"),
  "github-light-default": () => import("shiki/themes/github-light-default.mjs"),
} as const;

type ShikiTheme = keyof typeof shikiThemes;
type ContentHighlighter = HighlighterGeneric<ShikiLanguage, ShikiTheme>;

let contentHighlighterPromise: Promise<ContentHighlighter> | undefined;
const languageLoadPromises = new Map<ShikiLanguage, Promise<void>>();
const themeLoadPromises = new Map<ShikiTheme, Promise<void>>();
/** The engine's compiled regexes, filled ahead of the first colouring (see warm-grammar.ts). */
const regexCache = new Map<string, RegExp | Error>();
let constructRegex: ((pattern: string) => RegExp) | undefined;

function getContentHighlighter(): Promise<ContentHighlighter> {
  // Shiki itself is fetched with the first block that is coloured, not with the component. The JavaScript regex
  // engine avoids a WASM payload and is sufficient for the curated grammar set above.
  contentHighlighterPromise ??= Promise.all([import("shiki/core"), import("shiki/engine/javascript")])
    .then(([{ createHighlighterCore }, { createJavaScriptRegexEngine, defaultJavaScriptRegexConstructor }]) => {
            constructRegex = (pattern) => defaultJavaScriptRegexConstructor(pattern, { target: "auto" });
            return createHighlighterCore({ engine: createJavaScriptRegexEngine({ cache: regexCache }) });
        }) as Promise<ContentHighlighter>;
  // a chunk that failed to arrive is asked for again by the next block
  contentHighlighterPromise.catch(() => { contentHighlighterPromise = undefined; });
  return contentHighlighterPromise;
}

async function ensureLanguage(
  highlighter: ContentHighlighter,
  language: ShikiLanguage | "plaintext",
) {
  // a language the highlighter lists may still be warming: the promise below is what says it is ready
  if (language === "plaintext" || (!languageLoadPromises.has(language) && highlighter.getLoadedLanguages().includes(language))) {
    return;
  }
  let pending = languageLoadPromises.get(language);
  if (!pending) {
    pending = (async () => {
      const registration = (await shikiLanguages[language]()).default;
      await highlighter.loadLanguage(registration);
      // the last registration is the language itself, those before it the ones it embeds
      await warmPatterns(grammarPatterns(registration.at(-1)), regexCache, constructRegex!);
    })();
    languageLoadPromises.set(language, pending);
    pending.catch(() => languageLoadPromises.delete(language));
  }
  await pending;
}

async function ensureTheme(highlighter: ContentHighlighter, theme: ShikiTheme) {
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

/**
 * Coloured lines, then text that came after them: the rest of the last line, and further lines as the highlighter
 * writes its own, since a coloured block shows line breaks only between such spans.
 */
function withPlainTail(html: string, tail: string, numbered?: number) {
  const [rest, ...lines] = tail.split("\n").map((line) => line.replace(/&/g, "&amp;").replace(/</g, "&lt;"));
  const more = lines.map((line, i) => `\n<span class="line"${numbered ? ` data-line="${numbered + i + 1}"` : ""}>${line}</span>`);
  return html.replace(/<\/span><\/code><\/pre>\s*$/, () => `${rest}</span>${more.join("")}</code></pre>`);
}

async function highlightToHtml(
  code: string,
  options: {
    lang: ShikiLanguage | "plaintext";
    transformers?: ShikiTransformer[];
  },
) {
  const highlighter = await getContentHighlighter();
  await Promise.all([
    ensureLanguage(highlighter, options.lang),
    ensureTheme(highlighter, "github-light-default"),
    ensureTheme(highlighter, "github-dark-default"),
  ]);
  // Both colours are written as variables and the class of the page picks one: a theme switch highlights nothing again.
  return highlighter.codeToHtml(code, { ...options, themes: { light: "github-light-default", dark: "github-dark-default" }, defaultColor: false });
}

/** A wrapped line goes on under its own text, not under its number (1.5rem of number and the 0.875rem after it). */
const WRAPPED_NUMBERS = "[&_.line]:pl-[2.375rem] [&_.line]:-indent-[2.375rem] [&_.line]:before:indent-0";

/** A block that grows (an answer arriving) is coloured at most this often, and once more at the end. */
const HIGHLIGHT_EVERY_MS = 200;

function resolveShikiLanguage(language: string): ShikiLanguage | "plaintext" {
  const normalized = language.trim().toLowerCase();
  if (!normalized || normalized === "text" || normalized === "plaintext") {
    return "plaintext";
  }
  if (Object.prototype.hasOwnProperty.call(shikiLanguages, normalized)) return normalized as ShikiLanguage;
  return Object.prototype.hasOwnProperty.call(shikiLanguageAliases, normalized)
    ? shikiLanguageAliases[normalized]
    : "plaintext";
}

/**
 * Syntax-highlighted code block powered by Shiki (accurate, VS Code-grade
 * highlighting for common application and LLM output languages). Shiki core,
 * the selected grammar, and the selected theme load on demand. Supports line
 * numbers, highlighted lines, a filename header, copy, and an optional edit
 * action. Unknown fence labels degrade to escaped plaintext.
 */
export function CodeBlock({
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
  onCopy,
}: CodeBlockProps) {
  const ready = lines !== undefined;
  const [highlightedCode, setHighlightedCode] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const isDark = useContentDarkMode();
  const t = useContentT();
  const codeSurfaceRef = useRef<HTMLDivElement>(null);
  const codeBlockId = useId();
  // a host passes a new array on every render; only its contents should highlight again
  const highlightKey = highlightLines.join(",");

  const code = useMemo(
    () => (typeof children === "string" ? children : String(children ?? "")),
    [children],
  );
  const lineCount = lines ? lines.length : codeLineCount(code);
  const foldable = !ready && lineCount > CODE_BLOCK_FOLD_THRESHOLD;
  const { copyState, copy, expanded, toggle, onCodeKey, overflows, headerRef, copyRef, disclosureRef } = useCodeBlock({
    payload: code,
    foldable,
    defaultExpanded,
    region: () => codeSurfaceRef.current?.querySelector<HTMLElement>("pre.yunui-code-scroll"),
    settled: !isLoading,
    drawn: highlightedCode,
  });
  const copied = copyState === "copied";
  // with `lines` and no string, the text is read off the rows when it is asked for
  const fullCode = () => (ready && children === undefined ? codeLinesText(codeSurfaceRef.current) : code);
  // what is drawn; copying takes the code as it was given
  const shownCode = revealHidden(foldable && !expanded ? previewCode(code) : code);

  const displayLanguage =
    (Object.prototype.hasOwnProperty.call(languageNames, language.toLowerCase())
      ? languageNames[language.toLowerCase()]
      : language.toUpperCase()) || "CODE";
  const text = codeBlockText((key, fallback, vars) => t(`codeBlock.${key}`, fallback, vars), displayLanguage, lineCount);
  const codeRegionLabel = text.region;
  const editLabel = t("edit", "Edit");

  const handleEdit = useCallback(() => {
    if (!onEdit) return;
    const ext = langExtMap[language?.toLowerCase()] || language || "txt";
    onEdit({ code: fullCode(), language, filename: filename || `snippet.${ext}` });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fullCode reads the props listed
  }, [onEdit, code, language, filename, ready, children]);

  // Highlighting is the dearest thing a page of code does at load: a block waits until it is nearly in view,
  // showing the same lines uncoloured.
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

  // What is to be coloured now; a run takes whatever is newest when its turn comes, so tokens arriving faster than
  // the colouring can neither pile runs up nor put it off for ever.
  const latest = useRef({ code: "", language: "", showLineNumbers: false, highlightLines, label: "" });
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastRun = useRef(-HIGHLIGHT_EVERY_MS);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(pending.current);
      pending.current = undefined;
    };
  }, []);

  const highlight = useCallback(async () => {
    const job = latest.current;
    await afterPaint();
    let html: string;
    try {
      html = await highlightToHtml(job.code, {
        lang: resolveShikiLanguage(job.language || "plaintext"),
        transformers: [
          {
            pre(node) {
              node.properties.tabIndex = 0;
              node.properties["aria-label"] = job.label;
              node.properties.class = `${node.properties.class || ""} yunui-code-scroll`.trim();
            },
          },
          {
            line(node, line) {
              if (job.showLineNumbers) node.properties["data-line"] = line;
              if (job.highlightLines.includes(line)) {
                node.properties["class"] =
                  `${node.properties["class"] || ""} highlighted-line`;
              }
            },
          },
        ],
      });
    } catch {
      // the plain block stays: readable, current and the same height
      if (alive.current) setIsLoading(true);
      return;
    }
    // a result for text the block has since grown past is still the best there is; one for other text is not
    if (!alive.current || !latest.current.code.startsWith(job.code)) return;
    // what arrived while this was coloured stands after it, plain, until the next run: text never leaves the screen
    const since = latest.current.code.slice(job.code.length);
    if (since) html = withPlainTail(html, since, job.showLineNumbers ? job.code.split("\n").length : undefined);
    setHighlightedCode(html);
    setIsLoading(false);
  }, []);

  // At the commit, not after it: a result that lands between a commit and its effects must already know what is on
  // screen, or it puts an older, shorter text back.
  useIsomorphicLayoutEffect(() => {
    latest.current = { code: shownCode, language, showLineNumbers, highlightLines, label: codeRegionLabel };
  });
  useEffect(() => {
    if (ready || !near) return;
    if (pending.current !== undefined) return;
    pending.current = setTimeout(() => {
      pending.current = undefined;
      lastRun.current = performance.now();
      void highlight();
    }, Math.max(0, lastRun.current + HIGHLIGHT_EVERY_MS - performance.now()));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- highlightKey stands for highlightLines
  }, [ready, near, shownCode, language, showLineNumbers, highlightKey, codeRegionLabel, highlight]);

  const handleCopy = async () => {
    if (await copy(fullCode())) onCopy?.();
  };

  const toggleExpanded = () => {
    setIsLoading(true);
    toggle();
  };

  const handleCodeKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const region = event.target;
    if (region instanceof HTMLElement && region.tagName === "PRE" && region.hasAttribute("tabindex")) onCodeKey(event, region);
  };

  return (
    <div className={cn(codeFrameClass, className)}>
      <CodeHeader
        headerRef={headerRef}
        language={filename ? displayLanguage : undefined}
        lineCount={text.lineCount}
        scrollCue={overflows && text.scrollCue}
        actions={<>
          {onEdit && (
            <TextAction size="md" className="text-soft" onClick={handleEdit} aria-label={editLabel}>
              <Edit3 aria-hidden />
              {editLabel}
            </TextAction>
          )}
          <CodeCopy buttonRef={copyRef} copied={copied} onCopy={handleCopy} labels={{ copy: t("copy", "Copy"), copied: t("copied", "Copied"), full: text.copyFull, done: t("codeBlock.copied", t("copied", "Copied")) }} />
        </>}
      >
        <CodeName filename={filename} language={displayLanguage} />
      </CodeHeader>
      {copyState === "failed" && <CodeCopyError>{text.copyError}</CodeCopyError>}
      <div
        ref={codeSurfaceRef}
        id={`${codeBlockId}-code`}
        onKeyDownCapture={handleCodeKeyDown}
        className={cn("min-w-0", codeLineClass, wrap && "[&_pre]:whitespace-pre-wrap! [&_code]:w-full! [&_code]:min-w-0! [&_.line]:whitespace-pre-wrap! [&_pre]:[overflow-wrap:anywhere]", showLineNumbers && !ready && "code-with-line-numbers", wrap && showLineNumbers && !ready && WRAPPED_NUMBERS)}
      >
        {/* the padding is on the scrolling <pre>, so code lines up with the header and the rail of a
            highlighted line, drawn left of the code, is not clipped */}
        {lines ? (
          <pre className="yunui-code-scroll m-0 px-3 py-2 font-mono text-sm focus-ring-inset" tabIndex={0} aria-label={codeRegionLabel}>
            <CodeLines
              lines={lines}
              showLineNumbers={showLineNumbers}
              marks={text.marks}
              wrap={wrap}
            />
          </pre>
        ) : isLoading ? (
          <pre
            className="yunui-code-scroll m-0 px-3 py-2 font-mono text-sm focus-ring-inset"
            tabIndex={0}
            aria-label={codeRegionLabel}
          >
            <code>{shownCode}</code>
          </pre>
        ) : (
          <div
            // the second class opts out of the padding Fumadocs gives every highlighted line
            className={cn("shiki-wrapper not-fumadocs-codeblock text-sm [&_code]:bg-transparent! [&_pre]:bg-transparent! [&_pre]:px-3! [&_pre]:py-2!", isDark ? "[&_pre]:text-(--shiki-dark) [&_span]:text-(--shiki-dark) [&_span]:[font-style:var(--shiki-dark-font-style)]" : "[&_pre]:text-(--shiki-light) [&_span]:text-(--shiki-light) [&_span]:[font-style:var(--shiki-light-font-style)]")}
            dangerouslySetInnerHTML={{ __html: highlightedCode }}
          />
        )}
      </div>
      {foldable && (
        <CodeFold buttonRef={disclosureRef} expanded={expanded} controls={`${codeBlockId}-code`} onToggle={toggleExpanded}>
          {expanded ? text.showLess : text.showAll}
        </CodeFold>
      )}
    </div>
  );
}

/** Inline code (`` `code` ``) — used by the markdown renderer. */
export function InlineCode({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <code
      className={cn(
        "yunui-inline-code px-[3px] py-px rounded-sm text-[0.92em] font-mono",
        "bg-(--accent-subtle) text-foreground",
        "wrap-break-word",
        className,
      )}
    >
      {children}
    </code>
  );
}
