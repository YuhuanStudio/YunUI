"use client";
import { useState } from 'react';

// src/primitives/modal/over-slot.ts
var overSlot = {};
var dialogOpen = () => typeof document !== "undefined" && document.querySelector("[data-radix-focus-guard]") !== null;
function useOverDialog(open) {
  const [was, setWas] = useState({ open: false, Over: void 0 });
  if (was.open === open) return was.Over;
  const next = { open, Over: open ? dialogOpen() ? overSlot.current : void 0 : was.Over };
  setWas(next);
  return next.Over;
}

export { overSlot, useOverDialog };
//# sourceMappingURL=chunk-4V7QC4WT.js.map
//# sourceMappingURL=chunk-4V7QC4WT.js.map