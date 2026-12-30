"use client";

import { useSyncExternalStore } from "react";

/** The example being looked at: written by the examples as they pass, read by the sidebar. */
let spot = "";
const readers = new Set<() => void>();
const subscribe = (read: () => void) => { readers.add(read); return () => { readers.delete(read); }; };
export const setSpot = (id: string) => { if (id !== spot && !going) { spot = id; readers.forEach((read) => read()); } };
export const useSpot = () => useSyncExternalStore(subscribe, () => spot, () => "");

let going: (() => void) | undefined;
/**
 * Goes to an example at once and stays with it while what is around it is still being drawn: until its surroundings
 * have come to rest, or the reader moves. Not a smooth scroll, which would load everything on the way.
 */
export function goTo(id: string) {
  going?.();
  if (!document.getElementById(id)) return;
  setSpot(id);
  // by id each time: a part that arrives takes the place of the frames that stood for it
  const put = () => document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
  put();
  const observer = new ResizeObserver(put);
  observer.observe(document.body);
  const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  const stop = () => { observer.disconnect(); clearTimeout(timer); events.forEach((name) => removeEventListener(name, stop)); going = undefined; };
  const timer = setTimeout(stop, 2500);
  events.forEach((name) => addEventListener(name, stop, { passive: true }));
  going = stop;
}

/**
 * Safari does not keep the reader's place when something above it takes another height, as an example does when it is
 * drawn. This does: it knows where the example being looked at should stand, and scrolls by what is missing.
 */
export function keepPlace() {
  if (CSS.supports("overflow-anchor", "auto")) return () => {};
  let id = "", top = 0, y = 0;
  const look = () => {
    const el = document.getElementById(spot);
    if (el) { id = spot; top = el.getBoundingClientRect().top; y = scrollY; }
  };
  const observer = new ResizeObserver(() => {
    const el = document.getElementById(id);
    if (el && !going) {
      const off = el.getBoundingClientRect().top - (top - (scrollY - y));
      if (Math.abs(off) > 1) scrollBy({ top: off, behavior: "instant" });
    }
    look();
  });
  observer.observe(document.body);
  addEventListener("scroll", look, { passive: true });
  return () => { observer.disconnect(); removeEventListener("scroll", look); };
}
