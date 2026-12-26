"use client";
import { sizesItself, fitHeight } from './chunk-Q63IMTIT.js';
import { useKeptRef } from './chunk-N63PSDEE.js';
import { useFieldControl } from './chunk-SDCOK5RI.js';
import { fieldClass, FieldError } from './chunk-7Q3SMPFW.js';
import { useIsomorphicLayoutEffect } from './chunk-BOTAN3QO.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var lines = (rows) => `calc(${rows}lh + 1rem + 2px)`;
var Textarea = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, error, id, "aria-describedby": describedBy, autoGrow = false, maxRows = 10, rows, style, onInput, ...props }, ref) => {
    const { field, id: fieldId, describedBy: described } = useFieldControl({ id, "aria-describedby": describedBy, value: props.value, defaultValue: props.defaultValue, maxLength: props.maxLength });
    const own = field?.messaged ? void 0 : error;
    const invalid = !!error || !!field?.invalid;
    const errorId = own ? `${fieldId}-error` : void 0;
    const describedByIds = [described, errorId].filter(Boolean).join(" ") || void 0;
    const node = React.useRef(null);
    const fit = () => {
      const el = node.current;
      if (!autoGrow || !el || sizesItself()) return;
      const css = getComputedStyle(el);
      fitHeight(el, (parseFloat(css.lineHeight) || 20) * maxRows + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom) + 2);
    };
    useIsomorphicLayoutEffect(fit, [autoGrow, maxRows, props.value]);
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx(
        "textarea",
        {
          ref: useKeptRef(node, ref),
          id: fieldId,
          "aria-invalid": invalid || void 0,
          "aria-required": field?.required || void 0,
          "aria-describedby": describedByIds,
          className: cn(
            fieldClass({ invalid }),
            "h-auto resize-none rounded-2xl py-2",
            autoGrow && "[field-sizing:content]",
            className
          ),
          rows: autoGrow ? rows ?? 2 : rows,
          style: autoGrow ? { minHeight: lines(rows ?? 2), maxHeight: lines(maxRows), ...style } : style,
          onInput: (event) => {
            onInput?.(event);
            fit();
          },
          ...props
        }
      ),
      own && /* @__PURE__ */ jsx(FieldError, { id: errorId, children: own })
    ] });
  }
); yunuiPart.displayName = "Textarea"; return yunuiPart; })();


export { Textarea };
//# sourceMappingURL=chunk-K6IQD2PW.js.map
//# sourceMappingURL=chunk-K6IQD2PW.js.map