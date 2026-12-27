"use client";

/**
 * Who moved a `ChatMessageList`. Kept apart from the list: only what draws rows late needs to know.
 */
import type { ChatListMoves } from "../chat/chat-message-list";

/** How long after an input, or the last scroll, a scroll is still the same movement. */
const SAME_MS = 150;
/** How long a moved mouse must then rest over the page before it counts: one on its way to the find bar leaves it. */
const REST_MS = 400;
const clock = () => (typeof performance === "undefined" ? 0 : performance.now());

/**
 * Who moved the list. Listens to the page only while something asks (`on`). A scroll that no input, and no write of
 * the list's own, stands behind came from outside, and everything that follows it without a pause is the same move.
 */
export function watchMoves(list: ChatListMoves) {
  const { scroller } = list;
  const listeners = new Set<() => void>();
  let foreign = false, fast = false, pressed = false, onBar = false;
  let origin: "own" | "input" | "outside" = "own";
  let lastInput = -1e9, lastScroll = -1e9, resized = -1e9;
  // where the list stands now is its own doing
  let wrote = -1, judged = scroller.current?.scrollTop ?? 0, height = 0;
  let calm = 0, rest = 0;
  let mouse = "";
  const tell = () => listeners.forEach((listener) => listener());
  const release = () => {
    window.clearTimeout(rest);
    if (!foreign) return;
    foreign = false;
    tell();
  };
  const input = (event: Event) => {
    // a find shortcut sends its keys to the page and then moves it: that is the browser's finder, not the reader
    const key = event as KeyboardEvent;
    if (event.type === "keydown" && (key.key === "Meta" || key.key === "Control" || key.key === "F3" || ((key.metaKey || key.ctrlKey) && /^[fg]$/i.test(key.key)))) return;
    lastInput = clock();
    origin = "input";
    if (event.type === "pointerdown") {
      pressed = true;
      // the page hears nothing of a drag on the scrollbar, however long it rests
      const el = scroller.current;
      onBar = event.target === el && (event as PointerEvent).offsetX >= el!.clientWidth;
    }
    release();
  };
  const lift = () => {
    if (!pressed && !onBar) return;
    pressed = onBar = false;
    tell();
  };
  const move = (event: PointerEvent) => {
    if (!event.buttons) lift();
    if (event.pointerType !== "mouse") return;
    // only a mouse that really moved: browsers send moves of their own after a scroll
    const at = `${event.screenX},${event.screenY}`;
    const was = mouse;
    mouse = at;
    if (!was || was === at || !foreign) return;
    window.clearTimeout(rest);
    rest = window.setTimeout(release, REST_MS);
  };
  const leave = () => window.clearTimeout(rest);
  const resize = () => { resized = clock(); };
  const INPUTS = ["wheel", "touchstart", "touchmove", "pointerdown", "keydown", "focusin"];
  const LIFTS = ["pointerup", "pointercancel", "mouseup"];
  const listen = (on: boolean) => {
    const set = on ? window.addEventListener : window.removeEventListener;
    for (const type of INPUTS) set(type, input, { capture: true, passive: true });
    for (const type of LIFTS) set(type, lift, { capture: true });
    set("pointermove", move as EventListener, { capture: true, passive: true });
    set("resize", resize);
    document.documentElement[on ? "addEventListener" : "removeEventListener"]("mouseleave", leave);
    if (!on) { window.clearTimeout(rest); window.clearTimeout(calm); foreign = fast = pressed = onBar = false; }
  };
  const watcher = {
    /**
     * Rows must stay as they are for now: the list was moved by nobody on the page (the find bar, a text fragment
     * link, an assistive technology), a button is held down, or it is flying past.
     */
    still: () => foreign || fast || pressed || Boolean(scroller.current && Math.abs(scroller.current.scrollTop - judged) > 1),
    /** Called whenever that may have ended. */
    on(listener: () => void) {
      if (!listeners.size && typeof window !== "undefined") {
        listen(true);
        judged = scroller.current?.scrollTop ?? judged;
        list.watcher = watcher;
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (!listeners.size && typeof window !== "undefined") {
          listen(false);
          list.watcher = null;
        }
      };
    },
    tell,
    /** The list has moved itself to here. */
    wrote(to: number) { wrote = judged = to; },
    scrolled(el: HTMLDivElement) {
      const at = clock();
      const going = at - lastScroll < SAME_MS;
      lastScroll = at;
      const by = el.scrollTop - judged;
      judged = el.scrollTop;
      const shrunk = el.scrollHeight < height && el.scrollTop >= el.scrollHeight - el.clientHeight - 1;
      height = el.scrollHeight;
      if (Math.abs(el.scrollTop - wrote) <= 1 || shrunk || at - resized < SAME_MS) {
        if (!going) origin = "own";
        return;
      }
      wrote = -1;
      if (onBar) origin = "input";
      // a scroll of our own lends its name to nothing that follows it
      else if (!going || origin === "own") origin = at - lastInput < SAME_MS ? "input" : "outside";
      if (origin === "outside") foreign = true;
      // flying past: what goes by is not read, and is drawn when it slows
      else if (Math.abs(by) > el.clientHeight * 0.6) fast = true;
      if (fast) {
        window.clearTimeout(calm);
        calm = window.setTimeout(() => { fast = false; tell(); }, 100);
      }
    },
  };
  return watcher;
}
