"use client";
// src/lib/audio-peaks.ts
function peaksOf(samples, bars) {
  const count = Math.min(bars, samples.length);
  const out = new Array(count);
  let top = 0;
  for (let i = 0; i < count; i += 1) {
    const from = Math.floor(i * samples.length / count);
    const to = Math.floor((i + 1) * samples.length / count);
    let peak = 0;
    const step = Math.max(1, Math.floor((to - from) / 500));
    for (let at = from; at < to; at += step) peak = Math.max(peak, Math.abs(samples[at]));
    out[i] = peak;
    top = Math.max(top, peak);
  }
  return top ? out.map((peak) => peak / top) : out;
}
async function audioPeaks(source, bars = 200) {
  let data;
  if (typeof source === "string") {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    data = await response.arrayBuffer();
  } else data = source instanceof ArrayBuffer ? source.slice(0) : await source.arrayBuffer();
  const decoded = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(data);
  return peaksOf(decoded.getChannelData(0), bars);
}

export { audioPeaks, peaksOf };
//# sourceMappingURL=chunk-ORGEQDKF.js.map
//# sourceMappingURL=chunk-ORGEQDKF.js.map