"use client";
// src/chat/mention-inner.ts
function mentionInner(value, mentions) {
  const spans = [];
  let text = "";
  let done = 0;
  for (const mention of [...mentions].sort((a, b) => a.at - b.at)) {
    let at = Math.max(done, Math.min(mention.at, value.length));
    if (at > done && /[\udc00-\udfff]/.test(value.charAt(at)) && /[\ud800-\udbff]/.test(value.charAt(at - 1))) at -= 1;
    text += value.slice(done, at);
    done = at;
    const start = text.length;
    text += `@${mention.label}`;
    spans.push({ start, end: text.length, mention: mention.at === at ? mention : { ...mention, at } });
  }
  return { text: text + value.slice(done), spans };
}

export { mentionInner };
//# sourceMappingURL=chunk-P4IFR3WJ.js.map
//# sourceMappingURL=chunk-P4IFR3WJ.js.map