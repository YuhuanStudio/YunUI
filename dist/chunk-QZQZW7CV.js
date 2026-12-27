"use client";
import { llmCapabilityConfig, imageCapabilityConfig, audioCapabilityConfig, videoCapabilityConfig, musicCapabilityConfig, threedCapabilityConfig, realtimeCapabilityConfig } from './chunk-5BZFA3YW.js';
import { cn } from './chunk-C6SLNSSK.js';
import { jsx } from 'react/jsx-runtime';

var CAPABILITY_BY_KEY = /* @__PURE__ */ Object.fromEntries(
  /* @__PURE__ */ [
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

export { CapabilityIcon, isKnownCapability };
//# sourceMappingURL=chunk-QZQZW7CV.js.map
//# sourceMappingURL=chunk-QZQZW7CV.js.map