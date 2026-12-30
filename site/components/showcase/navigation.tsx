"use client";

import { ClosableTabsDemo, OverflowTabsDemo, PaginationDemo } from "@/components/docs/late-demos";
import { useTranslations } from "next-intl";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, NavTabs, Pagination, Tabs, ThemeToggle } from "yunui";
import { LanguageSwitcher } from "yunui/ai";
import { Demo, Own, Section } from "./parts";


export function NavigationSection() {
  const t = useTranslations("showcase");
  return (
      <Section id="navigation" title={t("navigation.title")}>
        <Demo id="nav-tabs" title={t("demos.navTabs.title")}>
          <Own initial={"inbox"}>{([tab, setTab]) => <>
          <NavTabs
            activeKey={tab}
            onChange={setTab}
            tabs={[
              { key: "inbox", label: t("demos.navTabs.inbox") },
              { key: "archive", label: t("demos.navTabs.archive") },
              { key: "spam", label: t("demos.navTabs.spam") },
            ]}
          />
          </>}</Own>
        </Demo>
        <Demo id="language-switcher-ai" title={t("demos.languageSwitcher.title")}>
          <LanguageSwitcher
            variant="pill"
            currentLocale="en"
            onChange={() => {}}
            locales={[
              { value: "en", label: "English" },
              { value: "zh-TW", label: "繁體中文" },
              { value: "ja", label: "日本語" },
            ]}
          />
        </Demo>
        <Demo id="tabs-wider-than-the-screen" title="Tabs wider than the screen" description="The chosen tab is brought into view and cut edges fade.">
          <OverflowTabsDemo />
        </Demo>
        <Demo id="closable-tabs" title="Closable tabs" description="A cross on each tab; Delete and the middle button close too.">
          <ClosableTabsDemo />
        </Demo>
        <Demo id="breadcrumb" title="Breadcrumb" description="Accessible trail — nav landmark + aria-current.">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Docs</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Demo>
        <Demo id="pagination" title="Pagination" description="Numbered pager with sibling/boundary truncation.">
          <PaginationDemo />
        </Demo>
        <Demo id="themetoggle" title="ThemeToggle" description="light / zinc-dark / true-black / system — backed by next-themes.">
          <ThemeToggle variant="pill" />
        </Demo>
      </Section>
  );
}
