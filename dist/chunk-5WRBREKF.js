"use client";
import { useScrollableTabStop } from './chunk-LELREKYN.js';
import { useRef } from 'react';
import { jsx } from 'react/jsx-runtime';

function ScrollPre(props) {
  const ref = useRef(null);
  return /* @__PURE__ */ jsx("pre", { ref, tabIndex: useScrollableTabStop(ref, "both"), ...props });
}

export { ScrollPre };
//# sourceMappingURL=chunk-5WRBREKF.js.map
//# sourceMappingURL=chunk-5WRBREKF.js.map