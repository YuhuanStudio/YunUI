"use client";
import { useHoverTip } from '../../chunk-SG4VBEJY.js';
import '../../chunk-XFAR4YII.js';
import '../../chunk-QPQLRDFA.js';
import '../../chunk-YQZMSOMH.js';
import { useRef, useState, useEffect } from 'react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

function ReasonWords({ id, reason, tip = reason }) {
  const words = useRef(null);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { ref: words, id, hidden: true, children: reason }),
    /* @__PURE__ */ jsx(ReasonTip, { after: words, content: tip })
  ] });
}
function ReasonTip({ after, content }) {
  const [tapped, setTapped] = useState(false);
  const { on, tip } = useHoverTip({ content, open: tapped || void 0, onOpenChange: (next) => !next && setTapped(false) });
  const latest = useRef(on);
  latest.current = on;
  useEffect(() => {
    const button = after.current?.previousElementSibling;
    if (!button) return;
    const listen = (type, handle) => {
      button.addEventListener(type, handle);
      return () => button.removeEventListener(type, handle);
    };
    const off = [
      listen("pointerenter", (event) => latest.current.onPointerEnter(event)),
      listen("pointermove", (event) => latest.current.onPointerMove(event)),
      listen("pointerdown", () => latest.current.onPointerDown()),
      listen("focus", (event) => latest.current.onFocus(event)),
      // a finger cannot hover: its tap asks why
      listen("click", (event) => {
        if (event.pointerType !== "touch" && !window.matchMedia?.("(pointer: coarse)").matches) return;
        latest.current.onPointerEnter({ currentTarget: button });
        setTapped(true);
      })
    ];
    if (button === document.activeElement) latest.current.onFocus({ currentTarget: button });
    return () => off.forEach((stop) => stop());
  }, [after]);
  return tip;
}

export { ReasonWords as default };
//# sourceMappingURL=reason-tip.js.map
//# sourceMappingURL=reason-tip.js.map