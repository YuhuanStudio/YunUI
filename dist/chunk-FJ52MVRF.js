"use client";
import { useYunUI } from './chunk-GWD5W5F5.js';
import { useCallback } from 'react';

// src/lib/code-block.ts
var CODE_BLOCK_FOLD_THRESHOLD = 16;
var CODE_BLOCK_PREVIEW_LINES = 8;
function codeLineCount(code) {
  return code.split("\n").length;
}
function codeLineCountLabel(count) {
  return count === 1 ? "1 line" : `${count} lines`;
}
function previewCode(code) {
  return code.split("\n").slice(0, CODE_BLOCK_PREVIEW_LINES).join("\n");
}
function translateCodeBlockLabel(translate, key, fallback, vars) {
  const translationKey = `codeBlock.${key}`;
  try {
    const value = translate(translationKey, vars);
    if (!value || value === translationKey || value.endsWith(`.${translationKey}`)) {
      return fallback;
    }
    return value;
  } catch {
    return fallback;
  }
}
function captureCodeBlockScroll(anchor) {
  const elements = [];
  for (let element = anchor?.parentElement ?? null; element; element = element.parentElement) {
    if (element.scrollHeight > element.clientHeight + 1 || element.scrollWidth > element.clientWidth + 1) {
      elements.push({ element, top: element.scrollTop, left: element.scrollLeft });
    }
  }
  return {
    elements,
    windowX: typeof window === "undefined" ? 0 : window.scrollX,
    windowY: typeof window === "undefined" ? 0 : window.scrollY
  };
}
function restoreCodeBlockScroll(snapshot) {
  for (const { element, top, left } of snapshot.elements) {
    if (!element.isConnected) continue;
    if (element.scrollTop !== top) element.scrollTop = top;
    if (element.scrollLeft !== left) element.scrollLeft = left;
  }
  if (typeof window !== "undefined" && (window.scrollX !== snapshot.windowX || window.scrollY !== snapshot.windowY)) {
    window.scrollTo(snapshot.windowX, snapshot.windowY);
  }
}
function scheduleCodeBlockScrollRestore(snapshot, onRestored) {
  if (typeof window === "undefined") return () => {
  };
  const frames = [];
  frames.push(window.requestAnimationFrame(() => {
    frames.push(window.requestAnimationFrame(() => {
      restoreCodeBlockScroll(snapshot);
      onRestored?.();
    }));
  }));
  return () => frames.forEach((frame) => window.cancelAnimationFrame(frame));
}
function useContentT() {
  const t = useYunUI().useT("content");
  return useCallback(
    (key, fallback, vars) => {
      try {
        const value = t(key, vars);
        if (!value || value === key || value.endsWith(`.${key}`)) return fallback;
        return value;
      } catch {
        return fallback;
      }
    },
    [t]
  );
}

export { CODE_BLOCK_FOLD_THRESHOLD, captureCodeBlockScroll, codeLineCount, codeLineCountLabel, previewCode, restoreCodeBlockScroll, scheduleCodeBlockScrollRestore, translateCodeBlockLabel, useContentT };
//# sourceMappingURL=chunk-FJ52MVRF.js.map
//# sourceMappingURL=chunk-FJ52MVRF.js.map