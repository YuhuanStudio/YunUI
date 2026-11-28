"use client";
import { capabilityIconColor } from './chunk-OZIDZFMF.js';
import { llmCapabilityConfig, imageCapabilityConfig, audioCapabilityConfig, videoCapabilityConfig, musicCapabilityConfig, threedCapabilityConfig, realtimeCapabilityConfig } from './chunk-BRPTRY75.js';
export { ModelAvatar, ModelIcon, getDeveloperIdFromBaseModel, getModelDeveloperId, getModelIconPath, getProviderName } from './chunk-BRPTRY75.js';
import { copyToClipboard } from './chunk-P6LU2FWV.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { cn } from './chunk-VSS7ASN2.js';
import { useState, useRef } from 'react';
import { Check, Copy, Box, Waves, SlidersHorizontal, Layers, Fingerprint, Ban, Image, Code, Brain, Eye, PauseCircle } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function IDBadge({
  text,
  truncate = true,
  size = "sm"
}) {
  const [copied, setCopied] = useState(false);
  const t = useYunUI().useT("common.badge");
  const sm = size === "sm";
  const handleCopy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!await copyToClipboard(text)) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: handleCopy,
      className: `group/badge relative inline-flex items-center rounded-md bg-muted border border-border hover:bg-muted/70 cursor-pointer transition-colors duration-(--dur-base) overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-ring ${truncate ? "max-w-full min-w-0" : ""}`,
      title: t("clickToCopy", { text }),
      "aria-label": t("clickToCopy", { text }),
      children: [
        /* @__PURE__ */ jsx("span", { className: `font-mono block ${sm ? "px-1.5 py-0 text-[11px] leading-5 text-muted-foreground" : "px-2 py-0.5 text-xs"} ${truncate ? "truncate max-w-full min-w-0" : "whitespace-nowrap"}`, children: text }),
        /* @__PURE__ */ jsx("span", { className: `opacity-0 group-hover/badge:opacity-100 absolute right-0 inset-y-0 flex items-center justify-center rounded-r-md bg-muted/90 backdrop-blur-sm transition-opacity duration-(--dur-base) ${sm ? "w-4" : "w-5"}`, children: copied ? /* @__PURE__ */ jsx(Check, { size: sm ? 9 : 10 }) : /* @__PURE__ */ jsx(Copy, { size: sm ? 9 : 10 }) })
      ]
    }
  );
}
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
var CAPABILITY_ICONS = {
  streaming: { color: capabilityIconColor("streaming"), icon: Waves },
  vision: { color: capabilityIconColor("vision"), icon: Eye },
  thinking: { color: capabilityIconColor("thinking"), icon: Brain },
  function_calling: { color: capabilityIconColor("function_calling"), icon: Code },
  image_edit: { color: capabilityIconColor("image_edit"), icon: Image },
  negative_prompt: { color: capabilityIconColor("negative_prompt"), icon: Ban },
  seed_control: { color: capabilityIconColor("seed_control"), icon: Fingerprint },
  lora: { color: capabilityIconColor("lora"), icon: Layers },
  guidance_scale: { color: capabilityIconColor("guidance_scale"), icon: SlidersHorizontal },
  strength: { color: capabilityIconColor("strength"), icon: SlidersHorizontal },
  batch: { color: capabilityIconColor("batch"), icon: Waves }
};
function ModelCard({
  name,
  icon,
  ids = [],
  description,
  capabilities = [],
  developer,
  context,
  tier,
  price,
  nonofficial,
  suspended,
  labels,
  onClick,
  className = ""
}) {
  const { Image } = useYunUI();
  const cardRef = useRef(null);
  const selectionOnPointerDown = useRef(null);
  const shownCaps = capabilities.filter((c) => CAPABILITY_ICONS[c]).slice(0, 4);
  const handleCardPointerDown = () => {
    selectionOnPointerDown.current = window.getSelection()?.toString() ?? "";
  };
  const handleCardClick = (event) => {
    if (!onClick) return;
    const target = event.target;
    if (target instanceof Element && target.closest("button, a, input, select, textarea, label, summary, [contenteditable='true'], [tabindex]:not([tabindex='-1']), [role='button'], [role='link'], [role='menuitem'], [role='checkbox'], [role='radio'], [role='switch'], [role='combobox'], [role='textbox'], [role='slider'], [role='option'], [role='tab'], [role='treeitem'], [data-model-card-interactive]")) return;
    const selection = window.getSelection();
    const selectedText = selection?.toString() ?? "";
    const previousSelection = selectionOnPointerDown.current;
    selectionOnPointerDown.current = null;
    if (selectedText && previousSelection !== null && selectedText !== previousSelection && selection?.anchorNode && cardRef.current?.contains(selection.anchorNode)) return;
    if (selectedText && previousSelection === null && selection?.anchorNode && cardRef.current?.contains(selection.anchorNode)) return;
    onClick();
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: cardRef,
      onPointerDown: handleCardPointerDown,
      onClick: handleCardClick,
      className: `card card-interactive p-4 text-left w-full group cursor-pointer flex flex-col relative ${className}`,
      children: [
        onClick && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "aria-label": name,
            "data-model-card-action": true,
            onClick: (event) => {
              event.stopPropagation();
              onClick();
            },
            className: "absolute inset-0 z-0 rounded-[inherit] border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: onClick ? "relative z-[1] flex flex-1 flex-col" : void 0, children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between mb-3", children: [
            icon,
            /* @__PURE__ */ jsx("div", { className: "flex items-center gap-1", children: shownCaps.map((cap) => {
              const { icon: Icon, color } = CAPABILITY_ICONS[cap];
              return /* @__PURE__ */ jsx("div", { className: "p-1 rounded-md bg-muted/50", title: cap, children: /* @__PURE__ */ jsx(Icon, { size: 11, className: color }) }, cap);
            }) })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "mb-2", children: /* @__PURE__ */ jsxs("div", { className: "font-medium text-sm group-hover:text-foreground flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsx("span", { className: "truncate", children: name }),
            nonofficial && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-[10px] px-1.5 py-0.5 rounded badge-warning font-medium whitespace-nowrap", children: labels?.nonofficial ?? "Unofficial" }),
            suspended && /* @__PURE__ */ jsxs("span", { className: "shrink-0 inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded badge-warning font-medium whitespace-nowrap", children: [
              /* @__PURE__ */ jsx(PauseCircle, { size: 10 }),
              labels?.suspended ?? "Suspended"
            ] })
          ] }) }),
          ids.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1.5 mb-3", children: ids.map((id, idx) => /* @__PURE__ */ jsx(IDBadge, { text: id }, idx)) }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground line-clamp-2 mb-3 min-h-[2.5em]", children: description ?? /* @__PURE__ */ jsx("span", { className: "opacity-40", children: labels?.noDescription ?? "No description" }) }),
          /* @__PURE__ */ jsxs("div", { className: "mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[11px] text-muted-foreground pt-3 border-t border-border", children: [
            /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5 min-w-0", children: [
              developer?.iconUrl && /* @__PURE__ */ jsx("div", { className: "rounded-md overflow-hidden bg-muted", style: { width: 12, height: 12 }, children: /* @__PURE__ */ jsx(Image, { src: developer.iconUrl, alt: developer.label, width: 12, height: 12, className: "object-cover" }) }),
              developer?.label && /* @__PURE__ */ jsx("span", { className: "truncate min-w-0", children: developer.label })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
              context && /* @__PURE__ */ jsx("span", { className: "bg-muted px-1.5 py-0.5 rounded-sm font-medium", children: context }),
              tier && tier !== "free" && /* @__PURE__ */ jsx("span", { className: "bg-warning-soft text-warning px-1.5 py-0.5 rounded-sm font-medium", children: tier }),
              price != null && /* @__PURE__ */ jsx("span", { className: "font-mono", children: price })
            ] })
          ] })
        ] })
      ]
    }
  );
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

export { CapabilityIcon, IDBadge, ModelCard, ModelEntity, isKnownCapability };
//# sourceMappingURL=model.js.map
//# sourceMappingURL=model.js.map