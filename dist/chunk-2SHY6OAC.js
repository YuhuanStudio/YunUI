"use client";
import { MessageActionsContext } from './chunk-66WCAGHZ.js';
import { onDemand } from './chunk-ZKCJNDIN.js';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent } from './chunk-OMUWARKO.js';
import { CopyButton } from './chunk-HG36QQLT.js';
import { IconAction } from './chunk-7Q3SMPFW.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { RotateCcw, Square, Ellipsis, ThumbsUp, ThumbsDown } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var panels = /* @__PURE__ */ onDemand(() => import('./parts/chat/message-action-panels.js'));
function Panel({ draw }) {
  const loaded = React.use(panels());
  return loaded ? /* @__PURE__ */ jsx(Fragment, { children: draw(loaded) }) : null;
}
var later = (draw) => /* @__PURE__ */ jsx(React.Suspense, { fallback: null, children: /* @__PURE__ */ jsx(Panel, { draw }) });
var WIDE = "max-sm:hidden";
function MessageActions({
  copy,
  onRetry,
  retryModels,
  onBranch,
  rating,
  defaultRating = null,
  onRate,
  reasons,
  speaking = false,
  onReadAloud,
  onShare,
  more,
  disabled = false,
  quiet,
  labels,
  children,
  className
}) {
  const row = React.useContext(MessageActionsContext);
  const bar = React.useRef(null);
  const [own, setOwn] = React.useState(defaultRating);
  const [asking, setAsking] = React.useState(false);
  const rated = rating !== void 0 ? rating : own;
  const toAsk = React.useRef(false);
  const rate = (next) => {
    const value = rated === next ? null : next;
    setOwn(value);
    toAsk.current = value === "down" && Boolean(reasons?.length);
    setAsking(toAsk.current);
    onRate?.(value);
  };
  const markdown = typeof copy === "string" ? copy : copy?.markdown;
  const plain = typeof copy === "object" ? copy.text : void 0;
  const retryMenu = Boolean(onRetry && (retryModels?.length || onBranch));
  const inMenu = plain !== void 0 || Boolean(onReadAloud || onShare || more?.length || onBranch && !onRetry);
  if (markdown === void 0 && !onRetry && !onRate && !inMenu && !children) return null;
  const thumb = (value, name, Glyph, extra) => /* @__PURE__ */ jsx(
    IconAction,
    {
      label: name,
      "data-rate": value,
      "aria-pressed": rated === value,
      className: cn(rated === value ? "text-foreground [&_svg]:fill-current" : WIDE, extra),
      onClick: () => rate(value),
      children: /* @__PURE__ */ jsx(Glyph, { "aria-hidden": true })
    }
  );
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: bar,
      role: "group",
      "aria-label": labels?.group ?? "Message actions",
      "data-yunui": "message-actions",
      "data-quiet": (quiet ?? row.quiet) && !speaking && !asking ? "" : void 0,
      onPointerEnter: () => void panels(),
      onFocus: () => void panels(),
      className: cn(
        "inline-flex items-center gap-0.5 text-muted-foreground transition-opacity duration-(--dur-fast) motion-reduce:transition-none",
        "[@media(hover:hover)]:data-quiet:opacity-0 [@media(hover:hover)]:data-quiet:group-hover:opacity-100 data-quiet:group-focus-within:opacity-100 data-quiet:has-[[aria-expanded=true]]:opacity-100",
        // a reply still arriving keeps the line free, so that nothing jumps when it ends
        row.hidden && "invisible",
        className
      ),
      children: [
        markdown !== void 0 ? /* @__PURE__ */ jsx(CopyButton, { iconOnly: true, value: markdown, labels: { copy: labels?.copy, copied: labels?.copied, failed: labels?.copyFailed } }) : null,
        onRetry && !retryMenu ? /* @__PURE__ */ jsx(IconAction, { label: labels?.retry ?? "Try again", disabled, onClick: () => onRetry(), children: /* @__PURE__ */ jsx(RotateCcw, { "aria-hidden": true }) }) : null,
        retryMenu && onRetry ? /* @__PURE__ */ jsxs(DropdownMenu, { children: [
          /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, disabled, children: /* @__PURE__ */ jsx(IconAction, { label: labels?.retry ?? "Try again", children: /* @__PURE__ */ jsx(RotateCcw, { "aria-hidden": true }) }) }),
          /* @__PURE__ */ jsx(DropdownMenuContent, { align: "start", className: "min-w-52", children: later(({ RetryRows }) => /* @__PURE__ */ jsx(RetryRows, { onRetry, models: retryModels, onBranch, labels })) })
        ] }) : null,
        onRate ? /* @__PURE__ */ jsxs(Fragment, { children: [
          thumb("up", labels?.up ?? "Good response", ThumbsUp, "ml-2 max-sm:ml-0"),
          thumb("down", labels?.down ?? "Bad response", ThumbsDown)
        ] }) : null,
        speaking && onReadAloud ? /* @__PURE__ */ jsx(IconAction, { label: labels?.stopReading ?? "Stop reading", "aria-pressed": true, className: "ml-2 bg-selected text-foreground max-sm:ml-0", onClick: onReadAloud, children: /* @__PURE__ */ jsx(Square, { "aria-hidden": true, className: "fill-current" }) }) : null,
        inMenu || onRate ? /* @__PURE__ */ jsxs(DropdownMenu, { children: [
          /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsx(IconAction, { label: labels?.more ?? "More", "data-more": "", className: cn(!inMenu && "sm:hidden", inMenu && onRate && "ml-2 max-sm:ml-0"), children: /* @__PURE__ */ jsx(Ellipsis, { "aria-hidden": true }) }) }),
          /* @__PURE__ */ jsx(DropdownMenuContent, { align: "start", className: "min-w-48", onCloseAutoFocus: (event) => {
            if (toAsk.current) event.preventDefault();
            toAsk.current = false;
          }, children: later(({ MoreRows }) => /* @__PURE__ */ jsx(
            MoreRows,
            {
              plain,
              rated,
              onRate: onRate ? rate : void 0,
              speaking,
              onReadAloud,
              onShare,
              onBranch: onRetry ? void 0 : onBranch,
              disabled,
              more,
              labels
            }
          )) })
        ] }) : null,
        children,
        asking && reasons?.length ? later(({ Reasons }) => /* @__PURE__ */ jsx(
          Reasons,
          {
            anchor: bar,
            reasons,
            labels,
            onClose: () => setAsking(false),
            onSend: (detail) => {
              setAsking(false);
              onRate?.("down", detail);
            }
          }
        )) : null
      ]
    }
  );
}

export { MessageActions };
//# sourceMappingURL=chunk-2SHY6OAC.js.map
//# sourceMappingURL=chunk-2SHY6OAC.js.map