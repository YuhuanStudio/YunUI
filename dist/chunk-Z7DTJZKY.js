"use client";
// src/lib/clipboard.ts
async function copyToClipboard(text) {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
  }
  let textarea;
  const previousFocus = typeof document !== "undefined" ? document.activeElement : null;
  try {
    textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    return ok;
  } catch {
    return false;
  } finally {
    textarea?.remove();
    if (typeof HTMLElement !== "undefined" && previousFocus instanceof HTMLElement && previousFocus.isConnected) {
      previousFocus.focus({ preventScroll: true });
    }
  }
}
async function copyRich(html, text) {
  if (typeof ClipboardItem !== "undefined" && typeof navigator !== "undefined" && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })
      ]);
      return true;
    } catch {
    }
  }
  return copyToClipboard(text);
}

export { copyRich, copyToClipboard };
//# sourceMappingURL=chunk-Z7DTJZKY.js.map
//# sourceMappingURL=chunk-Z7DTJZKY.js.map