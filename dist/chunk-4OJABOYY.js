"use client";
import { PickerRow } from './chunk-F3465D4A.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { FloatingPanel } from './chunk-OLIBZDKN.js';
import { useDismissOnOutside } from './chunk-ASHJD3FR.js';
import { fieldClass, IconAction, Chevron, panelClass } from './chunk-4JOKVHAR.js';
import { useYunUI } from './chunk-PQGWA4C6.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useRef, useMemo, useId, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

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
  const resolvedCreatableText = creatableText || t("creatableText", { value: "" });
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value || "");
  const [highlighted, setHighlighted] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const insideRefs = useMemo(() => [panelRef], []);
  const listboxId = useId();
  const optionId = (i) => `${listboxId}-opt-${i}`;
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
  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (e) => {
      if (e.key !== "Escape" || isComposingKey(e)) return;
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
      setInputValue(selectedDisplayValue);
    };
    window.addEventListener("keydown", onEscape, true);
    return () => window.removeEventListener("keydown", onEscape, true);
  }, [isOpen, selectedDisplayValue]);
  useEffect(() => {
    setHighlighted(-1);
  }, [inputValue, isOpen]);
  const searching = !!inputValue && inputValue !== selectedDisplayValue;
  const filteredOptions = searching ? options.filter(
    (o) => o.label.toLowerCase().includes(inputValue.toLowerCase()) || o.value.toLowerCase().includes(inputValue.toLowerCase())
  ) : options;
  const canCreateNew = allowCustom && !!inputValue && !options.some(
    (o) => o.value.toLowerCase() === inputValue.toLowerCase() || o.label.toLowerCase() === inputValue.toLowerCase()
  ) && (!creatableFilter || creatableFilter(inputValue));
  const handleSelect = (selectedValue) => {
    const option = options.find((o) => o.value === selectedValue);
    setInputValue(option?.label || selectedValue);
    onChange(selectedValue);
    setIsOpen(false);
  };
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    setIsOpen(true);
  };
  const handleKeyDown = (e) => {
    if (isComposingKey(e)) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!isOpen) return setIsOpen(true);
        setHighlighted((h) => Math.min(h + 1, filteredOptions.length - 1));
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
          setHighlighted(filteredOptions.length - 1);
        }
        break;
      case "Enter":
        e.preventDefault();
        if (isOpen && highlighted >= 0 && filteredOptions[highlighted]) {
          handleSelect(filteredOptions[highlighted].value);
        } else if (canCreateNew) {
          handleSelect(inputValue);
        } else if (filteredOptions.length > 0) {
          handleSelect(filteredOptions[0].value);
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
          "aria-label": resolvedPlaceholder,
          role: "combobox",
          "aria-expanded": isOpen,
          "aria-controls": listboxId,
          "aria-autocomplete": "list",
          "aria-activedescendant": isOpen && highlighted >= 0 ? optionId(highlighted) : void 0,
          disabled,
          className: cn(fieldClass(), "truncate", selectedIconPath && "pl-10", clearable && inputValue && !disabled ? "pr-14" : "pr-8")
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
        children: /* @__PURE__ */ jsxs("div", { className: "max-h-64 min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]", role: "listbox", id: listboxId, children: [
          filteredOptions.map((option, i) => /* @__PURE__ */ jsx(
            PickerRow,
            {
              domId: optionId(i),
              option: { value: option.value, label: option.label, description: option.description, icon: option.iconUrl ? icon(option.iconUrl) : void 0 },
              selected: option.value === value,
              active: i === highlighted,
              onSelect: () => handleSelect(option.value)
            },
            option.value
          )),
          canCreateNew && /* @__PURE__ */ jsx(
            PickerRow,
            {
              option: { value: inputValue, label: resolvedCreatableText.replace("{value}", inputValue), icon: creatableIcon ?? /* @__PURE__ */ jsx(Plus, { size: 14, "aria-hidden": true }) },
              onSelect: () => handleSelect(inputValue)
            }
          ),
          filteredOptions.length === 0 && !canCreateNew && /* @__PURE__ */ jsx("div", { role: "option", "aria-disabled": "true", "aria-selected": "false", className: "px-3 py-6 text-center text-ui text-muted-foreground", children: t("noResults") })
        ] })
      }
    )
  ] });
}

export { Combobox };
//# sourceMappingURL=chunk-4OJABOYY.js.map
//# sourceMappingURL=chunk-4OJABOYY.js.map