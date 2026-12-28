"use client";
import { onDemand } from './chunk-ZKCJNDIN.js';
import * as React from 'react';
import { jsx, Fragment } from 'react/jsx-runtime';

function fetched(fetchIt, fallback = null) {
  const load = onDemand(fetchIt);
  const stand = (props) => typeof fallback === "function" ? fallback(props) : fallback;
  function Loaded(props) {
    const Component = React.use(load());
    return Component ? /* @__PURE__ */ jsx(Component, { ...props }) : /* @__PURE__ */ jsx(Fragment, { children: stand(props) });
  }
  function Fetched(props) {
    return /* @__PURE__ */ jsx(React.Suspense, { fallback: stand(props), children: /* @__PURE__ */ jsx(Loaded, { ...props }) });
  }
  Fetched.preload = () => void load();
  return Fetched;
}

export { fetched };
//# sourceMappingURL=chunk-A2RTK36L.js.map
//# sourceMappingURL=chunk-A2RTK36L.js.map