"use client";
// src/lib/fit-textarea.ts
var sizesItself = () => typeof CSS !== "undefined" && CSS.supports?.("field-sizing", "content") === true;
function fitHeight(el, max) {
  el.style.height = "auto";
  const height = el.scrollHeight + el.offsetHeight - el.clientHeight;
  el.style.height = `${Math.min(height, max)}px`;
  el.style.overflowY = height > max ? "auto" : "hidden";
}

export { fitHeight, sizesItself };
//# sourceMappingURL=chunk-Q63IMTIT.js.map
//# sourceMappingURL=chunk-Q63IMTIT.js.map