"use client";
import { codeHeaderClass } from './chunk-TVYQ5JX7.js';
import { codeLineCount, previewCode, translateCodeBlockLabel, codeLineCountLabel, restoreCodeBlockScroll, scheduleCodeBlockScrollRestore, CODE_BLOCK_FOLD_THRESHOLD, captureCodeBlockScroll } from './chunk-LJGBPNNP.js';
import { TextAction, Chevron, disclosureClass } from './chunk-XYEYUS2E.js';
import { copyToClipboard } from './chunk-KCOW537J.js';
import { useYunUI } from './chunk-PQGWA4C6.js';
import { cn } from './chunk-B6TUHL4I.js';
import { memo, useState, useRef, useId, useMemo, useEffect, useLayoutEffect } from 'react';
import { Check, Copy } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
var codeLinesText = (root) => Array.from(root?.querySelectorAll("[data-line-content]") ?? [], (el) => el.textContent ?? "").join("\n");
var LINE_TINT = { add: "bg-success-soft", remove: "bg-error-soft", highlight: "relative bg-muted-soft after:absolute after:left-1 after:top-1/2 after:h-(--line-length) after:w-(--line) after:-translate-y-1/2 after:rounded-(--line-end) after:bg-(--line-ink) after:content-['']", context: "" };
var numberClass = "mr-3 shrink-0 select-none text-right text-xs tabular-nums text-muted-foreground";
var Row = /* @__PURE__ */ memo(function Row2({ content, number, oldNumber, kind = "context", showNumber, showOld, digits, diff, mark }) {
  const width = { width: `${digits}ch` };
  return /* @__PURE__ */ jsxs("span", { "data-line-kind": kind, className: cn("-mx-3 flex min-h-[1.5em] items-baseline px-3", LINE_TINT[kind]), children: [
    showOld && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: numberClass, style: width, children: oldNumber }),
    showNumber && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: numberClass, style: width, children: number }),
    diff && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("w-4 shrink-0 select-none", kind === "add" && "text-success", kind === "remove" && "text-error"), children: kind === "add" ? "+" : kind === "remove" ? "-" : "" }),
    mark && /* @__PURE__ */ jsxs("span", { className: "sr-only select-none", children: [
      mark,
      " "
    ] }),
    /* @__PURE__ */ jsx("span", { "data-line-content": "", className: "whitespace-pre", children: content })
  ] });
});
function CodeLines({ lines, showLineNumbers, marks }) {
  const diff = lines.some((l) => l.kind === "add" || l.kind === "remove");
  const showOld = !!showLineNumbers && lines.some((l) => l.oldNumber !== void 0);
  const digits = Math.max(2, ...lines.map((l, i) => String(Math.max(l.number ?? i + 1, l.oldNumber ?? 0)).length));
  return /* @__PURE__ */ jsx("code", { className: "block w-max min-w-full font-mono text-foreground", children: lines.map(({ key, number, ...line }, i) => /* @__PURE__ */ jsx(
    Row,
    {
      ...line,
      number: number === void 0 ? i + 1 : number,
      showNumber: !!showLineNumbers,
      showOld,
      digits,
      diff,
      mark: line.kind && line.kind !== "context" ? marks[line.kind] : void 0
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
  children
}) {
  const ready = lines !== void 0 || children != null;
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
  const hasTabs = !ready && Boolean(tabs?.length);
  const activeTabData = hasTabs ? tabs?.find((tab) => tab.id === activeTabId) ?? tabs?.[0] : void 0;
  const resolvedActiveTabId = activeTabData?.id ?? null;
  const currentCode = (activeTabData ? activeTabData.code : code) ?? "";
  const currentLanguage = activeTabData?.language || language;
  const previousCopyPayloadRef = useRef(currentCode);
  const lineCount = lines ? lines.length : codeLineCount(currentCode);
  const knownCount = lines !== void 0 || !ready || code !== void 0;
  const foldable = !ready && lineCount > CODE_BLOCK_FOLD_THRESHOLD;
  const shownCode = foldable && !expanded ? previewCode(currentCode) : currentCode;
  const highlightedHtml = useMemo(
    () => ready ? "" : highlightCode(shownCode, showLineNumbers),
    [ready, shownCode, showLineNumbers]
  );
  const codeRegionLabel = translateCodeBlockLabel(
    translate,
    "scrollRegion",
    knownCount ? `${currentLanguage} code, ${codeLineCountLabel(lineCount)}` : `${currentLanguage} code`,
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
  const codeLinesOrText = () => lines ? codeLinesText(codeRegionRef.current) : codeRegionRef.current?.textContent ?? "";
  const handleCopy = async () => {
    const requestId = ++copyRequestRef.current;
    const payload = ready && code === void 0 ? codeLinesOrText() : currentCode;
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
  return /* @__PURE__ */ jsxs("div", { className: cn("my-3 w-full min-w-0 overflow-hidden rounded-2xl border border-hairline bg-background", className), children: [
    /* @__PURE__ */ jsxs("div", { ref: headerRef, className: codeHeaderClass, children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 items-center gap-2", children: [
        hasTabs ? /* @__PURE__ */ jsx("div", { role: "group", "aria-label": tabGroupLabel, className: "-ml-1.5 flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]", children: tabs.map((tab) => /* @__PURE__ */ jsx(
          TextAction,
          {
            "aria-pressed": activeTabData?.id === tab.id,
            onClick: () => handleTabChange(tab.id),
            className: cn("focus-ring-inset", activeTabData?.id === tab.id ? "bg-selected text-foreground" : "hover:bg-selected"),
            children: tab.label
          },
          tab.id
        )) }) : /* @__PURE__ */ jsx("span", { className: cn("min-w-0 truncate text-xs font-medium text-soft", filename && "font-mono"), title: filename || currentLanguage, children: filename || currentLanguage }),
        filename && !hasTabs && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground", children: currentLanguage }),
        knownCount && /* @__PURE__ */ jsx("span", { className: cn("shrink-0 whitespace-nowrap text-2xs tabular-nums text-muted-foreground", hasTabs && "max-sm:hidden"), children: translateCodeBlockLabel(translate, "lineCount", codeLineCountLabel(lineCount), { count: lineCount }) }),
        currentCode.split("\n").some((line) => line.length > 72) && /* @__PURE__ */ jsxs("span", { className: "min-w-0 truncate text-2xs text-muted-foreground max-sm:hidden", children: [
          scrollCueLabel,
          " ",
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\u2192" })
        ] })
      ] }),
      copyable && /* @__PURE__ */ jsxs(
        TextAction,
        {
          ref: copyButtonRef,
          "aria-label": copied ? copiedText : copyFullLabel,
          onClick: handleCopy,
          className: cn("hover:bg-selected", copied && "text-success hover:text-success"),
          children: [
            copied ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true }),
            copied ? copiedText : copyText
          ]
        }
      )
    ] }),
    copyError && /* @__PURE__ */ jsx("p", { role: "alert", className: "border-b border-hairline px-3 py-1 text-xs text-error", children: copyErrorLabel }),
    /* @__PURE__ */ jsx(
      "pre",
      {
        ref: codeRegionRef,
        id: `${codeBlockId}-code`,
        tabIndex: 0,
        "aria-label": codeRegionLabel,
        onKeyDown: handleCodeKeyDown,
        className: cn("m-0 max-w-full overflow-x-auto overflow-y-hidden whitespace-pre bg-background px-3 py-2 font-mono text-sm leading-[1.5] focus-ring-inset", showLineNumbers && !ready && "code-with-line-numbers"),
        children: lines ? /* @__PURE__ */ jsx(
          CodeLines,
          {
            lines,
            showLineNumbers,
            marks: {
              add: translateCodeBlockLabel(translate, "addedLine", "Added:"),
              remove: translateCodeBlockLabel(translate, "removedLine", "Removed:"),
              highlight: translateCodeBlockLabel(translate, "highlightedLine", "Highlighted:")
            }
          }
        ) : ready ? /* @__PURE__ */ jsx("code", { className: "block font-mono text-foreground", children }) : /* @__PURE__ */ jsx("code", { className: "block font-mono text-foreground", dangerouslySetInnerHTML: { __html: highlightedHtml } })
      }
    ),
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
          expanded ? showLessLabel : showAllLabel,
          /* @__PURE__ */ jsx(Chevron, { open: expanded })
        ]
      }
    )
  ] });
}

export { CodeBlock, CodeLines, codeLinesText };
//# sourceMappingURL=chunk-MDGA3YMG.js.map
//# sourceMappingURL=chunk-MDGA3YMG.js.map