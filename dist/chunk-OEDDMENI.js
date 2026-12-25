"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var gapMap = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  5: "gap-5",
  6: "gap-6",
  8: "gap-8",
  10: "gap-10",
  12: "gap-12"
};
var paddingMap = {
  0: "p-0",
  1: "p-1",
  2: "p-2",
  3: "p-3",
  4: "p-4",
  5: "p-5",
  6: "p-6",
  8: "p-8",
  10: "p-10",
  12: "p-12"
};
var pxMap = {
  0: "px-0",
  1: "px-1",
  2: "px-2",
  3: "px-3",
  4: "px-4",
  5: "px-5",
  6: "px-6",
  8: "px-8",
  10: "px-10",
  12: "px-12"
};
var pyMap = {
  0: "py-0",
  1: "py-1",
  2: "py-2",
  3: "py-3",
  4: "py-4",
  5: "py-5",
  6: "py-6",
  8: "py-8",
  10: "py-10",
  12: "py-12"
};
var directionMap = {
  row: "flex-row",
  col: "flex-col",
  "row-reverse": "flex-row-reverse",
  "col-reverse": "flex-col-reverse"
};
var alignMap = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline"
};
var justifyMap = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly"
};
var colsMap = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
  7: "grid-cols-7",
  8: "grid-cols-8",
  9: "grid-cols-9",
  10: "grid-cols-10",
  11: "grid-cols-11",
  12: "grid-cols-12"
};
var responsiveColsMap = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
  7: "grid-cols-3 sm:grid-cols-4 lg:grid-cols-7",
  8: "grid-cols-3 sm:grid-cols-4 lg:grid-cols-8",
  9: "grid-cols-3 sm:grid-cols-4 lg:grid-cols-9",
  10: "grid-cols-3 sm:grid-cols-5 lg:grid-cols-10",
  11: "grid-cols-3 sm:grid-cols-5 lg:grid-cols-11",
  12: "grid-cols-3 sm:grid-cols-6 lg:grid-cols-12"
};
var rowsMap = {
  1: "grid-rows-1",
  2: "grid-rows-2",
  3: "grid-rows-3",
  4: "grid-rows-4",
  5: "grid-rows-5",
  6: "grid-rows-6",
  7: "grid-rows-7",
  8: "grid-rows-8",
  9: "grid-rows-9",
  10: "grid-rows-10",
  11: "grid-rows-11",
  12: "grid-rows-12"
};
var Flex = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({
    as,
    direction = "row",
    align,
    justify,
    gap,
    wrap,
    padding,
    px,
    py,
    className,
    children,
    ...props
  }, ref) => {
    const Comp = as ?? "div";
    return /* @__PURE__ */ jsx(
      Comp,
      {
        ref,
        className: cn(
          "flex",
          directionMap[direction],
          align && alignMap[align],
          justify && justifyMap[justify],
          gap !== void 0 && gapMap[gap],
          wrap && "flex-wrap",
          padding !== void 0 && paddingMap[padding],
          px !== void 0 && pxMap[px],
          py !== void 0 && pyMap[py],
          className
        ),
        ...props,
        children
      }
    );
  }
); yunuiPart.displayName = "Flex"; return yunuiPart; })();

var Grid = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ as, columns, rows, gap, align, padding, responsive = true, className, children, ...props }, ref) => {
    const Comp = as ?? "div";
    return /* @__PURE__ */ jsx(
      Comp,
      {
        ref,
        className: cn(
          "grid",
          columns !== void 0 && (responsive ? responsiveColsMap[columns] : colsMap[columns]),
          rows !== void 0 && rowsMap[rows],
          gap !== void 0 && gapMap[gap],
          align && alignMap[align],
          padding !== void 0 && paddingMap[padding],
          className
        ),
        ...props,
        children
      }
    );
  }
); yunuiPart.displayName = "Grid"; return yunuiPart; })();

var Column = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  (props, ref) => /* @__PURE__ */ jsx(Flex, { ref, direction: "col", ...props })
); yunuiPart.displayName = "Column"; return yunuiPart; })();

var Row = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  (props, ref) => /* @__PURE__ */ jsx(Flex, { ref, direction: "row", ...props })
); yunuiPart.displayName = "Row"; return yunuiPart; })();

var Stack = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ gap = 4, ...props }, ref) => /* @__PURE__ */ jsx(Flex, { ref, direction: "col", gap, ...props })
); yunuiPart.displayName = "Stack"; return yunuiPart; })();


export { Column, Flex, Grid, Row, Stack };
//# sourceMappingURL=chunk-OEDDMENI.js.map
//# sourceMappingURL=chunk-OEDDMENI.js.map