"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "../lib/cn";
import { watchSizes } from "../lib/quiet-resize";
import { prefersReducedMotion, useIsomorphicLayoutEffect } from "../lib/motion-env";
import { onDemand } from "../lib/on-demand";
import { IconAction, TextAction } from "../primitives/parts";
import { SpinnerGlyph } from "../primitives/spinner";
import { ChatListContext } from "./chat-quote";
import type { ChatSelection, ChatSelectionAction } from "./quote-toolbar";

/**
 * A row (`.yunui-chat-row`, as `AgentChat` wraps each message) is drawn whole once and from then on neither styled,
 * laid out nor painted while it is away from the view (`content-visibility: auto`): a long thread cost every row on
 * every streamed word and every scrolled frame. Drawn first, so its height is remembered and nothing shifts when it
 * is scrolled back to. Find in page, selection, focus and readers reach the rows all the same. The mark stays on:
 * taking it off the rows near the view laid each one out again as it passed, and cost more than it saved.
 */
function useSkipFarRows(scroller: React.RefObject<HTMLDivElement | null>, hasRows: boolean) {
  useEffect(() => {
    const root = scroller.current;
    if (!root || typeof MutationObserver === "undefined" || typeof CSS === "undefined" || !CSS.supports?.("content-visibility", "auto")) return;
    const seen = new WeakSet<HTMLElement>(), fresh: HTMLElement[] = [];
    let frame = 0;
    let newest: HTMLElement | undefined;
    // Two frames, so that a row has been laid out once and its height is remembered. Each lot waits for its own two:
    // a row that came while another lot was waiting would be marked before it was ever drawn, and stand at the
    // estimate until scrolled to.
    const mark = () => {
      frame ||= requestAnimationFrame(() => {
        const batch = fresh.splice(0);
        frame = requestAnimationFrame(() => {
          frame = 0;
          for (const row of batch) {
            // The newest one is still being written: skipped while it grows out of sight, it would keep its old height
            // until the reader came back, and then move under their finger. It is let go when another follows it.
            if (!newest?.isConnected || newest.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING) {
              if (newest) newest.style.contentVisibility = "auto";
              newest = row;
            } else row.style.contentVisibility = "auto";
          }
          if (fresh.length) mark();
        });
      });
    };
    const take = (one: HTMLElement) => {
      // rows that come in runs (`AgentChat`) are skipped a run at a time
      const run = one.parentElement;
      const row = run?.dataset.yunui === "chat-run" ? run : one;
      if (seen.has(row)) return;
      seen.add(row);
      fresh.push(row);
      mark();
    };
    const look = (node: Node) => {
      if (!(node instanceof HTMLElement)) return;
      if (node.classList.contains("yunui-chat-row")) return take(node);
      for (const row of node.getElementsByClassName("yunui-chat-row")) take(row as HTMLElement);
    };
    look(root);
    // only what is added is looked at: asking a long thread for all its rows after every render walked all of it
    const watch = new MutationObserver((records) => {
      for (const record of records) record.addedNodes.forEach(look);
    });
    watch.observe(root, { childList: true, subtree: true });
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [scroller, hasRows]);
}

/** What draws rows late plugs into this to learn whose move each scroll was. */
export interface ChatListMoves {
  scroller: React.RefObject<HTMLDivElement | null>;
  /** Rows above the line being read have grown by this much. */
  shift: (by: number) => void;
  /** Told of every write of the list's own, and of every scroll. */
  watcher: { wrote: (to: number) => void; scrolled: (el: HTMLDivElement) => void; tell: () => void } | null;
}
export const ChatListMovesContext = React.createContext<ChatListMoves | null>(null);

// only a list whose host does something with a selection fetches the bar for it
const toolbar = onDemand(() => import("./quote-toolbar"));

function Toolbar(props: React.ComponentProps<typeof import("./quote-toolbar").default>) {
  const Bar = React.use(toolbar())?.default;
  return Bar ? <Bar {...props} /> : null;
}

/** One of the reader's own messages. */
const OWN = '[data-yunui="chat-message"][data-role="user"]';
/** Any message, the reader's or not; a marker is not one. */
const SAID = '[data-yunui="chat-message"]';
/** Room left above a turn brought to the top. */
const GAP = 8;

export interface ChatMessageListHandle {
  /** Brings the message to the top of the view. The row carries `data-message-id`. False when it is not here (load older ones first). */
  scrollToMessage: (id: string) => boolean;
  /** To the newest message, and follow it again. */
  scrollToLatest: () => void;
  /**
   * The reader has just sent: their next message comes into view even if they had scrolled away. Call it from the
   * composer's send, not for a message that arrives by itself (a queued one, another person's).
   */
  pinNextTurn: () => void;
}

export interface ChatMessageListLabels {
  /** @defaultValue "Previous question" */
  previousTurn?: string;
  /** @defaultValue "Next question" */
  nextTurn?: string;
  /** @defaultValue "Loading earlier messages" */
  loadingOlder?: string;
  /** Name of the bar over selected words. @defaultValue "Selected text" */
  selection?: string;
  /** @defaultValue "Quote" */
  quote?: string;
  /** Said with "Jump to latest" when messages arrived below. @defaultValue (count) => `${count} new` */
  newMessages?: (count: number) => string;
}

export interface ChatMessageListProps {
  /** The message rows (e.g. <ChatMessage/> elements). */
  children?: React.ReactNode;
  /** Shown centered when there are no messages. */
  empty?: React.ReactNode;
  /**
   * Auto-stick to the bottom as content grows — but only while the user is
   * already near the bottom, so scrolling up to read isn't interrupted.
   * @defaultValue true
   */
  autoScroll?: boolean;
  /**
   * Where a newly sent turn goes. `bottom`: the list follows the newest words. `top`: the reader's message comes to the
   * top of the view and stays while the reply grows under it, so it is read from its first line. A reader who has
   * scrolled away is left where they are. @defaultValue "bottom"
   */
  turnAnchor?: "bottom" | "top";
  /** The reader is at the top: load earlier messages and put them in front. The view keeps its place. Asked once per first row. */
  onReachTop?: () => void;
  /** Says that they are on their way. */
  loadingOlder?: boolean;
  /**
   * While scrolled away, two arrows beside "Jump to latest" step between the reader's own messages. Alt + Up / Down do
   * the same from inside the list. @defaultValue false
   */
  turnNavigation?: boolean;
  /**
   * Selecting words in a reply offers "Quote": give it to the composer's `quote`. Messages are told apart by
   * `data-role="assistant"`, as `ChatMessage` draws them.
   */
  onQuote?: (selection: ChatSelection) => void;
  /** The host's own actions on the same bar. */
  selectionActions?: readonly ChatSelectionAction[];
  ref?: React.Ref<ChatMessageListHandle>;
  /** Distance (px) from the bottom still considered "at the bottom". @defaultValue 120 */
  stickThreshold?: number;
  /** Name of the arrow that returns to the newest message. @defaultValue "Jump to latest" */
  jumpToLatestLabel?: string;
  labels?: ChatMessageListLabels;
  className?: string;
}

/** What the reader's place is measured by: the element at the top of the view, its row, and how far down the content each is. */
type Mark = { node: Element; row: Element; at: number; rowAt: number };

export interface JumpToLatestProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Hidden, it leaves the tab order and is not read. @defaultValue true */
  visible?: boolean;
  /** Its name, for screen readers and on hover. @defaultValue "Jump to latest" */
  label?: string;
  /** Messages that arrived while reading above: shown beside the arrow. */
  count?: number;
  /** What the count says aloud. @defaultValue (count) => `${count} new` */
  countLabel?: (count: number) => string;
}

/**
 * The round arrow that leads back to the newest message, for a list the host scrolls itself. `ChatMessageList` draws
 * this one. It is small so that it covers as little of the words as it can.
 */
export function JumpToLatest({ visible = true, label = "Jump to latest", count = 0, countLabel = (n) => `${n} new`, className, ...props }: JumpToLatestProps) {
  const name = count ? `${label}, ${countLabel(count)}` : label;
  return (
    <TextAction
      size="md"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label={name}
      title={name}
      data-yunui="jump-to-latest"
      data-visible={visible}
      className={cn("h-7 min-w-7 gap-1 border border-border bg-popover px-0 text-foreground shadow-raised [&_svg]:size-3.5 data-[visible=false]:pointer-events-none data-[visible=false]:opacity-0", count > 0 && "pl-2 pr-2.5", className)}
      {...props}
    >
      <ArrowDown aria-hidden />
      {count > 0 ? <span aria-hidden className="tabular-nums">{count > 99 ? "99+" : count}</span> : null}
    </TextAction>
  );
}

/**
 * Scrollable message container with smart stick-to-bottom. Marks itself with
 * `data-scroll-container="true"` so lazy content images (from
 * `@yuhuanowo/yunui/content`) use it as their IntersectionObserver root.
 */
export function ChatMessageList({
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
  ref,
}: ChatMessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const [fresh, setFresh] = useState(0);
  const hasChildren = React.Children.count(children) > 0;

  useSkipFarRows(scrollRef, hasChildren);

  // the scrolling is one object for the life of the list; it reads the newest props from here
  const props = useRef({ autoScroll, turnAnchor, onReachTop, loadingOlder, stickThreshold });
  useIsomorphicLayoutEffect(() => { props.current = { autoScroll, turnAnchor, onReachTop, loadingOlder, stickThreshold }; });
  const [scroll] = useState(() => createScroll(scrollRef, spacerRef, props, setAway, setFresh));

  React.useImperativeHandle(ref, () => scroll.handle, [scroll]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // Pin the list's OWN scroll container to the bottom. Never use `scrollIntoView` here: it scrolls every
    // scrollable ancestor including the document, so on a long page (e.g. the showcase) the whole window jumps
    // down to this chat instead of only the chat scrolling internally.
    scroll.start();
    if (typeof ResizeObserver === "undefined") return;
    // the growing content inside as well as the box
    const inner = el.firstElementChild;
    const unwatch = watchSizes(inner ? [el, inner] : [el], () => scroll.settle());
    return () => {
      unwatch();
      scroll.stop();
    };
  }, [autoScroll, hasChildren, scroll]);

  return (
    <ChatListMovesContext.Provider value={scroll.moves}>
    <ChatListContext.Provider value={scroll.handle}>
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={scrollRef}
          data-scroll-container="true"
          // the arrow keys scroll it, also where nothing in it can take the focus
          tabIndex={0}
          onScroll={scroll.scrolled}
          // the reader takes over: a turn held at the top is let go
          onWheel={scroll.touched}
          onTouchStart={scroll.touched}
          onPointerDown={scroll.touched}
          onKeyDown={(event) => {
            scroll.touched();
            if (!turnNavigation || !event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
            event.preventDefault();
            scroll.step(event.key === "ArrowUp" ? -1 : 1);
          }}
          className={cn("yunui-soft-edges relative flex-1 [overflow-y:var(--yunui-scroll,auto)] [overflow-anchor:none] [scrollbar-gutter:stable_both-edges] focus-ring-inset", className)}
        >
          {hasChildren ? (
            <>
              <div>{children}</div>
              {/* room under a short reply, so that its turn can stand at the top */}
              <div ref={spacerRef} aria-hidden data-yunui="chat-turn-room" style={{ overflowAnchor: "none" }} />
            </>
          ) : (
            empty && (
              <div className="h-full flex items-center justify-center">{empty}</div>
            )
          )}
        </div>
        {loadingOlder && hasChildren ? (
          <div role="status" data-yunui="chat-loading-older" className={cn("pointer-events-none absolute left-1/2 top-2 flex h-7 -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs", FLOATING)}>
            <SpinnerGlyph className="size-3.5 text-muted-foreground" />
            {labels?.loadingOlder ?? "Loading earlier messages"}
          </div>
        ) : null}
        {(onQuote || selectionActions?.length) && hasChildren ? (
          <React.Suspense>
            <Toolbar scroller={scrollRef} onQuote={onQuote} actions={selectionActions} labels={labels} />
          </React.Suspense>
        ) : null}
        {autoScroll && hasChildren ? (
          <Jumps scroll={scroll} scroller={scrollRef} away={away} fresh={fresh} turnNavigation={turnNavigation} label={jumpToLatestLabel} previous={labels?.previousTurn} next={labels?.nextTurn} countLabel={labels?.newMessages} />
        ) : null}
      </div>
    </ChatListContext.Provider>
    </ChatListMovesContext.Provider>
  );
}

/**
 * The arrows back to the newest words and between questions. Apart from the list, which draws again whenever its
 * rows do: these change only when the reader leaves or returns, or something arrives below.
 */
const Jumps = React.memo(function Jumps({ scroll, scroller, away, fresh, turnNavigation, label, previous = "Previous question", next = "Next question", countLabel }: {
  scroll: ReturnType<typeof createScroll>;
  scroller: React.RefObject<HTMLDivElement | null>;
  away: boolean;
  fresh: number;
  turnNavigation: boolean;
  label: string;
  previous?: string;
  next?: string;
  countLabel?: (count: number) => string;
}) {
  const press = (event: React.MouseEvent<HTMLButtonElement>, act: () => void) => {
    // the control is about to hide: a keyboard user's focus goes to the list, not to nothing
    if (document.activeElement === event.currentTarget) scroller.current?.focus({ preventScroll: true });
    act();
  };
  return (
    <div
      data-yunui="chat-list-jumps"
      data-visible={away}
      className={cn("pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5 transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring) data-[visible=false]:translate-y-2 data-[visible=false]:opacity-0 motion-reduce:transition-none", away && "[&>*]:pointer-events-auto")}
    >
      {turnNavigation ? (
        <div className={cn("flex h-7 items-center rounded-full px-px", FLOATING)}>
          <IconAction label={previous} tabIndex={away ? 0 : -1} aria-hidden={!away} onClick={() => scroll.step(-1)}><ArrowUp aria-hidden /></IconAction>
          <IconAction label={next} tabIndex={away ? 0 : -1} aria-hidden={!away} onClick={() => scroll.step(1)}><ArrowDown aria-hidden /></IconAction>
        </div>
      ) : null}
      <JumpToLatest visible={away} count={away ? fresh : 0} countLabel={countLabel} label={label} onClick={(event) => press(event, scroll.handle.scrollToLatest)} />
    </div>
  );
});
const FLOATING = "border border-border bg-popover text-foreground shadow-raised";

/**
 * Where the list stands, kept outside React: nothing renders while it scrolls. Three states: following the newest
 * words (`stick`), holding a turn at the top (`held`), or left to the reader.
 */
function createScroll(
  scroller: React.RefObject<HTMLDivElement | null>,
  spacer: React.RefObject<HTMLDivElement | null>,
  props: React.RefObject<{ autoScroll: boolean; turnAnchor: "bottom" | "top"; onReachTop?: () => void; loadingOlder: boolean; stickThreshold: number }>,
  setAway: (away: boolean) => void,
  setFresh: (count: number) => void,
) {
  let stick = true;
  let held = false;
  /** The reader has just sent. */
  let pinned = false;
  /** The newest words were in view when last looked: the reader has not gone elsewhere. */
  let atEnd = true;
  let lastTop = 0;
  let frame = 0;
  let room = 0;
  let turn: Element | null = null;
  let first: Element | null = null;
  let last: Element | null = null;
  let asked: Element | null = null;
  let mark: Mark | null = null;
  /**
   * The rows, listed once and again only after one came or went. A live collection walks the whole list again after
   * any change in it, so a long thread was walked for every streamed word and every frame that followed one.
   */
  let listed: Element[] | null = null;
  let watched: Element | null = null;
  let watch: MutationObserver | null = null;
  const holdsRows = (node: Node) => node instanceof Element && (node.classList.contains("yunui-chat-row") || node.getElementsByClassName("yunui-chat-row").length > 0);
  const note = (records: MutationRecord[]) => {
    if (listed && records.some((record) => Array.from(record.addedNodes).some(holdsRows) || Array.from(record.removedNodes).some(holdsRows))) listed = null;
  };

  /** `AgentChat` boxes each message; a list given plain rows has them as its own children. */
  const rows = (): ArrayLike<Element> => {
    const el = scroller.current!;
    if (watched !== el && typeof MutationObserver !== "undefined") {
      watch?.disconnect();
      watch = new MutationObserver(note);
      watch.observe((watched = el), { childList: true, subtree: true });
      listed = null;
    }
    // what changed a moment ago is heard of now, not a task later
    if (watch) note(watch.takeRecords());
    if (!listed || !watch) listed = Array.from(el.getElementsByClassName("yunui-chat-row"));
    // none yet: then these are asked again next time
    if (listed.length) return listed;
    listed = null;
    return el.firstElementChild?.children ?? [];
  };
  const own = (row: Element) => (row.matches(OWN) ? row : row.querySelector(OWN));
  const box = (node: Element) => node.closest(".yunui-chat-row") ?? node;
  const offset = (node: Element) => node.getBoundingClientRect().top - scroller.current!.getBoundingClientRect().top;
  /** The scroll position that stands `node` at the top. */
  const top = (node: Element) => Math.max(0, offset(node) + scroller.current!.scrollTop - GAP);
  /** Where the words end, without the room kept under them. */
  const end = () => scroller.current!.scrollHeight - room - scroller.current!.clientHeight;
  const near = () => end() - scroller.current!.scrollTop <= props.current!.stickThreshold;
  const still = prefersReducedMotion;

  const put = (value: number) => {
    const el = scroller.current!;
    el.scrollTop = value;
    lastTop = el.scrollTop;
    moves.watcher?.wrote(lastTop);
  };
  const moves: ChatListMoves = { scroller, shift: (by) => { put(scroller.current!.scrollTop + by); remember(); }, watcher: null };
  /** The last row there was when the newest was in view: the messages after it are new to the reader. */
  let seen: Element | null = null;
  const tally = () => {
    const all = rows();
    let count = 0;
    for (let i = all.length - 1; i >= 0 && all[i] !== seen; i--) if (all[i]!.matches(SAID) || all[i]!.querySelector(SAID)) count += 1;
    // the row looked for is gone (another thread): nothing is known to be new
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

  // Follow on a soft lerp so text glides up instead of jumping a line at a time.
  const aim = () => (held && turn?.isConnected ? top(turn) : stick ? Math.max(end(), scroller.current!.scrollTop) : null);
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
  const glide = () => { frame ||= requestAnimationFrame(tick); };

  /**
   * The browser's own scroll anchoring is off (WebKit has none, and Chromium's would correct a second time), so the
   * list keeps the place itself: by the element under the top edge, or by its row once that element is gone.
   */
  const remember = () => {
    const el = scroller.current;
    // following or holding, the list knows where it goes without a mark
    if (!el || stick || held) return;
    const all = rows();
    // rows have come or gone and not been accounted for yet: what was marked is what counts
    if (first && all[0] !== first) return;
    const view = el.getBoundingClientRect();
    let low = 0, high = all.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (all[mid]!.getBoundingClientRect().bottom > view.top) high = mid;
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
  /**
   * Once the scrolling rests, so that nothing is measured while it runs: the mark is a place in the content, not in
   * the view, and one from before the scroll still tells what grew above it.
   */
  const rememberSoon = () => {
    window.clearTimeout(marking);
    marking = window.setTimeout(remember, 120);
  };
  const keepPlace = () => {
    const el = scroller.current!;
    const node = mark?.node.isConnected ? mark.node : mark?.row;
    if (!mark || !node?.isConnected) return;
    const grew = offset(node) + el.scrollTop - (node === mark.node ? mark.at : mark.rowAt);
    if (Math.abs(grew) >= 1) put(el.scrollTop + grew);
  };

  const reach = () => {
    const el = scroller.current;
    const { onReachTop, loadingOlder } = props.current!;
    if (!el || !onReachTop || !first) return;
    if (el.scrollTop > 400) asked = null;
    else if (el.scrollTop <= 200 && asked !== first && !loadingOlder) {
      asked = first;
      onReachTop();
    }
  };

  /** Room under the words so that the held turn can reach the top; it gives way as the reply grows. */
  const fit = () => {
    const el = scroller.current!;
    const inner = el.firstElementChild as HTMLElement | null;
    const next = turn?.isConnected && inner ? Math.max(0, Math.ceil(top(turn) + el.clientHeight - inner.offsetHeight)) : 0;
    if (next === room || !spacer.current) return;
    room = next;
    spacer.current.style.height = next ? `${next}px` : "";
  };

  /** Rows came at the end: is one of them the reader's own, newly sent? */
  const arrived = (all: ArrayLike<Element>, previous: Element | null) => {
    // a thread opened, or another one put in its place, is not a send; the first message of a new one is
    if (!previous?.isConnected && !(pinned && all.length <= 2)) return null;
    for (let i = all.length - 1; i >= 0 && all[i] !== previous && i >= all.length - 4; i--) {
      if (own(all[i]!)) return all[i]!;
    }
    return null;
  };

  /** Runs when the list or what is in it changes size, before that is painted. */
  const settle = () => {
    const el = scroller.current;
    if (!el) return;
    const all = rows();
    const head = all[0] ?? null;
    const tail = all[all.length - 1] ?? null;
    // another thread was put in this one's place
    if (first && !first.isConnected && !last?.isConnected) {
      turn = null;
      held = false;
      stick = true;
    }
    // earlier messages put in front, or something above grown: what was being read stays where it was
    if (!stick && !held) keepPlace();
    else if (head !== first && first && stick) put(el.scrollHeight);
    first = head;
    if (tail !== last) {
      const previous = last;
      last = tail;
      // the host gave the sent message its real id: it is the same turn
      if (turn && !turn.isConnected) turn = Array.from({ length: Math.min(4, all.length) }, (_, i) => all[all.length - 1 - i]!).find(own) ?? null;
      if (!stick && !atEnd) tally();
      const sent = tail ? arrived(all, previous) : null;
      if (sent && (pinned || atEnd || stick)) {
        pinned = false;
        if (props.current!.turnAnchor === "top" && props.current!.autoScroll) { turn = sent; held = true; stick = false; }
        else stick = true;
      }
    }
    fit();
    if (held && turn?.isConnected) {
      if (!frame) glide();
    } else if (stick && props.current!.autoScroll) glide();
    show();
    reach();
    remember();
  };
  const jump = (node: Element) => {
    stick = false;
    held = false;
    put(top(node));
    // rows that were not drawn take their real height now: look again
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
    moves,
    start: () => {
      const el = scroller.current;
      if (!el) return;
      room = spacer.current?.offsetHeight ?? 0;
      if (stick && props.current!.autoScroll) put(el.scrollHeight);
      settle();
    },
    stop: () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(marking);
      watch?.disconnect();
      watch = watched = listed = null;
      frame = marking = 0;
    },
    scrolled: () => {
      const el = scroller.current;
      if (!el) return;
      moves.watcher?.scrolled(el);
      // moved by someone else (find in page, a scrollbar, the host): a held turn is let go
      if (held && !frame && Math.abs(el.scrollTop - lastTop) > 2) held = false;
      // Our own steps only ever move down while following; a move up is the person reading back.
      const movedUp = el.scrollTop < lastTop - 2;
      lastTop = el.scrollTop;
      if (!held && (movedUp || !stick)) stick = near();
      show();
      reach();
      rememberSoon();
      moves.watcher?.tell();
    },
    touched: () => {
      held = false;
      pinned = false;
    },
    step: (by: -1 | 1) => {
      const el = scroller.current;
      if (!el) return;
      const turns = Array.from(el.querySelectorAll(OWN), box);
      const here = el.scrollTop;
      let found: Element | undefined;
      if (by < 0) {
        for (let i = turns.length - 1; i >= 0 && !found; i--) if (top(turns[i]!) < here - 4) found = turns[i];
      } else found = turns.find((node) => top(node) > here + 4);
      if (found && (by < 0 || here < el.scrollHeight - el.clientHeight - 1)) jump(found);
      else if (by > 0) scrollToLatest();
    },
    handle: {
      scrollToLatest,
      pinNextTurn: () => { pinned = true; },
      scrollToMessage: (id: string) => {
        const node = scroller.current?.querySelector(`[data-message-id="${id.replace(/["\\]/g, "\\$&")}"]`);
        if (node) jump(node);
        return Boolean(node);
      },
    } satisfies ChatMessageListHandle,
  };
}
