"use client";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../../chunk-RH5KM43T.js';
import '../../chunk-LGXVZSVS.js';
import '../../chunk-KIVJMQSJ.js';
import '../../chunk-SCMYOVII.js';
import '../../chunk-YDO5NCZ7.js';
import { IconAction } from '../../chunk-OKETOVS5.js';
import { useYunUI } from '../../chunk-SG7PLPQ5.js';
import '../../chunk-V7WZLNLU.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import { useId } from 'react';
import { Ellipsis } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function PageHeaderMenu({ actions, label }) {
  const { Link } = useYunUI();
  const id = useId();
  return /* @__PURE__ */ jsxs(DropdownMenu, { modal: false, children: [
    /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsx(IconAction, { label, size: "lg", className: "pointer-coarse:size-11", children: /* @__PURE__ */ jsx(Ellipsis, { "aria-hidden": true }) }) }),
    /* @__PURE__ */ jsx(DropdownMenuContent, { align: "end", className: "max-w-72", children: actions.map(({ key, label: label2, icon, href, onSelect, danger, disabled, reason }) => {
      const off = disabled || !!reason;
      const words = /* @__PURE__ */ jsxs(Fragment, { children: [
        icon != null && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex [&>svg]:size-3.5", children: icon }),
        /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-col", children: [
          /* @__PURE__ */ jsx("span", { className: cn(off && "opacity-50"), children: label2 }),
          reason ? /* @__PURE__ */ jsx("span", { id: `${id}${key}`, className: "whitespace-normal text-2xs font-normal text-muted-foreground", children: reason }) : null
        ] })
      ] });
      const held = reason ? { "aria-disabled": true, "aria-describedby": `${id}${key}`, "data-lines": 2 } : { disabled };
      const shared = { ...held, className: cn("gap-2", danger && "text-error"), onSelect: (event) => off ? event.preventDefault() : onSelect?.() };
      return href && !off ? /* @__PURE__ */ jsx(DropdownMenuItem, { ...shared, asChild: true, children: /* @__PURE__ */ jsx(Link, { href, children: words }) }, key) : /* @__PURE__ */ jsx(DropdownMenuItem, { ...shared, children: words }, key);
    }) })
  ] });
}

export { PageHeaderMenu };
//# sourceMappingURL=page-header-menu.js.map
//# sourceMappingURL=page-header-menu.js.map