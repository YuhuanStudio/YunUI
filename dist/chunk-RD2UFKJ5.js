"use client";
import { ChatListContext } from './chunk-NR36B6JO.js';
import { onDemand } from './chunk-ZKCJNDIN.js';
import { SpinnerGlyph } from './chunk-JOEKYTWT.js';
import { TextAction, IconAction } from './chunk-7Q3SMPFW.js';
import { useIsomorphicLayoutEffect } from './chunk-BOTAN3QO.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { useRef, useState, useEffect } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function useSkipFarRows(scroller) {
  const state = useRef({ seen: /* @__PURE__ */ new WeakSet(), fresh: [], frame: 0, count: 0 });
  const rows = useRef(null);
  useEffect(() => {
    const root = scroller.current;
    if (!root || typeof CSS === "undefined" || !CSS.supports?.("content-visibility", "auto")) return;
    const all = rows.current ??= root.getElementsByClassName("yunui-chat-row");
    const now = state.current;
    const first = all[0], last = all[all.length - 1];
    if (all.length === now.count && (!first || now.seen.has(first)) && (!last || now.seen.has(last))) return;
    now.count = all.length;
    for (const row of all) {
      if (now.seen.has(row)) continue;
      now.seen.add(row);
      now.fresh.push(row);
    }
    now.frame ||= requestAnimationFrame(() => {
      now.frame = requestAnimationFrame(() => {
        now.frame = 0;
        for (const row of now.fresh.splice(0)) row.style.contentVisibility = "auto";
      });
    });
  });
  useEffect(() => () => {
    cancelAnimationFrame(state.current.frame);
    state.current.frame = 0;
  }, []);
}
var toolbar = /* @__PURE__ */ onDemand(() => import('./parts/chat/quote-toolbar.js'));
function Toolbar(props) {
  const Bar = React.use(toolbar())?.default;
  return Bar ? /* @__PURE__ */ jsx(Bar, { ...props }) : null;
}
var OWN = '[data-yunui="chat-message"][data-role="user"]';
var SAID = '[data-yunui="chat-message"]';
var GAP = 8;
function JumpToLatest({ visible = true, label = "Jump to latest", count = 0, countLabel = (n) => `${n} new`, className, ...props }) {
  const name = count ? `${label}, ${countLabel(count)}` : label;
  return /* @__PURE__ */ jsxs(
    TextAction,
    {
      size: "md",
      tabIndex: visible ? 0 : -1,
      "aria-hidden": !visible,
      "aria-label": name,
      title: name,
      "data-yunui": "jump-to-latest",
      "data-visible": visible,
      className: cn("h-7 min-w-7 gap-1 border border-border bg-popover px-0 text-foreground shadow-raised [&_svg]:size-3.5 data-[visible=false]:pointer-events-none data-[visible=false]:opacity-0", count > 0 && "pl-2 pr-2.5", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx(ArrowDown, { "aria-hidden": true }),
        count > 0 ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "tabular-nums", children: count > 99 ? "99+" : count }) : null
      ]
    }
  );
}
function ChatMessageList({
  children,
  empty,
  autoScroll = true,
  turnAnchor = "bottom",
  onReachTop,
  loadingOlder = false,
  turnNavigation = false,
  onQuote,
  selectionActions,
  stickThreshold = 120,
  jumpToLatestLabel = "Jump to latest",
  labels,
  className,
  ref
}) {
  const scrollRef = useRef(null);
  const spacerRef = useRef(null);
  const [away, setAway] = useState(false);
  const [fresh, setFresh] = useState(0);
  const hasChildren = React.Children.count(children) > 0;
  useSkipFarRows(scrollRef);
  const props = useRef({ autoScroll, turnAnchor, onReachTop, loadingOlder, stickThreshold });
  useIsomorphicLayoutEffect(() => {
    props.current = { autoScroll, turnAnchor, onReachTop, loadingOlder, stickThreshold };
  });
  const [scroll] = useState(() => createScroll(scrollRef, spacerRef, props, setAway, setFresh));
  React.useImperativeHandle(ref, () => scroll.handle, [scroll]);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    scroll.start();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(scroll.settle);
    observer.observe(el);
    const inner = el.firstElementChild;
    if (inner) observer.observe(inner);
    return () => {
      observer.disconnect();
      scroll.stop();
    };
  }, [autoScroll, hasChildren, scroll]);
  const press = (event, act) => {
    if (document.activeElement === event.currentTarget) scrollRef.current?.focus({ preventScroll: true });
    act();
  };
  const previous = labels?.previousTurn ?? "Previous question";
  const next = labels?.nextTurn ?? "Next question";
  const floating = "border border-border bg-popover text-foreground shadow-raised";
  return /* @__PURE__ */ jsx(ChatListContext.Provider, { value: scroll.handle, children: /* @__PURE__ */ jsxs("div", { className: "relative flex min-h-0 flex-1 flex-col", children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: scrollRef,
        "data-scroll-container": "true",
        tabIndex: 0,
        onScroll: scroll.scrolled,
        onWheel: scroll.touched,
        onTouchStart: scroll.touched,
        onPointerDown: scroll.touched,
        onKeyDown: (event) => {
          scroll.touched();
          if (!turnNavigation || !event.altKey || event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          scroll.step(event.key === "ArrowUp" ? -1 : 1);
        },
        className: cn("yunui-soft-edges relative flex-1 overflow-y-auto [overflow-anchor:none] focus-ring-inset", className),
        children: hasChildren ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("div", { children }),
          /* @__PURE__ */ jsx("div", { ref: spacerRef, "aria-hidden": true, "data-yunui": "chat-turn-room", style: { overflowAnchor: "none" } })
        ] }) : empty && /* @__PURE__ */ jsx("div", { className: "h-full flex items-center justify-center", children: empty })
      }
    ),
    loadingOlder && hasChildren ? /* @__PURE__ */ jsxs("div", { role: "status", "data-yunui": "chat-loading-older", className: cn("pointer-events-none absolute left-1/2 top-2 flex h-7 -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs", floating), children: [
      /* @__PURE__ */ jsx(SpinnerGlyph, { className: "size-3.5 text-muted-foreground" }),
      labels?.loadingOlder ?? "Loading earlier messages"
    ] }) : null,
    (onQuote || selectionActions?.length) && hasChildren ? /* @__PURE__ */ jsx(React.Suspense, { children: /* @__PURE__ */ jsx(Toolbar, { scroller: scrollRef, onQuote, actions: selectionActions, labels }) }) : null,
    autoScroll && hasChildren ? /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "chat-list-jumps",
        "data-visible": away,
        className: "pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5 transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring) data-[visible=false]:translate-y-2 data-[visible=false]:opacity-0 motion-reduce:transition-none [&[data-visible=true]>*]:pointer-events-auto",
        children: [
          turnNavigation ? /* @__PURE__ */ jsxs("div", { className: cn("flex h-7 items-center rounded-full px-px", floating), children: [
            /* @__PURE__ */ jsx(IconAction, { label: previous, tabIndex: away ? 0 : -1, "aria-hidden": !away, onClick: () => scroll.step(-1), children: /* @__PURE__ */ jsx(ArrowUp, { "aria-hidden": true }) }),
            /* @__PURE__ */ jsx(IconAction, { label: next, tabIndex: away ? 0 : -1, "aria-hidden": !away, onClick: () => scroll.step(1), children: /* @__PURE__ */ jsx(ArrowDown, { "aria-hidden": true }) })
          ] }) : null,
          /* @__PURE__ */ jsx(
            JumpToLatest,
            {
              visible: away,
              count: away ? fresh : 0,
              countLabel: labels?.newMessages,
              label: jumpToLatestLabel,
              onClick: (event) => press(event, scroll.handle.scrollToLatest)
            }
          )
        ]
      }
    ) : null
  ] }) });
}
function createScroll(scroller, spacer, props, setAway, setFresh) {
  let stick = true;
  let held = false;
  let pinned = false;
  let atEnd = true;
  let lastTop = 0;
  let frame = 0;
  let room = 0;
  let turn = null;
  let first = null;
  let last = null;
  let asked = null;
  let mark = null;
  let marked = null;
  let markedIn = null;
  const rows = () => {
    const el = scroller.current;
    if (markedIn !== el) marked = (markedIn = el).getElementsByClassName("yunui-chat-row");
    return marked.length ? marked : el.firstElementChild?.children ?? [];
  };
  const own = (row) => row.matches(OWN) ? row : row.querySelector(OWN);
  const box = (node) => node.closest(".yunui-chat-row") ?? node;
  const offset = (node) => node.getBoundingClientRect().top - scroller.current.getBoundingClientRect().top;
  const top = (node) => Math.max(0, offset(node) + scroller.current.scrollTop - GAP);
  const end = () => scroller.current.scrollHeight - room - scroller.current.clientHeight;
  const near = () => end() - scroller.current.scrollTop <= props.current.stickThreshold;
  const still = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const put = (value) => {
    const el = scroller.current;
    el.scrollTop = value;
    lastTop = el.scrollTop;
  };
  let seen = null;
  const tally = () => {
    const all = rows();
    let count = 0;
    for (let i = all.length - 1; i >= 0 && all[i] !== seen; i--) if (all[i].matches(SAID) || all[i].querySelector(SAID)) count += 1;
    setFresh(seen?.isConnected ? count : 0);
  };
  const show = () => {
    atEnd = near();
    if (stick || atEnd) {
      const all = rows();
      seen = all[all.length - 1] ?? null;
      setFresh(0);
    }
    setAway(!stick && !atEnd);
  };
  const aim = () => held && turn?.isConnected ? top(turn) : stick ? Math.max(end(), scroller.current.scrollTop) : null;
  const tick = () => {
    frame = 0;
    const el = scroller.current;
    const target = el && aim();
    if (!el || target == null) return;
    const distance = Math.min(target, el.scrollHeight - el.clientHeight) - el.scrollTop;
    if (Math.abs(distance) < 1) return;
    const before = el.scrollTop;
    put(still() || Math.abs(distance) < 2 ? before + distance : before + Math.sign(distance) * Math.max(1, Math.abs(distance) * 0.22));
    if (el.scrollTop !== before) frame = requestAnimationFrame(tick);
    else show();
  };
  const glide = () => {
    frame ||= requestAnimationFrame(tick);
  };
  const remember = () => {
    const el = scroller.current;
    if (!el || stick || held) return;
    const all = rows();
    if (first && all[0] !== first) return;
    const view = el.getBoundingClientRect();
    let low = 0, high = all.length - 1;
    while (low < high) {
      const mid = low + high >> 1;
      if (all[mid].getBoundingClientRect().bottom > view.top) high = mid;
      else low = mid + 1;
    }
    let row = all[low];
    if (!row) return void (mark = null);
    const after = all[low + 1];
    if (after && row.getBoundingClientRect().top < view.top && after.getBoundingClientRect().top < view.bottom) row = after;
    const hit = document.elementFromPoint?.(view.left + view.width / 2, view.top + 4);
    const node = hit && row.contains(hit) ? hit : row;
    mark = { node, row, at: offset(node) + el.scrollTop, rowAt: offset(row) + el.scrollTop };
  };
  let marking = 0;
  const rememberSoon = () => {
    window.clearTimeout(marking);
    marking = window.setTimeout(remember, 120);
  };
  const keepPlace = () => {
    const el = scroller.current;
    const node = mark?.node.isConnected ? mark.node : mark?.row;
    if (!mark || !node?.isConnected) return;
    const grew = offset(node) + el.scrollTop - (node === mark.node ? mark.at : mark.rowAt);
    if (Math.abs(grew) >= 1) put(el.scrollTop + grew);
  };
  const reach = () => {
    const el = scroller.current;
    const { onReachTop, loadingOlder } = props.current;
    if (!el || !onReachTop || !first) return;
    if (el.scrollTop > 400) asked = null;
    else if (el.scrollTop <= 200 && asked !== first && !loadingOlder) {
      asked = first;
      onReachTop();
    }
  };
  const fit = () => {
    const el = scroller.current;
    const inner = el.firstElementChild;
    const next = turn?.isConnected && inner ? Math.max(0, Math.ceil(top(turn) + el.clientHeight - inner.offsetHeight)) : 0;
    if (next === room || !spacer.current) return;
    room = next;
    spacer.current.style.height = next ? `${next}px` : "";
  };
  const arrived = (all, previous) => {
    if (!previous?.isConnected && !(pinned && all.length <= 2)) return null;
    for (let i = all.length - 1; i >= 0 && all[i] !== previous && i >= all.length - 4; i--) {
      if (own(all[i])) return all[i];
    }
    return null;
  };
  const settle = () => {
    const el = scroller.current;
    if (!el) return;
    const all = rows();
    const head = all[0] ?? null;
    const tail = all[all.length - 1] ?? null;
    if (first && !first.isConnected && !last?.isConnected) {
      turn = null;
      held = false;
      stick = true;
    }
    if (!stick && !held) keepPlace();
    else if (head !== first && first && stick) put(el.scrollHeight);
    first = head;
    if (tail !== last) {
      const previous = last;
      last = tail;
      if (turn && !turn.isConnected) turn = Array.from({ length: Math.min(4, all.length) }, (_, i) => all[all.length - 1 - i]).find(own) ?? null;
      if (!stick && !atEnd) tally();
      const sent = tail ? arrived(all, previous) : null;
      if (sent && (pinned || atEnd || stick)) {
        pinned = false;
        if (props.current.turnAnchor === "top" && props.current.autoScroll) {
          turn = sent;
          held = true;
          stick = false;
        } else stick = true;
      }
    }
    fit();
    if (held && turn?.isConnected) {
      if (!frame) glide();
    } else if (stick && props.current.autoScroll) glide();
    show();
    reach();
    remember();
  };
  const jump = (node) => {
    stick = false;
    held = false;
    put(top(node));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!node.isConnected || !scroller.current) return;
      put(top(node));
      show();
      remember();
    }));
    show();
  };
  const scrollToLatest = () => {
    held = false;
    stick = true;
    atEnd = true;
    setAway(false);
    glide();
  };
  return {
    settle,
    start: () => {
      const el = scroller.current;
      if (!el) return;
      room = spacer.current?.offsetHeight ?? 0;
      if (stick && props.current.autoScroll) put(el.scrollHeight);
      settle();
    },
    stop: () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(marking);
      frame = marking = 0;
    },
    scrolled: () => {
      const el = scroller.current;
      if (!el) return;
      if (held && !frame && Math.abs(el.scrollTop - lastTop) > 2) held = false;
      const movedUp = el.scrollTop < lastTop - 2;
      lastTop = el.scrollTop;
      if (!held && (movedUp || !stick)) stick = near();
      show();
      reach();
      rememberSoon();
    },
    touched: () => {
      held = false;
      pinned = false;
    },
    step: (by) => {
      const el = scroller.current;
      if (!el) return;
      const turns = Array.from(el.querySelectorAll(OWN), box);
      const here = el.scrollTop;
      let found;
      if (by < 0) {
        for (let i = turns.length - 1; i >= 0 && !found; i--) if (top(turns[i]) < here - 4) found = turns[i];
      } else found = turns.find((node) => top(node) > here + 4);
      if (found && (by < 0 || here < el.scrollHeight - el.clientHeight - 1)) jump(found);
      else if (by > 0) scrollToLatest();
    },
    handle: {
      scrollToLatest,
      pinNextTurn: () => {
        pinned = true;
      },
      scrollToMessage: (id) => {
        const node = scroller.current?.querySelector(`[data-message-id="${id.replace(/["\\]/g, "\\$&")}"]`);
        if (node) jump(node);
        return Boolean(node);
      }
    }
  };
}

export { ChatMessageList, JumpToLatest };
//# sourceMappingURL=chunk-RD2UFKJ5.js.map
//# sourceMappingURL=chunk-RD2UFKJ5.js.map