"use client";
import { PopoverTrigger, PopoverContent, Popover } from './chunk-UHDEINZY.js';
import { chain, useOpenState } from './chunk-KIVJMQSJ.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var CardContext = /* @__PURE__ */ React.createContext(null);
function useCard(part) {
  const card = React.useContext(CardContext);
  if (!card) throw new Error(`\`${part}\` must be used within \`HoverCard\``);
  return card;
}
var closedAt = 0;
function HoverCard({ children, open: given, defaultOpen, onOpenChange, openDelay = 350, closeDelay = 150 }) {
  const [open, change] = useOpenState(given, defaultOpen, onOpenChange);
  const pinned = React.useRef(false);
  const returning = React.useRef(false);
  const timer = React.useRef(void 0);
  const trigger = React.useRef(null);
  const contentId = `yunui-card-${React.useId()}`;
  const latest = React.useRef({ open, openDelay, closeDelay });
  latest.current = { open, openDelay, closeDelay };
  const setOpen = React.useCallback((next) => {
    latest.current.open = next;
    change(next);
  }, [change]);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  React.useEffect(() => {
    if (open) return () => void (closedAt = Date.now());
  }, [open]);
  const stay = () => window.clearTimeout(timer.current);
  const after = (ms, next) => {
    stay();
    if (ms <= 0) return setOpen(next);
    timer.current = window.setTimeout(() => setOpen(next), ms);
  };
  const enter = (how) => {
    if (latest.current.open) return stay();
    pinned.current = false;
    after(how === "focus" || Date.now() - closedAt < 300 ? 0 : latest.current.openDelay, true);
  };
  const leave = () => {
    stay();
    if (latest.current.open && !pinned.current) after(latest.current.closeDelay, false);
  };
  const ours = React.useRef(false);
  return /* @__PURE__ */ jsx(CardContext.Provider, { value: { open, setOpen, pinned, returning, enter, leave, stay, contentId, trigger }, children: /* @__PURE__ */ jsx(Popover, { open, onOpenChange: (next) => {
    if (!ours.current) setOpen(next);
  }, children: /* @__PURE__ */ jsx(PressContext.Provider, { value: ours, children }) }) });
}
var PressContext = /* @__PURE__ */ React.createContext(null);
function isWords(children) {
  if (typeof children === "string") return true;
  return React.isValidElement(children) && typeof children.props.children === "string";
}
var HoverCardTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  (props, ref) => {
    const card = useCard("HoverCardTrigger");
    const ours = React.useContext(PressContext);
    const touched = React.useRef(false);
    const panel = (from) => from.getRootNode().getElementById(card.contentId);
    return /* @__PURE__ */ jsx(
      PopoverTrigger,
      {
        "data-hover-card": isWords(props.children) ? "words" : "",
        ...props,
        ref: (node) => {
          card.trigger.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        },
        "aria-controls": card.open ? card.contentId : void 0,
        onPointerEnter: chain(props.onPointerEnter, (event) => {
          if (event.pointerType !== "touch") card.enter();
        }),
        onPointerLeave: chain(props.onPointerLeave, (event) => {
          if (event.pointerType !== "touch") card.leave();
        }),
        onPointerDown: chain(props.onPointerDown, (event) => {
          touched.current = event.pointerType === "touch";
          card.stay();
        }),
        onFocus: chain(props.onFocus, (event) => {
          let seen = true;
          try {
            seen = event.currentTarget.matches(":focus-visible");
          } catch {
          }
          if (seen && !card.returning.current) card.enter("focus");
        }),
        onBlur: chain(props.onBlur, (event) => {
          const to = event.relatedTarget;
          if (!to || !panel(event.currentTarget)?.contains(to)) card.leave();
        }),
        onKeyDown: chain(props.onKeyDown, (event) => {
          if (event.key !== "ArrowDown" || !card.open) return;
          event.preventDefault();
          card.pinned.current = true;
          const inside = panel(event.currentTarget);
          (inside?.querySelector('a[href], button, input, [tabindex]:not([tabindex="-1"])') ?? inside)?.focus();
        }),
        onClick: (event) => {
          props.onClick?.(event);
          ours.current = true;
          queueMicrotask(() => {
            ours.current = false;
          });
          if (event.defaultPrevented) return;
          if (event.currentTarget.tagName === "A") {
            if (!touched.current) return;
            event.preventDefault();
          }
          card.stay();
          if (card.open && card.pinned.current) return card.setOpen(false);
          card.pinned.current = true;
          if (card.open) panel(event.currentTarget)?.focus({ preventScroll: true });
          card.setOpen(true);
        }
      }
    );
  }
); yunuiPart.displayName = "HoverCardTrigger"; return yunuiPart; })();

var HoverCardContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  (props, ref) => {
    const card = useCard("HoverCardContent");
    const root = card.open ? card.trigger.current?.getRootNode() : void 0;
    const shadow = typeof ShadowRoot !== "undefined" && root instanceof ShadowRoot ? root : void 0;
    return /* @__PURE__ */ jsx(
      PopoverContent,
      {
        ref,
        container: shadow,
        ...props,
        id: card.contentId,
        onPointerEnter: chain(props.onPointerEnter, card.stay),
        onPointerLeave: chain(props.onPointerLeave, (event) => {
          if (event.pointerType !== "touch") card.leave();
        }),
        onPointerDownCapture: chain(props.onPointerDownCapture, () => {
          card.pinned.current = true;
        }),
        onBlur: chain(props.onBlur, (event) => {
          const to = event.relatedTarget;
          if (!to || event.currentTarget.contains(to) || card.trigger.current?.contains(to)) return;
          card.pinned.current = false;
          card.leave();
        }),
        onOpenAutoFocus: chain(props.onOpenAutoFocus, (event) => {
          if (!card.pinned.current) event.preventDefault();
        }),
        onCloseAutoFocus: chain(props.onCloseAutoFocus, (event) => {
          if (!card.pinned.current) return event.preventDefault();
          card.returning.current = true;
          window.setTimeout(() => {
            card.returning.current = false;
          }, 0);
        })
      }
    );
  }
); yunuiPart.displayName = "HoverCardContent"; return yunuiPart; })();


export { HoverCard, HoverCardContent, HoverCardTrigger };
//# sourceMappingURL=chunk-3CWNVTH3.js.map
//# sourceMappingURL=chunk-3CWNVTH3.js.map