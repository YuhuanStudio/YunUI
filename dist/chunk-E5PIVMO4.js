"use client";
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { useDismissOnOutside } from './chunk-PCTRXDER.js';
import { FloatingPanel } from './chunk-ZIQOKLU6.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { useState, useRef, useMemo, useId, useEffect } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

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
  const filteredOptions = inputValue ? options.filter(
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
  return /* @__PURE__ */ jsxs("div", { ref: containerRef, className: `relative ${className}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "relative", children: [
      selectedIconPath && selectedOption && /* @__PURE__ */ jsx("div", { className: "absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none", children: /* @__PURE__ */ jsx("div", { className: "rounded-md overflow-hidden bg-linear-to-br from-black/2 to-black/5", style: { width: 16, height: 16 }, children: /* @__PURE__ */ jsx(
        Image,
        {
          src: selectedIconPath,
          alt: "",
          "aria-hidden": "true",
          width: 16,
          height: 16,
          className: "object-cover",
          unoptimized: true
        }
      ) }) }),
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
          className: `
                        w-full py-2
                        rounded-xl border border-(--border-default) bg-(--bg-elevated)
                        hover:border-(--border-strong) hover:bg-(--bg-hover)
                        focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary
                        truncate transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                        text-base md:text-sm
                        ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                        ${selectedIconPath ? "pl-10" : "pl-3"}
                        ${clearable && inputValue && !disabled ? "pr-14" : "pr-8"}
                    `
        }
      ),
      clearable && inputValue && !disabled && /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: clearValue,
          "aria-label": labels?.clear ?? "Clear",
          className: "absolute right-8 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring",
          children: /* @__PURE__ */ jsx(X, { size: 14 })
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => {
            if (disabled) return;
            if (isOpen) setInputValue(selectedDisplayValue);
            setIsOpen(!isOpen);
          },
          disabled,
          "aria-label": labels?.toggle ?? "Toggle options",
          className: "absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring",
          children: /* @__PURE__ */ jsx(ChevronDown, { size: 14, className: isOpen ? "rotate-180 transition-transform" : "" })
        }
      )
    ] }),
    isOpen && !disabled && /* @__PURE__ */ jsx(
      FloatingPanel,
      {
        ref: panelRef,
        anchorRef: containerRef,
        matchWidth: true,
        className: `z-50 p-1 rounded-2xl border border-border bg-popover text-popover-foreground shadow-lg shadow-black/5 overflow-hidden flex flex-col motion-pop`,
        children: /* @__PURE__ */ jsx("div", { className: "flex-1 min-h-0 max-h-60 overflow-y-auto", role: "listbox", id: listboxId, children: filteredOptions.length === 0 && !canCreateNew ? /* @__PURE__ */ jsx("div", { className: "px-3 py-2 text-sm text-muted-foreground", children: t("noResults") }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          filteredOptions.map((option, i) => {
            const isSelected = option.value === value;
            const isHigh = i === highlighted;
            const optionIconPath = option.iconUrl ?? null;
            return /* @__PURE__ */ jsxs(
              "button",
              {
                id: optionId(i),
                type: "button",
                role: "option",
                "aria-selected": isSelected,
                "data-highlighted": isHigh ? "" : void 0,
                onClick: () => handleSelect(option.value),
                onMouseEnter: () => setHighlighted(i),
                className: `dropdown-item w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSelected ? "active" : ""}`,
                children: [
                  optionIconPath && /* @__PURE__ */ jsx("div", { className: "rounded-md overflow-hidden bg-linear-to-br from-black/2 to-black/5 shrink-0", style: { width: 16, height: 16 }, children: /* @__PURE__ */ jsx(
                    Image,
                    {
                      src: optionIconPath,
                      alt: "",
                      "aria-hidden": "true",
                      width: 16,
                      height: 16,
                      className: "object-cover",
                      unoptimized: true
                    }
                  ) }),
                  /* @__PURE__ */ jsx("span", { className: "flex-1 truncate", children: option.label })
                ]
              },
              option.value
            );
          }),
          canCreateNew && /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => handleSelect(inputValue),
              className: "dropdown-item w-full text-left text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring",
              children: [
                /* @__PURE__ */ jsx("span", { className: "text-lg leading-none", children: creatableIcon ?? "+" }),
                /* @__PURE__ */ jsx("span", { className: "flex-1 truncate", children: resolvedCreatableText.replace("{value}", inputValue) })
              ]
            }
          )
        ] }) })
      }
    )
  ] });
}

export { Combobox };
//# sourceMappingURL=chunk-E5PIVMO4.js.map
//# sourceMappingURL=chunk-E5PIVMO4.js.map