"use client";
import { capabilityIconColor } from './chunk-R2T73KM3.js';
import { IDBadge } from './chunk-VWAI7ZVW.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { useRef } from 'react';
import { Waves, SlidersHorizontal, Layers, Fingerprint, Ban, Image, Code, Brain, Eye, PauseCircle } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var CAPABILITY_ICONS = {
  streaming: { color: /* @__PURE__ */ capabilityIconColor("streaming"), icon: Waves },
  vision: { color: /* @__PURE__ */ capabilityIconColor("vision"), icon: Eye },
  thinking: { color: /* @__PURE__ */ capabilityIconColor("thinking"), icon: Brain },
  function_calling: { color: /* @__PURE__ */ capabilityIconColor("function_calling"), icon: Code },
  image_edit: { color: /* @__PURE__ */ capabilityIconColor("image_edit"), icon: Image },
  negative_prompt: { color: /* @__PURE__ */ capabilityIconColor("negative_prompt"), icon: Ban },
  seed_control: { color: /* @__PURE__ */ capabilityIconColor("seed_control"), icon: Fingerprint },
  lora: { color: /* @__PURE__ */ capabilityIconColor("lora"), icon: Layers },
  guidance_scale: { color: /* @__PURE__ */ capabilityIconColor("guidance_scale"), icon: SlidersHorizontal },
  strength: { color: /* @__PURE__ */ capabilityIconColor("strength"), icon: SlidersHorizontal },
  batch: { color: /* @__PURE__ */ capabilityIconColor("batch"), icon: Waves }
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

export { ModelCard };
//# sourceMappingURL=chunk-B2KR77IK.js.map
//# sourceMappingURL=chunk-B2KR77IK.js.map