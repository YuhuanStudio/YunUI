"use client";
import { SplitHandle } from './chunk-ULY7VOVU.js';
import { Segmented } from './chunk-XPWWRW6N.js';
import { useClientWidth } from './chunk-5NWAOVJR.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var HANDLE = 12;
function SplitPane(_) {
  return null;
}
function SplitPanes({ children, orientation = "horizontal", sizes, defaultSizes, onSizesChange, stackBelow = 560, active, defaultActive, onActiveChange, labels, className, ...props }) {
  const panes = React.Children.toArray(children).filter(React.isValidElement);
  const all = panes.map((pane) => pane.props);
  const flexAt = (() => {
    const at = all.findIndex((p) => p.defaultSize === void 0);
    return at < 0 ? all.length - 1 : at;
  })();
  const across = orientation === "horizontal";
  const [own, setOwn] = React.useState(defaultSizes ?? {});
  const held = sizes ?? own;
  const [shown, setShown] = React.useState(defaultActive);
  const front = active ?? shown ?? all[0]?.id;
  const box = React.useRef(null);
  const width = useClientWidth(box);
  const [height, setHeight] = React.useState(0);
  useIsomorphicLayoutEffect(() => {
    const node = box.current;
    if (across || !node) return;
    const measure = () => setHeight(node.clientHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [across]);
  const total = across ? width : height;
  const oneAtATime = across && stackBelow > 0 && width > 0 && width < stackBelow;
  const nodes = React.useRef(/* @__PURE__ */ new Map());
  const asked = (pane, i) => {
    const size = held[pane.id] ?? pane.defaultSize ?? (i === flexAt ? void 0 : "50%");
    if (typeof size !== "string") return size;
    return total ? Math.round(parseFloat(size) / 100 * total) : void 0;
  };
  const least = (pane) => pane.min ?? 120;
  const room = total - HANDLE * (all.length - 1);
  const px = all.map((pane, i) => {
    if (i === flexAt) return void 0;
    const want = asked(pane, i);
    if (want === void 0 || want === 0 || !total) return want;
    const others = all.reduce((sum, other, k) => k === i || k === flexAt ? sum : sum + (asked(other, k) === 0 ? 0 : least(other)), 0);
    return Math.max(least(pane), Math.min(want, pane.max ?? Infinity, room - others - least(all[flexAt])));
  });
  const most = (i) => {
    if (!total) return all[i].max ?? 4e3;
    const others = px.reduce((sum, size, k) => k === i ? sum : sum + (size ?? 0), 0);
    return Math.max(least(all[i]), Math.min(all[i].max ?? Infinity, room - others - least(all[flexAt])) || least(all[i]));
  };
  const write = (id, size, glide = false) => {
    const node = nodes.current.get(id);
    if (!node) return;
    node.toggleAttribute("data-glide", glide);
    node.style.flexBasis = `${size}px`;
    node.toggleAttribute("data-shut", size === 0);
  };
  const commit = (id, size) => {
    write(id, size, held[id] !== size);
    const next = { ...held, [id]: size };
    setOwn(next);
    onSizesChange?.(next);
  };
  const reset = (id) => {
    nodes.current.get(id)?.toggleAttribute("data-glide", true);
    const next = { ...held };
    delete next[id];
    setOwn(next);
    onSizesChange?.(next);
  };
  const base = React.useId();
  const drawn = [];
  all.forEach((pane, i) => {
    if (i > 0 && !oneAtATime) {
      const at = i - 1 < flexAt ? i - 1 : i;
      const set = all[at];
      const want = px[at];
      drawn.push(
        /* @__PURE__ */ jsx(
          SplitHandle,
          {
            axis: across ? "x" : "y",
            label: labels?.resize?.(set.label) ?? `Resize ${set.label}`,
            value: want ?? 0,
            min: least(set),
            max: most(at),
            grow: at < i ? 1 : -1,
            rest: typeof set.defaultSize === "number" ? set.defaultSize : typeof set.defaultSize === "string" && total ? Math.round(parseFloat(set.defaultSize) / 100 * total) : void 0,
            collapsible: set.collapsible,
            controls: `${base}-${set.id}`,
            onLive: (size2) => write(set.id, size2),
            onCommit: (size2) => commit(set.id, size2),
            onReset: () => reset(set.id),
            style: across ? { width: HANDLE } : { height: HANDLE }
          },
          `handle-${pane.id}`
        )
      );
    }
    const size = px[i];
    const percent = size === void 0 && i !== flexAt && typeof pane.defaultSize === "string" ? pane.defaultSize : void 0;
    const shut = !oneAtATime && size === 0;
    drawn.push(
      /* @__PURE__ */ jsx(
        "div",
        {
          id: `${base}-${pane.id}`,
          ref: (node) => {
            if (node) nodes.current.set(pane.id, node);
            else nodes.current.delete(pane.id);
          },
          "data-yunui": "split-pane",
          "data-shut": shut ? "" : void 0,
          hidden: oneAtATime && front !== pane.id,
          className: cn("min-h-0 min-w-0 overflow-auto data-shut:invisible data-shut:overflow-hidden motion-safe:data-glide:transition-[flex-basis,visibility] motion-safe:data-glide:duration-(--dur-base) motion-safe:data-glide:ease-(--ease-standard)", pane.className),
          style: oneAtATime || i === flexAt ? { flex: "1 1 0" } : { flex: `0 1 ${percent ?? `${size ?? 0}px`}` },
          children: pane.children
        },
        pane.id
      )
    );
  });
  return /* @__PURE__ */ jsxs("div", { ref: box, "data-yunui": "split-panes", "data-orientation": orientation, className: cn("flex h-full min-h-0 w-full min-w-0 flex-col", className), ...props, children: [
    oneAtATime && /* @__PURE__ */ jsx(
      Segmented,
      {
        "aria-label": labels?.view ?? "Pane",
        value: front,
        onChange: (id) => {
          setShown(id);
          onActiveChange?.(id);
        },
        options: all.map((p) => ({ value: p.id, label: p.label })),
        fillOnPhone: true,
        className: "mb-2 shrink-0 self-center"
      }
    ),
    /* @__PURE__ */ jsx("div", { className: cn("flex min-h-0 min-w-0 flex-1", across ? "flex-row" : "flex-col"), children: drawn })
  ] });
}

export { SplitPane, SplitPanes };
//# sourceMappingURL=chunk-TINJ3ZDT.js.map
//# sourceMappingURL=chunk-TINJ3ZDT.js.map