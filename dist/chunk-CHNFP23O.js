"use client";
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';

function useOpenState(prop, fallback, onChange) {
  const [own, setOwn] = React.useState(fallback ?? false);
  const open = prop ?? own;
  const latest = React.useRef({ open, prop, onChange });
  latest.current = { open, prop, onChange };
  const setOpen = React.useCallback((next) => {
    const now = latest.current;
    if (next === now.open) return;
    if (now.prop === void 0) {
      now.open = next;
      setOwn(next);
    }
    now.onChange?.(next);
  }, []);
  const toggle = React.useCallback(() => setOpen(!latest.current.open), [setOpen]);
  return [open, setOpen, toggle];
}
function useLatch(wanted, release = false) {
  const [latched, setLatched] = React.useState(wanted);
  if (wanted && !latched) setLatched(true);
  else if (release && !wanted && latched) setLatched(false);
  return wanted || latched && !release;
}
function ElementProxy({ element, ref }) {
  const [, again] = React.useReducer((n) => n + 1, 0);
  const retried = React.useRef(false);
  useIsomorphicLayoutEffect(() => {
    const node = element.current;
    if (!node) {
      if (!retried.current) {
        retried.current = true;
        again();
      }
      return;
    }
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  });
  return null;
}
function useKeptRef(kept, forwarded) {
  return React.useCallback(
    (node) => {
      kept.current = node;
      if (typeof forwarded !== "function") {
        if (forwarded) forwarded.current = node;
        return;
      }
      const cleanup = forwarded(node);
      return () => {
        kept.current = null;
        if (typeof cleanup === "function") cleanup();
        else forwarded(null);
      };
    },
    [kept, forwarded]
  );
}
function plainChild(children) {
  if (!React.isValidElement(children) || children.type === React.Fragment) return null;
  return typeof children.type === "function" && "__radixId" in children.type ? null : children;
}
function useSlotted(child, props, ref) {
  const own = child?.props.ref;
  const both = React.useCallback(
    (node) => {
      const left = [ref, own].map((each) => {
        if (typeof each === "function") {
          const cleanup = each(node);
          return typeof cleanup === "function" ? cleanup : () => each(null);
        }
        if (!each) return void 0;
        each.current = node;
        return () => {
          each.current = null;
        };
      });
      return () => left.forEach((leave) => leave?.());
    },
    [ref, own]
  );
  if (!child) return null;
  const merged = { ...props, ...child.props };
  if (!("children" in child.props)) delete merged.children;
  for (const name in child.props) {
    const theirs = props[name];
    const mine = child.props[name];
    if (/^on[A-Z]/.test(name)) {
      if (theirs && mine) {
        merged[name] = (...args) => {
          const result = mine(...args);
          theirs(...args);
          return result;
        };
      } else if (theirs) merged[name] = theirs;
    } else if (name === "style") merged[name] = { ...theirs, ...mine };
    else if (name === "className") merged[name] = [theirs, mine].filter(Boolean).join(" ");
  }
  merged.ref = own ? both : ref;
  return React.cloneElement(child, merged);
}
function chain(theirs, ours) {
  return (event) => {
    theirs?.(event);
    if (!event.defaultPrevented) ours(event);
  };
}

export { ElementProxy, chain, plainChild, useKeptRef, useLatch, useOpenState, useSlotted };
//# sourceMappingURL=chunk-CHNFP23O.js.map
//# sourceMappingURL=chunk-CHNFP23O.js.map