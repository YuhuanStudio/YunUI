"use client";
// src/lib/tag-entry.ts
var FREE_SPLIT = /[\s,;，；、]+/;
var LIST_SPLIT = /[\n\r\t,;，；、]+/;
function takeTags(text, { values, split, validate, max, full }) {
  const added = [];
  const refused = [];
  for (const part of split ? text.split(split) : [text]) {
    const value = part.trim();
    if (!value || values.includes(value) || added.includes(value)) continue;
    const reason = validate?.(value) || (max != null && values.length + added.length >= max ? full : "");
    if (!reason) added.push(value);
    else if (!refused.some((r) => r.value === value)) refused.push({ value, reason });
  }
  return { added, refused, rest: refused.map((r) => r.value).join(split && split.test(" ") ? " " : ", ") };
}

export { FREE_SPLIT, LIST_SPLIT, takeTags };
//# sourceMappingURL=chunk-HI6OCI2Q.js.map
//# sourceMappingURL=chunk-HI6OCI2Q.js.map