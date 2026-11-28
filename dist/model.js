"use client";
import { llmCapabilityConfig, imageCapabilityConfig, audioCapabilityConfig, videoCapabilityConfig, musicCapabilityConfig, threedCapabilityConfig, realtimeCapabilityConfig } from './chunk-NAQOMJRB.js';
export { ModelAvatar, ModelIcon, getDeveloperIdFromBaseModel, getModelDeveloperId, getModelIconPath, getProviderName } from './chunk-NAQOMJRB.js';
import { cn } from './chunk-VSS7ASN2.js';
import { IDBadge } from './chunk-SXWMKFKM.js';
export { IDBadge } from './chunk-SXWMKFKM.js';
import './chunk-P6LU2FWV.js';
import './chunk-GWD5W5F5.js';
import { Box } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ICON_BOX = {
  row: "size-7 rounded-lg",
  card: "size-10 rounded-xl",
  header: "size-[52px] rounded-2xl"
};
var FALLBACK_GLYPH = { row: 14, card: 18, header: 24 };
var NAME_CLASS = {
  row: "text-sm font-medium leading-5",
  card: "text-base font-semibold leading-6",
  header: "heading-entity"
};
function ModelEntity({
  name,
  id,
  icon,
  fallbackIcon,
  eyebrow,
  badges,
  meta,
  size = "row",
  as = "div",
  truncate,
  className
}) {
  const clip = truncate ?? size !== "header";
  const Name = as;
  const hasIcon = icon !== void 0 && icon !== null && icon !== false;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "model-entity", "data-size": size, className: cn("flex min-w-0 items-center gap-3", className), children: [
    /* @__PURE__ */ jsx(
      "span",
      {
        "data-yunui": "model-entity-icon",
        "data-fallback": hasIcon ? void 0 : "",
        className: cn(
          "inline-flex shrink-0 items-center justify-center overflow-hidden",
          ICON_BOX[size],
          !hasIcon && "bg-muted text-muted-foreground border border-border"
        ),
        children: hasIcon ? icon : fallbackIcon ?? /* @__PURE__ */ jsx(Box, { size: FALLBACK_GLYPH[size], "aria-hidden": "true" })
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
      size === "header" && eyebrow != null && eyebrow !== false && /* @__PURE__ */ jsx("div", { className: "text-xs leading-4 text-(--text-secondary) truncate", children: eyebrow }),
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ jsx(Name, { className: cn("m-0 min-w-0", NAME_CLASS[size], clip ? "truncate" : "break-words"), children: name }),
        badges != null && badges !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex shrink-0 items-center gap-1", children: badges })
      ] }),
      id && /* @__PURE__ */ jsx("div", { className: "flex min-w-0", children: /* @__PURE__ */ jsx(IDBadge, { text: id, truncate: clip, size: size === "header" ? "default" : "sm" }) })
    ] }),
    meta != null && meta !== false && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: meta })
  ] });
}
var CAPABILITY_BY_KEY = Object.fromEntries(
  [
    ...llmCapabilityConfig,
    ...imageCapabilityConfig,
    ...audioCapabilityConfig,
    ...videoCapabilityConfig,
    ...musicCapabilityConfig,
    ...threedCapabilityConfig,
    ...realtimeCapabilityConfig
  ].map((c) => [c.value, c])
);
function isKnownCapability(capability) {
  return capability in CAPABILITY_BY_KEY;
}
function CapabilityIcon({
  capability,
  size = 14,
  className
}) {
  const cfg = CAPABILITY_BY_KEY[capability];
  if (!cfg) return null;
  const Icon = cfg.icon;
  return /* @__PURE__ */ jsx(Icon, { size, className: cn(cfg.iconColor, "shrink-0", className) });
}

export { CapabilityIcon, ModelEntity, isKnownCapability };
//# sourceMappingURL=model.js.map
//# sourceMappingURL=model.js.map