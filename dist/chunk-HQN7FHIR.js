"use client";
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

// src/primitives/disabled-reason.tsx
var Words = /* @__PURE__ */ React.lazy(() => import('./parts/primitives/reason-tip.js').catch(() => ({ default: () => null })));
var refuse = (id, props) => ({
  "aria-disabled": true,
  "data-why": "",
  "aria-describedby": [props["aria-describedby"], id].join(" ").trim(),
  // Enter, Space and submitting a form all arrive as a click: no submit, no link, and the row around it is not pressed
  onClick: (event) => {
    event.preventDefault();
    event.stopPropagation();
  },
  // the host's own handlers, a menu trigger's among them, are not told: a disabled button hears nothing
  onPointerDown: void 0,
  onKeyDown: void 0
});
function Reason(props) {
  return /* @__PURE__ */ jsx(React.Suspense, { children: /* @__PURE__ */ jsx(Words, { ...props }) });
}

export { Reason, refuse };
//# sourceMappingURL=chunk-HQN7FHIR.js.map
//# sourceMappingURL=chunk-HQN7FHIR.js.map