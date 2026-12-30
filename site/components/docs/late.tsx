"use client";

import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode, type RefObject } from "react";

/**
 * The server draws a demo before its file has come, and a press on it would then be lost. Until the demo answers it is
 * `inert`: the press waits for nothing, the focus passes by, and a screen reader is not offered dead buttons.
 */
function Answering({ children }: { children: ReactNode }) {
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  return <div className="contents" inert={!live} data-late={live ? undefined : "waiting"}>{children}</div>;
}

/** What the server drew, for the moment React takes it away. */
function Kept({ html }: { html: RefObject<string> }) {
  return html.current ? <div className="contents" inert data-late="waiting" dangerouslySetInnerHTML={{ __html: html.current }} /> : null;
}

/**
 * A demo that comes as a file of its own, when a page shows it. The server still draws it. Each has a boundary of its
 * own, so the page around it is live without waiting for the file. `next/dynamic` has none unless it is given a loading
 * view: a press made while the file was on its way was lost, and the files it named to fetch early did not all exist.
 *
 * When something around a boundary changes before its file is there (the frame of the docs learns how wide the window
 * is), React gives up the server's drawing and shows the fallback: that is the same drawing, so nothing blinks.
 */
export function late<P extends object>(load: () => Promise<ComponentType<P>>) {
  const Part = lazy(() => load().then((part) => ({ default: part as ComponentType<object> })));
  return function Late(props: P) {
    const box = useRef<HTMLDivElement>(null);
    const drawn = useRef("");
    useLayoutEffect(() => { drawn.current = box.current!.querySelector(":scope > [data-late]")?.innerHTML ?? ""; }, []);
    return <div ref={box} className="contents"><Suspense fallback={<Kept html={drawn} />}><Answering><Part {...props} /></Answering></Suspense></div>;
  };
}
