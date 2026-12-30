"use client";

import { PageLayoutDemo } from "@/components/docs/late-demos";
import { Activity, Database, KeyRound, Layers, LayoutGrid, MessageSquare, PanelLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { Card, Flex, IconButton } from "yunui";
import { Footer, Navbar } from "yunui/ai";
import { Sidebar, type SidebarSection } from "yunui/patterns";
import { Demo, Section } from "./parts";

function Stage({ height = 180, children }: { height?: number; children: ReactNode }) {
  return (
    <div
      className="relative w-full rounded-2xl border border-border overflow-hidden"
      style={{ height, transform: "translateZ(0)" }}
    >
      {children}
    </div>
  );
}

function SidebarCollapseDemo() {
  const t = useTranslations("showcase.demos.sidebar");
  const sections: SidebarSection[] = [
    {
      items: [
        { label: t("navOverview"), href: "#overview", icon: LayoutGrid },
        { label: t("navPlayground"), href: "#playground", icon: MessageSquare },
        { label: t("navModels"), href: "#models", icon: Layers },
      ],
    },
    {
      title: t("navAccount"),
      items: [
        { label: t("navApiKeys"), href: "#api-keys", icon: KeyRound },
        { label: t("navAnalytics"), href: "#analytics", icon: Activity },
        { label: t("navLogs"), href: "#logs", icon: Database },
      ],
    },
  ];
  // Drive a single `collapsed` state and feed isOpen={!collapsed} so the sidebar
  // genuinely slides in/out at ALL widths. Driving `isOpen` alone left the aside
  // pinned by its own `lg:translate-x-0` on desktop, so the toggle did nothing —
  // exactly the "doesn't actually collapse" report. The content area reflows to
  // full width when collapsed, giving the toggle a visible purpose.
  const [path, setPath] = useState("#overview");
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Stage height={360}>
      <Sidebar
        appName="YunUI"
        logoSrc="/favicon.ico"
        homeHref="#"
        sections={sections}
        currentPath={path}
        isOpen={!collapsed}
        collapsed={collapsed}
        onClose={() => setCollapsed(true)}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        onNavigate={setPath}
      />
      {/* Content area — offset by the sidebar width, reflowing to full width when
          collapsed. Inline margin (not an `lg:ml-*` utility): the lg breakpoint
          keys off the viewport, not this bounded stage. */}
      <div
        className="h-full flex flex-col transition-[margin] duration-200 ease-in-out"
        style={{ marginLeft: collapsed ? 0 : 256 }}
      >
        <div className="flex items-center gap-3 px-4 h-14 shrink-0">
          {/* Re-open button slides into the header once the sidebar (and its own
              collapse button) goes off-canvas. */}
          <div
            className="overflow-hidden transition-all"
            style={{ width: collapsed ? 36 : 0, opacity: collapsed ? 1 : 0, marginRight: collapsed ? 0 : -12, visibility: collapsed ? "visible" : "hidden" }}
          >
            <IconButton label={t("toggleSidebar")} icon={<PanelLeft />} onClick={() => setCollapsed(false)} />
          </div>
          <div className="h-3.5 w-36 rounded-md bg-muted" />
          <div className="ml-auto w-8 h-8 rounded-full bg-muted shrink-0" />
        </div>
        <div className="flex-1 p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl border border-border bg-muted-soft" />
          ))}
        </div>
      </div>
    </Stage>
  );
}

export function LayoutSection() {
  const t = useTranslations("showcase");
  return (
      <Section id="layout" title={t("layout.title")} description={t("layout.description")}>
        <Demo id="navbar" title={t("demos.navbar.title")} description={t("demos.navbar.description")}>
          <Stage height={120}>
            <Navbar
              appName="YunUI"
              logoSrc="/favicon.ico"
              variant="public"
              links={[
                { href: "#nav-models", label: t("demos.navbar.linkModels") },
                { href: "#nav-docs", label: t("demos.navbar.linkDocs") },
                { href: "#nav-pricing", label: t("demos.navbar.linkPricing") },
              ]}
              labels={{ signIn: t("demos.navbar.signIn"), signUp: t("demos.navbar.signUp") }}
            />
          </Stage>
        </Demo>
        <Demo id="sidebar-with-collapse" title={t("demos.sidebar.title")} description={t("demos.sidebar.description")}>
          <SidebarCollapseDemo />
        </Demo>
        <Demo id="footer" title={t("demos.footer.title")} description={t("demos.footer.description")}>
          {/* Footer isn't position:fixed, so it doesn't need a fixed-height Stage —
              render it full-width and let it size to content (a fixed Stage clipped
              the brand block on mobile, where the footer is taller). */}
          <div className="w-full">
            <Footer
              appName="YunUI"
              logoSrc="/favicon.ico"
              tagline={t("demos.footer.tagline")}
              sections={[
                { title: t("demos.footer.secProduct"), links: [{ label: t("demos.footer.linkModels"), href: "#f-models" }, { label: t("demos.footer.linkDocs"), href: "#f-docs" }, { label: t("demos.footer.linkPricing"), href: "#f-pricing" }] },
                { title: t("demos.footer.secCompany"), links: [{ label: t("demos.footer.linkAbout"), href: "#f-about" }, { label: t("demos.footer.linkBlog"), href: "#f-blog" }] },
                { title: t("demos.footer.secLegal"), links: [{ label: t("demos.footer.linkPrivacy"), href: "#f-privacy" }, { label: t("demos.footer.linkTerms"), href: "#f-terms" }] },
              ]}
            />
          </div>
        </Demo>
        <Demo id="flex" title="Flex" description="Flexbox layout primitive — direction, gap, align/justify as props.">
          <Flex direction="row" gap={4}>
            <Card className="size-14 rounded-xl! rounded-xl! rounded-xl! grid place-items-center font-mono">1</Card>
            <Card className="size-14 grid place-items-center font-mono">2</Card>
            <Card className="size-14 grid place-items-center font-mono">3</Card>
          </Flex>
        </Demo>
        <Demo id="pagelayout" title="PageLayout" description="Full-height page shell — navbar slot · offset main · footer slot.">
          <PageLayoutDemo />
        </Demo>
      </Section>
  );
}
