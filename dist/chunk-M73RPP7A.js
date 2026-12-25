"use client";
import { onScreen } from './chunk-OCJQC4E6.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useEffect, useCallback } from 'react';
import { jsx } from 'react/jsx-runtime';

function Marquee({
  className,
  reverse,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  ...props
}) {
  const el = useRef(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => el.current ? onScreen(el.current, setVisible) : void 0, []);
  const forwarded = props.ref;
  const setRef = useCallback(
    (node) => {
      el.current = node;
      if (typeof forwarded === "function") forwarded(node);
      else if (forwarded) forwarded.current = node;
    },
    [forwarded]
  );
  return /* @__PURE__ */ jsx(
    "div",
    {
      ...props,
      ref: setRef,
      className: cn(
        "group flex overflow-hidden p-2 [--duration:40s] [--gap:1rem] gap-(--gap)",
        {
          "flex-row": !vertical,
          "flex-col": vertical
        },
        className
      ),
      children: Array(repeat).fill(0).map((_, i) => /* @__PURE__ */ jsx(
        "div",
        {
          "aria-hidden": i > 0 || void 0,
          inert: i > 0,
          style: visible ? void 0 : { animationPlayState: "paused" },
          className: cn("flex shrink-0 justify-around gap-(--gap) motion-reduce:animate-none", {
            "animate-marquee flex-row": !vertical,
            "animate-marquee-vertical flex-col": vertical,
            "group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]": pauseOnHover,
            "[animation-direction:reverse]": reverse
          }),
          children
        },
        i
      ))
    }
  );
}

export { Marquee };
//# sourceMappingURL=chunk-M73RPP7A.js.map
//# sourceMappingURL=chunk-M73RPP7A.js.map