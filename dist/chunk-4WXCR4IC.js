"use client";
import { onDemand } from './chunk-ZKCJNDIN.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

function NavFold({ folded, children }) {
  return /* @__PURE__ */ jsx("div", { className: "yunui-fold", "data-folded": folded ? "" : void 0, inert: folded || void 0, children: /* @__PURE__ */ jsx("div", { className: "yunui-fold-body", children }) });
}
var load = /* @__PURE__ */ onDemand(() => import('./parts/lib/nav-flyout.js'));
function Flyout(props) {
  const found = React.use(load());
  return found ? /* @__PURE__ */ jsx(found.NavFlyoutCard, { ...props }) : props.trigger;
}
function NavFlyout(props) {
  return /* @__PURE__ */ jsx(React.Suspense, { fallback: props.trigger, children: /* @__PURE__ */ jsx(Flyout, { ...props }) });
}

export { NavFlyout, NavFold };
//# sourceMappingURL=chunk-4WXCR4IC.js.map
//# sourceMappingURL=chunk-4WXCR4IC.js.map