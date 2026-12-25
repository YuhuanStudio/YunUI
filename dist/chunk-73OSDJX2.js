"use client";
import { llmCapabilityConfig, imageCapabilityConfig, audioCapabilityConfig, videoCapabilityConfig, musicCapabilityConfig, threedCapabilityConfig, realtimeCapabilityConfig } from './chunk-2XEXWKQ2.js';
import { cn } from './chunk-HB7CGNBN.js';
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
//# sourceMappingURL=chunk-73OSDJX2.js.map
//# sourceMappingURL=chunk-73OSDJX2.js.map