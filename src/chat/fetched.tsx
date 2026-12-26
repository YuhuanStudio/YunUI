"use client";

import * as React from "react";
import { onDemand } from "../lib/on-demand";

/**
 * A component that is fetched the first time it is drawn, so that a chat which never shows it never pays for it.
 * `fallback` keeps its place until it is there. A server has it at once.
 */
export function fetched<P extends object>(fetchIt: () => Promise<React.ComponentType<P>>, fallback: React.ReactNode = null) {
  const load = onDemand(fetchIt);
  function Loaded(props: P) {
    const Component = React.use(load()) as React.ComponentType<P> | undefined;
    return Component ? <Component {...props} /> : <>{fallback}</>;
  }
  return function Fetched(props: P) {
    return (
      <React.Suspense fallback={fallback}>
        <Loaded {...props} />
      </React.Suspense>
    );
  };
}
