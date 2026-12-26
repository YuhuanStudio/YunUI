"use client";
import { Textarea } from './chunk-G5IH6PXE.js';
import { scanJson } from './chunk-HAJL57OX.js';
import { useKeptRef } from './chunk-OBMVXKQI.js';
import { useFieldControl } from './chunk-L7S3OPDA.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { TextAction } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import { forwardRef, useState, useMemo, useEffect, useRef, useId } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var SYNTAX = {
  value: "A value is expected",
  name: "A name in quotes is expected",
  colon: "A colon is expected",
  comma: "A comma or a closing bracket is expected",
  string: "This text has no closing quote",
  escape: "This character has to be escaped",
  number: "This number is not written correctly",
  end: "There is more after the end",
  depth: "Nested too deeply"
};
var LABELS = { format: "Format", line: (line) => `Line ${line}`, syntax: (code) => SYNTAX[code] };
var REST = 700;
function check(text, validate) {
  if (!text.trim()) return { state: { valid: true, value: void 0, issues: [] }, formatted: void 0, error: void 0 };
  const { error, lineOf, formatted } = scanJson(text);
  if (error) return { state: { valid: false, value: void 0, issues: [] }, formatted, error };
  const value = JSON.parse(text);
  const found = validate?.(value);
  const issues = (typeof found === "string" ? [{ message: found }] : found ?? []).map((issue) => ({ ...issue, line: lineOf(issue.path ?? []) }));
  return { state: { valid: !issues.length, value, issues }, formatted, error };
}
var JsonInput = /* @__PURE__ */ forwardRef(function JsonInput2({ value, defaultValue, onChange, validate, rows = 6, maxRows = 16, labels, className, id, onBlur, disabled, readOnly, "aria-describedby": describedBy, ...props }, ref) {
  const L = mergeLabels(LABELS, labels);
  const [own, setOwn] = useState(defaultValue ?? "");
  const text = value ?? own;
  const { state, formatted, error } = useMemo(() => check(text, validate), [text, validate]);
  const [rested, setRested] = useState(text);
  useEffect(() => {
    if (rested === text) return;
    const timer = setTimeout(() => setRested(text), REST);
    return () => clearTimeout(timer);
  }, [text, rested]);
  const node = useRef(null);
  const keep = useKeptRef(node, ref);
  const auto = useId();
  const messagesId = `${auto}-issues`;
  const { id: controlId, field } = useFieldControl({ id });
  const messages = error ? rested === text ? [{ key: "syntax", line: error.line, message: L.syntax(error.code), position: error.position }] : [] : state.issues.map((issue, i) => ({ key: `${i}-${issue.message}`, line: issue.line, message: issue.message, position: void 0 }));
  const wrong = messages.length > 0;
  const first = messages[0]?.line;
  useIsomorphicLayoutEffect(() => {
    const issue = state.issues[0];
    node.current?.setCustomValidity(state.valid ? "" : error ? `${L.line(error.line)}: ${L.syntax(error.code)}` : `${L.line(issue.line)}: ${issue.message}`);
  });
  const mark = useRef(null);
  const place = () => {
    const area = node.current;
    const line = mark.current;
    if (!area || !line || first === void 0) return;
    const css = getComputedStyle(area);
    const height = parseFloat(css.lineHeight) || 20;
    const top = area.offsetTop + parseFloat(css.borderTopWidth || "0") + parseFloat(css.paddingTop || "0") + (first - 1) * height - area.scrollTop;
    const seen = top >= area.offsetTop && top + height <= area.offsetTop + area.offsetHeight;
    line.style.cssText = `top:calc(${top + height / 2}px - var(--line-length) / 2);opacity:${seen ? 1 : 0}`;
  };
  useIsomorphicLayoutEffect(place);
  const goTo = (line, position) => {
    const area = node.current;
    if (!area) return;
    const from = position ?? text.split("\n").slice(0, line - 1).reduce((sum, each) => sum + each.length + 1, 0);
    area.focus();
    area.setSelectionRange(from, Math.min(text.length, from + 1));
    const height = parseFloat(getComputedStyle(area).lineHeight) || 20;
    area.scrollTop = Math.max(0, (line - 1) * height - area.clientHeight / 2);
  };
  const format = () => {
    const area = node.current;
    if (!area || formatted === void 0 || formatted === text) return;
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(area, formatted);
    area.dispatchEvent(new Event("input", { bubbles: true }));
    setRested(formatted);
  };
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "json-input", className: cn("relative", className), children: [
    /* @__PURE__ */ jsx(
      Textarea,
      {
        ref: keep,
        id: controlId,
        autoGrow: true,
        rows,
        maxRows,
        wrap: "off",
        spellCheck: false,
        autoCapitalize: "off",
        autoComplete: "off",
        autoCorrect: "off",
        disabled,
        readOnly,
        value: text,
        "aria-invalid": wrong || field?.invalid || void 0,
        "aria-describedby": [describedBy, messagesId].filter(Boolean).join(" "),
        className: cn("block overflow-auto font-mono text-base leading-5 md:text-xs md:leading-5", wrong && "border-(--error) hover:not-disabled:not-focus:border-(--error) focus:border-(--error)"),
        onScroll: place,
        onChange: (event) => {
          const next = event.target.value;
          if (value === void 0) setOwn(next);
          onChange?.(next, check(next, validate).state);
        },
        onBlur: (event) => {
          setRested(event.target.value);
          onBlur?.(event);
        },
        ...props
      }
    ),
    wrong && /* @__PURE__ */ jsx("span", { ref: mark, "aria-hidden": true, "data-json-mark": "", className: "pointer-events-none absolute left-[calc(var(--line-x)+1px)] h-(--line-length) w-(--line) rounded-(--line-end) bg-(--error)" }),
    /* @__PURE__ */ jsxs("div", { className: "mt-1.5 flex items-start gap-2 pl-1", children: [
      /* @__PURE__ */ jsxs("div", { id: messagesId, role: "status", className: "min-h-6 min-w-0 flex-1 text-xs", children: [
        messages.slice(0, 3).map((m) => (
          // a press goes there
          /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => goTo(m.line, m.position), className: "flex min-h-6 w-full items-start gap-1.5 rounded-md py-1 text-left focus-ring", children: [
            /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "mt-[5px] size-1.5 shrink-0 rounded-full bg-(--error)" }),
            /* @__PURE__ */ jsxs("span", { className: "min-w-0 [overflow-wrap:anywhere]", children: [
              /* @__PURE__ */ jsx("span", { className: "tabular-nums text-muted-foreground", children: L.line(m.line) }),
              " ",
              m.message
            ] })
          ] }, m.key)
        )),
        messages.length > 3 && /* @__PURE__ */ jsxs("span", { className: "pl-3 text-muted-foreground", children: [
          "+",
          messages.length - 3
        ] })
      ] }),
      !readOnly && /* @__PURE__ */ jsx(TextAction, { onClick: format, disabled: disabled || formatted === void 0 || formatted === text, children: L.format })
    ] })
  ] });
});

export { JsonInput };
//# sourceMappingURL=chunk-FFMJAE2P.js.map
//# sourceMappingURL=chunk-FFMJAE2P.js.map