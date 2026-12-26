"use client";

// What a DatePicker shows only with `presets` or `withTime`, loaded apart. Not exported.

import { cn } from "../lib/cn";
import { Button } from "./button";
import { calendarDay } from "./calendar";
import type { DatePickerLabels, DateRange, DateRangePreset } from "./date-picker";
import { TimeField } from "./time-field";

export function PresetList({ presets, current, label, onChoose }: { presets: readonly DateRangePreset[]; current: DateRange; label: string; onChoose: (preset: DateRangePreset) => void }) {
  return (
    // level with the month's name: the rows are as tall as its line, and start where it does
    <div role="group" aria-label={label} className="flex flex-wrap gap-0.5 p-2 pb-0 max-sm:w-[15.5rem] sm:flex-col sm:flex-nowrap sm:pr-0 sm:pt-3">
      {presets.map((preset) => {
        const on = preset.value.start.slice(0, 10) === current.start.slice(0, 10) && preset.value.end.slice(0, 10) === current.end.slice(0, 10);
        return (
          <button key={preset.label} type="button" aria-pressed={on} onClick={() => onChoose(preset)} className={cn("dropdown-item h-7 min-h-0 py-0 text-left text-xs focus-ring-inset", on && "active")}>
            {preset.label}
          </button>
        );
      })}
    </div>
  );
}

export interface TimeRowsProps {
  value: DateRange;
  range: boolean;
  /** Two months are shown: the two times stand under them. */
  wide: boolean;
  /** A range is half picked. */
  waiting: boolean;
  step: number;
  locale: string;
  twelve: boolean;
  labels: DatePickerLabels | undefined;
  onTime: (which: "start" | "end", time: string) => void;
  onDone: () => void;
}

export function TimeRows({ value, range, wide, waiting, step, locale, twelve, labels, onTime, onDone }: TimeRowsProps) {
  const row = (which: "start" | "end") => {
    const at = value[which];
    return (
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 text-xs text-muted-foreground">
          {range ? (which === "start" ? labels?.start ?? "Start" : labels?.end ?? "End") : labels?.time ?? "Time"}
          {range && at ? <span className="ml-2 whitespace-nowrap text-foreground tabular-nums">{calendarDay.parse(at.slice(0, 10)).toLocaleDateString(locale, { month: "short", day: "numeric" })}</span> : null}
        </span>
        <TimeField
          value={at.length > 10 ? at.slice(11, 16) : ""}
          disabled={!at || waiting}
          step={step}
          locale={locale}
          twelve={twelve}
          label={range ? (which === "start" ? labels?.startTime ?? "Start time" : labels?.endTime ?? "End time") : labels?.time ?? "Time"}
          onChange={(time) => onTime(which, time)}
        />
      </div>
    );
  };
  return (
    <div className="mt-4 flex flex-col gap-1.5">
      <div className={cn("flex gap-1.5", wide ? "flex-row gap-4 [&>div]:w-56" : "flex-col")}>
        {row("start")}
        {range ? row("end") : null}
      </div>
      <Button type="button" size="sm" variant="secondary" className="mt-1 self-end" onClick={onDone}>
        {labels?.done ?? "Done"}
      </Button>
    </div>
  );
}
