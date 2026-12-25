"use client";
// src/lib/on-demand.ts
function onDemand(fetchIt) {
  let pending;
  const load = () => {
    if (pending) return pending;
    const next = fetchIt().then(
      (value) => {
        next.status = "fulfilled";
        return next.value = value;
      },
      () => {
        setTimeout(() => pending = void 0, 1e4);
        return void 0;
      }
    );
    return pending = next;
  };
  if (typeof window === "undefined") void load();
  return load;
}

export { onDemand };
//# sourceMappingURL=chunk-ZKCJNDIN.js.map
//# sourceMappingURL=chunk-ZKCJNDIN.js.map