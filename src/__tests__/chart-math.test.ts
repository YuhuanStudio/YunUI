import { describe, expect, it } from "vitest";
import { compact, ema, linearTicks, lineRuns, logTicks, makeYScale, nearestIndex, niceMax, timeTicks } from "../lib/chart-math";

describe("chart-math", () => {
  it("ema(0) is the identity and keeps gaps", () => {
    expect(ema([1, null, 3], 0)).toEqual([1, null, 3]);
  });
  it("ema debiases the first sample and restarts after a gap", () => {
    const out = ema([10, 10, null, 20, 20], 0.9);
    expect(out[0]).toBeCloseTo(10);
    expect(out[1]).toBeCloseTo(10);
    expect(out[2]).toBeNull();
    expect(out[3]).toBeCloseTo(20);
    expect(out[4]).toBeCloseTo(20);
  });
  it("ema lags a step", () => {
    const out = ema([0, 0, 0, 100], 0.8) as number[];
    expect(out[3]).toBeGreaterThan(0);
    expect(out[3]).toBeLessThan(100);
  });
  it("linearTicks are round and cover the range", () => {
    const t = linearTicks(0, 87, 4);
    expect(t[0]).toBe(0);
    expect(t.every((v, i) => i === 0 || v > t[i - 1]!)).toBe(true);
    expect(linearTicks(0, 100, 4)).toEqual([0, 50, 100]);
  });
  it("niceMax picks 1/2/2.5/5/10", () => {
    expect(niceMax(0)).toBe(1);
    expect(niceMax(23)).toBe(25);
    expect(niceMax(61)).toBe(100);
    expect(niceMax(0.3)).toBe(0.5);
  });
  it("logTicks give 1-2-5 marks inside the domain", () => {
    expect(logTicks(10, 1000, 8)).toEqual([10, 20, 50, 100, 200, 500, 1000]);
    expect(logTicks(1, 100000, 4).every((v) => Math.log10(v) % 1 === 0)).toBe(true);
  });
  it("timeTicks are absolute and inside the window", () => {
    const t = timeTicks(1_000_000, 61_000_000, 4);
    expect(t.length).toBeGreaterThan(1);
    expect(t.every((v) => v >= 1_000_000 && v <= 61_000_000)).toBe(true);
    expect(timeTicks(1_000_000, 61_000_000, 4)).toEqual(t);
  });
  it("compact abbreviates", () => {
    expect(compact(0)).toBe("0");
    expect(compact(1234)).toBe("1.23K");
    expect(compact(12_500)).toBe("12.5K");
    expect(compact(3_000_000)).toBe("3M");
    expect(compact(42)).toBe("42");
  });
  it("lineRuns break on nulls and wide gaps, never bridge", () => {
    const runs = lineRuns([0, 1, 2, 3, 10, 11], [1, 2, null, 4, 5, 6], 3, (x, y) => ({ x, y }));
    expect(runs.map((r) => r.map((p) => p.x))).toEqual([[0, 1], [3], [10, 11]]);
  });
  it("nearestIndex snaps to the closest sample", () => {
    expect(nearestIndex([], 3)).toBe(-1);
    expect(nearestIndex([0, 10, 20], 4)).toBe(0);
    expect(nearestIndex([0, 10, 20], 6)).toBe(1);
    expect(nearestIndex([0, 10, 20], 99)).toBe(2);
  });
  it("log scale maps decades evenly and clamps zero", () => {
    const y = makeYScale("log", 1, 100, 0, 100);
    expect(y(1)).toBeCloseTo(100);
    expect(y(10)).toBeCloseTo(50);
    expect(y(100)).toBeCloseTo(0);
    expect(y(0)).toBe(100);
  });
});
