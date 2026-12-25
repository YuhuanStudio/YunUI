"use client";
import { memo, isValidElement, useRef } from 'react';
import { jsx } from 'react/jsx-runtime';

// src/lib/unchanged.tsx
var plain = (value) => Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null;
function copyData(value) {
  if (Array.isArray(value)) return value.map(copyData);
  if (typeof value !== "object" || value === null || isValidElement(value) || !plain(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([key, field]) => [key, copyData(field)]));
}
function sameData(kept, now) {
  if (Array.isArray(kept)) return Array.isArray(now) && kept.length === now.length && kept.every((item, i) => sameData(item, now[i]));
  if (typeof kept !== "object" || kept === null || isValidElement(kept) || !plain(kept)) return Object.is(kept, now);
  if (typeof now !== "object" || now === null) return false;
  const keys = Object.keys(kept);
  return keys.length === Object.keys(now).length && keys.every((key) => sameData(kept[key], now[key]));
}
function sameNode(a, b) {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameNode(item, b[i]));
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (isValidElement(a)) return isValidElement(b) && a.type === b.type && a.key === b.key && sameNode({ ...a.props }, { ...b.props });
  if (!plain(a) || !plain(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => key in b && sameNode(a[key], b[key]));
}
function useSteady(node) {
  const last = useRef(node);
  if (!sameNode(last.current, node)) last.current = node;
  return last.current;
}
var Kept = /* @__PURE__ */ memo(function Kept2({ render }) {
  return render();
}, (before, after) => before.version === after.version);
function Unchanged({ data, render }) {
  const seen = useRef(null);
  if (!seen.current || !sameData(seen.current.data, data)) seen.current = { data: copyData(data), version: (seen.current?.version ?? 0) + 1 };
  return /* @__PURE__ */ jsx(Kept, { version: seen.current.version, render });
}

export { Unchanged, sameNode, useSteady };
//# sourceMappingURL=chunk-63FW45B6.js.map
//# sourceMappingURL=chunk-63FW45B6.js.map