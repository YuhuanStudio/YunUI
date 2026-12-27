"use client";
import { useHoverTip } from '../../chunk-4MEIWRE4.js';
import '../../chunk-LOLJNE5I.js';
import '../../chunk-C6SLNSSK.js';
import '../../chunk-GYXYN2AV.js';
import { useEffect } from 'react';
import { jsx, Fragment } from 'react/jsx-runtime';

function PickerTip({ anchor, content, open }) {
  const { on, tip } = useHoverTip({ content, open: open ? false : void 0 });
  useEffect(() => {
    const node = anchor.current;
    if (!node) return;
    const heard = [["pointerenter", on.onPointerEnter], ["pointermove", on.onPointerMove], ["pointerdown", on.onPointerDown], ["focus", on.onFocus]];
    const listeners = heard.map(([type, handle]) => [type, (event) => handle(event)]);
    for (const [type, listener] of listeners) node.addEventListener(type, listener);
    return () => {
      for (const [type, listener] of listeners) node.removeEventListener(type, listener);
    };
  });
  return /* @__PURE__ */ jsx(Fragment, { children: tip });
}

export { PickerTip as default };
//# sourceMappingURL=picker-tip.js.map
//# sourceMappingURL=picker-tip.js.map