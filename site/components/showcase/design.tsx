"use client";

import { Activity, KeyRound, LayoutGrid } from "lucide-react";
import { useTranslations } from "next-intl";
import { IDBadge } from "yunui/model";
import { ActiveBadge, CapabilityBadge, DeprecatedBadge, FellowBadge, SourceBadge, StatusBadge } from "yunui/patterns";
import { Demo, Section } from "./parts";


export function DesignSection() {
  const t = useTranslations("showcase");
  return (
      <Section id="design" title={t("design.title")} description={t("design.description")}>
        <Demo id="badges-badge-variants" title={t("demos.badges.title")}>
          <span className="badge badge-success">success</span>
          <span className="badge badge-warning">warning</span>
          <span className="badge badge-error">error</span>
          <span className="badge badge-info">info</span>
          <FellowBadge variant="pill" />
          <StatusBadge status="approved" />
          <StatusBadge status="pending" />
          <CapabilityBadge capability="vision" />
          <CapabilityBadge capability="thinking" />
          <CapabilityBadge capability="function_calling" />
          <SourceBadge source="yaml" />
          <SourceBadge source="api" />
          <ActiveBadge isActive />
          <ActiveBadge isActive={false} />
          <DeprecatedBadge isDeprecated />
          <IDBadge text="claude-opus-4-8" />
        </Demo>
        <Demo id="buttons-via-raw-btn-classes" title={t("demos.rawButtons.title")}>
          <button className="btn btn-primary">.btn-primary</button>
          <button className="btn btn-secondary">.btn-secondary</button>
          <button className="btn btn-ghost">.btn-ghost</button>
          <button className="btn btn-outline">.btn-outline</button>
        </Demo>
        <Demo id="nav-items-nav-item-sidebar-building-bloc" title={t("demos.navItems.title")}>
          <div className="w-56">
            <div className="nav-section">{t("demos.navItems.section")}</div>
            <a className="nav-item active"><LayoutGrid size={18} strokeWidth={1.75} /><span>{t("demos.navItems.active")}</span></a>
            <a className="nav-item"><Activity size={18} strokeWidth={1.75} /><span>{t("demos.navItems.inactive")}</span></a>
            <a className="nav-item"><KeyRound size={18} strokeWidth={1.75} /><span>{t("demos.navItems.another")}</span></a>
          </div>
        </Demo>
      </Section>
  );
}
