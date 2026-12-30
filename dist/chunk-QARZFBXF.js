"use client";
// src/lib/focus-target.ts
function focusTarget(target) {
  if (!target.hasAttribute("tabindex")) {
    const outline = target.style.outline;
    target.setAttribute("tabindex", "-1");
    target.style.outline = "none";
    target.addEventListener("blur", () => {
      target.removeAttribute("tabindex");
      target.style.outline = outline;
    }, { once: true });
  }
  target.focus({ preventScroll: true });
}

export { focusTarget };
//# sourceMappingURL=chunk-QARZFBXF.js.map
//# sourceMappingURL=chunk-QARZFBXF.js.map