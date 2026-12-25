"use client";
import { capabilityIconColor } from './chunk-KFMQFIHV.js';
import { Badge } from './chunk-4ZX2OXC5.js';
import { isKnownCapability, CapabilityIcon } from './chunk-6OEL2CMX.js';
import { useYunUI } from './chunk-IFVGZ3YQ.js';
import { withEnglish } from './chunk-DWC6TAXX.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Award, Waves, SlidersHorizontal, Layers, Fingerprint, Ban, DatabaseZap, Image, Brain, Eye, Code, MessageSquare, XCircle, Zap, CheckCircle, Clock, FileText, FileCode, EyeOff } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

function FellowBadge({ variant = "inline", className = "" }) {
  const t = useYunUI().useT("components.badges");
  return /* @__PURE__ */ jsx(Badge, { icon: /* @__PURE__ */ jsx(Award, { className: "text-warning" }), className: cn(variant === "inline" && "bg-transparent px-0", className), children: t("fellow") });
}
var MEDIA_LABEL_KEYS = {
  tts: "tts",
  stt: "stt",
  audio_translation: "audioTranslation",
  video_generation: "videoGeneration",
  music_generation: "musicGeneration",
  threed_generation: "threedGeneration",
  realtime_voice: "realtimeVoice"
};
function CapabilityBadge({ capability, short = false }) {
  const t = withEnglish(useYunUI().useT("components.badges"), "components.badges");
  const configs = {
    chat: { icon: MessageSquare, iconColor: capabilityIconColor("chat"), labelKey: "chat" },
    streaming: { icon: Waves, iconColor: capabilityIconColor("streaming"), labelKey: "streaming" },
    function_calling: { icon: Code, iconColor: capabilityIconColor("function_calling"), labelKey: "functionCalling" },
    vision: { icon: Eye, iconColor: capabilityIconColor("vision"), labelKey: "vision" },
    thinking: { icon: Brain, iconColor: capabilityIconColor("thinking"), labelKey: "thinking" },
    image_edit: { icon: Image, iconColor: capabilityIconColor("image_edit"), labelKey: "imageEdit" },
    // Whether the model CAN reuse a cached prompt — a separate question from what caching
    // costs. An unquoted or zero cache price says nothing about the capability.
    prompt_caching: { icon: DatabaseZap, iconColor: capabilityIconColor("prompt_caching"), labelKey: "promptCaching" },
    context_caching: { icon: DatabaseZap, iconColor: capabilityIconColor("context_caching"), labelKey: "contextCaching" },
    negative_prompt: { icon: Ban, iconColor: capabilityIconColor("negative_prompt"), labelKey: "negativePrompt" },
    seed_control: { icon: Fingerprint, iconColor: capabilityIconColor("seed_control"), labelKey: "seedControl" },
    lora: { icon: Layers, iconColor: capabilityIconColor("lora"), labelKey: "loraSupport" },
    guidance_scale: { icon: SlidersHorizontal, iconColor: capabilityIconColor("guidance_scale"), labelKey: "guidanceScale" },
    strength: { icon: SlidersHorizontal, iconColor: capabilityIconColor("strength"), labelKey: "strength" },
    batch: { icon: Waves, iconColor: capabilityIconColor("batch"), labelKey: "batchGeneration" }
  };
  const config = Object.hasOwn(configs, capability) ? configs[capability] : void 0;
  if (config) {
    const Icon = config.icon;
    return /* @__PURE__ */ jsx(Badge, { icon: /* @__PURE__ */ jsx(Icon, { className: config.iconColor }), children: t(config.labelKey) });
  }
  if (!isKnownCapability(capability) || !Object.hasOwn(MEDIA_LABEL_KEYS, capability)) return null;
  return /* @__PURE__ */ jsx(Badge, { icon: /* @__PURE__ */ jsx(CapabilityIcon, { capability }), children: t(MEDIA_LABEL_KEYS[capability]) });
}
function StatusBadge({ status, size = "sm" }) {
  const t = useYunUI().useT("components.badges");
  const configs = {
    pending: { icon: Clock, variant: "warning", labelKey: "pending" },
    approved: { icon: CheckCircle, variant: "success", labelKey: "approved" },
    auto_approved: { icon: Zap, variant: "info", labelKey: "autoApproved" },
    rejected: { icon: XCircle, variant: "error", labelKey: "rejected" }
  };
  const config = configs[status];
  if (!config) return null;
  const Icon = config.icon;
  return /* @__PURE__ */ jsx(Badge, { variant: config.variant, icon: /* @__PURE__ */ jsx(Icon, {}), className: cn(size === "md" && "h-6 text-xs"), children: t(config.labelKey) });
}
function SourceBadge({ source, showIcon = true }) {
  const t = useYunUI().useT("common.badge");
  const configs = {
    yaml: { icon: FileCode, label: t("yaml") },
    api: { icon: FileText, label: t("api") }
  };
  const config = configs[source.toLowerCase()];
  if (!config) return null;
  const Icon = config.icon;
  return /* @__PURE__ */ jsx(Badge, { icon: showIcon && /* @__PURE__ */ jsx(Icon, {}), children: config.label });
}
function ActiveBadge({ isActive }) {
  const t = useYunUI().useT("components.badges");
  return /* @__PURE__ */ jsx(Badge, { variant: isActive ? "success" : "default", icon: isActive ? /* @__PURE__ */ jsx(Eye, {}) : /* @__PURE__ */ jsx(EyeOff, {}), children: isActive ? t("active") : t("inactive") });
}
function DeprecatedBadge({ isDeprecated }) {
  const t = useYunUI().useT("components.badges");
  if (!isDeprecated) return null;
  return /* @__PURE__ */ jsx(Badge, { children: t("deprecated") });
}

export { ActiveBadge, CapabilityBadge, DeprecatedBadge, FellowBadge, SourceBadge, StatusBadge };
//# sourceMappingURL=chunk-FMEULUKO.js.map
//# sourceMappingURL=chunk-FMEULUKO.js.map