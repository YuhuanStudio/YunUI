"use client";
import { rowDomId, PickerRow } from './chunk-NMNPFFFN.js';
import { canWindow, toBlocks, RowBlock, WINDOW_BLOCK } from './chunk-HG5FLMWB.js';
import { useFieldControl } from './chunk-L7S3OPDA.js';
import { FloatingPanel } from './chunk-U766DGQ3.js';
import { useDismissOnOutside, useLayerEscape } from './chunk-Y2ZBFPJO.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { fieldClass, IconAction, Chevron, panelClass } from './chunk-MNURJOQA.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useRef, useMemo, useId, useEffect, useLayoutEffect, useCallback } from 'react';
import { X, Plus } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ignore = () => {
};
function Combobox({
  options,
  value,
  onChange,
  placeholder,
  labels,
  className = "",
  disabled = false,
  clearable = true,
  allowCustom = true,
  creatableText,
  creatableFilter,
  creatableIcon
}) {
  const { Image, useT } = useYunUI();
  const t = useT("common.combobox");
  const resolvedPlaceholder = placeholder || t("placeholder");
  const resolvedCreatableText = creatableText || t("creatableText", { value: "{value}" });
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value || "");
  const [highlighted, setHighlighted] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const insideRefs = useMemo(() => [panelRef], []);
  const listboxId = useId();
  const listRef = useRef(null);
  const selectedOption = options.find((o) => o.value === value);
  const selectedDisplayValue = selectedOption?.label || value || "";
  useEffect(() => {
    setInputValue(selectedDisplayValue);
  }, [selectedDisplayValue]);
  useDismissOnOutside(
    isOpen,
    () => {
      setIsOpen(false);
      setInputValue(selectedDisplayValue);
    },
    containerRef,
    { escape: false, extraRefs: insideRefs }
  );
  useLayerEscape(isOpen, () => {
    setIsOpen(false);
    setInputValue(selectedDisplayValue);
  });
  useEffect(() => {
    setHighlighted(-1);
  }, [inputValue, isOpen]);
  const filter = () => {
    if (!inputValue || inputValue === selectedDisplayValue) return options;
    const q = inputValue.toLowerCase();
    return options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q));
  };
  const mayCreate = () => {
    if (!allowCustom || !inputValue) return false;
    const q = inputValue.toLowerCase();
    return !options.some((o) => o.value.toLowerCase() === q || o.label.toLowerCase() === q) && (!creatableFilter || creatableFilter(inputValue));
  };
  const shown = isOpen && !disabled;
  const filteredOptions = shown ? filter() : [];
  const canCreateNew = shown && mayCreate();
  const select = (selectedValue) => {
    const option = options.find((o) => o.value === selectedValue);
    setInputValue(option?.label || selectedValue);
    onChange(selectedValue);
    setIsOpen(false);
  };
  const latest = useRef(select);
  useLayoutEffect(() => {
    latest.current = select;
  });
  const handleSelect = useCallback((selectedValue) => latest.current(selectedValue), []);
  const activeValue = filteredOptions[highlighted]?.value;
  useEffect(() => {
    if (activeValue === void 0) return;
    listRef.current?.querySelector(`[data-model-id="${CSS.escape(activeValue)}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [activeValue]);
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    setIsOpen(true);
  };
  const handleKeyDown = (e) => {
    if (isComposingKey(e) || !["ArrowDown", "ArrowUp", "Home", "End", "Enter"].includes(e.key)) return;
    const matches = shown ? filteredOptions : filter();
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!isOpen) return setIsOpen(true);
        setHighlighted((h) => Math.min(h + 1, matches.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!isOpen) return setIsOpen(true);
        setHighlighted((h) => Math.max(h - 1, 0));
        break;
      case "Home":
        if (isOpen) {
          e.preventDefault();
          setHighlighted(0);
        }
        break;
      case "End":
        if (isOpen) {
          e.preventDefault();
          setHighlighted(matches.length - 1);
        }
        break;
      case "Enter":
        e.preventDefault();
        if (isOpen && highlighted >= 0 && matches[highlighted]) {
          handleSelect(matches[highlighted].value);
        } else if (shown ? canCreateNew : mayCreate()) {
          handleSelect(inputValue);
        } else if (matches.length > 0) {
          handleSelect(matches[0].value);
        }
        break;
    }
  };
  const clearValue = () => {
    onChange("");
    setInputValue("");
    inputRef.current?.focus();
  };
  const selectedIconPath = inputValue === selectedDisplayValue ? selectedOption?.iconUrl ?? null : null;
  const icon = (src) => /* @__PURE__ */ jsx(Image, { src, alt: "", "aria-hidden": "true", width: 16, height: 16, className: "rounded object-cover", unoptimized: true });
  const control = useFieldControl();
  const inField = control.field;
  const windowed = canWindow(filteredOptions.length);
  const row = (option, i) => /* @__PURE__ */ jsx(
    PickerRow,
    {
      domId: rowDomId(listboxId, option.value),
      option: { value: option.value, label: option.label, description: option.description, icon: option.iconUrl ? icon(option.iconUrl) : void 0 },
      selected: option.value === value,
      active: i === highlighted,
      position: windowed ? i + 1 : void 0,
      total: windowed ? filteredOptions.length : void 0,
      onSelect: handleSelect
    },
    option.value
  );
  return /* @__PURE__ */ jsxs("div", { ref: containerRef, className: `relative ${className}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "relative", children: [
      selectedIconPath && /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2", children: icon(selectedIconPath) }),
      /* @__PURE__ */ jsx(
        "input",
        {
          ref: inputRef,
          type: "text",
          value: inputValue,
          onChange: handleInputChange,
          onFocus: () => !disabled && setIsOpen(true),
          onKeyDown: handleKeyDown,
          placeholder: resolvedPlaceholder,
          id: inField ? control.id : void 0,
          "aria-label": inField ? void 0 : resolvedPlaceholder,
          "aria-describedby": control.describedBy,
          "aria-invalid": inField?.invalid || void 0,
          "aria-required": inField?.required || void 0,
          role: "combobox",
          "aria-expanded": isOpen,
          "aria-controls": listboxId,
          "aria-autocomplete": "list",
          "aria-activedescendant": activeValue === void 0 ? void 0 : rowDomId(listboxId, activeValue),
          disabled,
          className: cn(fieldClass({ invalid: inField?.invalid }), "truncate", selectedIconPath && "pl-10", clearable && inputValue && !disabled ? "pr-14" : "pr-8")
        }
      ),
      clearable && inputValue && !disabled && /* @__PURE__ */ jsx(IconAction, { label: labels?.clear ?? "Clear", onClick: clearValue, className: "absolute right-8 top-1/2 -translate-y-1/2", children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) }),
      /* @__PURE__ */ jsx(IconAction, { label: labels?.toggle ?? "Toggle options", disabled, onClick: () => {
        if (disabled) return;
        if (isOpen) setInputValue(selectedDisplayValue);
        setIsOpen(!isOpen);
      }, className: "absolute right-1.5 top-1/2 -translate-y-1/2", children: /* @__PURE__ */ jsx(Chevron, { open: isOpen }) })
    ] }),
    isOpen && !disabled && /* @__PURE__ */ jsx(
      FloatingPanel,
      {
        ref: panelRef,
        anchorRef: containerRef,
        matchWidth: true,
        className: cn(panelClass, "flex flex-col motion-pop"),
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            ref: listRef,
            className: "max-h-64 min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]",
            style: windowed ? { overflowAnchor: "none" } : void 0,
            role: "listbox",
            id: listboxId,
            children: [
              windowed ? toBlocks(filteredOptions).map((block, b) => {
                const first = b * WINDOW_BLOCK;
                return /* @__PURE__ */ jsx(
                  RowBlock,
                  {
                    listRef,
                    count: block.length,
                    keep: b === 0 || block.some((o) => o.value === activeValue || o.value === value),
                    onShown: ignore,
                    children: () => block.map((o, i) => row(o, first + i))
                  },
                  block[0].value
                );
              }) : filteredOptions.map(row),
              canCreateNew && /* @__PURE__ */ jsx(
                PickerRow,
                {
                  option: { value: inputValue, label: resolvedCreatableText.replace("{value}", inputValue), icon: creatableIcon ?? /* @__PURE__ */ jsx(Plus, { size: 14, "aria-hidden": true }) },
                  onSelect: handleSelect
                }
              ),
              filteredOptions.length === 0 && !canCreateNew && /* @__PURE__ */ jsx("div", { role: "option", "aria-disabled": "true", "aria-selected": "false", className: "px-3 py-6 text-center text-ui text-muted-foreground", children: t("noResults") })
            ]
          }
        )
      }
    )
  ] });
}

export { Combobox };
//# sourceMappingURL=chunk-ULLRKITP.js.map
//# sourceMappingURL=chunk-ULLRKITP.js.map