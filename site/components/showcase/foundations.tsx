"use client";

import { useTranslations } from "next-intl";
import { Demo, Section } from "./parts";

const COLOR_TOKENS: { name: string; varName: string }[] = [
  { name: "bg-base", varName: "--bg-base" },
  { name: "bg-elevated", varName: "--bg-elevated" },
  { name: "bg-card", varName: "--bg-card" },
  { name: "border-subtle", varName: "--border-subtle" },
  { name: "border-default", varName: "--border-default" },
  { name: "accent", varName: "--accent" },
  { name: "success", varName: "--success" },
  { name: "warning", varName: "--warning" },
  { name: "error", varName: "--error" },
];

export function FoundationsSection() {
  const t = useTranslations("showcase");
  return (
      <Section id="foundations" title={t("foundations.title")} description={t("foundations.description")}>
        <Demo id="color-tokens" title={t("demos.colorTokens.title")} description={t("demos.colorTokens.description")}>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 w-full">
            {COLOR_TOKENS.map((tk) => (
              <div key={tk.varName} className="text-center">
                <div className="h-14 rounded-xl border border-border" style={{ background: `var(${tk.varName})` }} />
                <div className="text-caption mt-1.5 font-mono">{tk.name}</div>
              </div>
            ))}
          </div>
        </Demo>
        <Demo id="type-scale" title={t("demos.typeScale.title")}>
          <div className="space-y-2 w-full">
            <p className="heading-xl">Heading XL</p>
            <p className="heading-lg">Heading LG</p>
            <p className="heading-md">Heading MD</p>
            <p className="text-body">{t("demos.typeScale.body")}</p>
            <p className="text-caption">{t("demos.typeScale.caption")}</p>
            <p className="text-label">{t("demos.typeScale.label")}</p>
            <p className="font-mono text-sm">font-mono · JetBrains Mono 0123456789</p>
          </div>
        </Demo>
        <Demo id="surfaces" title={t("demos.surfaces.title")} description=".card · .glass-card · .glass-panel · .stat-card">
          <div className="card p-5 w-44"><p className="font-medium mb-1">.card</p><p className="text-caption">{t("demos.surfaces.baseSurface")}</p></div>
          <div className="glass-card p-5 w-44"><p className="font-medium mb-1">.glass-card</p><p className="text-caption">{t("demos.surfaces.frosted")}</p></div>
          <div className="glass-panel rounded-2xl p-5 w-44"><p className="font-medium mb-1">.glass-panel</p><p className="text-caption">{t("demos.surfaces.elevatedGlass")}</p></div>
          <div className="stat-card p-5 w-44"><p className="text-label">.stat-card</p><p className="stat-number text-xl font-semibold">128K</p></div>
        </Demo>
        <Demo id="radii-shadows" title={t("demos.radiiShadows.title")}>
          <div className="flex flex-wrap gap-4">
            {([["xs", "--shadow-xs"], ["sm", "--shadow-sm"], ["md", "--shadow-md"], ["lg", "--shadow-lg"]] as const).map(([n, v]) => (
              <div key={n} className="h-16 w-28 rounded-2xl bg-card border border-border flex items-center justify-center text-caption" style={{ boxShadow: `var(${v})` }}>
                shadow-{n}
              </div>
            ))}
          </div>
        </Demo>
      </Section>
  );
}
