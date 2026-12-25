"use client";
// src/primitives/motion-presets.tsx
var fadeIn = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.2 }
};
var staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.05 }
  }
};
var staggerItem = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 }
};

export { fadeIn, staggerContainer, staggerItem };
//# sourceMappingURL=chunk-3PPIIKBR.js.map
//# sourceMappingURL=chunk-3PPIIKBR.js.map