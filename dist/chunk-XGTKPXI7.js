"use client";
import * as React from 'react';

// src/ai/agent-chat-live.ts
function createLiveText() {
  const values = /* @__PURE__ */ new Map();
  const listeners = /* @__PURE__ */ new Map();
  return {
    get: (key) => values.get(key),
    set(key, value) {
      values.set(key, value);
      listeners.get(key)?.forEach((tell) => tell());
    },
    clear: () => values.clear(),
    subscribe(key, tell) {
      const set = listeners.get(key) ?? /* @__PURE__ */ new Set();
      listeners.set(key, set.add(tell));
      return () => {
        set.delete(tell);
        if (!set.size) listeners.delete(key);
      };
    }
  };
}
var LiveTextContext = /* @__PURE__ */ React.createContext(null);
function useLiveText(key, active, content) {
  const store = React.useContext(LiveTextContext);
  const watched = active && store && key !== void 0 ? key : void 0;
  const subscribe = React.useCallback((tell) => watched !== void 0 ? store.subscribe(watched, tell) : () => {
  }, [store, watched]);
  const read = () => watched !== void 0 ? store.get(watched) : void 0;
  const entry = React.useSyncExternalStore(subscribe, read, () => void 0);
  return entry && entry.base === content ? entry : void 0;
}

export { LiveTextContext, createLiveText, useLiveText };
//# sourceMappingURL=chunk-XGTKPXI7.js.map
//# sourceMappingURL=chunk-XGTKPXI7.js.map