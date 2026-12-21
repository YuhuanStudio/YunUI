"use client";
// src/lib/composing.ts
function isComposingKey(event) {
  const e = "nativeEvent" in event ? event.nativeEvent : event;
  return e.isComposing || e.keyCode === 229;
}

export { isComposingKey };
//# sourceMappingURL=chunk-GSE44BC6.js.map
//# sourceMappingURL=chunk-GSE44BC6.js.map