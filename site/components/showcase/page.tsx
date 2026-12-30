"use client";

import { Suspense, useEffect, useRef, type ComponentType } from "react";
import { useTranslations } from "next-intl";
import { DocsPage } from "fumadocs-ui/page";
import { useSkipOffscreen } from "yunui";
import { ReadingProgress } from "yunui/patterns";
import * as demos from "@/components/docs/late-demos";
import { useLocale } from "@/app/locale-provider";
import type { Locale } from "@/i18n/config";
import showcase from "@/lib/showcase.generated.json";
import { PARTS } from "./late-parts";
import { Demo, useNear } from "./parts";
import { SECTIONS } from "./sections";
import { goTo, keepPlace } from "./spot";
import { ThemeControls } from "./theme-controls";

type Words = Partial<Record<Locale, string>>;
interface Item { id: string; title: Words; part?: string; demo?: string; page?: string; about?: Words; bleed?: boolean }

/** A written part: frames with the names of its examples until the reader comes near, then its file. */
function Part({ name, items }: { name: keyof typeof PARTS; items: Item[] }) {
  const locale = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const near = useNear(box, "1500px 0px");
  const Body = PARTS[name];
  const frames = <div className="space-y-12">{items.map(({ id, title }) => <Demo key={id} id={id} title={title[locale] ?? title.en ?? ""} />)}</div>;
  return <div ref={box}>{near ? <Suspense fallback={frames}><Body /></Suspense> : frames}</div>;
}

/** Every component on one page, in the order of the sidebar. What is far away is a name and its room. */
export function ShowcasePage() {
  const t = useTranslations("showcase");
  const locale = useLocale();
  useEffect(() => {
    const go = () => { const id = decodeURIComponent(location.hash.slice(1)); if (id) goTo(id); };
    go();
    addEventListener("popstate", go);
    return () => removeEventListener("popstate", go);
  }, []);
  useEffect(keepPlace, []);
  // of the examples drawn already, only those near the screen cost anything
  const all = useRef<HTMLDivElement>(null);
  useSkipOffscreen(all, "[data-showcase-demo]");
  return (
    <DocsPage toc={[]} footer={{ enabled: false }} breadcrumb={{ enabled: false }} full>
      <header className="mb-8">
        <h1 className="heading-xl m-0 text-3xl">{t("title")}</h1>
        <p className="text-body m-0 mt-2 max-w-2xl">{t("intro")}</p>
      </header>
      <ThemeControls />
      <div ref={all}>
      {SECTIONS.map(({ slug, parts }) => {
        const items = showcase.find((one) => one.slug === slug)!.items as Item[];
        return (
          <section key={slug} id={slug} aria-labelledby={`${slug}-name`} className="scroll-mt-20 pt-16">
            <header className="mb-8">
              <h2 id={`${slug}-name`} className="heading-lg m-0">{t(`sections.${slug}.title`)}</h2>
              <p className="text-body m-0 mt-1 max-w-2xl">{t(`sections.${slug}.about`)}</p>
            </header>
            <div className="space-y-12">
              {parts.map((part) => <Part key={part} name={part} items={items.filter((item) => item.part === part)} />)}
              {items.filter((item) => item.demo).map(({ id, title, demo, page, about, bleed }) => {
                const Live = (demos as unknown as Record<string, ComponentType>)[demo!]!;
                return <Demo key={id} id={id} title={title[locale] ?? title.en ?? ""} description={about && (about[locale] ?? about.en)} bleed={bleed} href={`/docs/${page}`}><Live /></Demo>;
              })}
            </div>
          </section>
        );
      })}
      </div>
      <ReadingProgress labels={{ backToTop: t("top") }} />
    </DocsPage>
  );
}
