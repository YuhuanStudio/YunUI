"use client";
import { useCodeBlock, codeBlockText, CodeHeader, CodeName, CodeCopy, CodeCopyError, CodeFold, codeFrameClass, codeLineClass } from './chunk-77P3Q3LH.js';
import { codeLineCount, previewCode, translateCodeBlockLabel, CODE_BLOCK_FOLD_THRESHOLD, escapeHtml } from './chunk-2JACFU5A.js';
import { useHtml } from './chunk-MCXWJXX7.js';
import { revealHidden } from './chunk-7IMUBBTO.js';
import { TextAction } from './chunk-OKETOVS5.js';
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import { memo, useState, useRef, useId, useMemo } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var codeLinesText = (root) => Array.from(root?.querySelectorAll("[data-line-content]") ?? [], (el) => el.textContent ?? "").join("\n");
var LINE_TINT = { add: "bg-success-soft", remove: "bg-error-soft", highlight: "relative bg-muted-soft after:absolute after:left-1 after:top-1/2 after:h-(--line-length) after:w-(--line) after:-translate-y-1/2 after:rounded-(--line-end) after:bg-(--line-ink) after:content-['']", context: "" };
var numberClass = "mr-3 shrink-0 select-none text-right text-xs tabular-nums text-muted-foreground";
var Row = /* @__PURE__ */ memo(function Row2({ content, number, oldNumber, kind = "context", showNumber, showOld, digits, diff, mark, wrap, opens, closes }) {
  const width = { width: `${digits}ch` };
  return (
    // set 4px in from the block's edges (the code region pads 12px)
    /* @__PURE__ */ jsxs("span", { "data-line-kind": kind, className: cn("-mx-2 flex min-h-[1.5em] items-baseline px-2", LINE_TINT[kind], opens && "rounded-t-md", closes && "rounded-b-md"), children: [
      showOld && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: numberClass, style: width, children: oldNumber }),
      showNumber && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: numberClass, style: width, children: number }),
      diff && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("w-4 shrink-0 select-none", kind === "add" && "text-success", kind === "remove" && "text-error"), children: kind === "add" ? "+" : kind === "remove" ? "-" : "" }),
      mark && /* @__PURE__ */ jsxs("span", { className: "sr-only select-none", children: [
        mark,
        " "
      ] }),
      /* @__PURE__ */ jsx("span", { "data-line-content": "", className: wrap ? "min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]" : "whitespace-pre", children: typeof content === "string" ? revealHidden(content) : content })
    ] })
  );
});
var marked = (kind) => !!kind && kind !== "context";
function CodeLines({ lines, showLineNumbers, marks, wrap }) {
  const diff = lines.some((l) => l.kind === "add" || l.kind === "remove");
  const showOld = !!showLineNumbers && lines.some((l) => l.oldNumber !== void 0);
  const digits = Math.max(2, ...lines.map((l, i) => String(Math.max(l.number ?? i + 1, l.oldNumber ?? 0)).length));
  return /* @__PURE__ */ jsx("code", { className: cn("block font-mono text-foreground", wrap ? "w-full" : "w-max min-w-full"), children: lines.map(({ key, number, ...line }, i) => /* @__PURE__ */ jsx(
    Row,
    {
      ...line,
      number: number === void 0 ? i + 1 : number,
      showNumber: !!showLineNumbers,
      showOld,
      digits,
      diff,
      wrap,
      mark: line.kind && line.kind !== "context" ? marks[line.kind] : void 0,
      opens: marked(line.kind) && !marked(lines[i - 1]?.kind),
      closes: marked(line.kind) && !marked(lines[i + 1]?.kind)
    },
    key ?? i
  )) });
}
var KEYWORD = /^\b(import|from|const|let|var|return|print|def|class|function|if|else|for|while|async|await)\b/;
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
    const keywordMatch = remaining.match(KEYWORD);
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
    const lineNumber = showLineNumbers ? `<span class="table-cell select-none text-right pr-3 w-8 text-muted-foreground text-xs">${i + 1}</span>` : "";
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
  tabs,
  lines,
  children,
  wrap = false,
  onCopy
}) {
  const ready = lines !== void 0 || children != null;
  const translate = useYunUI().useT("common");
  const [activeTabId, setActiveTabId] = useState(null);
  const codeRegionRef = useRef(null);
  const codeBlockId = useId();
  const hasTabs = !ready && Boolean(tabs?.length);
  const activeTabData = hasTabs ? tabs?.find((tab) => tab.id === activeTabId) ?? tabs?.[0] : void 0;
  const resolvedActiveTabId = activeTabData?.id ?? null;
  const currentCode = (activeTabData ? activeTabData.code : code) ?? "";
  const currentLanguage = activeTabData?.language || language;
  const lineCount = lines ? lines.length : codeLineCount(currentCode);
  const knownCount = lines !== void 0 || !ready || code !== void 0;
  const foldable = !ready && lineCount > CODE_BLOCK_FOLD_THRESHOLD;
  const { copyState, copy, reset, expanded, toggle, onCodeKey, overflows, headerRef, copyRef, disclosureRef } = useCodeBlock({ payload: currentCode, foldable, region: () => codeRegionRef.current });
  const copied = copyState === "copied";
  const shownCode = revealHidden(foldable && !expanded ? previewCode(currentCode) : currentCode);
  const highlightedHtml = useMemo(
    () => ready ? "" : highlightCode(shownCode, showLineNumbers),
    [ready, shownCode, showLineNumbers]
  );
  const highlighted = useHtml(highlightedHtml);
  const text = codeBlockText((key, fallback, vars) => translateCodeBlockLabel(translate, key, fallback, vars), currentLanguage, lineCount, knownCount);
  const tabGroupLabel = translateCodeBlockLabel(translate, "tabGroup", "Code sample formats");
  useIsomorphicLayoutEffect(() => {
    if (activeTabId !== resolvedActiveTabId) setActiveTabId(resolvedActiveTabId);
  }, [activeTabId, resolvedActiveTabId]);
  const codeLinesOrText = () => lines ? codeLinesText(codeRegionRef.current) : codeRegionRef.current?.textContent ?? "";
  const handleCopy = async () => {
    if (await copy(ready && code === void 0 ? codeLinesOrText() : currentCode)) onCopy?.();
  };
  const handleTabChange = (id) => {
    setActiveTabId(id);
    reset();
  };
  const legacyCopy = translate("copy");
  const legacyCopied = translate("copied");
  const copyText = !legacyCopy || legacyCopy === "copy" || legacyCopy.endsWith(".copy") ? "Copy" : legacyCopy;
  const copiedText = !legacyCopied || legacyCopied === "copied" || legacyCopied.endsWith(".copied") ? "Copied" : legacyCopied;
  return /* @__PURE__ */ jsxs("div", { className: cn(codeFrameClass, codeLineClass, className), children: [
    /* @__PURE__ */ jsx(
      CodeHeader,
      {
        headerRef,
        language: filename && !hasTabs ? currentLanguage : void 0,
        lineCount: text.lineCount,
        scrollCue: overflows && text.scrollCue,
        actions: copyable && /* @__PURE__ */ jsx(CodeCopy, { buttonRef: copyRef, copied, onCopy: handleCopy, labels: { copy: copyText, copied: copiedText, full: text.copyFull, done: copiedText } }),
        children: hasTabs ? /* @__PURE__ */ jsx("div", { role: "group", "aria-label": tabGroupLabel, className: "-ml-1.5 flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", children: tabs.map((tab) => /* @__PURE__ */ jsx(
          TextAction,
          {
            "aria-pressed": activeTabData?.id === tab.id,
            onClick: () => handleTabChange(tab.id),
            className: cn("focus-ring-inset", activeTabData?.id === tab.id ? "bg-selected text-foreground" : "hover:bg-selected"),
            children: tab.label
          },
          tab.id
        )) }) : /* @__PURE__ */ jsx(CodeName, { filename, language: currentLanguage })
      }
    ),
    copyState === "failed" && /* @__PURE__ */ jsx(CodeCopyError, { children: text.copyError }),
    /* @__PURE__ */ jsx(
      "pre",
      {
        ref: codeRegionRef,
        id: `${codeBlockId}-code`,
        tabIndex: 0,
        "aria-label": text.region,
        onKeyDown: (event) => onCodeKey(event, event.currentTarget),
        className: cn("m-0 max-w-full overflow-x-auto overflow-y-hidden whitespace-pre bg-background px-3 py-2 font-mono text-sm leading-[1.5] focus-ring-inset", wrap && "whitespace-pre-wrap [overflow-wrap:anywhere] [&_.table-cell]:[overflow-wrap:anywhere]", showLineNumbers && !ready && "code-with-line-numbers"),
        children: lines ? /* @__PURE__ */ jsx(
          CodeLines,
          {
            lines,
            showLineNumbers,
            marks: text.marks,
            wrap
          }
        ) : ready ? /* @__PURE__ */ jsx("code", { className: "block font-mono text-foreground", children }) : /* @__PURE__ */ jsx("code", { className: "block font-mono text-foreground", dangerouslySetInnerHTML: highlighted })
      }
    ),
    foldable && /* @__PURE__ */ jsx(CodeFold, { buttonRef: disclosureRef, expanded, controls: `${codeBlockId}-code`, onToggle: toggle, children: expanded ? text.showLess : text.showAll })
  ] });
}

export { CodeBlock, CodeLines, codeLinesText };
//# sourceMappingURL=chunk-FQSKX7DZ.js.map
//# sourceMappingURL=chunk-FQSKX7DZ.js.map