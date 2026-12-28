"use client";
// src/content/rehype-chunk-fade.ts
var CHUNK_TAG = "yunui-chunk";
function rehypeChunkFade(state) {
  return () => (tree) => {
    let count = 0;
    const from = state.prev < 0 ? Number.POSITIVE_INFINITY : state.prev;
    const cls = state.flip ? "yunui-chunk-a" : "yunui-chunk-b";
    const walk = (node) => {
      if (!node.children) return;
      if (node.type === "element" && (node.tagName === "pre" || node.tagName === "code")) return;
      const next = [];
      for (const child of node.children) {
        if (child.type === "text" && typeof child.value === "string") {
          const start = count;
          count += child.value.length;
          if (count <= from) {
            next.push(child);
          } else {
            const cut = Math.max(0, from - start);
            if (cut > 0) next.push({ type: "text", value: child.value.slice(0, cut) });
            next.push({
              type: "element",
              tagName: CHUNK_TAG,
              properties: { className: [cls], dataAt: start + cut },
              children: [{ type: "text", value: child.value.slice(cut) }]
            });
          }
        } else {
          walk(child);
          next.push(child);
        }
      }
      node.children = next;
    };
    walk(tree);
    state.total = count;
  };
}

export { CHUNK_TAG, rehypeChunkFade };
//# sourceMappingURL=chunk-PFVAFZ2F.js.map
//# sourceMappingURL=chunk-PFVAFZ2F.js.map