"use client";
import { Chip } from '../../chunk-VIJINFPK.js';
import { DropdownMenuItem, DropdownMenuLabel } from '../../chunk-QSYJTE5V.js';
import { Popover, PopoverAnchor, PopoverContent } from '../../chunk-IJGJL7GF.js';
import '../../chunk-LGXVZSVS.js';
import { Input } from '../../chunk-F5FA7ZXY.js';
import '../../chunk-CHNFP23O.js';
import { Button } from '../../chunk-QX4XVR5A.js';
import '../../chunk-HQN7FHIR.js';
import '../../chunk-SCMYOVII.js';
import '../../chunk-L7S3OPDA.js';
import '../../chunk-VPG4NJSG.js';
import { isComposingKey } from '../../chunk-YDO5NCZ7.js';
import '../../chunk-OKETOVS5.js';
import { copyToClipboard } from '../../chunk-Z7DTJZKY.js';
import '../../chunk-SG7PLPQ5.js';
import '../../chunk-V7WZLNLU.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import * as React from 'react';
import { ThumbsUp, ThumbsDown, Square, Volume2, Share, FileText, GitBranch } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

function RetryRows({ onRetry, models, onBranch, labels }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(DropdownMenuItem, { onSelect: () => onRetry(), children: labels?.retry ?? "Try again" }),
    models?.length ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(DropdownMenuLabel, { children: labels?.retryWith ?? "Try again with" }),
      models.map((model) => /* @__PURE__ */ jsxs(DropdownMenuItem, { onSelect: () => onRetry(model.id), children: [
        /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: model.label }),
        model.hint ? /* @__PURE__ */ jsx("span", { className: "shrink-0 pl-4 text-2xs text-muted-foreground", children: model.hint }) : null
      ] }, model.id))
    ] }) : null,
    onBranch ? /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx(DropdownMenuItem, { onSelect: onBranch, className: "mt-2", children: labels?.branch ?? "Branch from here" }) }) : null
  ] });
}
function MoreRows({ plain, rated, onRate, speaking, onReadAloud, onShare, onBranch, disabled, more, labels }) {
  const row = (key, icon, words, onSelect, extra) => /* @__PURE__ */ jsxs(DropdownMenuItem, { disabled: extra?.disabled, onSelect, className: cn("[&_svg]:size-3.5", extra?.className), children: [
    icon ?? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-3.5 shrink-0" }),
    words
  ] }, key);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    onRate ? row("up", /* @__PURE__ */ jsx(ThumbsUp, { "aria-hidden": true }), labels?.up ?? "Good response", () => onRate("up"), { className: cn("sm:hidden", rated === "up" && "active") }) : null,
    onRate ? row("down", /* @__PURE__ */ jsx(ThumbsDown, { "aria-hidden": true }), labels?.down ?? "Bad response", () => onRate("down"), { className: cn("sm:hidden", rated === "down" && "active") }) : null,
    onReadAloud ? row("read", speaking ? /* @__PURE__ */ jsx(Square, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Volume2, { "aria-hidden": true }), speaking ? labels?.stopReading ?? "Stop reading" : labels?.readAloud ?? "Read aloud", onReadAloud) : null,
    onShare ? row("share", /* @__PURE__ */ jsx(Share, { "aria-hidden": true }), labels?.share ?? "Share", onShare) : null,
    plain !== void 0 ? row("text", /* @__PURE__ */ jsx(FileText, { "aria-hidden": true }), labels?.copyText ?? "Copy as plain text", () => void copyToClipboard(plain)) : null,
    onBranch ? row("branch", /* @__PURE__ */ jsx(GitBranch, { "aria-hidden": true }), labels?.branch ?? "Branch from here", onBranch, { disabled }) : null,
    more?.map((item) => row(item.id, item.icon, item.label, item.onSelect, { disabled: item.disabled, className: item.danger ? "text-error" : void 0 }))
  ] });
}
function Reasons({ anchor, reasons, onSend, onClose, labels }) {
  const [reason, setReason] = React.useState();
  const [comment, setComment] = React.useState("");
  const send = () => onSend({ reason, comment: comment.trim() || void 0 });
  const title = labels?.reasonTitle ?? "What went wrong?";
  return /* @__PURE__ */ jsxs(Popover, { open: true, onOpenChange: (open) => {
    if (!open) onClose();
  }, children: [
    /* @__PURE__ */ jsx(PopoverAnchor, { virtualRef: anchor }),
    /* @__PURE__ */ jsx(
      PopoverContent,
      {
        align: "start",
        "aria-label": title,
        className: "w-72 max-w-[calc(100vw-2rem)] p-3",
        onFocusOutside: (event) => event.preventDefault(),
        onCloseAutoFocus: (event) => {
          event.preventDefault();
          const down = anchor.current?.querySelector('[data-rate="down"]');
          (down?.offsetParent ? down : anchor.current?.querySelector("[data-more]"))?.focus();
        },
        children: /* @__PURE__ */ jsxs("div", { "data-yunui": "message-reasons", className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ jsx("p", { className: "text-ui font-medium text-foreground", children: title }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5", children: reasons.map((each) => /* @__PURE__ */ jsx(Chip, { pressed: reason === each, onClick: () => setReason(reason === each ? void 0 : each), children: each }, each)) }),
          /* @__PURE__ */ jsx(
            Input,
            {
              value: comment,
              "aria-label": labels?.comment ?? "Tell us more (optional)",
              placeholder: labels?.comment ?? "Tell us more (optional)",
              onChange: (event) => setComment(event.target.value),
              onKeyDown: (event) => {
                if (event.key === "Enter" && !isComposingKey(event) && (reason || comment.trim())) {
                  event.preventDefault();
                  send();
                }
              }
            }
          ),
          /* @__PURE__ */ jsx(Button, { size: "sm", variant: "secondary", className: "self-end", disabled: !reason && !comment.trim(), onClick: send, children: labels?.send ?? "Send" })
        ] })
      }
    )
  ] });
}

export { MoreRows, Reasons, RetryRows };
//# sourceMappingURL=message-action-panels.js.map
//# sourceMappingURL=message-action-panels.js.map