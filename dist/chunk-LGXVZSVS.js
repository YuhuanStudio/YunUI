"use client";
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';

// src/lib/page-shield.tsx
var STILL_BODY = "data-yunui-still-body";
var holders = 0;
var held = [];
function hold() {
  holders += 1;
  if (holders > 1) return;
  if (window.innerWidth === document.documentElement.clientWidth && (getComputedStyle(document.body).position || "static") === "static") {
    document.body.setAttribute(STILL_BODY, "");
  }
  held = Array.from(document.body.children).filter((el) => el instanceof HTMLElement && !el.style.pointerEvents && getComputedStyle(el).pointerEvents === "auto");
  for (const el of held) el.style.pointerEvents = "auto";
}
function release() {
  holders -= 1;
  if (holders > 0) return;
  for (const el of held) el.style.pointerEvents = "";
  held = [];
  document.body.removeAttribute(STILL_BODY);
}
function useCalmPage() {
  useIsomorphicLayoutEffect(() => {
    hold();
    return () => void setTimeout(release, 300);
  }, []);
}
function PageShield() {
  useCalmPage();
  useIsomorphicLayoutEffect(() => {
    const shield = document.createElement("div");
    shield.setAttribute("aria-hidden", "true");
    shield.setAttribute("data-yunui-shield", "");
    shield.style.cssText = "position:fixed;inset:0;z-index:50;pointer-events:auto";
    let touched = false;
    shield.addEventListener("pointerdown", (event) => {
      touched = event.pointerType !== "mouse";
    });
    document.body.append(shield);
    return () => {
      if (!touched) return shield.remove();
      shield.addEventListener("click", (event) => {
        event.stopPropagation();
        shield.remove();
      });
      setTimeout(() => shield.remove(), 500);
    };
  }, []);
  return null;
}

export { PageShield, useCalmPage };
//# sourceMappingURL=chunk-LGXVZSVS.js.map
//# sourceMappingURL=chunk-LGXVZSVS.js.map