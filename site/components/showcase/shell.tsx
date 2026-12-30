"use client";

import { useMemo, type ReactNode } from "react";
import type * as PageTree from "fumadocs-core/page-tree";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { SidebarItem, useSidebar } from "fumadocs-ui/components/sidebar/base";
import { DocsThemeToggle } from "@/app/docs/docs-theme-toggle";
import { useLocale } from "@/app/locale-provider";
import { Logo } from "@/components/logo";
import showcase from "@/lib/showcase.generated.json";
import { goTo, useSpot } from "./spot";

type Words = Record<string, string | undefined>;

/** A row of the sidebar: one example. It is lit while that example is the one looked at. */
function Row({ item }: { item: PageTree.Item }) {
  const path = usePathname();
  const spot = useSpot();
  const { setOpen } = useSidebar();
  const [page, id] = item.url.split("#");
  return (
    <SidebarItem
      href={item.url}
      prefetch={false}
      active={page === path && id === (spot || undefined)}
      onClick={(event) => {
        if (page !== path || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        history.pushState(null, "", item.url);
        // the drawer of a phone lies over what was asked for
        setOpen(false);
        goTo(id!);
      }}
      className="relative flex flex-row items-center gap-2 rounded-lg p-2 ps-6 text-start transition-colors wrap-anywhere hover:bg-fd-accent/50 data-[active=true]:bg-fd-primary/10 data-[active=true]:before:absolute data-[active=true]:before:inset-y-2.5 data-[active=true]:before:inset-s-2.5 data-[active=true]:before:w-px data-[active=true]:before:bg-fd-primary data-[active=true]:before:content-['']"
    >
      {item.name}
    </SidebarItem>
  );
}

/** The showcase in the frame of the docs: every component in the sidebar, and only the live things beside it. */
export function ShowcaseShell({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const t = useTranslations("showcase");
  const tree = useMemo<PageTree.Root>(() => ({
    name: "YunUI",
    children: showcase.map(({ slug, items }) => ({
      type: "folder",
      name: t(`sections.${slug}.title`),
      children: items.map(({ id, title }) => ({ type: "page", name: (title as Words)[locale] ?? title.en, url: `/showcase#${id}` })),
    })),
  }), [locale, t]);
  return (
    <DocsLayout
      tree={tree}
      nav={{ title: <Logo size={22} suffix={<span className="ml-1 font-normal text-muted-foreground">{t("suffix")}</span>} />, url: "/" }}
      sidebar={{ defaultOpenLevel: 1, components: { Item: Row } }}
      themeSwitch={{ component: <DocsThemeToggle /> }}
    >
      {children}
    </DocsLayout>
  );
}
