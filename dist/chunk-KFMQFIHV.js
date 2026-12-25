"use client";
// src/ai/capability-colors.ts
var CAPABILITY_COLORS = {
  chat: {
    icon: "text-blue-600 dark:text-blue-400",
    badge: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
  },
  streaming: {
    icon: "text-cyan-600 dark:text-cyan-400",
    badge: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20"
  },
  function_calling: {
    icon: "text-purple-600 dark:text-purple-400",
    badge: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20"
  },
  vision: {
    icon: "text-amber-600 dark:text-amber-400",
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
  },
  thinking: {
    icon: "text-pink-600 dark:text-pink-400",
    badge: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/20"
  },
  image_edit: {
    icon: "text-orange-600 dark:text-orange-400",
    badge: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20"
  },
  prompt_caching: {
    icon: "text-emerald-600 dark:text-emerald-400",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
  },
  context_caching: {
    icon: "text-emerald-600 dark:text-emerald-400",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
  },
  negative_prompt: {
    icon: "text-red-600 dark:text-red-400",
    badge: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
  },
  seed_control: {
    icon: "text-indigo-600 dark:text-indigo-400",
    badge: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20"
  },
  lora: {
    icon: "text-teal-600 dark:text-teal-400",
    badge: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20"
  },
  guidance_scale: {
    icon: "text-yellow-600 dark:text-yellow-400",
    badge: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20"
  },
  strength: {
    icon: "text-orange-600 dark:text-orange-400",
    badge: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20"
  },
  batch: {
    icon: "text-cyan-600 dark:text-cyan-400",
    badge: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20"
  }
};
function capabilityIconColor(key) {
  return CAPABILITY_COLORS[key]?.icon ?? "text-muted-foreground";
}
function capabilityBadgeColor(key) {
  return CAPABILITY_COLORS[key]?.badge ?? "bg-muted text-muted-foreground border-border";
}

export { CAPABILITY_COLORS, capabilityBadgeColor, capabilityIconColor };
//# sourceMappingURL=chunk-KFMQFIHV.js.map
//# sourceMappingURL=chunk-KFMQFIHV.js.map