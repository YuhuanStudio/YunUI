"use client";
import { TimeField } from '../../chunk-AI6H7XKQ.js';
import { calendarDay } from '../../chunk-GKKO3L77.js';
import '../../chunk-TKXKJNYH.js';
import '../../chunk-JDSCQ3PX.js';
import { Button } from '../../chunk-QX4XVR5A.js';
import '../../chunk-HQN7FHIR.js';
import '../../chunk-SCMYOVII.js';
import '../../chunk-VPG4NJSG.js';
import '../../chunk-YDO5NCZ7.js';
import '../../chunk-OKETOVS5.js';
import '../../chunk-SG7PLPQ5.js';
import '../../chunk-V7WZLNLU.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function PresetList({ presets, current, label, onChoose }) {
  return (
    // level with the month's name: the rows are as tall as its line, and start where it does
    /* @__PURE__ */ jsx("div", { role: "group", "aria-label": label, className: "flex flex-wrap gap-0.5 p-2 pb-0 max-sm:w-[15.5rem] sm:flex-col sm:flex-nowrap sm:pr-0 sm:pt-3", children: presets.map((preset) => {
      const on = preset.value.start.slice(0, 10) === current.start.slice(0, 10) && preset.value.end.slice(0, 10) === current.end.slice(0, 10);
      return /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": on, onClick: () => onChoose(preset), className: cn("dropdown-item h-7 min-h-0 py-0 text-left text-xs focus-ring-inset", on && "active"), children: preset.label }, preset.label);
    }) })
  );
}
function TimeRows({ value, range, wide, waiting, step, locale, twelve, labels, onTime, onDone }) {
  const row = (which) => {
    const at = value[which];
    return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxs("span", { className: "min-w-0 text-xs text-muted-foreground", children: [
        range ? which === "start" ? labels?.start ?? "Start" : labels?.end ?? "End" : labels?.time ?? "Time",
        range && at ? /* @__PURE__ */ jsx("span", { className: "ml-2 whitespace-nowrap text-foreground tabular-nums", children: calendarDay.parse(at.slice(0, 10)).toLocaleDateString(locale, { month: "short", day: "numeric" }) }) : null
      ] }),
      /* @__PURE__ */ jsx(
        TimeField,
        {
          value: at.length > 10 ? at.slice(11, 16) : "",
          disabled: !at || waiting,
          step,
          locale,
          twelve,
          label: range ? which === "start" ? labels?.startTime ?? "Start time" : labels?.endTime ?? "End time" : labels?.time ?? "Time",
          onChange: (time) => onTime(which, time)
        }
      )
    ] });
  };
  return /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-col gap-1.5", children: [
    /* @__PURE__ */ jsxs("div", { className: cn("flex gap-1.5", wide ? "flex-row gap-4 [&>div]:w-56" : "flex-col"), children: [
      row("start"),
      range ? row("end") : null
    ] }),
    /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "secondary", className: "mt-1 self-end", onClick: onDone, children: labels?.done ?? "Done" })
  ] });
}

export { PresetList, TimeRows };
//# sourceMappingURL=date-picker-extras.js.map
//# sourceMappingURL=date-picker-extras.js.map