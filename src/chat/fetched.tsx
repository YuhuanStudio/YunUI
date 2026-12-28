"use client";

import * as React from "react";
import { onDemand } from "../lib/on-demand";

/**
 * A component that is fetched the first time it is drawn, so that a chat which never shows it never pays for it.
 * `fallback` keeps its place until it is there; a function where the room depends on the props. A server has it at once.
 */
export function fetched<P extends object>(fetchIt: () => Promise<React.ComponentType<P>>, fallback: React.ReactNode | ((props: P) => React.ReactNode) = null) {
  const load = onDemand(fetchIt);
  const stand = (props: P) => (typeof fallback === "function" ? fallback(props) : fallback);
  function Loaded(props: P) {
    const Component = React.use(load()) as React.ComponentType<P> | undefined;
    return Component ? <Component {...props} /> : <>{stand(props)}</>;
  }
  function Fetched(props: P) {
    return (
      <React.Suspense fallback={stand(props)}>
        <Loaded {...props} />
      </React.Suspense>
    );
  }
  /** Fetches it ahead of the click that will draw it. */
  Fetched.preload = () => void load();
  return Fetched;
}
