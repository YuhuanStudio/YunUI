"use client";

import * as React from "react";
import { Suspense, use, useMemo } from "react";
import type { KatexOptions } from "katex";
import { loadMath } from "./math-engine";

/*
 * One formula. Until KaTeX has arrived its source stands where it will be. A server waits for it, so server HTML
 * holds the formula, and hydration keeps that HTML until the module is here.
 */
function Typeset({ tex, options }: { tex: string; options: KatexOptions }) {
  const katex = use(loadMath());
  const html = useMemo(() => katex && { __html: katex.renderToString(tex, { throwOnError: false, ...options }) }, [katex, tex, options]);
  return html ? <span className="contents" dangerouslySetInnerHTML={html} /> : <Source tex={tex} />;
}

const Source = ({ tex }: { tex: string }) => <code className="font-mono text-[0.92em] [overflow-wrap:anywhere]">{tex}</code>;

export function Formula({ tex, options }: { tex: string; options: KatexOptions }) {
  return (
    <Suspense fallback={<Source tex={tex} />}>
      <Typeset tex={tex} options={options} />
    </Suspense>
  );
}
