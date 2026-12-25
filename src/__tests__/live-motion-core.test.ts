import assert from "./assert-shim";
import { test } from "vitest";
import { Ticker, type Clock } from "../live/ticker";
import { BarModel } from "../live/bar-core";

/** A clock the test advances by hand: frames run only when `advance` says so. */
class FakeClock implements Clock {
  t = 0;
  private next = 1;
  private pending = new Map<number, (t: number) => void>();
  now = () => this.t;
  request = (cb: (t: number) => void) => {
    const id = this.next++;
    this.pending.set(id, cb);
    return id;
  };
  cancel = (id: number) => void this.pending.delete(id);
  get queued() {
    return this.pending.size;
  }
  advance(ms: number) {
    this.t += ms;
    const run = [...this.pending.values()];
    this.pending.clear();
    for (const cb of run) cb(this.t);
  }
}

test("ticker: one loop for all subscribers, asleep when none", () => {
  const clock = new FakeClock();
  const tk = new Ticker(clock);
  const a: number[] = [];
  const b: number[] = [];
  const offA = tk.subscribe((t) => a.push(t));
  tk.subscribe((t) => b.push(t));
  assert.equal(clock.queued, 1);
  clock.advance(16);
  clock.advance(16);
  assert.deepEqual(a, [16, 32]);
  assert.deepEqual(b, [16, 32]);
  offA();
  clock.advance(16);
  assert.deepEqual(a, [16, 32]);
  assert.equal(b.length, 3);
});

test("ticker: the loop stops when the last subscriber leaves and restarts on the next", () => {
  const clock = new FakeClock();
  const tk = new Ticker(clock);
  const off = tk.subscribe(() => {});
  off();
  clock.advance(16);
  assert.equal(tk.running, false);
  assert.equal(clock.queued, 0);
  tk.subscribe(() => {});
  assert.equal(clock.queued, 1);
});

test("bar: eases toward the latest sample and never draws past it", () => {
  const bar = new BarModel(0, 0);
  bar.push(0.1, 250);
  const frames: number[] = [];
  for (let t = 250; t <= 2000; t += 16) frames.push(bar.frame(t));
  assert.ok(
    frames.every((v, i) => v <= 0.1 + 1e-12 && (i === 0 || v >= frames[i - 1])),
    "monotone and never above the sample",
  );
  assert.ok(Math.abs(frames.at(-1)! - 0.1) < 1e-3, "converges on the sample");
});

test("bar: a stalled request does not creep on (no extrapolation from the rate)", () => {
  const bar = new BarModel(0, 0);
  bar.push(0.2, 250);
  bar.push(0.4, 500); // a fast rate that would extrapolate past 0.4
  let v = 0;
  for (let t = 500; t <= 5000; t += 16) v = bar.frame(t);
  assert.ok(v <= 0.4 + 1e-12);
});

test("bar: a lower sample lowers it at once, never past 1", () => {
  const bar = new BarModel(0.5, 0);
  bar.push(0.7, 250);
  for (let t = 250; t <= 1000; t += 16) bar.frame(t);
  bar.push(0.65, 1000);
  assert.ok(bar.frame(1016) <= 0.65);
  const full = new BarModel(0.9, 0);
  full.push(0.99, 250);
  for (let t = 250; t <= 2000; t += 16) assert.ok(full.frame(t) <= 1);
});

test("bar: reset (a new request) lowers it at once and forgets the rate", () => {
  const bar = new BarModel(0.9, 0);
  bar.push(1, 250);
  bar.frame(300);
  bar.reset(0, 400);
  assert.equal(bar.frame(401), 0);
  assert.equal(bar.frame(900), 0, "no leftover rate");
});

import { sparkGeometry, slide } from "../live/spark-core";

test("spark: x is wall-clock distance from the newest point; the newest segment is apart", () => {
  const pts = [0, 1000, 2000, 3000].map((t, i) => ({
    t: 10_000 + t,
    v: [1, 3, 2, 4][i],
  }));
  const g = sparkGeometry(pts, 60_000, 600, 40)!;
  assert.equal(g.pxPerMs, 0.01);
  assert.ok(
    g.line.startsWith("M-30,"),
    "oldest point 3 s before the newest is 30 units left",
  );
  assert.ok(
    g.tail.endsWith("L0," + g.tail.split("L0,")[1]),
    "tail ends at x = 0 (the newest point)",
  );
  assert.ok(!g.line.includes("L0,"), "the line stops one sample short");
  assert.equal(g.max, 4);
});

test("spark: points older than the window drop, fewer than two draw nothing, values scale to max", () => {
  const pts = [0, 30_000, 70_000, 71_000].map((t, i) => ({ t, v: i + 1 }));
  const g = sparkGeometry(pts, 60_000, 600, 40)!;
  assert.ok(!g.line.includes("-710"), "the point 71 s old is gone");
  assert.equal(sparkGeometry(pts.slice(0, 1), 60_000, 600, 40), null);
  const flat = sparkGeometry(
    [
      { t: 0, v: 0 },
      { t: 1000, v: 0 },
      { t: 2000, v: 0 },
    ],
    60_000,
    100,
    20,
  )!;
  assert.equal(
    flat.max,
    1,
    "an all-zero series still scales against a floor of 1",
  );
});

test("spark: the slide is linear in time and never goes right", () => {
  assert.equal(slide(0, 0.01), -0);
  assert.equal(slide(1000, 0.01), -10);
  assert.equal(slide(-50, 0.01), -0);
});
