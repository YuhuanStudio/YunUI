"use client";

// How a source is drawn, once: its mark, its chip and its URL rules. ChatSources, StreamingText, ContextCards
// and InlineCitation compose these. Internal: the package exports them only through those components.

import * as React from "react";
import { useState } from "react";
import { Globe } from "lucide-react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";

const SAFE_CHAT_BASE = "https://yunui.invalid";

/** Shared, conservative URL validation for chat source links and preview images. */
export function getSafeChatHref(value?: string): { href: string; external: boolean } | undefined {
  if (!value || /[\u0000-\u001f\u007f]/.test(value) || !value.trim()) return undefined;
  const href = value.trim();
  try {
    const parsed = new URL(href, SAFE_CHAT_BASE);
    if (!["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol)) return undefined;
    const external = (parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.origin !== SAFE_CHAT_BASE;
    return { href, external };
  } catch {
    return undefined;
  }
}

/** Images use the same parser but only permit web and same-origin relative URLs. */
export function getSafeChatImage(value?: string): string | undefined {
  if (!value || /[\u0000-\u001f\u007f]/.test(value) || !value.trim()) return undefined;
  const image = value.trim();
  try {
    const parsed = new URL(image, SAFE_CHAT_BASE);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? image : undefined;
  } catch {
    return undefined;
  }
}

/** The registrable name of a host: "zh.wikipedia.org" → "wikipedia", "m.youtube.com" → "youtube",
 * "www.ntu.edu.tw" → "ntu"; an IP address or a single-label host (localhost) has none. */
export function siteName(domain: string): string {
  const host = domain.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").split(/[/:?#]/)[0].replace(/\.$/, "");
  if (!host || /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes("[") || !host.includes(".")) return "";
  const labels = host.split(".");
  // a two-part public suffix such as co.uk, com.tw, edu.tw, ac.jp
  const twoPart = labels.length >= 3 && labels.at(-1)!.length === 2 && /^(co|com|edu|ac|gov|org|net|or|ne|go)$/.test(labels.at(-2)!);
  return labels[labels.length - (twoPart ? 3 : 2)] ?? "";
}

/** The word a source's mark takes its initial from: the site's own name, or the title when there is no address. */
export const sourceMarkName = (source: { name: string; domain?: string }) => (source.domain ? siteName(source.domain) : source.name.trim());

/** A short piece of a source beside text or in a card: mark, then name. Put it on the link or button itself. */
export const sourceChipClass = "inline-flex h-5 min-w-0 max-w-full items-center gap-1 whitespace-nowrap rounded-full border border-hairline bg-muted px-1.5 text-2xs font-medium text-soft";
/** Added to a chip that does something. */
export const sourceChipActionClass = "hit-area transition-colors duration-(--dur-fast) hover:bg-selected hover:text-foreground focus-ring";

/**
 * A source's mark, a rounded square like every other mark: its favicon, else the initial of `name`, else a globe.
 * A favicon that fails to load falls back the same way.
 */
export function SourceMark({ src, name, size = 16, round = false, className, sized = false }: {
  src?: string;
  name?: string;
  size?: number;
  round?: boolean;
  className?: string;
  /** Set the box from `size` with inline styles, for sizes with no utility class. */
  sized?: boolean;
}) {
  const { Image } = useYunUI();
  const [failed, setFailed] = useState<string>();
  const image = getSafeChatImage(src);
  const box = cn("shrink-0 bg-tile", !sized && "size-4", round ? "rounded-full" : "rounded-sm", className);
  const style = sized ? { width: size, height: size } : undefined;
  if (image && failed !== image)
    return <Image src={image} alt="" width={size} height={size} className={cn("source-avatar object-cover", box)} style={style} onError={() => setFailed(image)} />;
  const initial = (Array.from(name ?? "")[0] ?? "").toUpperCase();
  return (
    <span aria-hidden="true" className={cn("inline-flex items-center justify-center text-2xs font-semibold leading-none text-muted-foreground", box)} style={style}>
      {initial || <Globe className="size-3" />}
    </span>
  );
}
