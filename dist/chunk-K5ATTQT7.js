"use client";
import { isComposingKey } from './chunk-GSE44BC6.js';
import { useScrollableTabStop, useFocusTrap, useEscapeKey, useBodyScrollLock, useModalBehavior, useDismissOnOutside, FloatingPanel } from './chunk-GXUE57DC.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { cn } from './chunk-VSS7ASN2.js';
import * as React10 from 'react';
import { forwardRef, useRef, useCallback, useEffect, useState, useId, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Minus, Check, ChevronDown, ChevronUp, ChevronsUpDown, ChevronLeft, ChevronRight, CalendarDays, X, Loader2, AlertCircle, EyeOff, Eye, Plus, Search, CheckCircle2, CheckCircle, Info, RefreshCw, Trash2, AlertTriangle } from 'lucide-react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as SelectPrimitive from '@radix-ui/react-select';
import * as SliderPrimitive from '@radix-ui/react-slider';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import * as PopoverPrimitive from '@radix-ui/react-popover';

// src/primitives/modal/constants.ts
var Z_INDEX = {
  MODAL: 50,
  CONFIRM_DIALOG: 60};
var SIZE_CLASSES = {
  sm: "max-w-sm",
  // 384px
  md: "max-w-md",
  // 448px
  lg: "max-w-lg",
  // 512px
  xl: "max-w-xl",
  // 576px
  "2xl": "max-w-2xl",
  // 672px
  "3xl": "max-w-3xl",
  // 768px
  "4xl": "max-w-4xl",
  // 896px
  "5xl": "max-w-5xl",
  // 1024px
  "6xl": "max-w-6xl",
  // 1152px
  full: "max-w-[95vw]"
  // 95% viewport width
};
var ANIMATION_DURATION = 150;
var DEFAULT_MAX_HEIGHT = "85vh";
var closeIdCounter = 0;
var variantConfig = {
  danger: {
    iconBg: "bg-error-soft",
    iconColor: "text-error",
    buttonVariant: "red",
    Icon: Trash2
  },
  warning: {
    iconBg: "bg-warning-soft",
    iconColor: "text-warning",
    buttonVariant: "amber",
    Icon: RefreshCw
  },
  info: {
    iconBg: "bg-info-soft",
    iconColor: "text-info",
    buttonVariant: "default",
    Icon: Info
  },
  success: {
    iconBg: "bg-success-soft",
    iconColor: "text-success",
    buttonVariant: "default",
    Icon: CheckCircle
  }
};
function ConfirmModal({
  isOpen,
  title,
  subtitle,
  message,
  variant = "warning",
  confirmText,
  cancelText,
  isLoading = false,
  onConfirm,
  onClose,
  className,
  icon
}) {
  const t = useYunUI().useT("components.confirmModal");
  const confirmButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const timeoutRef = useRef(null);
  const closeIdRef = useRef(0);
  const [isClosing, setIsClosing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const config = variantConfig[variant];
  useFocusTrap(dialogRef, isOpen && !isClosing && mounted);
  const _confirmText = confirmText ?? t("confirm");
  const _cancelText = cancelText ?? t("cancel");
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);
  const isClosingRef = useRef(isClosing);
  isClosingRef.current = isClosing;
  const isLoadingRef = useRef(isLoading);
  isLoadingRef.current = isLoading;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const handleClose = useCallback(() => {
    if (isClosingRef.current || isLoadingRef.current) return;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    const currentCloseId = ++closeIdCounter;
    closeIdRef.current = currentCloseId;
    setIsClosing(true);
    timeoutRef.current = setTimeout(() => {
      if (closeIdRef.current === currentCloseId) {
        onCloseRef.current();
        setIsClosing(false);
        timeoutRef.current = null;
      }
    }, ANIMATION_DURATION);
  }, []);
  useEscapeKey(handleClose, isOpen);
  useBodyScrollLock(isOpen);
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        confirmButtonRef.current?.focus();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);
  useEffect(() => {
    if (isOpen && isClosing) {
      setIsClosing(false);
    }
  }, [isOpen, isClosing]);
  if (!isOpen || !mounted) return null;
  const Icon2 = config.Icon;
  const modalContent = /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "fixed inset-0 pointer-events-auto flex items-center justify-center p-4 transition-opacity",
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      ),
      style: { zIndex: Z_INDEX.CONFIRM_DIALOG },
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "confirm-modal-title",
      "aria-describedby": "confirm-modal-description",
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            className: cn(
              "absolute inset-0 bg-black/40 transition-opacity",
              isClosing ? "opacity-0" : "opacity-100"
            ),
            onClick: handleClose,
            "aria-hidden": "true"
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            ref: dialogRef,
            className: cn(
              "card relative w-full max-w-sm shadow-lg shadow-black/5 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
              isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100",
              className
            ),
            onClick: (e) => e.stopPropagation(),
            children: /* @__PURE__ */ jsxs("div", { className: "p-5", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: cn(
                      "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                      config.iconBg
                    ),
                    children: icon || /* @__PURE__ */ jsx(Icon2, { size: 20, className: config.iconColor })
                  }
                ),
                /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsx("h3", { id: "confirm-modal-title", className: "font-semibold truncate", children: title }),
                  subtitle && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground truncate", children: subtitle })
                ] })
              ] }),
              /* @__PURE__ */ jsx(
                "div",
                {
                  id: "confirm-modal-description",
                  className: "text-sm text-muted-foreground mb-4",
                  children: message
                }
              ),
              /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    onClick: handleClose,
                    disabled: isLoading,
                    variant: "secondary",
                    className: "flex-1",
                    children: _cancelText
                  }
                ),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    ref: confirmButtonRef,
                    onClick: onConfirm,
                    disabled: isLoading,
                    variant: config.buttonVariant,
                    className: "flex-1",
                    children: isLoading ? /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ jsx(Loader2, { className: "h-4 w-4 animate-spin" }),
                      t("processing")
                    ] }) : _confirmText
                  }
                )
              ] })
            ] })
          }
        )
      ]
    }
  );
  return createPortal(modalContent, document.body);
}
function DeleteConfirmModal({
  itemName,
  ...props
}) {
  const t = useYunUI().useT("components.confirmModal");
  return /* @__PURE__ */ jsx(
    ConfirmModal,
    {
      variant: "danger",
      title: t("deleteQuestion"),
      confirmText: t("delete"),
      message: /* @__PURE__ */ jsx(Fragment, { children: t("deleteMessage", { item: itemName }) }),
      ...props
    }
  );
}
function RegenerateConfirmModal({
  itemName,
  ...props
}) {
  const t = useYunUI().useT("components.confirmModal");
  return /* @__PURE__ */ jsx(
    ConfirmModal,
    {
      variant: "warning",
      title: t("regenerateQuestion"),
      subtitle: t("actionCannotBeUndone"),
      confirmText: t("regenerate"),
      message: /* @__PURE__ */ jsx(Fragment, { children: t("regenerateMessage", { item: itemName }) }),
      ...props
    }
  );
}
var SCROLL_FADE_DEPTH = 22;
function hasMoreBelow(metrics, tolerance = 1) {
  return metrics.scrollHeight - metrics.scrollTop - metrics.clientHeight > tolerance;
}
var ScrollFade = forwardRef(function ScrollFade2({ depth = SCROLL_FADE_DEPTH, className, style, onScroll, children, ...rest }, forwarded) {
  const innerRef = useRef(null);
  const update = useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    el.dataset.more = hasMoreBelow(el) ? "true" : "false";
  }, []);
  const setRef = useCallback(
    (node) => {
      innerRef.current = node;
      if (typeof forwarded === "function") forwarded(node);
      else if (forwarded) forwarded.current = node;
    },
    [forwarded]
  );
  useEffect(() => {
    update();
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    const mutations = typeof MutationObserver !== "undefined" ? new MutationObserver(update) : null;
    mutations?.observe(el, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      mutations?.disconnect();
    };
  }, [update]);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: setRef,
      "data-yunui": "scroll-fade",
      "data-more": "false",
      className: cn("scroll-fade overflow-y-auto", className),
      style: { "--scroll-fade-depth": `${depth}px`, ...style },
      onScroll: (event) => {
        update();
        onScroll?.(event);
      },
      ...rest,
      children
    }
  );
});
function Sheet({ open, onClose, children, title, description, footer, closeLabel, mobileOnly = false, className }) {
  const drag = useRef(null);
  const onDragStart = (e) => {
    if (e.pointerType === "mouse" || e.target.closest("button")) return;
    drag.current = { y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (panelRef.current) panelRef.current.style.transition = "none";
  };
  const onDragMove = (e) => {
    const d = drag.current;
    if (!d || !panelRef.current) return;
    d.dy = Math.max(0, e.clientY - d.y);
    panelRef.current.style.transform = `translateY(${d.dy}px)`;
  };
  const onDragEnd = () => {
    const d = drag.current;
    drag.current = null;
    const el = panelRef.current;
    if (!d || !el) return;
    el.style.transition = "";
    el.style.transform = "";
    if (d.dy > 80) onClose();
  };
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef(null);
  const titleId = useId();
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  useModalBehavior(open, onClose);
  useFocusTrap(panelRef, open && mounted, "container");
  const [present, setPresent] = useState(open);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) {
      setPresent(true);
      const id2 = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id2);
    }
    setShown(false);
    const id = window.setTimeout(() => setPresent(false), 220);
    return () => window.clearTimeout(id);
  }, [open]);
  if (!mounted) return null;
  return createPortal(
    /* @__PURE__ */ jsx(Fragment, { children: present && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        "div",
        {
          "data-state": shown && open ? "open" : "closed",
          className: cn(
            "fixed inset-0 bg-black/30 transition-opacity motion-reduce:transition-none",
            shown && open ? "duration-(--dur-slow) ease-(--ease-out)" : "duration-(--dur-base) ease-(--ease-in)",
            shown && open ? "opacity-100" : "opacity-0",
            mobileOnly && "lg:hidden"
          ),
          style: { zIndex: 40 },
          onClick: onClose,
          "aria-hidden": "true"
        }
      ),
      /* @__PURE__ */ jsxs(
        "div",
        {
          ref: panelRef,
          "data-state": shown && open ? "open" : "closed",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": title ? titleId : void 0,
          tabIndex: -1,
          className: cn(
            "fixed inset-x-2 bottom-2 max-h-[85dvh] sm:inset-x-auto sm:inset-y-3 sm:right-3 sm:max-h-none sm:w-[24rem] sm:max-w-[calc(100vw-1.5rem)]",
            "bg-background shadow-2xl flex flex-col overflow-hidden rounded-2xl border border-border outline-none",
            "transition-[transform,opacity] motion-reduce:transition-none",
            shown && open ? "translate-y-0 opacity-100 duration-(--dur-slow) ease-(--ease-out) sm:translate-x-0" : "translate-y-[110%] opacity-0 duration-(--dur-base) ease-(--ease-in) sm:translate-y-0 sm:translate-x-[110%]",
            mobileOnly && "lg:hidden",
            className
          ),
          style: { zIndex: 50 },
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                className: "shrink-0 touch-none",
                onPointerDown: onDragStart,
                onPointerMove: onDragMove,
                onPointerUp: onDragEnd,
                onPointerCancel: onDragEnd,
                children: [
                  /* @__PURE__ */ jsx("div", { className: "sm:hidden flex justify-center pt-2", "aria-hidden": "true", "data-sheet-grabber": true, children: /* @__PURE__ */ jsx("span", { className: "h-1 w-9 rounded-full bg-border" }) }),
                  /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3 px-5 pt-3 pb-3 border-b border-border/60", children: [
                    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
                      title && /* @__PURE__ */ jsx("h2", { id: titleId, className: "text-sm font-semibold tracking-tight leading-5", children: title }),
                      description && /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs text-muted-foreground leading-4", children: description })
                    ] }),
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        onClick: onClose,
                        className: "-mr-1.5 -mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground active:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors duration-(--dur-fast) ease-out",
                        "aria-label": closeLabel ?? "Close",
                        children: /* @__PURE__ */ jsx(X, { size: 16 })
                      }
                    )
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsx(ScrollFade, { className: "min-h-0 flex-1 px-5 py-4", children }),
            footer && /* @__PURE__ */ jsx("div", { "data-sheet-footer": true, className: "shrink-0 flex items-center justify-end gap-2 border-t border-border/60 bg-background px-5 py-3", children: footer })
          ]
        }
      )
    ] }) }),
    document.body
  );
}
var Checkbox = forwardRef(
  ({ checked = false, onCheckedChange, disabled = false, className = "", id, ...props }, ref) => {
    const filled = checked === true || checked === "indeterminate";
    return /* @__PURE__ */ jsx(
      "button",
      {
        ...props,
        ref,
        type: "button",
        role: "checkbox",
        "aria-checked": checked === "indeterminate" ? "mixed" : checked,
        id,
        onClick: () => !disabled && onCheckedChange?.(checked !== true),
        disabled,
        className: `
                    relative [@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:-inset-3 [@media(pointer:coarse)]:after:content-['']
                    size-[18px] shrink-0 rounded-[5px] border-2 flex items-center justify-center
                    transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                    outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background
                    ${filled ? "bg-primary border-primary text-primary-foreground" : "border-(--border-strong) bg-transparent hover:border-primary/50"}
                    ${disabled ? (filled ? "opacity-60" : "bg-(--bg-elevated) opacity-70") + " cursor-not-allowed" : "cursor-pointer"}
                    ${className}
                `,
        children: checked === "indeterminate" ? /* @__PURE__ */ jsx(Minus, { size: 13, strokeWidth: 3 }) : checked && /* @__PURE__ */ jsx(Check, { size: 13, strokeWidth: 3 })
      }
    );
  }
);
Checkbox.displayName = "Checkbox";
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
  const { Image: Image2, useT } = useYunUI();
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
        Image2,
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
                    Image2,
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
var Accordion = AccordionPrimitive.Root;
var AccordionItem = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AccordionPrimitive.Item,
  {
    ref,
    className: cn(
      "rounded-xl border border-(--border-default) bg-(--bg-elevated) overflow-hidden",
      "data-[state=open]:border-(--border-strong) transition-colors",
      className
    ),
    ...props
  }
));
AccordionItem.displayName = AccordionPrimitive.Item.displayName;
var AccordionTrigger = React10.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Header, { className: "flex", children: /* @__PURE__ */ jsxs(
  AccordionPrimitive.Trigger,
  {
    ref,
    className: cn(
      "flex flex-1 items-center justify-between gap-2 px-4 py-3 text-sm font-medium text-left",
      "transition-colors hover:bg-(--bg-hover)",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "[&[data-state=open]>svg]:rotate-180",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard)" })
    ]
  }
) }));
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;
var AccordionContent = React10.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
  AccordionPrimitive.Content,
  {
    ref,
    className: cn(
      "grid text-sm text-muted-foreground",
      "yunui-rows-motion",
      "data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx("div", { className: "overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "px-4 pb-3 pt-0", children }) })
  }
));
AccordionContent.displayName = AccordionPrimitive.Content.displayName;
var RadioGroup = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  RadioGroupPrimitive.Root,
  {
    ref,
    className: cn("grid gap-2", className),
    ...props
  }
));
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName;
var RadioGroupItem = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  RadioGroupPrimitive.Item,
  {
    ref,
    className: cn(
      "size-[18px] shrink-0 rounded-full border-2 flex items-center justify-center",
      "border-(--border-strong) bg-transparent",
      "transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
      "hover:border-primary/50",
      "data-[state=checked]:border-primary",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
      "disabled:cursor-not-allowed disabled:bg-(--bg-elevated) disabled:opacity-70",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(RadioGroupPrimitive.Indicator, { className: "flex items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "size-2.5 rounded-full bg-primary" }) })
  }
));
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName;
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
var Flex = React10.forwardRef(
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
);
Flex.displayName = "Flex";
var Grid = React10.forwardRef(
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
);
Grid.displayName = "Grid";
var Column = React10.forwardRef(
  (props, ref) => /* @__PURE__ */ jsx(Flex, { ref, direction: "col", ...props })
);
Column.displayName = "Column";
var Row = React10.forwardRef(
  (props, ref) => /* @__PURE__ */ jsx(Flex, { ref, direction: "row", ...props })
);
Row.displayName = "Row";
var Stack = React10.forwardRef(
  ({ gap = 4, ...props }, ref) => /* @__PURE__ */ jsx(Flex, { ref, direction: "col", gap, ...props })
);
Stack.displayName = "Stack";
var Table = React10.forwardRef(({ className, containerClassName, responsive, scrollLabel, ...props }, ref) => {
  const scrollRef = React10.useRef(null);
  const tabIndex = useScrollableTabStop(scrollRef);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: scrollRef,
      tabIndex,
      role: tabIndex === 0 && scrollLabel ? "region" : void 0,
      "aria-label": tabIndex === 0 ? scrollLabel : void 0,
      className: cn("relative w-full overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg", containerClassName),
      children: /* @__PURE__ */ jsx(
        "table",
        {
          ref,
          className: cn(
            "yunui-table w-full caption-bottom border-collapse text-sm",
            responsive && "yunui-table-responsive",
            className
          ),
          ...props
        }
      )
    }
  );
});
Table.displayName = "Table";
var TableHeader = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "thead",
  {
    ref,
    className: cn("[&_tr]:border-b [&_tr]:border-(--border-default)", className),
    ...props
  }
));
TableHeader.displayName = "TableHeader";
var TableBody = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tbody",
  {
    ref,
    className: cn("[&_tr:last-child]:border-0", className),
    ...props
  }
));
TableBody.displayName = "TableBody";
var TableFooter = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tfoot",
  {
    ref,
    className: cn(
      "border-t border-(--border-default) bg-muted/30 font-medium [&>tr]:last:border-b-0",
      className
    ),
    ...props
  }
));
TableFooter.displayName = "TableFooter";
var TableRow = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tr",
  {
    ref,
    className: cn(
      "border-b border-(--border-default) transition-colors hover:bg-(--bg-hover) data-[state=selected]:bg-muted",
      className
    ),
    ...props
  }
));
TableRow.displayName = "TableRow";
var TableHead = React10.forwardRef(({ className, onSort, sortDirection, align = "left", uppercase = true, children, ...props }, ref) => {
  const alignClass = align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
  const caseClass = uppercase ? "text-[11px] font-medium uppercase tracking-wider" : "text-xs font-normal normal-case tracking-normal";
  const head = cn(
    // whitespace-nowrap: header labels are short and must never wrap — CJK labels in
    // particular would otherwise break mid-word (能力 → 能/力) in narrow columns / WebKit.
    "yunui-th h-10 whitespace-nowrap px-4 align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0",
    caseClass,
    alignClass,
    className
  );
  if (!onSort) {
    return /* @__PURE__ */ jsx("th", { ref, className: head, ...props, children });
  }
  const Icon2 = sortDirection === "asc" ? ChevronUp : sortDirection === "desc" ? ChevronDown : ChevronsUpDown;
  const justify = align === "right" ? "justify-end" : align === "center" ? "justify-center" : "justify-start";
  return /* @__PURE__ */ jsx(
    "th",
    {
      ref,
      "aria-sort": sortDirection === "asc" ? "ascending" : sortDirection === "desc" ? "descending" : "none",
      className: head,
      ...props,
      children: /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: onSort,
          className: cn(
            "inline-flex w-full items-center gap-1 transition-colors hover:text-foreground",
            uppercase ? "uppercase tracking-wider" : "normal-case tracking-normal",
            justify
          ),
          children: [
            children,
            /* @__PURE__ */ jsx(
              Icon2,
              {
                size: 12,
                "aria-hidden": true,
                className: cn("shrink-0", sortDirection ? "text-primary" : "opacity-40")
              }
            )
          ]
        }
      )
    }
  );
});
TableHead.displayName = "TableHead";
var TableCell = React10.forwardRef(({ className, label, ...props }, ref) => /* @__PURE__ */ jsx(
  "td",
  {
    ref,
    "data-label": label,
    className: cn("yunui-td px-4 py-3 align-middle [&:has([role=checkbox])]:pr-0", className),
    ...props
  }
));
TableCell.displayName = "TableCell";
var TableCaption = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "caption",
  {
    ref,
    className: cn("mt-4 text-sm text-muted-foreground", className),
    ...props
  }
));
TableCaption.displayName = "TableCaption";
var Breadcrumb = React10.forwardRef(({ "aria-label": ariaLabel = "Breadcrumb", ...props }, ref) => /* @__PURE__ */ jsx("nav", { ref, "aria-label": ariaLabel, ...props }));
Breadcrumb.displayName = "Breadcrumb";
var BreadcrumbList = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "ol",
  {
    ref,
    className: cn(
      "flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground sm:gap-2.5",
      className
    ),
    ...props
  }
));
BreadcrumbList.displayName = "BreadcrumbList";
var BreadcrumbItem = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "li",
  {
    ref,
    className: cn("inline-flex items-center gap-1.5", className),
    ...props
  }
));
BreadcrumbItem.displayName = "BreadcrumbItem";
function BreadcrumbLink({
  className,
  href,
  ...props
}) {
  const { Link } = useYunUI();
  return /* @__PURE__ */ jsx(
    Link,
    {
      href,
      className: cn("transition-colors hover:text-foreground", className),
      ...props
    }
  );
}
BreadcrumbLink.displayName = "BreadcrumbLink";
var BreadcrumbPage = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "span",
  {
    ref,
    "aria-current": "page",
    className: cn("font-medium text-foreground", className),
    ...props
  }
));
BreadcrumbPage.displayName = "BreadcrumbPage";
var BreadcrumbSeparator = ({
  children,
  className,
  ...props
}) => /* @__PURE__ */ jsx(
  "li",
  {
    role: "presentation",
    "aria-hidden": "true",
    className: cn("[&>svg]:size-3.5 text-muted-foreground/60", className),
    ...props,
    children: children ?? /* @__PURE__ */ jsx(ChevronRight, {})
  }
);
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";
var BreadcrumbEllipsis = ({
  className,
  ...props
}) => /* @__PURE__ */ jsxs(
  "span",
  {
    role: "presentation",
    "aria-hidden": "true",
    className: cn("flex h-9 w-9 items-center justify-center", className),
    ...props,
    children: [
      /* @__PURE__ */ jsx("span", { className: "text-base leading-none", children: "\u2026" }),
      /* @__PURE__ */ jsx("span", { className: "sr-only", children: "More" })
    ]
  }
);
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis";
function getPageRange(page, totalPages, siblingCount) {
  const totalNumbers = siblingCount * 2 + 5;
  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const leftSibling = Math.max(page - siblingCount, 1);
  const rightSibling = Math.min(page + siblingCount, totalPages);
  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;
  const tokens = [1];
  if (showLeftEllipsis) {
    tokens.push("ellipsis");
  } else {
    for (let i = 2; i < leftSibling; i++) tokens.push(i);
  }
  for (let i = leftSibling; i <= rightSibling; i++) {
    if (i !== 1 && i !== totalPages) tokens.push(i);
  }
  if (showRightEllipsis) {
    tokens.push("ellipsis");
  } else {
    for (let i = rightSibling + 1; i < totalPages; i++) tokens.push(i);
  }
  if (totalPages > 1) tokens.push(totalPages);
  return tokens;
}
var navButton = "inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-xl border border-(--border-default) bg-(--bg-elevated) px-2 text-sm transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) hover:border-(--border-strong) hover:bg-(--bg-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:opacity-50";
var Pagination = React10.forwardRef(
  ({
    page,
    totalPages,
    onPageChange,
    siblingCount = 1,
    ariaLabel = "Pagination",
    labels,
    previousLabel,
    nextLabel,
    className,
    ...props
  }, ref) => {
    if (totalPages <= 1) return null;
    const tokens = getPageRange(page, totalPages, siblingCount);
    const isFirst = page <= 1;
    const isLast = page >= totalPages;
    return /* @__PURE__ */ jsxs(
      "nav",
      {
        ref,
        "aria-label": ariaLabel,
        className: cn("flex items-center justify-center gap-1.5", className),
        ...props,
        children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": labels?.previous ?? previousLabel ?? "Go to previous page",
              disabled: isFirst,
              onClick: () => !isFirst && onPageChange(page - 1),
              className: navButton,
              children: /* @__PURE__ */ jsx(ChevronLeft, { size: 16 })
            }
          ),
          tokens.map(
            (token, i) => token === "ellipsis" ? /* @__PURE__ */ jsx(
              "span",
              {
                "aria-hidden": "true",
                className: "flex h-9 min-w-9 items-center justify-center text-muted-foreground",
                children: "\u2026"
              },
              `ellipsis-${i}`
            ) : /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                "aria-label": labels?.page ? labels.page(token) : `Go to page ${token}`,
                "aria-current": token === page ? "page" : void 0,
                onClick: () => onPageChange(token),
                className: cn(
                  navButton,
                  token === page && "border-primary bg-primary text-primary-foreground hover:border-primary hover:bg-primary"
                ),
                children: token
              },
              token
            )
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": labels?.next ?? nextLabel ?? "Go to next page",
              disabled: isLast,
              onClick: () => !isLast && onPageChange(page + 1),
              className: navButton,
              children: /* @__PURE__ */ jsx(ChevronRight, { size: 16 })
            }
          )
        ]
      }
    );
  }
);
Pagination.displayName = "Pagination";
var pad = (n) => String(n).padStart(2, "0");
var keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
var parse = (k) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
var addDays = (k, n) => {
  const d = parse(k);
  d.setDate(d.getDate() + n);
  return keyOf(d);
};
var addMonths = (k, n) => {
  const d = parse(k);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return keyOf(d);
};
var startOfWeek = (k, weekStartsOn) => {
  const d = parse(k);
  return addDays(k, -((d.getDay() - weekStartsOn + 7) % 7));
};
function gridDays(month, view, weekStartsOn) {
  if (view === "week") {
    const start2 = startOfWeek(month, weekStartsOn);
    return Array.from({ length: 7 }, (_, i) => addDays(start2, i));
  }
  const m = parse(month);
  const first = keyOf(new Date(m.getFullYear(), m.getMonth(), 1));
  const last = keyOf(new Date(m.getFullYear(), m.getMonth() + 1, 0));
  const start = startOfWeek(first, weekStartsOn);
  const days = [];
  for (let k = start; days.length < 42; k = addDays(k, 1)) {
    days.push(k);
    if (k >= last && days.length % 7 === 0) break;
  }
  return days;
}
var Calendar = React10.forwardRef(function Calendar2({ month, onMonthChange, selected, onSelect, today: todayProp, marks, weekStartsOn = 1, view = "month", weekdays, formatMonth, hideHeader = false, size = "md", disabled, labels, className }, ref) {
  const today = todayProp ?? keyOf(/* @__PURE__ */ new Date());
  const days = gridDays(month, view, weekStartsOn);
  const m = parse(month);
  const inMonth = (k) => view === "week" || parse(k).getMonth() === m.getMonth();
  const [focus, setFocus] = React10.useState(null);
  const roving = focus && days.includes(focus) ? focus : selected && days.includes(selected) ? selected : days.includes(today) ? today : days.find(inMonth);
  const buttons = React10.useRef(/* @__PURE__ */ new Map());
  const [pendingFocus, setPendingFocus] = React10.useState(null);
  React10.useEffect(() => {
    if (!pendingFocus) return;
    buttons.current.get(pendingFocus)?.focus();
    setPendingFocus(null);
  }, [pendingFocus, days]);
  const heads = weekdays ?? ["S", "M", "T", "W", "T", "F", "S"];
  const ordered = weekStartsOn === 1 ? [...heads.slice(1), heads[0]] : [...heads];
  const move = (n) => onMonthChange(view === "week" ? addDays(month, n * 7) : addMonths(month, n));
  const go = (to) => {
    setFocus(to);
    if (!days.includes(to) || view === "month" && !inMonth(to)) onMonthChange(to);
    setPendingFocus(to);
  };
  const onKey = (e, day) => {
    const keys = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -7),
      ArrowDown: () => addDays(day, 7),
      PageUp: () => view === "week" ? addDays(day, -7) : addMonths(day, -1),
      PageDown: () => view === "week" ? addDays(day, 7) : addMonths(day, 1),
      Home: () => startOfWeek(day, weekStartsOn),
      End: () => addDays(startOfWeek(day, weekStartsOn), 6)
    };
    const to = keys[e.key]?.();
    if (!to) return;
    e.preventDefault();
    go(to);
  };
  const sm = size === "sm";
  const navButton2 = "inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-(--bg-hover) hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20";
  const showToday = !days.includes(today) || view === "month" && !inMonth(today);
  return /* @__PURE__ */ jsxs("div", { ref, className: cn("select-none", className), children: [
    !hideHeader && /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-1", sm ? "mb-0.5" : "mb-1.5"), children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-sm font-semibold", children: formatMonth ? formatMonth(m.getFullYear(), m.getMonth() + 1) : `${m.getFullYear()}-${pad(m.getMonth() + 1)}` }),
      showToday && /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onMonthChange(today), className: "h-7 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-(--bg-hover) hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20", children: labels?.today ?? "Today" }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": labels?.previous ?? (view === "week" ? "Previous week" : "Previous month"), onClick: () => move(-1), className: navButton2, children: /* @__PURE__ */ jsx(ChevronLeft, { size: 16 }) }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": labels?.next ?? (view === "week" ? "Next week" : "Next month"), onClick: () => move(1), className: navButton2, children: /* @__PURE__ */ jsx(ChevronRight, { size: 16 }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { role: "grid", "aria-label": labels?.grid ?? "Calendar", className: "grid grid-cols-7 gap-y-0.5 text-center", children: [
      /* @__PURE__ */ jsx("div", { role: "row", className: "contents", children: ordered.map((h, i) => /* @__PURE__ */ jsx("span", { role: "columnheader", className: cn("font-medium text-muted-foreground", sm ? "pb-0.5 text-[10px]" : "pb-1 text-[11px]"), children: h }, i)) }),
      Array.from({ length: days.length / 7 }, (_, w) => /* @__PURE__ */ jsx("div", { role: "row", className: "contents", children: days.slice(w * 7, w * 7 + 7).map((day) => {
        const dots = marks?.[day] ?? [];
        const isSel = day === selected;
        const isToday = day === today;
        const out = !inMonth(day);
        const off = disabled?.(day) ?? false;
        return /* @__PURE__ */ jsx("span", { role: "gridcell", "aria-selected": isSel, className: "flex justify-center", children: /* @__PURE__ */ jsxs(
          "button",
          {
            ref: (el) => {
              if (el) buttons.current.set(day, el);
              else buttons.current.delete(day);
            },
            type: "button",
            tabIndex: day === roving ? 0 : -1,
            "aria-label": labels?.day ? labels.day(day, dots.length) : day,
            "aria-current": isToday ? "date" : void 0,
            "aria-disabled": off || void 0,
            onClick: () => {
              setFocus(day);
              if (!off) onSelect?.(day);
            },
            onKeyDown: (e) => {
              if ((e.key === "Enter" || e.key === " ") && onSelect) {
                e.preventDefault();
                if (!off) onSelect(day);
                return;
              }
              onKey(e, day);
            },
            className: cn(
              "relative flex flex-col items-center justify-center rounded-lg tabular-nums transition-colors",
              sm ? "size-7 text-[11px]" : "size-8 text-xs",
              " focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
              isSel ? "bg-primary font-semibold text-primary-foreground" : off ? "cursor-default" : "hover:bg-(--bg-hover)",
              !isSel && isToday && "font-semibold text-primary ring-1 ring-primary/50 ring-inset",
              !isSel && (out || off) && "text-muted-foreground/50",
              off && "line-through decoration-muted-foreground/40"
            ),
            children: [
              parse(day).getDate(),
              dots.length > 0 && /* @__PURE__ */ jsx("span", { className: "absolute bottom-0.5 flex gap-0.5", "aria-hidden": true, children: dots.slice(0, 3).map((c, i) => /* @__PURE__ */ jsx("span", { className: "size-1 rounded-full", style: { background: isSel ? "currentColor" : c } }, i)) })
            ]
          }
        ) }, day);
      }) }, w))
    ] })
  ] });
});
var calendarDay = { keyOf, parse, addDays, addMonths };
var Popover = PopoverPrimitive.Root;
var PopoverTrigger = PopoverPrimitive.Trigger;
var PopoverContent = React10.forwardRef(({ className, align = "center", sideOffset = 4, ...props }, ref) => /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsx(
  PopoverPrimitive.Content,
  {
    ref,
    align,
    sideOffset,
    side: "bottom",
    className: cn(
      "z-50 origin-(--radix-popover-content-transform-origin) overflow-y-auto max-h-(--radix-popover-content-available-height) min-w-[240px] max-w-[98vw] rounded-2xl border border-border bg-popover p-2 text-sm text-popover-foreground shadow-lg shadow-black/5 focus-visible:outline-none motion-pop",
      className
    ),
    ...props
  }
) }));
PopoverContent.displayName = PopoverPrimitive.Content.displayName;
var PopoverClose2 = PopoverPrimitive.PopoverClose;
var PopoverAnchor = PopoverPrimitive.Anchor;
var defaultFormat = (day) => calendarDay.parse(day).toLocaleDateString(void 0, { year: "numeric", month: "short", day: "numeric", weekday: "short" });
var DatePicker = React10.forwardRef(function DatePicker2({
  value,
  onChange,
  placeholder,
  min,
  max,
  formatValue = defaultFormat,
  weekdays,
  formatMonth,
  weekStartsOn = 1,
  clearable = false,
  size = "md",
  disabled,
  id,
  "aria-label": ariaLabel,
  labels,
  className
}, ref) {
  const [open, setOpen] = React10.useState(false);
  const today = calendarDay.keyOf(/* @__PURE__ */ new Date());
  const [month, setMonth] = React10.useState(value || min || today);
  React10.useEffect(() => {
    if (open) setMonth(value || (min && min > today ? min : today));
  }, [open]);
  const outside = React10.useCallback((d) => (min ? d < min : false) || (max ? d > max : false), [min, max]);
  const sm = size === "sm";
  return /* @__PURE__ */ jsxs(Popover, { open, onOpenChange: (o) => !disabled && setOpen(o), children: [
    /* @__PURE__ */ jsxs("div", { className: cn("relative", className), children: [
      /* @__PURE__ */ jsx(PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
        "button",
        {
          ref,
          id,
          type: "button",
          disabled,
          "aria-label": ariaLabel,
          "aria-haspopup": "dialog",
          className: cn(
            "flex w-full items-center gap-2 border border-border bg-background text-left outline-none transition-colors",
            sm ? "h-8 rounded-lg px-3 text-sm" : "h-10 rounded-xl px-4 text-base md:text-sm",
            "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 data-[state=open]:border-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            clearable && value && "pr-8"
          ),
          children: [
            /* @__PURE__ */ jsx(CalendarDays, { "aria-hidden": true, className: cn("shrink-0 text-muted-foreground", sm ? "size-3.5" : "size-4") }),
            /* @__PURE__ */ jsx("span", { className: cn("min-w-0 flex-1 truncate tabular-nums", !value && "text-muted-foreground"), children: value ? formatValue(value) : placeholder })
          ]
        }
      ) }),
      clearable && value && !disabled && /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "aria-label": labels?.clear ?? "Clear",
          onClick: () => onChange(""),
          className: "absolute top-1/2 right-2 inline-flex size-5 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-(--bg-hover) hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
          children: /* @__PURE__ */ jsx(X, { className: "size-3.5" })
        }
      )
    ] }),
    /* @__PURE__ */ jsx(PopoverContent, { align: "start", className: "w-auto min-w-0 p-3", children: /* @__PURE__ */ jsx(
      Calendar,
      {
        month,
        onMonthChange: setMonth,
        selected: value || null,
        onSelect: (d) => {
          onChange(d);
          setOpen(false);
        },
        today,
        weekdays,
        formatMonth,
        weekStartsOn,
        disabled: min || max ? outside : void 0,
        labels
      }
    ) })
  ] });
});
var Button = React10.forwardRef(
  ({ className, variant = "default", size = "md", loading, disabled, asChild, children, ...props }, ref) => {
    const variantMap = {
      default: "btn-primary",
      primary: "btn-primary",
      secondary: "btn-secondary",
      ghost: "btn-ghost",
      link: "btn-link hit-area",
      accent: "btn-accent",
      brand: "btn-brand",
      outline: "btn-outline",
      amber: "btn-amber",
      red: "btn-red",
      destructive: "btn-red"
    };
    const variantClass = variantMap[variant] || variantMap.default;
    const sizes = {
      xs: "btn-xs",
      sm: "btn-sm",
      md: "",
      lg: "btn-lg",
      icon: "w-10 h-10 p-0"
    };
    const classes = cn("btn", variantClass, sizes[size], className);
    if (asChild && React10.isValidElement(children)) {
      return React10.cloneElement(children, {
        className: cn(classes, children.props.className)
      });
    }
    return /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        disabled: disabled || loading,
        className: classes,
        ...props,
        children: [
          loading && /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 mr-2 animate-spin" }),
          children
        ]
      }
    );
  }
);
Button.displayName = "Button";
var Input = React10.forwardRef(
  ({ className, icon, error, id, "aria-describedby": describedBy, ...props }, ref) => {
    const reactId = React10.useId();
    const fieldId = id ?? reactId;
    const errorId = error ? `${fieldId}-error` : void 0;
    const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs("div", { className: "relative", children: [
        icon && /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground", children: icon }),
        /* @__PURE__ */ jsx(
          "input",
          {
            ref,
            id: fieldId,
            "aria-invalid": error ? true : void 0,
            "aria-describedby": describedByIds,
            className: cn(
              "w-full h-10 px-4 bg-background border border-border rounded-xl text-base md:text-sm outline-none transition-colors",
              "placeholder:text-muted-foreground",
              "focus:border-ring focus:ring-2 focus:ring-ring/20",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              icon && "pl-10",
              error ? "border-(--error) focus:border-(--error)" : "border-border",
              className
            ),
            ...props
          }
        )
      ] }),
      error && /* @__PURE__ */ jsxs("p", { id: errorId, className: "mt-1.5 flex items-start gap-1 text-xs leading-4 text-error", children: [
        /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": "true", className: "mt-px size-3 shrink-0" }),
        error
      ] })
    ] });
  }
);
Input.displayName = "Input";
var Textarea = React10.forwardRef(
  ({ className, error, id, "aria-describedby": describedBy, ...props }, ref) => {
    const reactId = React10.useId();
    const fieldId = id ?? reactId;
    const errorId = error ? `${fieldId}-error` : void 0;
    const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx(
        "textarea",
        {
          ref,
          id: fieldId,
          "aria-invalid": error ? true : void 0,
          "aria-describedby": describedByIds,
          className: cn(
            "w-full px-4 py-3 bg-background border border-border rounded-xl text-base md:text-sm outline-none transition-colors resize-none",
            "placeholder:text-muted-foreground",
            "focus:border-ring focus:ring-2 focus:ring-ring/20",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            error ? "border-(--error) focus:border-(--error)" : "border-border",
            className
          ),
          ...props
        }
      ),
      error && /* @__PURE__ */ jsxs("p", { id: errorId, className: "mt-1.5 flex items-start gap-1 text-xs leading-4 text-error", children: [
        /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": "true", className: "mt-px size-3 shrink-0" }),
        error
      ] })
    ] });
  }
);
Textarea.displayName = "Textarea";
var PasswordInput = React10.forwardRef(
  ({ className, error, id, labels, disabled, "aria-describedby": describedBy, ...props }, ref) => {
    const [show, setShow] = React10.useState(false);
    const reactId = React10.useId();
    const fieldId = id ?? reactId;
    const errorId = error ? `${fieldId}-error` : void 0;
    const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          className: cn(
            "flex items-center h-10 rounded-xl border border-border bg-background transition-colors",
            "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20",
            error ? "border-(--error) focus:border-(--error)" : "border-border",
            disabled && "opacity-50",
            className
          ),
          children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref,
                id: fieldId,
                type: show ? "text" : "password",
                "aria-invalid": error ? true : void 0,
                "aria-describedby": describedByIds,
                disabled,
                className: "min-w-0 flex-1 h-full bg-transparent rounded-xl px-4 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
                ...props
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setShow((s) => !s),
                "aria-label": show ? labels?.hide ?? "Hide password" : labels?.show ?? "Show password",
                "aria-pressed": show,
                tabIndex: -1,
                disabled,
                className: "shrink-0 px-3 text-muted-foreground hover:text-foreground rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                children: show ? /* @__PURE__ */ jsx(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ jsx(Eye, { className: "w-4 h-4" })
              }
            )
          ]
        }
      ),
      error && /* @__PURE__ */ jsxs("p", { id: errorId, className: "mt-1.5 flex items-start gap-1 text-xs leading-4 text-error", children: [
        /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": "true", className: "mt-px size-3 shrink-0" }),
        error
      ] })
    ] });
  }
);
PasswordInput.displayName = "PasswordInput";
var NumberInput = React10.forwardRef(
  ({ className, value, onChange, min, max, step = 1, error, disabled, labels, id, "aria-describedby": describedBy, ...props }, ref) => {
    const reactId = React10.useId();
    const fieldId = id ?? reactId;
    const errorId = error ? `${fieldId}-error` : void 0;
    const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || void 0;
    const clamp = (n) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
    const base = typeof value === "number" && !Number.isNaN(value) ? value : 0;
    const bump = (delta) => onChange?.(clamp(base + delta));
    const atMin = min != null && base <= min;
    const atMax = max != null && base >= max;
    const stepBtn = "flex h-10 w-10 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          className: cn(
            "relative flex items-stretch rounded-xl border border-border bg-background transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20",
            error ? "border-(--error) focus:border-(--error)" : "border-border",
            disabled && "opacity-50",
            className
          ),
          children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => bump(-step),
                disabled: disabled || atMin,
                "aria-label": labels?.decrement ?? "Decrease",
                className: cn(stepBtn, "rounded-l-xl"),
                children: /* @__PURE__ */ jsx(Minus, { className: "w-4 h-4" })
              }
            ),
            /* @__PURE__ */ jsx(
              "input",
              {
                ref,
                id: fieldId,
                type: "number",
                inputMode: "numeric",
                value: typeof value === "number" ? value : "",
                onChange: (e) => onChange?.(e.target.value === "" ? base : clamp(Number(e.target.value))),
                min,
                max,
                step,
                disabled,
                "aria-invalid": error ? true : void 0,
                "aria-describedby": describedByIds,
                className: "yunui-number w-full min-w-0 bg-transparent px-1 text-center text-base md:text-sm outline-none",
                ...props
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => bump(step),
                disabled: disabled || atMax,
                "aria-label": labels?.increment ?? "Increase",
                className: cn(stepBtn, "rounded-r-xl"),
                children: /* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" })
              }
            )
          ]
        }
      ),
      error && /* @__PURE__ */ jsxs("p", { id: errorId, className: "mt-1.5 flex items-start gap-1 text-xs leading-4 text-error", children: [
        /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": "true", className: "mt-px size-3 shrink-0" }),
        error
      ] })
    ] });
  }
);
NumberInput.displayName = "NumberInput";
function Kbd({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "kbd",
    {
      className: cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-muted px-1.5 font-mono text-[11px] font-medium text-muted-foreground",
        className
      ),
      ...props
    }
  );
}
var SearchInput = React10.forwardRef(
  ({ className, value, onChange, clearable = true, clearLabel, disabled, size = "md", ...props }, ref) => {
    const innerRef = React10.useRef(null);
    const setRef = React10.useCallback(
      (node) => {
        innerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );
    const showClear = clearable && !!value && !disabled;
    const handleClear = () => {
      onChange?.("");
      innerRef.current?.focus();
    };
    const sm = size === "sm";
    return /* @__PURE__ */ jsxs("div", { className: "relative", children: [
      /* @__PURE__ */ jsx(
        Search,
        {
          "aria-hidden": "true",
          className: cn(
            "absolute top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none",
            sm ? "left-2.5" : "left-3"
          )
        }
      ),
      /* @__PURE__ */ jsx(
        "input",
        {
          ref: setRef,
          type: "text",
          role: "searchbox",
          "aria-label": props.placeholder,
          value,
          onChange: (e) => onChange?.(e.target.value),
          disabled,
          className: cn(
            "w-full bg-background border border-border text-base md:text-sm outline-none transition-colors",
            "placeholder:text-muted-foreground",
            "focus:border-ring focus:ring-2 focus:ring-ring/20",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            sm ? "h-8 rounded-lg pl-8" : "h-10 rounded-xl pl-10",
            sm ? showClear ? "pr-8" : "pr-3" : showClear ? "pr-10" : "pr-4",
            className
          ),
          ...props
        }
      ),
      showClear && /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: handleClear,
          "aria-label": clearLabel ?? "Clear search",
          className: cn(
            "absolute top-1/2 -translate-y-1/2 rounded-md p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            sm ? "right-1.5" : "right-2.5"
          ),
          children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4" })
        }
      )
    ] });
  }
);
SearchInput.displayName = "SearchInput";
var Card = React10.forwardRef(
  ({ className, hover, ...props }, ref) => {
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        className: cn(
          // Renders the canonical `.card` class so <Card> matches the
          // ~226 raw `className="card"` usages across the app (single look).
          "card",
          // `card-interactive` is the house hover (1px lift + one step
          // up the shadow ramp). It used to invent its own recipe here
          // — `hover:border-ring hover:shadow-lg` — which contradicted
          // the `.card:hover` every raw `className="card"` gets.
          hover && "card-interactive",
          className
        ),
        ...props
      }
    );
  }
);
Card.displayName = "Card";
var CardHeader = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("flex flex-col space-y-1.5 p-6", className), ...props }));
CardHeader.displayName = "CardHeader";
var CardTitle = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("h3", { ref, className: cn("yunui-card-title text-lg font-semibold leading-none tracking-tight", className), ...props }));
CardTitle.displayName = "CardTitle";
var CardDescription = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("p", { ref, className: cn("text-sm text-muted-foreground", className), ...props }));
CardDescription.displayName = "CardDescription";
var CardContent = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("p-6 pt-0", className), ...props }));
CardContent.displayName = "CardContent";
var CardFooter = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("flex items-center p-6 pt-0", className), ...props }));
CardFooter.displayName = "CardFooter";
function Badge({ className, variant = "default", ...props }) {
  const variants = {
    default: "bg-muted text-foreground/80",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    error: "bg-error-soft text-error",
    info: "bg-info-soft text-info",
    // Structural (shadcn-compatible) variants:
    secondary: "bg-secondary text-secondary-foreground",
    outline: "border border-border text-foreground",
    destructive: "bg-error-soft text-error"
  };
  return /* @__PURE__ */ jsx(
    "span",
    {
      className: cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium",
        variants[variant],
        className
      ),
      ...props
    }
  );
}
function Separator3({
  className,
  orientation = "horizontal",
  decorative = false,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: decorative ? "none" : "separator",
      "aria-orientation": !decorative && orientation === "vertical" ? "vertical" : void 0,
      className: cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className
      ),
      ...props
    }
  );
}
function Alert({ className, variant = "info", title, icon, children, ...props }) {
  const styles = {
    info: "bg-[color-mix(in_srgb,var(--info)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--info)_22%,var(--border-default,var(--border)))]",
    success: "bg-[color-mix(in_srgb,var(--success)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--success)_22%,var(--border-default,var(--border)))]",
    warning: "bg-[color-mix(in_srgb,var(--warning)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--warning)_22%,var(--border-default,var(--border)))]",
    error: "bg-[color-mix(in_srgb,var(--error)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--error)_22%,var(--border-default,var(--border)))]",
    accent: "bg-accent-soft border-accent-soft",
    // Quiet notice: the surface and text of the page, for states that are information, not a signal.
    neutral: "bg-muted border-border"
  };
  const signal = {
    info: "text-info",
    success: "text-success",
    warning: "text-warning",
    error: "text-error",
    accent: "text-accent",
    neutral: "text-foreground"
  };
  const defaultIcon = {
    info: /* @__PURE__ */ jsx(Info, { className: "h-4 w-4" }),
    success: /* @__PURE__ */ jsx(CheckCircle2, { className: "h-4 w-4" }),
    warning: /* @__PURE__ */ jsx(AlertTriangle, { className: "h-4 w-4" }),
    error: /* @__PURE__ */ jsx(AlertCircle, { className: "h-4 w-4" }),
    accent: /* @__PURE__ */ jsx(AlertCircle, { className: "h-4 w-4" }),
    neutral: /* @__PURE__ */ jsx(Info, { className: "h-4 w-4 text-muted-foreground" })
  };
  const resolvedIcon = icon === void 0 ? defaultIcon[variant] : icon;
  const role = variant === "error" || variant === "warning" ? "alert" : "status";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role,
      className: cn("flex gap-3 rounded-xl border p-3 text-sm text-foreground", styles[variant], className),
      ...props,
      children: [
        resolvedIcon && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("mt-0.5 shrink-0", signal[variant]), children: resolvedIcon }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          title && /* @__PURE__ */ jsx("p", { className: cn("font-medium", signal[variant]), children: title }),
          children && /* @__PURE__ */ jsx("div", { className: cn(title && "mt-0.5", "opacity-90"), children })
        ] })
      ]
    }
  );
}
function Tag({ className, children, onRemove, removeLabel, ...props }) {
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: cn(
        "inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground/80",
        className
      ),
      ...props,
      children: [
        children,
        onRemove && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onRemove,
            "aria-label": removeLabel ?? "Remove",
            className: "-mr-0.5 rounded-sm p-0.5 text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            children: /* @__PURE__ */ jsx(X, { className: "h-3 w-3" })
          }
        )
      ]
    }
  );
}
var Chip = React10.forwardRef(
  ({ className, pressed = false, asChild, children, ...props }, ref) => {
    const classes = cn(
      "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      "disabled:cursor-not-allowed disabled:opacity-50",
      pressed ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/80 hover:text-foreground",
      className
    );
    if (asChild && React10.isValidElement(children)) {
      return React10.cloneElement(children, {
        className: cn(classes, children.props.className),
        "aria-pressed": pressed
      });
    }
    return /* @__PURE__ */ jsx("button", { ref, type: "button", "aria-pressed": pressed, className: classes, ...props, children });
  }
);
Chip.displayName = "Chip";
function StatusIndicator({
  status = "neutral",
  pulse = false,
  className,
  children,
  ...props
}) {
  const color = {
    online: "bg-(--success)",
    // Token, not `zinc-400`: every other state in this map is token-driven,
    // and a raw palette value would not follow a theme.
    offline: "bg-muted-foreground/60",
    busy: "bg-(--error)",
    away: "bg-(--warning)",
    neutral: "bg-muted-foreground"
  }[status];
  return /* @__PURE__ */ jsxs("span", { className: cn("inline-flex items-center gap-1.5 text-sm", className), ...props, children: [
    /* @__PURE__ */ jsxs("span", { className: "relative flex h-2 w-2 shrink-0", children: [
      pulse && /* @__PURE__ */ jsx(
        "span",
        {
          "aria-hidden": "true",
          className: cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-75", color)
        }
      ),
      /* @__PURE__ */ jsx("span", { className: cn("relative inline-flex h-2 w-2 rounded-full", color) })
    ] }),
    children
  ] });
}
var inlineStatusConfig = {
  pending: { icon: Loader2, className: "text-warning" },
  processing: { icon: Loader2, className: "text-warning" },
  completed: { icon: CheckCircle2, className: "text-success" },
  failed: { icon: AlertCircle, className: "text-error" }
};
function InlineStatus({ status, label, progress, size = 12, className }) {
  const config = inlineStatusConfig[status];
  const Icon2 = config.icon;
  const isProcessing = status === "processing" || status === "pending";
  return /* @__PURE__ */ jsxs("span", { className: cn("inline-flex items-center gap-1", config.className, className), children: [
    /* @__PURE__ */ jsx(Icon2, { size, className: cn(isProcessing && "animate-spin") }),
    /* @__PURE__ */ jsx("span", { children: isProcessing && progress !== void 0 && progress > 0 ? `${progress}%` : label })
  ] });
}
function InlineCode({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "code",
    {
      className: cn(
        "rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground/90",
        className
      ),
      ...props
    }
  );
}
function Steps({ steps, current = 0, className, ...props }) {
  return /* @__PURE__ */ jsx("ol", { className: cn("flex flex-col", className), ...props, children: steps.map((step, i) => {
    const state = i < current ? "done" : i === current ? "active" : "upcoming";
    const isLast = i === steps.length - 1;
    return /* @__PURE__ */ jsxs("li", { className: "flex gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center", children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": "true",
            className: cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium",
              state === "done" && "border-transparent bg-primary text-primary-foreground",
              state === "active" && "border-primary text-primary",
              state === "upcoming" && "border-border text-muted-foreground"
            ),
            children: state === "done" ? /* @__PURE__ */ jsx(Check, { className: "h-3.5 w-3.5" }) : i + 1
          }
        ),
        !isLast && /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": "true",
            className: cn("w-px flex-1 my-1", i < current ? "bg-primary" : "bg-border")
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: cn("pb-6", isLast && "pb-0"), children: [
        /* @__PURE__ */ jsx(
          "p",
          {
            className: cn(
              "text-sm font-medium leading-6",
              state === "upcoming" ? "text-muted-foreground" : "text-foreground"
            ),
            "aria-current": state === "active" ? "step" : void 0,
            children: step.title
          }
        ),
        step.description && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: step.description })
      ] })
    ] }, i);
  }) });
}
var Dialog = DialogPrimitive.Root;
var DialogTrigger = DialogPrimitive.Trigger;
var DialogPortal = DialogPrimitive.Portal;
var DialogClose = DialogPrimitive.Close;
var DialogOverlay = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DialogPrimitive.Overlay,
  {
    ref,
    className: cn(
      "fixed inset-0 z-50 bg-black/40",
      "data-[state=open]:animate-in data-[state=closed]:animate-out",
      "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    ),
    ...props
  }
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;
var DialogContent = React10.forwardRef(({ className, children, closeLabel, ...props }, ref) => /* @__PURE__ */ jsxs(DialogPortal, { children: [
  /* @__PURE__ */ jsx(DialogOverlay, {}),
  /* @__PURE__ */ jsxs(
    DialogPrimitive.Content,
    {
      ref,
      className: cn(
        "fixed left-[50%] top-[50%] z-50 w-[calc(100%-2rem)] max-w-lg translate-x-[-50%] translate-y-[-50%]",
        // Dialogs may be nested above another modal. Keep the content
        // surface opaque so labels and controls below never bleed through.
        "bg-background border border-border rounded-2xl shadow-2xl p-6",
        "yunui-dialog-motion",
        className
      ),
      ...props,
      children: [
        children,
        /* @__PURE__ */ jsx(DialogPrimitive.Close, { "aria-label": closeLabel ?? "Close", className: "absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring", children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4" }) })
      ]
    }
  )
] }));
DialogContent.displayName = DialogPrimitive.Content.displayName;
function DialogHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx("div", { className: cn("mb-4", className), ...props });
}
var DialogTitle = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DialogPrimitive.Title,
  {
    ref,
    className: cn("text-lg font-semibold", className),
    ...props
  }
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;
var DialogDescription = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DialogPrimitive.Description,
  {
    ref,
    className: cn("text-sm text-muted-foreground mt-1", className),
    ...props
  }
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;
function DialogFooter({ className, ...props }) {
  return /* @__PURE__ */ jsx("div", { className: cn("flex items-center justify-end gap-3 mt-6", className), ...props });
}
var Select = SelectPrimitive.Root;
var SelectValue = SelectPrimitive.Value;
var SelectGroup = SelectPrimitive.Group;
var SelectTrigger = React10.forwardRef(({ className, children, size = "md", ...props }, ref) => /* @__PURE__ */ jsxs(
  SelectPrimitive.Trigger,
  {
    ref,
    className: cn(
      // one line: a long value is cut with an ellipsis, never wrapped into a taller box; the chevron keeps its size
      "flex w-full items-center justify-between gap-2 whitespace-nowrap rounded-xl border border-border bg-card px-3 text-sm [&>span]:min-w-0 [&>span]:truncate",
      size === "sm" ? "h-8" : "h-10",
      "placeholder:text-muted-foreground",
      "focus:outline-none focus:ring-2 focus:ring-ring/20",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ jsx(SelectPrimitive.Icon, { asChild: true, children: /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4 shrink-0 opacity-50" }) })
    ]
  }
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;
var SelectContent = React10.forwardRef(({ className, children, position = "popper", ...props }, ref) => /* @__PURE__ */ jsx(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsx(
  SelectPrimitive.Content,
  {
    ref,
    position,
    className: cn(
      "relative z-50 min-w-32 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-lg shadow-black/5",
      "motion-pop",
      position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(
      SelectPrimitive.Viewport,
      {
        className: cn(
          "p-1",
          position === "popper" && "h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width)"
        ),
        children
      }
    )
  }
) }));
SelectContent.displayName = SelectPrimitive.Content.displayName;
var SelectItem = React10.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Item,
  {
    ref,
    className: cn(
      // Shares the LanguageSwitcher row look: the left accent bar (via
      // data-state=checked) marks the selection — no separate checkmark.
      "dropdown-item w-full cursor-pointer select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(SelectPrimitive.ItemText, { children })
  }
));
SelectItem.displayName = SelectPrimitive.Item.displayName;
var SelectLabel = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Label,
  {
    ref,
    className: cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className),
    ...props
  }
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;
var SelectSeparator = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-border", className),
    ...props
  }
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;
var SelectScrollUpButton = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.ScrollUpButton,
  {
    ref,
    className: cn("flex cursor-default items-center justify-center py-1", className),
    ...props,
    children: /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" })
  }
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;
var SelectScrollDownButton = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.ScrollDownButton,
  {
    ref,
    className: cn("flex cursor-default items-center justify-center py-1", className),
    ...props,
    children: /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" })
  }
));
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;
var Slider = React10.forwardRef(({ className, label, size = "default", ...props }, ref) => {
  const sm = size === "sm";
  return /* @__PURE__ */ jsxs(
    SliderPrimitive.Root,
    {
      ref,
      "data-size": size,
      className: cn("relative flex w-full touch-none select-none items-center", sm ? "px-1.5 py-1" : "px-2.5", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx(SliderPrimitive.Track, { className: cn("relative w-full grow overflow-hidden rounded-full bg-border", sm ? "h-1" : "h-2"), children: /* @__PURE__ */ jsx(SliderPrimitive.Range, { className: "absolute h-full bg-foreground yunui-accent-bg" }) }),
        /* @__PURE__ */ jsx(
          SliderPrimitive.Thumb,
          {
            "aria-label": label,
            className: cn(
              "block rounded-full bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 yunui-accent-border",
              sm ? "relative size-3 border-[1.5px] border-foreground before:absolute before:-inset-2 before:content-['']" : "h-5 w-5 border-2 border-foreground"
            )
          }
        )
      ]
    }
  );
});
Slider.displayName = SliderPrimitive.Root.displayName;
var Progress = React10.forwardRef(({ className, value, indeterminate = false, label, ...props }, ref) => /* @__PURE__ */ jsx(
  ProgressPrimitive.Root,
  {
    ref,
    "aria-label": label,
    "aria-busy": indeterminate ? true : void 0,
    value: indeterminate ? null : value,
    className: cn("yunui-progress relative h-2 w-full overflow-hidden rounded-full bg-muted", className),
    ...props,
    children: indeterminate ? /* @__PURE__ */ jsx(
      ProgressPrimitive.Indicator,
      {
        className: "yunui-progress-indeterminate h-full w-2/5 rounded-full bg-foreground yunui-accent-bg"
      }
    ) : /* @__PURE__ */ jsx(
      ProgressPrimitive.Indicator,
      {
        className: "h-full w-full flex-1 bg-foreground transition-[width,transform] duration-(--dur-slow) ease-(--ease-standard) yunui-accent-bg",
        style: { transform: `translateX(-${100 - (value || 0)}%)` }
      }
    )
  }
));
Progress.displayName = ProgressPrimitive.Root.displayName;
var Tabs = TabsPrimitive.Root;
var TabsList = React10.forwardRef(
  ({ className, indicator = false, children, ...props }, forwarded) => {
    const innerRef = React10.useRef(null);
    const [box, setBox] = React10.useState(null);
    const [armed, setArmed] = React10.useState(false);
    const setRef = React10.useCallback(
      (node) => {
        innerRef.current = node;
        if (typeof forwarded === "function") forwarded(node);
        else if (forwarded) forwarded.current = node;
      },
      [forwarded]
    );
    React10.useLayoutEffect(() => {
      if (!indicator) return;
      const list = innerRef.current;
      if (!list) return;
      const measure = () => {
        const el = list.querySelector('[data-state="active"]');
        setBox(el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null);
      };
      measure();
      const mo = new MutationObserver(measure);
      mo.observe(list, { attributes: true, attributeFilter: ["data-state"], subtree: true, childList: true });
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
      ro?.observe(list);
      return () => {
        mo.disconnect();
        ro?.disconnect();
      };
    }, [indicator]);
    React10.useEffect(() => {
      if (box && !armed) {
        const id = requestAnimationFrame(() => setArmed(true));
        return () => cancelAnimationFrame(id);
      }
    }, [box, armed]);
    return /* @__PURE__ */ jsxs(
      TabsPrimitive.List,
      {
        ref: setRef,
        className: cn(
          // max-w-full: inline-flex sizes to content, so without it a long tab
          // strip grows past its parent and drags the page sideways on narrow
          // screens instead of engaging its own overflow-x-auto.
          "inline-flex h-11 max-w-full items-center justify-center rounded-xl bg-muted p-1 flex-nowrap overflow-x-auto overflow-y-hidden overscroll-x-contain",
          indicator && "relative",
          className
        ),
        ...props,
        children: [
          indicator && box && /* @__PURE__ */ jsx(
            "span",
            {
              "aria-hidden": true,
              "data-yunui": "tabs-indicator",
              className: cn(
                "pointer-events-none absolute left-0 top-0 rounded-md bg-(--tray-selected,var(--bg-card)) ring-1 ring-(--tray-selected-ring,var(--border-subtle))",
                armed && "transition-[transform,width,height] duration-(--dur-slow) ease-(--ease-standard) motion-reduce:transition-none"
              ),
              style: { width: box.w, height: box.h, transform: `translate(${box.x}px, ${box.y}px)` }
            }
          ),
          children
        ]
      }
    );
  }
);
TabsList.displayName = TabsPrimitive.List.displayName;
var TabsTrigger = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  TabsPrimitive.Trigger,
  {
    ref,
    className: cn(
      "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      "disabled:pointer-events-none disabled:opacity-50",
      "data-[state=active]:bg-card data-[state=active]:shadow-sm",
      // Inactive tabs sit on bg-muted. The general muted-foreground token
      // is intentionally subtle and can fall just below WCAG AA on that
      // tinted surface, so tabs use a stronger foreground blend.
      "data-[state=inactive]:text-foreground/70 data-[state=inactive]:hover:text-foreground",
      "yunui-tab-trigger relative z-10",
      className
    ),
    ...props
  }
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;
var TabsContent = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  TabsPrimitive.Content,
  {
    ref,
    className: cn("mt-4 focus-visible:outline-none", className),
    ...props
  }
));
TabsContent.displayName = TabsPrimitive.Content.displayName;
var Avatar = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AvatarPrimitive.Root,
  {
    ref,
    className: cn(
      "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full",
      className
    ),
    ...props
  }
));
Avatar.displayName = AvatarPrimitive.Root.displayName;
var AvatarImage = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AvatarPrimitive.Image,
  {
    ref,
    className: cn("aspect-square h-full w-full", className),
    ...props
  }
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;
var AvatarFallback = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AvatarPrimitive.Fallback,
  {
    ref,
    className: cn(
      "flex h-full w-full items-center justify-center rounded-full bg-muted text-sm font-medium",
      className
    ),
    ...props
  }
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;
function AvatarGroup({ className, max, children, ...props }) {
  const items = React10.Children.toArray(children);
  const shown = max != null ? items.slice(0, max) : items;
  const overflow = items.length - shown.length;
  const ring = { boxShadow: "0 0 0 2px var(--color-background)" };
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-center -space-x-2", className), ...props, children: [
    shown.map((child, i) => /* @__PURE__ */ jsx("div", { className: "rounded-full", style: ring, children: child }, i)),
    overflow > 0 && /* @__PURE__ */ jsxs(
      "div",
      {
        className: "flex h-10 w-10 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground",
        style: ring,
        children: [
          "+",
          overflow
        ]
      }
    )
  ] });
}
var TooltipProvider = TooltipPrimitive.Provider;
var Tooltip = TooltipPrimitive.Root;
var TooltipTrigger = TooltipPrimitive.Trigger;
var TooltipContent = React10.forwardRef(({ className, sideOffset = 4, collisionPadding = 8, ...props }, ref) => /* @__PURE__ */ jsx(TooltipPrimitive.Portal, { children: /* @__PURE__ */ jsx(
  TooltipPrimitive.Content,
  {
    ref,
    sideOffset,
    collisionPadding,
    className: cn(
      "z-50 overflow-hidden rounded-lg bg-foreground px-3 py-1.5 text-xs text-background shadow-lg",
      "motion-pop",
      className
    ),
    ...props
  }
) }));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;
function Skeleton({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn("skeleton rounded-lg", className),
      ...props
    }
  );
}
var spinnerSizes = {
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8"
};
function Spinner({ size = "md", className, ...props }) {
  return /* @__PURE__ */ jsxs("div", { role: "status", className: cn("inline-flex", className), ...props, children: [
    /* @__PURE__ */ jsx(Loader2, { className: cn("animate-spin text-muted-foreground", spinnerSizes[size]) }),
    /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Loading..." })
  ] });
}
function PageLoader({ title, subtitle, className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn("flex items-center justify-center min-h-dvh w-full", className),
      ...props,
      children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-4", children: [
        /* @__PURE__ */ jsx(Spinner, { size: "lg" }),
        (title || subtitle) && /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-1", children: [
          title && /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-sm font-medium", children: title }),
          subtitle && /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-xs", children: subtitle })
        ] })
      ] })
    }
  );
}
function EmptyState({ icon, title, description, action, size = "default", className }) {
  if (size === "compact")
    return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col items-start gap-2", className), children: [
      icon && /* @__PURE__ */ jsx("div", { className: "flex size-9 items-center justify-center rounded-xl bg-tile text-(--text-tertiary) [&_svg]:size-[18px]", children: icon }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-medium leading-snug", children: title }),
        description && /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs leading-relaxed text-(--text-tertiary)", children: description })
      ] }),
      action
    ] });
  if (size === "inline") {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "empty-state",
        "data-size": "inline",
        className: cn("mx-auto flex max-w-[260px] flex-col items-center gap-3 py-6 text-center", className),
        children: [
          icon && /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: "text-(--text-muted) [&_svg]:size-[26px] [&_svg]:stroke-[1.25]", children: icon }),
          /* @__PURE__ */ jsx("p", { className: "m-0 text-[0.8125rem] leading-snug text-(--text-tertiary)", children: title }),
          description && /* @__PURE__ */ jsx("p", { className: "m-0 -mt-1.5 text-[11px] leading-snug text-(--text-tertiary)", children: description }),
          action
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col items-center justify-center py-12 text-center", className), children: [
    icon && /* @__PURE__ */ jsx("div", { className: "text-4xl mb-4", children: icon }),
    /* @__PURE__ */ jsx("h3", { className: "yunui-card-title text-lg font-medium mb-1", children: title }),
    description && /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mb-4 max-w-sm", children: description }),
    action
  ] });
}
var fadeIn = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.2 }
};
var staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.05 }
  }
};
var staggerItem = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 }
};
var iconButtonSizes = {
  md: "p-2",
  sm: "h-8 w-8 p-0 inline-flex items-center justify-center",
  xs: "h-[11px] w-[11px] p-0 inline-flex items-center justify-center hit-area"
};
var IconButton = React10.forwardRef(
  ({ className, icon, label, pressed, size = "md", tooltip = true, ...props }, ref) => {
    const button = /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        type: props.type ?? "button",
        "aria-label": label,
        "aria-pressed": pressed,
        className: cn(
          iconButtonSizes[size],
          "rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          pressed && "bg-muted text-foreground",
          className
        ),
        ...props,
        children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: icon })
      }
    );
    if (!tooltip) return button;
    return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 300, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
      /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: button }),
      /* @__PURE__ */ jsx(TooltipContent, { children: label })
    ] }) });
  }
);
IconButton.displayName = "IconButton";
var Pressable = React10.forwardRef(
  ({ className, type = "button", ...props }, ref) => /* @__PURE__ */ jsx(
    "button",
    {
      ref,
      type,
      className: cn("outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50", className),
      ...props
    }
  )
);
Pressable.displayName = "Pressable";
function Label3({ className, size = "xs", ...props }) {
  return /* @__PURE__ */ jsx(
    "label",
    {
      className: cn(
        "font-medium text-muted-foreground uppercase tracking-wider block mb-2",
        size === "xs" ? "text-[11px]" : "text-xs",
        className
      ),
      ...props
    }
  );
}
var DropdownMenu = DropdownMenuPrimitive.Root;
var DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
var DropdownMenuGroup = DropdownMenuPrimitive.Group;
var DropdownMenuPortal = DropdownMenuPrimitive.Portal;
var DropdownMenuSub = DropdownMenuPrimitive.Sub;
var DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;
var DropdownMenuSubTrigger = React10.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ jsxs(
  DropdownMenuPrimitive.SubTrigger,
  {
    ref,
    className: cn(
      "flex cursor-default select-none items-center rounded-md px-2 py-1.5 text-sm outline-none focus:bg-muted focus:text-foreground data-[state=open]:bg-muted",
      inset && "pl-8",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ jsx(ChevronRight, { className: "ml-auto h-4 w-4" })
    ]
  }
));
DropdownMenuSubTrigger.displayName = DropdownMenuPrimitive.SubTrigger.displayName;
var DropdownMenuSubContent = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.SubContent,
  {
    ref,
    className: cn(
      "z-50 min-w-32 overflow-hidden rounded-2xl border border-border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/5 motion-pop",
      className
    ),
    ...props
  }
));
DropdownMenuSubContent.displayName = DropdownMenuPrimitive.SubContent.displayName;
var DropdownMenuContent = React10.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ jsx(DropdownMenuPrimitive.Portal, { children: /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.Content,
  {
    ref,
    sideOffset,
    className: cn(
      "z-50 min-w-32 overflow-hidden rounded-2xl border border-border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/5",
      "motion-pop",
      className
    ),
    ...props
  }
) }));
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;
var DropdownMenuItem = React10.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuItemInternal,
  {
    ref,
    className: cn(
      "relative flex cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none transition-colors focus:bg-muted focus:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:shrink-0",
      inset && "pl-8",
      className
    ),
    ...props
  }
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;
var DropdownMenuItemInternal = DropdownMenuPrimitive.Item;
var DropdownMenuCheckboxItem = React10.forwardRef(({ className, children, checked, ...props }, ref) => /* @__PURE__ */ jsxs(
  DropdownMenuPrimitive.CheckboxItem,
  {
    ref,
    className: cn(
      "relative flex cursor-default select-none items-center rounded-md py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-muted focus:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
      className
    ),
    checked,
    ...props,
    children: [
      /* @__PURE__ */ jsx("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: /* @__PURE__ */ jsx(DropdownMenuPrimitive.ItemIndicator, { children: /* @__PURE__ */ jsx(Check, { className: "h-4 w-4" }) }) }),
      children
    ]
  }
));
DropdownMenuCheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName;
var DropdownMenuRadioItem = React10.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs(
  DropdownMenuPrimitive.RadioItem,
  {
    ref,
    className: cn(
      "relative flex cursor-default select-none items-center rounded-md py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-muted focus:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
      className
    ),
    ...props,
    children: [
      /* @__PURE__ */ jsx("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: /* @__PURE__ */ jsx(DropdownMenuPrimitive.ItemIndicator, { children: /* @__PURE__ */ jsx(CheckCircle2, { className: "h-2 w-2 fill-current" }) }) }),
      children
    ]
  }
));
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;
var DropdownMenuLabel = React10.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.Label,
  {
    ref,
    className: cn(
      "px-2 py-1.5 text-sm font-semibold",
      inset && "pl-8",
      className
    ),
    ...props
  }
));
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;
var DropdownMenuSeparator = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-muted", className),
    ...props
  }
));
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;
var DropdownMenuShortcut = ({
  className,
  ...props
}) => {
  return /* @__PURE__ */ jsx(
    "span",
    {
      className: cn("ml-auto text-xs tracking-widest opacity-60", className),
      ...props
    }
  );
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";
var closeIdCounter2 = 0;
function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "lg",
  className,
  showCloseButton = true,
  isClosing: externalIsClosing,
  setIsClosing: externalSetIsClosing,
  showUnsavedBadge = false,
  maxHeight = DEFAULT_MAX_HEIGHT,
  onBackdropClick
}) {
  const t = useYunUI().useT("components.modal");
  const modalRef = useRef(null);
  const timeoutRef = useRef(null);
  const closeIdRef = useRef(0);
  const [internalIsClosing, setInternalIsClosing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const isClosing = externalIsClosing ?? internalIsClosing;
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);
  const isClosingRef = useRef(isClosing);
  isClosingRef.current = isClosing;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const externalSetIsClosingRef = useRef(externalSetIsClosing);
  externalSetIsClosingRef.current = externalSetIsClosing;
  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    const currentCloseId = ++closeIdCounter2;
    closeIdRef.current = currentCloseId;
    const executeClose = () => {
      if (closeIdRef.current === currentCloseId) {
        onCloseRef.current();
        if (externalSetIsClosingRef.current) {
          externalSetIsClosingRef.current(false);
        } else {
          setInternalIsClosing(false);
        }
        timeoutRef.current = null;
      }
    };
    if (externalSetIsClosingRef.current) {
      externalSetIsClosingRef.current(true);
      timeoutRef.current = setTimeout(executeClose, ANIMATION_DURATION);
    } else {
      setInternalIsClosing(true);
      timeoutRef.current = setTimeout(executeClose, ANIMATION_DURATION);
    }
  }, []);
  useEscapeKey(handleClose, isOpen);
  useBodyScrollLock(isOpen);
  useFocusTrap(modalRef, isOpen && mounted);
  useEffect(() => {
    if (isOpen && internalIsClosing) {
      setInternalIsClosing(false);
    }
  }, [isOpen, internalIsClosing]);
  const handleBackdropClick = useCallback((e) => {
    if (e.target === e.currentTarget) {
      if (onBackdropClick) {
        onBackdropClick();
      } else {
        handleClose();
      }
    }
  }, [onBackdropClick, handleClose]);
  if (!isOpen || !mounted) return null;
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.lg;
  const modalContent = /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "fixed inset-0 pointer-events-auto flex items-center justify-center p-4 transition-opacity",
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      ),
      style: { zIndex: Z_INDEX.MODAL },
      onClick: handleBackdropClick,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "modal-title",
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            className: cn(
              "absolute inset-0 bg-black/40 transition-opacity",
              isClosing ? "opacity-0" : "opacity-100"
            ),
            onClick: handleClose,
            "aria-hidden": "true"
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: modalRef,
            className: cn(
              // Glassy surface (not the solid .card) to match Sheet/Dialog/navbar.
              "relative w-full rounded-2xl border border-border bg-popover shadow-lg shadow-black/5 flex flex-col transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
              sizeClass,
              isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100",
              className
            ),
            style: { maxHeight },
            onClick: (e) => e.stopPropagation(),
            tabIndex: -1,
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-4 border-b border-border shrink-0", children: [
                /* @__PURE__ */ jsxs("div", { className: "space-y-1 min-w-0", children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsx("h2", { id: "modal-title", className: "text-base font-semibold truncate", children: title }),
                    showUnsavedBadge && /* @__PURE__ */ jsx("span", { className: "badge-warning shrink-0", children: t("unsaved") })
                  ] }),
                  subtitle && /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground truncate", children: subtitle })
                ] }),
                showCloseButton && /* @__PURE__ */ jsx(
                  Button,
                  {
                    variant: "ghost",
                    size: "sm",
                    onClick: handleClose,
                    className: "p-2 shrink-0",
                    "aria-label": t("close"),
                    children: /* @__PURE__ */ jsx(X, { size: 20 })
                  }
                )
              ] }),
              /* @__PURE__ */ jsx("div", { className: "flex-1 overflow-y-auto p-6", children }),
              footer && /* @__PURE__ */ jsx("div", { className: "p-4 border-t border-border bg-muted/20 shrink-0", children: footer })
            ]
          }
        )
      ]
    }
  );
  return createPortal(modalContent, document.body);
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert, Avatar, AvatarFallback, AvatarGroup, AvatarImage, Badge, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, Calendar, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, Chip, Column, Combobox, ConfirmModal, DatePicker, DeleteConfirmModal, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, EmptyState, Flex, Grid, IconButton, InlineCode, InlineStatus, Input, Kbd, Label3 as Label, Modal, NumberInput, PageLoader, Pagination, PasswordInput, Popover, PopoverAnchor, PopoverClose2 as PopoverClose, PopoverContent, PopoverTrigger, Pressable, Progress, RadioGroup, RadioGroupItem, RegenerateConfirmModal, Row, SCROLL_FADE_DEPTH, ScrollFade, SearchInput, Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue, Separator3 as Separator, Sheet, Skeleton, Slider, Spinner, Stack, StatusIndicator, Steps, Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, Tabs, TabsContent, TabsList, TabsTrigger, Tag, Textarea, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, calendarDay, fadeIn, hasMoreBelow, staggerContainer, staggerItem };
//# sourceMappingURL=chunk-K5ATTQT7.js.map
//# sourceMappingURL=chunk-K5ATTQT7.js.map