"use client";
import { FREE_SPLIT, takeTags } from './chunk-HI6OCI2Q.js';
import { useFieldControl } from './chunk-L7S3OPDA.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { IconAction, FieldError } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useState, useRef } from 'react';
import { X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function TagChip({ value, label, icon, size, disabled, wrong, removeLabel, onRemove, className }) {
  return /* @__PURE__ */ jsxs("span", { "data-yunui": "picker-chip", "data-value": value, title: wrong ? `${label}: ${wrong}` : void 0, className: cn("inline-flex items-center gap-1 rounded-full bg-hover pl-2 text-xs font-medium", size === "sm" ? "h-5" : "h-6", className), children: [
    wrong ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 shrink-0 rounded-full bg-(--error)" }) : icon,
    /* @__PURE__ */ jsx("span", { className: "min-w-0 max-w-36 truncate", children: label }),
    wrong ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: wrong }) : null,
    /* @__PURE__ */ jsx(IconAction, { label: removeLabel, disabled, onClick: (e) => {
      e.stopPropagation();
      onRemove();
    }, className: cn("[&_svg]:size-3", size === "sm" && "size-5"), children: /* @__PURE__ */ jsx(X, { size: 11, "aria-hidden": true }) })
  ] });
}
function TagReasons({ id, refused }) {
  return /* @__PURE__ */ jsx("div", { id, role: "status", children: refused.length > 0 && /* @__PURE__ */ jsxs(FieldError, { children: [
    refused.slice(0, 4).map((r) => /* @__PURE__ */ jsxs("span", { className: "block break-all", children: [
      r.value,
      ": ",
      r.reason
    ] }, r.value)),
    refused.length > 4 && /* @__PURE__ */ jsxs("span", { className: "block", children: [
      "+",
      refused.length - 4
    ] })
  ] }) });
}
function TagField({ value: values, onChange, validate, split = FREE_SPLIT, allow, max, size, disabled, clearable, id, className, placeholder, labels, "aria-label": ariaLabel }) {
  const [text, setText] = useState("");
  const [refused, setRefused] = useState([]);
  const input = useRef(null);
  const control = useFieldControl({ id });
  const field = control.field;
  const reasonsId = `${control.id}-reasons`;
  const check = (tag) => validate?.(tag) || !allow(tag) && labels.notAllowed;
  const wrong = values.flatMap((tag) => {
    const reason = check(tag);
    return reason ? [{ value: tag, reason }] : [];
  });
  const reasons = [...refused, ...wrong];
  const add = (from) => {
    const taken = takeTags(from, { values, split, validate: check, max, full: labels.maxReached });
    if (taken.added.length) onChange([...values, ...taken.added], taken.added.length === 1 ? { type: "add", id: taken.added[0], index: values.length } : { type: "paste", ids: taken.added, index: values.length });
    setText(taken.rest);
    setRefused(taken.refused);
  };
  const type = (next) => {
    setText(next);
    if (refused.length) setRefused([]);
  };
  const onKeyDown = (e) => {
    if (isComposingKey(e)) return;
    if (e.key === "Enter" && text.trim()) {
      e.preventDefault();
      add(text);
    } else if (e.key === "Backspace" && !text && values.length) onChange(values.slice(0, -1), { type: "remove", id: values[values.length - 1], index: values.length - 1 });
  };
  const onPaste = (e) => {
    const pasted = e.clipboardData.getData("text");
    if (!split || !split.test(pasted)) return;
    e.preventDefault();
    const { selectionStart: from, selectionEnd: to } = e.currentTarget;
    add(text.slice(0, from ?? text.length) + pasted + text.slice(to ?? text.length));
  };
  return /* @__PURE__ */ jsxs("div", { className: cn("w-full", className), children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "picker-field",
        onMouseDown: (e) => {
          if (e.target === e.currentTarget) {
            e.preventDefault();
            input.current?.focus();
          }
        },
        className: cn(
          "flex w-full cursor-text flex-wrap items-center gap-1 rounded-2xl border border-border bg-card p-1 transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard) field-focus-within hover:border-edge",
          size === "sm" ? "min-h-7 p-0.5 text-xs" : "min-h-9 text-sm",
          values.length > 0 && clearable && "relative pr-9",
          (field?.invalid || reasons.length > 0) && "border-(--error) hover:border-(--error) focus-within:border-(--error)",
          disabled && "pointer-events-none opacity-50"
        ),
        children: [
          values.map((tag, index) => /* @__PURE__ */ jsx(
            TagChip,
            {
              value: tag,
              label: tag,
              size,
              disabled,
              wrong: check(tag),
              removeLabel: labels.removeChip(tag),
              onRemove: () => {
                onChange(values.filter((_, i) => i !== index), { type: "remove", id: values[index], index });
                input.current?.focus();
              },
              className: "max-w-full min-w-0"
            },
            tag
          )),
          /* @__PURE__ */ jsx(
            "input",
            {
              ref: input,
              id: control.id,
              value: text,
              disabled,
              "aria-label": ariaLabel,
              "aria-describedby": [control.describedBy, reasonsId].filter(Boolean).join(" "),
              "aria-invalid": field?.invalid || reasons.length > 0 || void 0,
              "aria-required": field?.required || void 0,
              placeholder: values.length ? void 0 : placeholder,
              autoComplete: "off",
              autoCapitalize: "off",
              spellCheck: false,
              enterKeyHint: "enter",
              size: values.length ? Math.max(3, text.length + 2) : void 0,
              onChange: (e) => {
                const next = e.target.value;
                if (split && !e.nativeEvent.isComposing && next.length > text.length && split.test(next.slice(-1))) add(next);
                else type(next);
              },
              onKeyDown,
              onPaste,
              onBlur: () => {
                if (text.trim() && !refused.length) add(text);
              },
              className: cn("min-w-8 max-w-full flex-1 bg-transparent px-2.5 text-base outline-none placeholder:text-muted-foreground md:text-sm", size === "sm" ? "h-5 md:text-xs" : "h-6.5")
            }
          ),
          clearable && values.length > 0 && /* @__PURE__ */ jsx(IconAction, { label: labels.clearAll, disabled, onClick: () => {
            onChange([], { type: "clear" });
            setRefused([]);
            input.current?.focus();
          }, className: "absolute right-1.5 top-1", children: /* @__PURE__ */ jsx(X, { size: 13, "aria-hidden": true }) })
        ]
      }
    ),
    /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: labels.selectedCount(values.length) }),
    /* @__PURE__ */ jsx(TagReasons, { id: reasonsId, refused: reasons })
  ] });
}

export { TagChip, TagField, TagReasons };
//# sourceMappingURL=chunk-PNQ2HGK6.js.map
//# sourceMappingURL=chunk-PNQ2HGK6.js.map