"use client";
import { codeLineCountLabel, restoreCodeBlockScroll, scheduleCodeBlockScrollRestore, captureCodeBlockScroll } from './chunk-2JACFU5A.js';
import { CopyAction } from './chunk-QOWRJLW4.js';
import { useIsomorphicLayoutEffect } from './chunk-BOTAN3QO.js';
import { Chevron, disclosureClass } from './chunk-XYEYUS2E.js';
import { useCopy } from './chunk-SYYXWRZU.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useRef, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var codeLineClass = "[&_pre]:text-sm! [&_pre]:leading-[1.5]! [&_code]:text-[length:inherit]! [&_code]:leading-[1.5]! [&_.line]:leading-[1.5]!";
var codeFrameClass = "my-3 w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-background";
function codeBlockText(t, language, lineCount, knownCount = true) {
  const count = codeLineCountLabel(lineCount);
  return {
    region: t("scrollRegion", knownCount ? `${language} code, ${count}` : `${language} code`, { language, count: lineCount }),
    lineCount: knownCount ? t("lineCount", count, { count: lineCount }) : void 0,
    copyFull: t("copyFull", "Copy full code"),
    copyError: t("copyError", "Clipboard access was denied. Select the code and copy it manually."),
    scrollCue: t("scrollHorizontally", "Scroll horizontally"),
    showAll: t("showAll", `Show all ${lineCount} lines`, { count: lineCount }),
    showLess: t("showLess", "Show less"),
    marks: {
      add: t("addedLine", "Added:"),
      remove: t("removedLine", "Removed:"),
      highlight: t("highlightedLine", "Highlighted:")
    }
  };
}
function useCodeBlock({ payload, foldable, defaultExpanded = false, region, settled = true, drawn }) {
  const { state, copy, reset } = useCopy();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const headerRef = useRef(null);
  const copyRef = useRef(null);
  const disclosureRef = useRef(null);
  const scroll = useRef(null);
  const focusCode = useRef(false);
  const focusDisclosure = useRef(false);
  const last = useRef(payload);
  useIsomorphicLayoutEffect(() => {
    if (last.current === payload) return;
    last.current = payload;
    reset();
  }, [payload, reset]);
  useIsomorphicLayoutEffect(() => {
    const snapshot = scroll.current;
    if (!snapshot) return;
    if (!expanded && focusDisclosure.current) {
      focusDisclosure.current = false;
      disclosureRef.current?.focus({ preventScroll: true });
    }
    const code = expanded && settled && focusCode.current ? region() : null;
    if (code) {
      focusCode.current = false;
      code.focus({ preventScroll: true });
    }
    restoreCodeBlockScroll(snapshot);
    return scheduleCodeBlockScrollRestore(snapshot, () => {
      if (scroll.current === snapshot && settled) scroll.current = null;
    });
  }, [expanded, settled, drawn]);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const code = region();
    if (!code) return;
    const measure = () => setOverflows(code.scrollWidth > code.clientWidth + 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(code);
    return () => observer.disconnect();
  }, [payload, expanded, settled, drawn]);
  const toggle = () => {
    scroll.current = captureCodeBlockScroll(disclosureRef.current);
    focusCode.current = !expanded;
    focusDisclosure.current = expanded;
    setExpanded(!expanded);
  };
  const onCodeKey = (event, code) => {
    if (foldable && expanded && event.key === "Tab") {
      const buttons = headerRef.current?.querySelectorAll("button");
      const next = event.shiftKey ? copyRef.current ?? buttons?.[buttons.length - 1] : disclosureRef.current;
      if (next) {
        event.preventDefault();
        next.focus();
      }
      return;
    }
    const step = event.key === "ArrowRight" ? 48 : event.key === "ArrowLeft" ? -48 : 0;
    if (!step || code.scrollWidth <= code.clientWidth) return;
    const before = code.scrollLeft;
    code.scrollLeft += step;
    if (code.scrollLeft !== before) event.preventDefault();
  };
  return { copyState: state, copy, reset, expanded, toggle, onCodeKey, overflows, headerRef, copyRef, disclosureRef };
}
function CodeHeader({ headerRef, children, language, lineCount, scrollCue, actions }) {
  return /* @__PURE__ */ jsxs("div", { ref: headerRef, className: "flex h-9 min-w-0 items-center gap-2 border-b border-hairline bg-muted pl-3 pr-1.5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 items-center gap-2", children: [
      children,
      language && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground max-sm:hidden", children: language }),
      lineCount && /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap text-2xs tabular-nums text-muted-foreground max-sm:hidden", children: lineCount }),
      scrollCue && /* @__PURE__ */ jsxs("span", { className: "min-w-0 truncate text-2xs text-muted-foreground max-sm:hidden", children: [
        scrollCue,
        " ",
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\u2192" })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: actions })
  ] });
}
var CodeName = ({ filename, language }) => /* @__PURE__ */ jsx("span", { className: cn("min-w-0 truncate text-xs font-medium text-soft", filename && "font-mono"), title: filename || language, children: filename || language });
function CodeCopy({ buttonRef, copied, onCopy, labels }) {
  return /* @__PURE__ */ jsx(CopyAction, { ref: buttonRef, size: "md", copied, onClick: onCopy, "aria-label": copied ? labels.done : labels.full, className: cn("hover:bg-selected", copied ? "text-success hover:text-success" : "text-soft"), children: copied ? labels.copied : labels.copy });
}
var CodeCopyError = ({ children }) => /* @__PURE__ */ jsx("p", { role: "alert", className: "border-b border-hairline px-3 py-1.5 text-xs text-error", children });
function CodeFold({ buttonRef, expanded, controls, onToggle, children }) {
  return /* @__PURE__ */ jsxs("button", { ref: buttonRef, type: "button", "aria-expanded": expanded, "aria-controls": controls, onClick: onToggle, className: cn(disclosureClass, "rounded-none border-t border-hairline px-3 text-xs text-soft"), children: [
    /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children }),
    /* @__PURE__ */ jsx(Chevron, { open: expanded })
  ] });
}

export { CodeCopy, CodeCopyError, CodeFold, CodeHeader, CodeName, codeBlockText, codeFrameClass, codeLineClass, useCodeBlock };
//# sourceMappingURL=chunk-2CAHLRDT.js.map
//# sourceMappingURL=chunk-2CAHLRDT.js.map