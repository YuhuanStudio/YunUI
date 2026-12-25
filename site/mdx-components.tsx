import * as lazy from "@/components/docs/lazy/registry";
import type { MDXComponents } from "mdx/types";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { ComponentPreview } from "@/components/docs/component-preview";
import { PropsTable } from "@/components/docs/props-table";
import { MdxPre } from "@/components/docs/mdx-code";

/**
 * Global MDX component map for @next/mdx (App Router reads this file by
 * convention). Merges fumadocs' styled defaults (headings, code, tables,
 * callouts, cards) with the YunUI doc components so every .mdx page can use
 * <ComponentPreview>, <PropsTable> and the client demo wrappers without
 * importing them.
 */
export function useMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    pre: MdxPre,
    ComponentPreview,
    PropsTable,
    // Every demo, loaded by the page that draws it (scripts/gen-lazy.mjs keeps the list).
    ...(lazy as MDXComponents),
    ...components,
  };
}

export const getMDXComponents = useMDXComponents;
