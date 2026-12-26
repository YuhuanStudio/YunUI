"use client";
// src/lib/after-close.ts
function afterClose(answer, proceed, keep) {
  const settle = (value) => value === false ? keep() : proceed();
  if (answer && typeof answer.then === "function") answer.then(settle, keep);
  else settle(answer);
}

export { afterClose };
//# sourceMappingURL=chunk-KHOY5JZX.js.map
//# sourceMappingURL=chunk-KHOY5JZX.js.map