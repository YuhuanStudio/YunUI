"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { createContext, useContext } from 'react';
import { jsx } from 'react/jsx-runtime';

var InRowList = /* @__PURE__ */ createContext(false);
var useInRowList = () => useContext(InRowList);
var rowBoxClass = "rounded-2xl border border-border bg-card";
var listedRowClass = "rounded-xl";
function RowList({ children, className, "aria-label": label }) {
  return /* @__PURE__ */ jsx(InRowList.Provider, { value: true, children: /* @__PURE__ */ jsx(
    "div",
    {
      "data-yunui": "row-list",
      role: label ? "group" : void 0,
      "aria-label": label,
      className: cn(rowBoxClass, "flex flex-col p-1", className),
      children
    }
  ) });
}

export { RowList, listedRowClass, rowBoxClass, useInRowList };
//# sourceMappingURL=chunk-WMKBJIRC.js.map
//# sourceMappingURL=chunk-WMKBJIRC.js.map