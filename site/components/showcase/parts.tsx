"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { type CSSProperties, type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SegmentedTray } from "yunui";
import { CodeBlock } from "yunui/patterns";
import { SECTIONS } from "./sections";
import { setSpot } from "./spot";

/** True once the element is that near to the screen, and from then on. Paper has no scrolling: printing asks for all. */
export function useNear(box: RefObject<HTMLElement | null>, margin: string) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near) return;
    const come = () => setNear(true);
    if (typeof IntersectionObserver === "undefined") return come();
    const ahead = new IntersectionObserver(([entry]) => { if (entry!.isIntersecting) come(); }, { rootMargin: margin });
    ahead.observe(box.current!);
    addEventListener("beforeprint", come);
    return () => { ahead.disconnect(); removeEventListener("beforeprint", come); };
  }, [near, box, margin]);
  return near;
}

export function Section({ id, title, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  // the group around it has the address where both have one name
  const own = SECTIONS.some(({ slug }) => slug === id) ? undefined : id;
  return <section id={own} aria-label={title} className="scroll-mt-24"><div className="space-y-12">{children}</div></section>;
}

/** How tall an example is thought to be until it is drawn: about the middle of them all. */
const ROOM = 260;

/**
 * One example: its name, the way to its docs, and the thing itself, drawn when it is about to be seen. Its room is held
 * till then, so a page of three hundred costs what is on the screen. Without `children` it only stands for one.
 */
export function Demo({ id, title, description, code, bleed, href, height = ROOM, children }: { id: string; title: string; description?: string; code?: string; bleed?: boolean; href?: string; height?: number | string; children?: ReactNode }) {
  const t = useTranslations("showcase");
  const [view, setView] = useState<"preview" | "code">("preview");
  const box = useRef<HTMLDivElement>(null);
  const near = useNear(box, "700px 0px") && children !== undefined;
  const showCode = view === "code" && !!code;
  useEffect(() => {
    const el = box.current!;
    if (typeof IntersectionObserver === "undefined") return;
    // the one at a quarter of the screen's height is the one being looked at
    const here = new IntersectionObserver(([entry]) => { if (entry!.isIntersecting) setSpot(id); }, { rootMargin: "-25% 0px -70% 0px" });
    here.observe(el);
    return () => here.disconnect();
  }, [id]);
  const room = { "--room": typeof height === "number" ? `${height}px` : height } as CSSProperties;
  return (
    <div ref={box} id={id} data-showcase-demo={near ? "drawn" : "waiting"} className="scroll-mt-24">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="m-0 text-sm font-medium">{title}</h3>
          {description && <p className="text-caption m-0 mt-0.5 max-w-2xl">{description}</p>}
        </div>
        {code ? (
          <SegmentedTray
            aria-label={title}
            value={view}
            onChange={setView}
            options={[{ value: "preview", label: t("toggle.preview") }, { value: "code", label: t("toggle.code") }]}
            className="shrink-0"
          />
        ) : href && (
          <Link href={href} prefetch={false} aria-label={`${t("docs")}: ${title}`} className="flex shrink-0 items-center gap-0.5 rounded-full px-2 py-1 text-xs text-muted-foreground no-underline transition-colors hover:bg-hover hover:text-foreground focus-ring">{t("docs")}<ArrowUpRight aria-hidden className="size-3" /></Link>
        )}
      </div>
      {showCode ? (
        <CodeBlock language="tsx" code={code!} />
      ) : bleed ? (
        <div style={room} className={near ? undefined : "min-h-(--room) rounded-2xl border border-border"}>{near && children}</div>
      ) : (
        <div
          className={`flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-border p-4 sm:p-8 ${near ? "min-h-[150px]" : "min-h-(--room)"}`}
          style={{ ...room, backgroundImage: "radial-gradient(var(--border-subtle) 1px, transparent 1px)", backgroundSize: "16px 16px" }}
        >
          {near && children}
        </div>
      )}
    </div>
  );
}

export const FEATURED_BRANDS = [
  "openai", "anthropic", "claude", "claudecode", "google", "gemini", "gemma",
  "deepseek", "meta", "llama", "mistral", "qwen", "grok", "xai", "groq", "ollama",
  "perplexity", "cohere", "microsoft", "azure", "aws", "bedrock", "huggingface",
  "nvidia", "cloudflare", "openrouter", "together", "fireworks", "replicate",
  "stability", "midjourney", "zhipu", "moonshot", "minimax", "baidu", "alibaba",
  "alibabacloud", "bytedance", "tencent", "github", "vercel", "google cloud",
  "googlecloud", "deepmind", "x", "doubao", "yi", "siliconcloud", "modelscope",
  "opencode", "zai",
];

export function brandsFeaturedFirst(slugs: string[]): string[] {
  const rank = new Map(FEATURED_BRANDS.map((s, i) => [s, i]));
  return [...slugs].sort((a, b) => {
    const ra = rank.has(a) ? rank.get(a)! : Infinity;
    const rb = rank.has(b) ? rank.get(b)! : Infinity;
    return ra !== rb ? ra - rb : a.localeCompare(b);
  });
}

export function Own<T>({ initial, children }: { initial: T; children: (state: [T, (value: T) => void]) => ReactNode }) {
  return children(useState(initial));
}
