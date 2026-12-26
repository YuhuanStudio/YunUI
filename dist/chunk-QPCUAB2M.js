"use client";
import { onDemand } from './chunk-ZKCJNDIN.js';
import * as React from 'react';
import { jsx, Fragment } from 'react/jsx-runtime';

function fetched(fetchIt, fallback = null) {
  const load = onDemand(fetchIt);
  function Loaded(props) {
    const Component = React.use(load());
    return Component ? /* @__PURE__ */ jsx(Component, { ...props }) : /* @__PURE__ */ jsx(Fragment, { children: fallback });
  }
  return function Fetched(props) {
    return /* @__PURE__ */ jsx(React.Suspense, { fallback, children: /* @__PURE__ */ jsx(Loaded, { ...props }) });
  };
}

export { fetched };
//# sourceMappingURL=chunk-QPCUAB2M.js.map
//# sourceMappingURL=chunk-QPCUAB2M.js.map