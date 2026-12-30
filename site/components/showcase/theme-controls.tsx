"use client";

import { useTranslations } from "next-intl";
import { Chip, PaletteSwatches, SegmentedTray, useYunUITheme, YUNUI_THEME_PRESETS, type YunUIPalette } from "yunui";

export function ThemeControls() {
  const t = useTranslations("showcase.theme");
  const [theme, setTheme] = useYunUITheme({ accentSource: "mono" });
  const brandOn = theme.accentSource === "brand";
  const active = theme.brand ?? "blue";
  const presets = Object.entries(YUNUI_THEME_PRESETS);
  const activePreset = brandOn
    ? presets.find(
        ([, p]) => theme.brand === p.brand && theme.accent === p.accent && theme.neutral === p.neutral
      )?.[0]
    : undefined;

  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-sm font-medium">{t("title")}</p>
          <p className="text-caption">{t("about")}</p>
        </div>
        <SegmentedTray
          aria-label={t("source")}
          value={brandOn ? "brand" : "mono"}
          onChange={(source) => setTheme(source === "brand" ? { accentSource: "brand", brand: active } : { accentSource: "mono" })}
          options={[{ value: "mono", label: t("mono") }, { value: "brand", label: t("brand") }]}
          className="shrink-0"
        />
      </div>

      {/* Curated multi-color presets (brand + accent + neutral in one click). */}
      <div className="flex flex-wrap gap-2">
        {presets.map(([key, p]) => (
          <Chip key={key} pressed={activePreset === key} onClick={() =>
              setTheme({ accentSource: "brand", brand: p.brand, accent: p.accent, neutral: p.neutral })
            }>
            <span className="relative inline-block h-4 w-7 shrink-0">
              <span
                className="absolute left-0 top-0 h-4 w-4 rounded-full ring-1 ring-card"
                style={{ background: `var(--scheme-${p.brand}-600)` }}
              />
              <span
                className="absolute left-3 top-0 h-4 w-4 rounded-full ring-1 ring-card"
                style={{ background: `var(--scheme-${p.accent}-600)` }}
              />
            </span>
            {p.label}
          </Chip>
        ))}
      </div>

      {/* Token-driven effects — restyle with the active brand/accent. */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-2xl font-bold leading-none text-brand-gradient">Aa</span>
        <span className="h-7 w-16 rounded-full bg-brand-gradient" title="bg-brand-gradient" />
        <span className="h-7 w-16 rounded-full bg-brand-sheen" title="bg-brand-sheen" />
        <span
          className="h-7 w-16 rounded-full border border-border bg-card glow-brand"
          title="glow-brand"
        />
        <span className="text-caption">.text-brand-gradient · .bg-brand-sheen · .glow-brand</span>
      </div>

      {/* Full 24-palette brand picker (fine control). */}
      {brandOn && (
        <PaletteSwatches label={t("palette")} value={active as YunUIPalette} onChange={(p) => setTheme({ brand: p })} />
      )}
    </div>
  );
}
