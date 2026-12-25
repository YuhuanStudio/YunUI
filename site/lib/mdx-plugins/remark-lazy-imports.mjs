/**
 * remark-lazy-imports — `import { Banner } from "yunui/patterns"` in an MDX page becomes an import of the lazy
 * registry (scripts/gen-lazy.mjs), so the page loads that component only where it draws it. Functions and
 * constants keep their own import. The `code` tabs are cut from the source text and keep the real import.
 */
const LAZY = "@/components/docs/lazy/registry";

export function registryName(from, name) {
  const match = /^(?:@yuhuanowo\/)?yunui(?:\/([\w-]+))?$/.exec(from);
  if (!match || !/^[A-Z][A-Za-z0-9]*[a-z]/.test(name)) return null;
  return `${(match[1] ?? "core").replace(/-/g, "_")}_${name}`;
}

export default function remarkLazyImports() {
  return (tree) => {
    for (const node of tree.children ?? []) {
      if (node.type !== "mdxjsEsm" || !node.data?.estree) continue;
      const body = [];
      for (const statement of node.data.estree.body) {
        if (statement.type !== "ImportDeclaration") { body.push(statement); continue; }
        const lazy = [], kept = [];
        for (const specifier of statement.specifiers) {
          const key = specifier.type === "ImportSpecifier" ? registryName(statement.source.value, specifier.imported.name) : null;
          if (key) lazy.push({ ...specifier, imported: { type: "Identifier", name: key } });
          else kept.push(specifier);
        }
        if (!lazy.length) { body.push(statement); continue; }
        body.push({ ...statement, specifiers: lazy, source: { type: "Literal", value: LAZY, raw: JSON.stringify(LAZY) } });
        if (kept.length) body.push({ ...statement, specifiers: kept });
      }
      node.data.estree.body = body;
    }
  };
}
