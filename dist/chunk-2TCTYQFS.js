"use client";
// src/lib/audio-level.ts
var elements = /* @__PURE__ */ new WeakMap();
function analyse(context) {
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  return analyser;
}
function audioLevel(source) {
  if (typeof AudioContext === "undefined") return { read: () => 0, stop: () => {
  } };
  let analyser;
  let stop = () => {
  };
  if ("fftSize" in source) analyser = source;
  else if ("getTracks" in source) {
    const context2 = new AudioContext();
    analyser = analyse(context2);
    context2.createMediaStreamSource(source).connect(analyser);
    stop = () => void context2.close();
  } else {
    const kept = elements.get(source);
    if (kept) analyser = kept;
    else {
      const context2 = new AudioContext();
      analyser = analyse(context2);
      context2.createMediaElementSource(source).connect(analyser);
      analyser.connect(context2.destination);
      elements.set(source, analyser);
    }
  }
  const context = analyser.context;
  const samples = new Uint8Array(analyser.fftSize);
  return {
    read: () => {
      if (context.state === "suspended") void context.resume();
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
      return Math.min(1, Math.max(0, Math.sqrt(Math.sqrt(sum / samples.length)) * 1.4 - 0.1));
    },
    stop
  };
}

export { audioLevel };
//# sourceMappingURL=chunk-2TCTYQFS.js.map
//# sourceMappingURL=chunk-2TCTYQFS.js.map