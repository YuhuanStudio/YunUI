"use client";
import { parseTime, minutesOf, timeOf, snap, formatTime } from './chunk-TKXKJNYH.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { fieldClass } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

function TimeField({ value, onChange, step, locale, twelve, label, disabled, className }) {
  const [draft, setDraft] = React.useState();
  const [bad, setBad] = React.useState(false);
  const commit = () => {
    if (draft === void 0) return;
    const minutes = parseTime(draft, locale);
    setDraft(void 0);
    if (minutes !== null) onChange(timeOf(snap(minutes, step)));
  };
  return /* @__PURE__ */ jsx(
    "input",
    {
      type: "text",
      autoComplete: "off",
      "aria-label": label,
      "aria-invalid": bad || void 0,
      disabled,
      value: draft ?? (value ? formatTime(value, locale, twelve) : ""),
      onChange: (e) => {
        setDraft(e.target.value);
        setBad(e.target.value.trim() !== "" && parseTime(e.target.value, locale) === null);
      },
      onFocus: (e) => e.target.select(),
      onBlur: () => {
        setBad(false);
        commit();
      },
      onKeyDown: (e) => {
        if (isComposingKey(e)) return;
        if (e.key === "Enter") {
          e.preventDefault();
          setBad(false);
          commit();
          return;
        }
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        const from = (draft !== void 0 ? parseTime(draft, locale) : null) ?? (value ? minutesOf(value) : 0);
        const by = (e.shiftKey ? 60 : step) * (e.key === "ArrowUp" ? 1 : -1);
        setDraft(void 0);
        setBad(false);
        onChange(timeOf(snap(from + by, step)));
      },
      className: cn(fieldClass({ size: "sm", invalid: bad }), "w-28 px-2 text-center tabular-nums max-md:text-base", className)
    }
  );
}

export { TimeField };
//# sourceMappingURL=chunk-PQYWKAWO.js.map
//# sourceMappingURL=chunk-PQYWKAWO.js.map