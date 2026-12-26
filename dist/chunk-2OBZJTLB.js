"use client";
import { CopyButton } from './chunk-DBHHHUVG.js';
import { useFieldControl } from './chunk-L7S3OPDA.js';
import { IconAction } from './chunk-MNURJOQA.js';
import { MiddleCut } from './chunk-DCJW4FOQ.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState } from 'react';
import { EyeOff, Eye } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var MASK = /* @__PURE__ */ "\u2022".repeat(16);
function CopyField({ value, label, secret = false, showOnce = false, size = "md", mono = true, tail = 6, onCopied, labels, children, className }) {
  const [revealed, setRevealed] = useState(null);
  const open = secret && revealed === value;
  const masked = secret && !open;
  const { field, id, describedBy } = useFieldControl({});
  const warningId = `${id}-warning`;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "copy-field", className, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        id,
        role: "group",
        "aria-label": label,
        "aria-labelledby": label ? void 0 : field?.labelId,
        "aria-describedby": [describedBy, showOnce ? warningId : void 0].filter(Boolean).join(" ") || void 0,
        className: cn(
          "flex w-full items-center gap-0.5 border border-border bg-card pr-1",
          size === "md" ? "min-h-9 pl-3.5 text-sm" : "min-h-7 pl-3 text-xs",
          // a revealed secret is shown whole, on as many lines as it takes
          open ? "rounded-2xl" : "rounded-full"
        ),
        children: [
          /* @__PURE__ */ jsx("span", { dir: "ltr", className: cn("flex min-w-0 flex-1 items-center py-1", mono && "font-mono", size === "md" && mono && "text-ui"), children: masked ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "select-none overflow-hidden whitespace-nowrap text-muted-foreground", children: MASK }) : open ? /* @__PURE__ */ jsx("span", { className: "min-w-0 select-all break-all", children: value }) : /* @__PURE__ */ jsx(MiddleCut, { text: value, tail, className: "flex-1 select-all" }) }),
          secret && /* @__PURE__ */ jsx(
            IconAction,
            {
              label: open ? labels?.hide ?? "Hide" : labels?.show ?? "Show",
              "aria-pressed": open,
              size,
              onClick: () => setRevealed(open ? null : value),
              children: open ? /* @__PURE__ */ jsx(EyeOff, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Eye, { "aria-hidden": true })
            }
          ),
          /* @__PURE__ */ jsx(
            CopyButton,
            {
              iconOnly: true,
              size,
              value,
              labels,
              onCopied: (done) => {
                if (!done && secret) setRevealed(value);
                onCopied?.(done);
              }
            }
          ),
          children
        ]
      }
    ),
    showOnce && /* @__PURE__ */ jsxs("p", { id: warningId, className: "m-0 mt-1.5 flex items-start gap-1.5 px-1 text-xs text-foreground", children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "mt-[5px] size-1.5 shrink-0 rounded-full bg-(--warning)" }),
      labels?.warning ?? "Copy it now. It will not be shown again."
    ] })
  ] });
}

export { CopyField };
//# sourceMappingURL=chunk-2OBZJTLB.js.map
//# sourceMappingURL=chunk-2OBZJTLB.js.map