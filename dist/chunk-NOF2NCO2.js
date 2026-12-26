"use client";
import { useYunUI } from './chunk-IE6T5X4A.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState } from 'react';
import { Globe } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

var SAFE_CHAT_BASE = "https://yunui.invalid";
function getSafeChatHref(value) {
  if (!value || /[\u0000-\u001f\u007f]/.test(value) || !value.trim()) return void 0;
  const href = value.trim();
  try {
    const parsed = new URL(href, SAFE_CHAT_BASE);
    if (!["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol)) return void 0;
    const external = (parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.origin !== SAFE_CHAT_BASE;
    return { href, external };
  } catch {
    return void 0;
  }
}
function getSafeChatImage(value) {
  if (!value || /[\u0000-\u001f\u007f]/.test(value) || !value.trim()) return void 0;
  const image = value.trim();
  try {
    const parsed = new URL(image, SAFE_CHAT_BASE);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? image : void 0;
  } catch {
    return void 0;
  }
}
function siteName(domain) {
  const host = domain.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").split(/[/:?#]/)[0].replace(/\.$/, "");
  if (!host || /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes("[") || !host.includes(".")) return "";
  const labels = host.split(".");
  const twoPart = labels.length >= 3 && labels.at(-1).length === 2 && /^(co|com|edu|ac|gov|org|net|or|ne|go)$/.test(labels.at(-2));
  return labels[labels.length - (twoPart ? 3 : 2)] ?? "";
}
var sourceMarkName = (source) => source.domain ? siteName(source.domain) : source.name.trim();
var sourceChipClass = "inline-flex h-5 min-w-0 max-w-full items-center gap-1 whitespace-nowrap rounded-full border border-hairline bg-muted px-1.5 text-2xs font-medium text-soft";
var sourceChipActionClass = "hit-area transition-colors duration-(--dur-fast) hover:bg-selected hover:text-foreground focus-ring";
function SourceMark({ src, name, size = 16, round = false, className, sized = false }) {
  const { Image } = useYunUI();
  const [failed, setFailed] = useState();
  const image = getSafeChatImage(src);
  const box = cn("shrink-0 bg-tile", !sized && "size-4", round ? "rounded-full" : "rounded-sm", className);
  const style = sized ? { width: size, height: size } : void 0;
  if (image && failed !== image)
    return /* @__PURE__ */ jsx(Image, { src: image, alt: "", width: size, height: size, className: cn("source-avatar object-cover", box), style, onError: () => setFailed(image) });
  const initial = (Array.from(name ?? "")[0] ?? "").toUpperCase();
  return /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("inline-flex items-center justify-center text-2xs font-semibold leading-none text-muted-foreground", box), style, children: initial || /* @__PURE__ */ jsx(Globe, { className: "size-3" }) });
}

export { SourceMark, getSafeChatHref, getSafeChatImage, siteName, sourceChipActionClass, sourceChipClass, sourceMarkName };
//# sourceMappingURL=chunk-NOF2NCO2.js.map
//# sourceMappingURL=chunk-NOF2NCO2.js.map