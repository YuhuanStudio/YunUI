"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AreaChart, Calendar } from "yunui";
import { RankedList } from "yunui/patterns";

// The home page's own, not the docs' demos: those files bring a hundred others along.
const HOURS = [1.2, 2.1, 1.7, 2.9, 2.6, 3.6, 3.2, 4.4, 3.8, 4.7, 4.3, 5.3];
const COST = HOURS.map((value, i) => ({ label: `${8 + i}:00`, value }));
const TOOLS = [["search", 412], ["read", 287], ["edit", 154], ["run", 64]] as const;
const MARKS = { "2026-06-12": ["var(--chart-1)"], "2026-06-18": ["var(--chart-2)", "var(--chart-3)"] };

export function ChartCell() {
  const t = useTranslations("landing.wall");
  return (
    <div className="w-full">
      <AreaChart data={COST} tone="accent" height={160} showXAxis formatValue={(value) => `$${value.toFixed(2)}`} ariaLabel={t("cost")} />
    </div>
  );
}

export function DateCell() {
  const [month, setMonth] = useState("2026-06-01");
  const [day, setDay] = useState("2026-06-12");
  return <Calendar month={month} onMonthChange={setMonth} selected={day} onSelect={setDay} today="2026-06-10" marks={MARKS} className="w-72 max-w-full" />;
}

export function RankCell() {
  const t = useTranslations("landing.wall");
  return (
    <div className="w-full">
      <RankedList ariaLabel={t("tools")} items={TOOLS.map(([id, count]) => ({ id, title: t(`tool.${id}`), value: t("calls", { count }) }))} />
    </div>
  );
}
