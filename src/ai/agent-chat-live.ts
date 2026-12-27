"use client";

/**
 * Words still arriving, on their way to the one component that writes them. A render that brings only text does not
 * draw the transcript: the new text goes through here, and only the answer it belongs to is subscribed.
 */
import * as React from "react";

export interface LiveText {
  /** The text the transcript was drawn with: a later draw that has moved on makes this entry nothing. */
  base: string;
  content: string;
  render?: (text: string, context: { streaming: boolean; sources?: never; id?: string }) => React.ReactNode;
}

export function createLiveText() {
  const values = new Map<string, LiveText>();
  const listeners = new Map<string, Set<() => void>>();
  return {
    get: (key: string) => values.get(key),
    set(key: string, value: LiveText) {
      values.set(key, value);
      listeners.get(key)?.forEach((tell) => tell());
    },
    clear: () => values.clear(),
    subscribe(key: string, tell: () => void) {
      const set = listeners.get(key) ?? new Set();
      listeners.set(key, set.add(tell));
      return () => {
        set.delete(tell);
        if (!set.size) listeners.delete(key);
      };
    },
  };
}

export const LiveTextContext = React.createContext<ReturnType<typeof createLiveText> | null>(null);

/** What has arrived for this answer since the transcript was last drawn, if anything. */
export function useLiveText(key: string | undefined, active: boolean, content: string) {
  const store = React.useContext(LiveTextContext);
  const watched = active && store && key !== undefined ? key : undefined;
  const subscribe = React.useCallback((tell: () => void) => (watched !== undefined ? store!.subscribe(watched, tell) : () => {}), [store, watched]);
  const read = () => (watched !== undefined ? store!.get(watched) : undefined);
  const entry = React.useSyncExternalStore(subscribe, read, () => undefined);
  return entry && entry.base === content ? entry : undefined;
}
