"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Draws what is in it once it is about to be seen, in room held for it: the first look at a page does not pay for its foot. */
export function Near({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return setNear(true);
    const watch = new IntersectionObserver(([entry]) => { if (entry!.isIntersecting) { setNear(true); watch.disconnect(); } }, { rootMargin: "600px" });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  return <div ref={box} className={className}>{near && children}</div>;
}
