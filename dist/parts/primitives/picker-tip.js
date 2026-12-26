"use client";
import { useHoverTip } from '../../chunk-RU5JU6AG.js';
import '../../chunk-YROZIGSL.js';
import '../../chunk-B6TUHL4I.js';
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