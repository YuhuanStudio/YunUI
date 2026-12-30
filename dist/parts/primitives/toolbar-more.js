"use client";
import { ToolbarItem } from '../../chunk-YVYHR4MQ.js';
import { ToolbarPriority } from '../../chunk-HWAUZM5V.js';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../../chunk-QSYJTE5V.js';
import '../../chunk-LGXVZSVS.js';
import '../../chunk-SG4VBEJY.js';
import '../../chunk-XFAR4YII.js';
import '../../chunk-CHNFP23O.js';
import '../../chunk-SCMYOVII.js';
import '../../chunk-YDO5NCZ7.js';
import '../../chunk-OKETOVS5.js';
import '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import * as React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function ToolbarMoreMenu({ bar, label, side }) {
  const [left, setLeft] = React.useState([]);
  return (
    // the button that holds the others never gives way itself
    /* @__PURE__ */ jsx(ToolbarPriority.Provider, { value: void 0, children: /* @__PURE__ */ jsxs(
      DropdownMenu,
      {
        modal: false,
        onOpenChange: (open) => {
          if (open) setLeft(Array.from(bar.current?.querySelectorAll("[data-toolbar-fit][data-fit=more]") ?? []));
        },
        children: [
          /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsx(ToolbarItem, { label, icon: /* @__PURE__ */ jsx(MoreHorizontal, {}), tooltipSide: side, children: null }) }),
          /* @__PURE__ */ jsx(DropdownMenuContent, { align: "end", side, children: left.map((button, at) => {
            const item = button.yunuiToolbarItem;
            if (!item) return null;
            return (
              // the button is still there, out of sight: pressing it is pressing what the host wrote
              /* @__PURE__ */ jsxs(DropdownMenuItem, { disabled: item.disabled, className: item.pressed ? "active" : void 0, onSelect: () => button.click(), children: [
                item.icon ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "row-glyph flex shrink-0 [&_svg]:size-3.5", children: item.icon }) : null,
                item.label
              ] }, at)
            );
          }) })
        ]
      }
    ) })
  );
}

export { ToolbarMoreMenu };
//# sourceMappingURL=toolbar-more.js.map
//# sourceMappingURL=toolbar-more.js.map