"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import { useScrollableTabStop } from "./hooks";

/** A `<pre>` that is a stop for Tab only while there is something in it to scroll to. Not exported from the package. */
export function ScrollPre(props: ComponentPropsWithoutRef<"pre">) {
  const ref = useRef<HTMLPreElement>(null);
  return <pre ref={ref} tabIndex={useScrollableTabStop(ref, "both")} {...props} />;
}
