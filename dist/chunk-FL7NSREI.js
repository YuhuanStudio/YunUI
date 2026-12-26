"use client";
import { Badge } from './chunk-4ZX2OXC5.js';
import { useIsomorphicLayoutEffect } from './chunk-BOTAN3QO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var GAP = 4;
var outline = (tag) => /* @__PURE__ */ jsx(Badge, { variant: "outline", children: tag });
var more = (count, tags) => `${count} more: ${tags.join(", ")}`;
function fittingTags(widths, room, countWidth) {
  let used = 0;
  for (let i = 0; i < widths.length; i += 1) {
    const next = used + (i ? GAP : 0) + widths[i];
    const after = i < widths.length - 1 ? GAP + countWidth : 0;
    if (next + after > room && i) return i;
    used = next;
  }
  return widths.length;
}
function TagList({ tags, renderTag = outline, moreLabel = more, className, title, ...props }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(tags.length);
  const signature = tags.join("");
  const measure = useRef(() => {
  });
  measure.current = () => {
    const el = ref.current;
    if (!el || !el.clientWidth) return;
    const items = Array.from(el.querySelectorAll("[data-tag]"), (tag) => tag.scrollWidth);
    const count = el.querySelector("[data-count]")?.offsetWidth ?? 0;
    el.dataset.natural = String(Math.ceil(items.reduce((sum, width) => sum + width, 0) + GAP * Math.max(0, items.length - 1)));
    setShown(fittingTags(items, el.clientWidth, count));
  };
  useIsomorphicLayoutEffect(() => measure.current(), [signature]);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let width = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      measure.current();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const hidden = tags.slice(shown);
  return /* @__PURE__ */ jsxs("div", { ref, "data-yunui": "tag-list", title: title ?? (hidden.length ? tags.join(", ") : void 0), className: cn("relative flex min-w-0 items-center gap-1 overflow-hidden", className), ...props, children: [
    tags.map((tag, i) => (
      // one that does not fit stays in the box, unseen and out of the line, so that it can be measured again
      /* @__PURE__ */ jsx("span", { "data-tag": true, "aria-hidden": i >= shown || void 0, className: cn("inline-flex shrink-0", i >= shown && "invisible absolute left-0 top-0", shown === 1 && i === 0 && hidden.length > 0 && "min-w-0 shrink overflow-hidden"), children: renderTag(tag) }, `${tag}-${i}`)
    )),
    /* @__PURE__ */ jsxs("span", { "data-count": true, "aria-hidden": "true", className: cn("shrink-0 text-2xs font-medium tabular-nums text-muted-foreground", !hidden.length && "invisible absolute left-0 top-0"), children: [
      "+",
      hidden.length || tags.length
    ] }),
    hidden.length > 0 && /* @__PURE__ */ jsx("span", { className: "sr-only", children: moreLabel(hidden.length, hidden) })
  ] });
}

export { TagList, fittingTags };
//# sourceMappingURL=chunk-FL7NSREI.js.map
//# sourceMappingURL=chunk-FL7NSREI.js.map