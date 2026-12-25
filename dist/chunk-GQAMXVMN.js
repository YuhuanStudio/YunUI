"use client";
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';

// src/content/sanitize-markdown.ts
var schema = {
  ...defaultSchema,
  clobberPrefix: "user-content-",
  tagNames: [...defaultSchema.tagNames ?? [], "mark", "abbr"],
  strip: [...defaultSchema.strip ?? [], "style", "iframe", "object", "embed", "svg", "math", "template", "form"],
  attributes: {
    ...defaultSchema.attributes,
    "*": /* @__PURE__ */ (defaultSchema.attributes?.["*"] ?? []).filter((attribute) => attribute !== "tabIndex" && attribute !== "accessKey"),
    code: [[
      "className",
      /^language-[\w+-]+$/,
      "math-inline",
      "math-display",
      "showLineNumbers",
      /^\{[\d,-]+\}$/,
      /^filename-[A-Za-z0-9._~%\-]{1,1152}$/
    ]]
  }
};
function visit(node, callback) {
  callback(node);
  if ("children" in node) for (const child of node.children) visit(child, callback);
}
function rehypeSanitizeMarkdown() {
  const sanitize = rehypeSanitize(schema);
  return (tree) => {
    const ids = /* @__PURE__ */ new Set();
    visit(tree, (node) => {
      if (node.type === "element") {
        for (const key of ["id", "name"]) {
          const value = node.properties[key];
          if (typeof value === "string") ids.add(value);
        }
      }
    });
    const clean = sanitize(tree);
    const cleanIds = /* @__PURE__ */ new Set();
    visit(clean, (node) => {
      if (node.type !== "element") return;
      for (const key of ["id", "name"]) {
        const value = node.properties[key];
        if (typeof value === "string") cleanIds.add(value);
      }
    });
    visit(clean, (node) => {
      if (node.type !== "element") return;
      const href = node.properties.href;
      if (typeof href !== "string" || !href.startsWith("#")) return;
      let target;
      try {
        target = decodeURIComponent(href.slice(1));
      } catch {
        return;
      }
      const prefixed = `${schema.clobberPrefix}${target}`;
      if (ids.has(target) && cleanIds.has(prefixed)) node.properties.href = `#${encodeURIComponent(prefixed)}`;
    });
    return clean;
  };
}

export { rehypeSanitizeMarkdown };
//# sourceMappingURL=chunk-GQAMXVMN.js.map
//# sourceMappingURL=chunk-GQAMXVMN.js.map