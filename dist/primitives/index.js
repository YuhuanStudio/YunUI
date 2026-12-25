"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as SelectPrimitive from '@radix-ui/react-select';
import * as SliderPrimitive from '@radix-ui/react-slider';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { Loader2, AlertCircle, EyeOff, Eye, Minus, Plus, Search, X, ChevronDown, ChevronUp, ChevronRight, Check, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
export { Modal } from './modal.js';
export { Sheet } from './sheet.js';
export { Checkbox } from './checkbox.js';
export { ConfirmModal, DeleteConfirmModal, RegenerateConfirmModal } from './confirm-modal.js';
import { cn } from '../lib/cn.js';
export { cn } from '../lib/cn.js';
export { Combobox } from './combobox.js';
export { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './accordion.js';
export { RadioGroup, RadioGroupItem } from './radio-group.js';
export { Column, Flex, Grid, Row, Stack } from './layout.js';
export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, Tbody, Td, Tfoot, Th, Thead, Tr } from './table.js';
export { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from './breadcrumb.js';
export { Pagination } from './pagination.js';
export { Calendar, calendarDay } from './calendar.js';
export { DatePicker } from './date-picker.js';

const Button = React.forwardRef(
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
      icon: "w-9 h-9 p-0"
    };
    const classes = cn("btn", variantClass, sizes[size], className);
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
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
const Input = React.forwardRef(
  ({ className, icon, error, id, "aria-describedby": describedBy, ...props }, ref) => {
    const reactId = React.useId();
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
const Textarea = React.forwardRef(
  ({ className, error, id, "aria-describedby": describedBy, ...props }, ref) => {
    const reactId = React.useId();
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
const PasswordInput = React.forwardRef(
  ({ className, error, id, labels, disabled, "aria-describedby": describedBy, ...props }, ref) => {
    const [show, setShow] = React.useState(false);
    const reactId = React.useId();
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
const NumberInput = React.forwardRef(
  ({ className, value, onChange, min, max, step = 1, error, disabled, labels, id, "aria-describedby": describedBy, ...props }, ref) => {
    const reactId = React.useId();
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
const SearchInput = React.forwardRef(
  ({ className, value, onChange, clearable = true, clearLabel, disabled, size = "md", ...props }, ref) => {
    const innerRef = React.useRef(null);
    const setRef = React.useCallback(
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
const Card = React.forwardRef(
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
const CardHeader = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("flex flex-col space-y-1.5 p-6", className), ...props }));
CardHeader.displayName = "CardHeader";
const CardTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("h3", { ref, className: cn("yunui-card-title text-lg font-semibold leading-none tracking-tight", className), ...props }));
CardTitle.displayName = "CardTitle";
const CardDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("p", { ref, className: cn("text-sm text-muted-foreground", className), ...props }));
CardDescription.displayName = "CardDescription";
const CardContent = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("p-6 pt-0", className), ...props }));
CardContent.displayName = "CardContent";
const CardFooter = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("flex items-center p-6 pt-0", className), ...props }));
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
function Separator({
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
const Chip = React.forwardRef(
  ({ className, pressed = false, asChild, children, ...props }, ref) => {
    const classes = cn(
      "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      "disabled:cursor-not-allowed disabled:opacity-50",
      pressed ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/80 hover:text-foreground",
      className
    );
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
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
const inlineStatusConfig = {
  pending: { icon: Loader2, className: "text-warning" },
  processing: { icon: Loader2, className: "text-warning" },
  completed: { icon: CheckCircle2, className: "text-success" },
  failed: { icon: AlertCircle, className: "text-error" }
};
function InlineStatus({ status, label, progress, size = 12, className }) {
  const config = inlineStatusConfig[status];
  const Icon = config.icon;
  const isProcessing = status === "processing" || status === "pending";
  return /* @__PURE__ */ jsxs("span", { className: cn("inline-flex items-center gap-1", config.className, className), children: [
    /* @__PURE__ */ jsx(Icon, { size, className: cn(isProcessing && "animate-spin") }),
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
const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;
const DialogOverlay = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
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
const DialogContent = React.forwardRef(({ className, children, closeLabel, ...props }, ref) => /* @__PURE__ */ jsxs(DialogPortal, { children: [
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
const DialogTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DialogPrimitive.Title,
  {
    ref,
    className: cn("text-lg font-semibold", className),
    ...props
  }
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;
const DialogDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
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
const Select = SelectPrimitive.Root;
const SelectValue = SelectPrimitive.Value;
const SelectGroup = SelectPrimitive.Group;
const SelectTrigger = React.forwardRef(({ className, children, size = "md", ...props }, ref) => /* @__PURE__ */ jsxs(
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
const SelectContent = React.forwardRef(({ className, children, position = "popper", ...props }, ref) => /* @__PURE__ */ jsx(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsx(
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
const SelectItem = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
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
const SelectLabel = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Label,
  {
    ref,
    className: cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className),
    ...props
  }
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;
const SelectSeparator = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-border", className),
    ...props
  }
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;
const SelectScrollUpButton = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.ScrollUpButton,
  {
    ref,
    className: cn("flex cursor-default items-center justify-center py-1", className),
    ...props,
    children: /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" })
  }
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;
const SelectScrollDownButton = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.ScrollDownButton,
  {
    ref,
    className: cn("flex cursor-default items-center justify-center py-1", className),
    ...props,
    children: /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" })
  }
));
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;
const Slider = React.forwardRef(({ className, label, size = "default", ...props }, ref) => {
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
const Progress = React.forwardRef(({ className, value, indeterminate = false, label, ...props }, ref) => /* @__PURE__ */ jsx(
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
const Tabs = TabsPrimitive.Root;
const TabsList = React.forwardRef(
  ({ className, indicator = false, children, ...props }, forwarded) => {
    const innerRef = React.useRef(null);
    const [box, setBox] = React.useState(null);
    const [armed, setArmed] = React.useState(false);
    const setRef = React.useCallback(
      (node) => {
        innerRef.current = node;
        if (typeof forwarded === "function") forwarded(node);
        else if (forwarded) forwarded.current = node;
      },
      [forwarded]
    );
    React.useLayoutEffect(() => {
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
    React.useEffect(() => {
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
const TabsTrigger = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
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
const TabsContent = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  TabsPrimitive.Content,
  {
    ref,
    className: cn("mt-4 focus-visible:outline-none", className),
    ...props
  }
));
TabsContent.displayName = TabsPrimitive.Content.displayName;
const Avatar = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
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
const AvatarImage = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AvatarPrimitive.Image,
  {
    ref,
    className: cn("aspect-square h-full w-full", className),
    ...props
  }
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;
const AvatarFallback = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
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
  const items = React.Children.toArray(children);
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
const TooltipProvider = TooltipPrimitive.Provider;
const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;
const TooltipContent = React.forwardRef(({ className, sideOffset = 4, collisionPadding = 8, ...props }, ref) => /* @__PURE__ */ jsx(TooltipPrimitive.Portal, { children: /* @__PURE__ */ jsx(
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
const spinnerSizes = {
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
const fadeIn = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.2 }
};
const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.05 }
  }
};
const staggerItem = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 }
};
const iconButtonSizes = {
  md: "p-2",
  sm: "h-8 w-8 p-0 inline-flex items-center justify-center",
  xs: "h-[11px] w-[11px] p-0 inline-flex items-center justify-center hit-area"
};
const IconButton = React.forwardRef(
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
const Pressable = React.forwardRef(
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
function Label({ className, size = "xs", ...props }) {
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
const DropdownMenu = DropdownMenuPrimitive.Root;
const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
const DropdownMenuGroup = DropdownMenuPrimitive.Group;
const DropdownMenuPortal = DropdownMenuPrimitive.Portal;
const DropdownMenuSub = DropdownMenuPrimitive.Sub;
const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;
const DropdownMenuSubTrigger = React.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ jsxs(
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
const DropdownMenuSubContent = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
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
const DropdownMenuContent = React.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ jsx(DropdownMenuPrimitive.Portal, { children: /* @__PURE__ */ jsx(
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
const DropdownMenuItem = React.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ jsx(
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
const DropdownMenuItemInternal = DropdownMenuPrimitive.Item;
const DropdownMenuCheckboxItem = React.forwardRef(({ className, children, checked, ...props }, ref) => /* @__PURE__ */ jsxs(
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
const DropdownMenuRadioItem = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs(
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
const DropdownMenuLabel = React.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ jsx(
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
const DropdownMenuSeparator = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-muted", className),
    ...props
  }
));
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;
const DropdownMenuShortcut = ({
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

export { Alert, Avatar, AvatarFallback, AvatarGroup, AvatarImage, Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Chip, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, EmptyState, IconButton, InlineCode, InlineStatus, Input, Kbd, Label, NumberInput, PageLoader, PasswordInput, Pressable, Progress, SearchInput, Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue, Separator, Skeleton, Slider, Spinner, StatusIndicator, Steps, Tabs, TabsContent, TabsList, TabsTrigger, Tag, Textarea, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, fadeIn, staggerContainer, staggerItem };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map