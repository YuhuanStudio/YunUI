import * as demos from "@/components/docs/late-demos";
import type { MDXComponents } from "mdx/types";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { ComponentPreview } from "@/components/docs/component-preview";
import { PropsTable } from "@/components/docs/props-table";
import { MdxPre } from "@/components/docs/mdx-code";

/**
 * Global MDX component map for @next/mdx (App Router reads this file by
 * convention). Merges fumadocs' styled defaults (headings, code, tables,
 * callouts, cards) with the YunUI doc components so every .mdx page can use
 * <ComponentPreview>, <PropsTable> and every demo of components/docs without
 * importing them. A demo's file is loaded by the pages that show it.
 */
export function useMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    pre: MdxPre,
    ComponentPreview,
    PropsTable,
    ...(demos as unknown as MDXComponents),
    ...components,
  };
}

export const getMDXComponents = useMDXComponents;
