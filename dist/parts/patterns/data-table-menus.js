"use client";
import { DropdownMenuContent, DropdownMenuLabel, DropdownMenuCheckboxItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuPortal, DropdownMenuSubContent, DropdownMenuItem } from '../../chunk-K4YOYRXX.js';
import '../../chunk-LGXVZSVS.js';
import '../../chunk-KIVJMQSJ.js';
import '../../chunk-SCMYOVII.js';
import '../../chunk-YDO5NCZ7.js';
import '../../chunk-5SRFDTM5.js';
import '../../chunk-C6SLNSSK.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-GYXYN2AV.js';
import { jsxs, jsx } from 'react/jsx-runtime';

var keep = (event) => event.preventDefault();
var toggled = (ids, id, on) => on ? [...ids, id] : ids.filter((each) => each !== id);
function ColumnMenu({ columns, hidden, pinned, sort, cards, onHidden, onPinned, onSort, onReset, text }) {
  const shown = columns.filter((c) => !hidden.includes(c.id));
  const sortable = shown.filter((c) => c.sortable);
  return /* @__PURE__ */ jsxs(DropdownMenuContent, { align: "end", className: "max-h-(--radix-dropdown-menu-content-available-height) min-w-48 overflow-y-auto", children: [
    /* @__PURE__ */ jsx(DropdownMenuLabel, { children: text.shownColumns }),
    columns.map((column) => /* @__PURE__ */ jsx(
      DropdownMenuCheckboxItem,
      {
        checked: !hidden.includes(column.id),
        disabled: !column.hideable || shown.length === 1 && shown[0].id === column.id,
        onSelect: keep,
        onCheckedChange: (on) => onHidden(toggled(hidden, column.id, !on)),
        children: column.name
      },
      column.id
    )),
    /* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
    /* @__PURE__ */ jsxs(DropdownMenuSub, { children: [
      /* @__PURE__ */ jsx(DropdownMenuSubTrigger, { className: "dropdown-item px-(--row-x) text-ui", children: text.pinnedColumns }),
      /* @__PURE__ */ jsx(DropdownMenuPortal, { children: /* @__PURE__ */ jsx(DropdownMenuSubContent, { className: "min-w-44", children: shown.filter((c) => c.pinnable).map((column) => /* @__PURE__ */ jsx(DropdownMenuCheckboxItem, { checked: pinned.includes(column.id), onSelect: keep, onCheckedChange: (on) => onPinned(toggled(pinned, column.id, on)), children: column.name }, column.id)) }) })
    ] }),
    cards && sortable.length > 0 && /* @__PURE__ */ jsxs("div", { className: "min-[769px]:hidden", children: [
      /* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
      /* @__PURE__ */ jsx(DropdownMenuLabel, { children: text.sortBy }),
      sortable.map((column) => /* @__PURE__ */ jsxs(DropdownMenuCheckboxItem, { checked: sort?.column === column.id, onSelect: keep, onCheckedChange: () => onSort(column.id), children: [
        column.name,
        sort?.column === column.id && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "ml-auto pl-4 text-muted-foreground", children: sort.direction === "asc" ? "\u2191" : "\u2193" })
      ] }, column.id))
    ] }),
    /* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
    /* @__PURE__ */ jsx(DropdownMenuItem, { onSelect: onReset, children: text.resetColumns })
  ] });
}
function MoreMenu({ actions }) {
  return /* @__PURE__ */ jsx(DropdownMenuContent, { align: "end", className: "min-w-40", children: actions.map((action) => /* @__PURE__ */ jsxs(DropdownMenuItem, { disabled: action.disabled, onSelect: action.run, className: action.destructive ? "text-error" : void 0, children: [
    action.icon,
    action.label
  ] }, action.id)) });
}
function RowMenu({ name, render }) {
  return /* @__PURE__ */ jsx(DropdownMenuContent, { align: "end", "aria-label": name, children: render() });
}

export { ColumnMenu, MoreMenu, RowMenu };
//# sourceMappingURL=data-table-menus.js.map
//# sourceMappingURL=data-table-menus.js.map