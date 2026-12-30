"use client";

import { AreaChart, Gauge, SegmentedBar, Sparkline } from "yunui";
import { Demo, Section } from "./parts";

export function ChartsSection() {
  return (
      <Section id="charts" title="Charts">
        <Demo id="areachart" title="AreaChart" description="Interactive line/area chart for a time series — smooth curve, gradient fill, dashed grid, and a hover tooltip. Fills its container.">
          <div className="w-full max-w-xl">
            <AreaChart
              data={[12, 19, 15, 24, 22, 30, 26, 34, 29, 38, 33, 41].map((value, i) => ({ value, label: `${8 + i}:00` }))}
              tone="accent"
              height={160}
              showXAxis
              formatValue={(v) => `$${v.toFixed(2)}`}
              ariaLabel="Hourly cost"
            />
          </div>
        </Demo>
        <Demo id="sparkline" title="Sparkline" description="Tiny inline line/area charts for a rolling number series — throughput, GPU utilization, latency. Pure SVG, tone-colored.">
          <div className="flex flex-wrap items-center gap-8">
            <Sparkline label="Example sparkline" data={[4, 7, 5, 9, 6, 11, 8, 13, 10, 15]} className="w-40 h-8" />
            <Sparkline label="Example sparkline" area data={[8, 6, 9, 7, 12, 10, 14, 11, 16, 13]} className="w-40 h-10" />
            <Sparkline label="Example sparkline" tone="success" area data={[2, 4, 3, 6, 5, 8, 7, 10]} className="w-32 h-8" />
            <Sparkline label="Example sparkline" tone="error" area data={[10, 8, 9, 6, 7, 4, 5, 2]} className="w-32 h-8" />
          </div>
        </Demo>
        <Demo id="gauge" title="Gauge" description="Circular percentage rings for GPU / cache / disk. The arc color follows a semantic tone (often a threshold).">
          <div className="flex flex-wrap items-center gap-6">
            <Gauge ariaLabel="Example gauge" value={38} tone="success" />
            <Gauge ariaLabel="Example gauge" value={71} tone="warning" />
            <Gauge ariaLabel="Example gauge" value={94} tone="error" size={88} thickness={8} />
            <Gauge ariaLabel="Example gauge" value={64} tone="info" size={96} label={<div className="text-center"><div className="text-lg font-bold">64%</div><div className="text-2xs text-muted-foreground">CACHE</div></div>} />
          </div>
        </Demo>
        <Demo id="segmentedbar" title="SegmentedBar" description="A proportional multi-segment bar for memory allocation or a request mix, with an optional legend.">
          <div className="w-full max-w-md space-y-5">
            <SegmentedBar
              segments={[
                { value: 42, tone: "accent", label: "Active" },
                { value: 18, tone: "info", label: "Cache" },
                { value: 9, tone: "warning", label: "Peak" },
              ]}
            />
            <SegmentedBar
              total={64}
              legend
              formatValue={(v) => `${v} GB`}
              segments={[
                { value: 22, tone: "accent", label: "Active" },
                { value: 12, tone: "info", label: "Cache" },
              ]}
            />
          </div>
        </Demo>
      </Section>
  );
}
