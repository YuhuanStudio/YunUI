"use client";
import { capabilityBadgeColor, capabilityIconColor } from './chunk-R2T73KM3.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { Award, Waves, SlidersHorizontal, Layers, Fingerprint, Ban, DatabaseZap, Image, Brain, Eye, Code, MessageSquare, XCircle, Zap, CheckCircle, Clock, FileText, FileCode, EyeOff } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function FellowBadge({ variant = "inline", className = "" }) {
  const t = useYunUI().useT("components.badges");
  if (variant === "pill") {
    return /* @__PURE__ */ jsxs("span", { className: `badge inline-flex items-center gap-1 text-xs bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 ${className}`, children: [
      /* @__PURE__ */ jsx(Award, { size: 11, className: "text-amber-600" }),
      t("fellow")
    ] });
  }
  return /* @__PURE__ */ jsxs("span", { className: `inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 ${className}`, children: [
    /* @__PURE__ */ jsx(Award, { size: 10, className: "text-amber-600" }),
    t("fellow")
  ] });
}
function CapabilityBadge({ capability, short = false }) {
  const t = useYunUI().useT("components.badges");
  const configs = {
    chat: { icon: MessageSquare, iconColor: capabilityIconColor("chat"), color: capabilityBadgeColor("chat"), labelKey: "chat" },
    streaming: { icon: Waves, iconColor: capabilityIconColor("streaming"), color: capabilityBadgeColor("streaming"), labelKey: "streaming" },
    function_calling: { icon: Code, iconColor: capabilityIconColor("function_calling"), color: capabilityBadgeColor("function_calling"), labelKey: "functionCalling" },
    vision: { icon: Eye, iconColor: capabilityIconColor("vision"), color: capabilityBadgeColor("vision"), labelKey: "vision" },
    thinking: { icon: Brain, iconColor: capabilityIconColor("thinking"), color: capabilityBadgeColor("thinking"), labelKey: "thinking" },
    image_edit: { icon: Image, iconColor: capabilityIconColor("image_edit"), color: capabilityBadgeColor("image_edit"), labelKey: "imageEdit" },
    // Whether the model CAN reuse a cached prompt — a separate question from what caching
    // costs. An unquoted or zero cache price says nothing about the capability.
    prompt_caching: { icon: DatabaseZap, iconColor: capabilityIconColor("prompt_caching"), color: capabilityBadgeColor("prompt_caching"), labelKey: "promptCaching" },
    context_caching: { icon: DatabaseZap, iconColor: capabilityIconColor("context_caching"), color: capabilityBadgeColor("context_caching"), labelKey: "contextCaching" },
    negative_prompt: { icon: Ban, iconColor: capabilityIconColor("negative_prompt"), color: capabilityBadgeColor("negative_prompt"), labelKey: "negativePrompt" },
    seed_control: { icon: Fingerprint, iconColor: capabilityIconColor("seed_control"), color: capabilityBadgeColor("seed_control"), labelKey: "seedControl" },
    lora: { icon: Layers, iconColor: capabilityIconColor("lora"), color: capabilityBadgeColor("lora"), labelKey: "loraSupport" },
    guidance_scale: { icon: SlidersHorizontal, iconColor: capabilityIconColor("guidance_scale"), color: capabilityBadgeColor("guidance_scale"), labelKey: "guidanceScale" },
    strength: { icon: SlidersHorizontal, iconColor: capabilityIconColor("strength"), color: capabilityBadgeColor("strength"), labelKey: "strength" },
    batch: { icon: Waves, iconColor: capabilityIconColor("batch"), color: capabilityBadgeColor("batch"), labelKey: "batchGeneration" }
  };
  const config = configs[capability];
  if (!config) return null;
  const Icon = config.icon;
  return /* @__PURE__ */ jsxs("span", { className: `badge inline-flex items-center gap-1 text-xs ${config.color}`, children: [
    /* @__PURE__ */ jsx(Icon, { size: 10, className: config.iconColor }),
    t(config.labelKey)
  ] });
}
function StatusBadge({ status, size = "sm" }) {
  const t = useYunUI().useT("components.badges");
  const configs = {
    pending: { icon: Clock, color: "badge-warning", labelKey: "pending" },
    approved: { icon: CheckCircle, color: "badge-success", labelKey: "approved" },
    auto_approved: { icon: Zap, color: "badge-info", labelKey: "autoApproved" },
    rejected: { icon: XCircle, color: "badge-error", labelKey: "rejected" }
  };
  const config = configs[status];
  if (!config) return null;
  const Icon = config.icon;
  return /* @__PURE__ */ jsxs("span", { className: `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`, children: [
    /* @__PURE__ */ jsx(Icon, { size: size === "sm" ? 12 : 14 }),
    t(config.labelKey)
  ] });
}
function SourceBadge({ source, showIcon = true }) {
  const t = useYunUI().useT("common.badge");
  const configs = {
    yaml: { icon: FileCode, color: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20", label: t("yaml") },
    api: { icon: FileText, color: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20", label: t("api") }
  };
  const config = configs[source.toLowerCase()];
  if (!config) return null;
  const Icon = config.icon;
  return /* @__PURE__ */ jsxs("span", { className: `badge flex items-center gap-1 ${config.color}`, children: [
    showIcon && /* @__PURE__ */ jsx(Icon, { size: 10 }),
    config.label
  ] });
}
function ActiveBadge({ isActive }) {
  const t = useYunUI().useT("components.badges");
  return /* @__PURE__ */ jsxs("span", { className: `badge flex items-center gap-1 ${isActive ? "badge-success" : ""}`, children: [
    isActive ? /* @__PURE__ */ jsx(Eye, { size: 10 }) : /* @__PURE__ */ jsx(EyeOff, { size: 10 }),
    isActive ? t("active") : t("inactive")
  ] });
}
function DeprecatedBadge({ isDeprecated }) {
  const t = useYunUI().useT("components.badges");
  if (!isDeprecated) return null;
  return /* @__PURE__ */ jsx("span", { className: "badge", children: t("deprecated") });
}

export { ActiveBadge, CapabilityBadge, DeprecatedBadge, FellowBadge, SourceBadge, StatusBadge };
//# sourceMappingURL=chunk-F257DT5R.js.map
//# sourceMappingURL=chunk-F257DT5R.js.map