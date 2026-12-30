/**
 * A mention inside a text: `at` is a position in the text, which never contains the mention itself. Several at one
 * position keep the order of the list.
 */
export interface ChatMention {
  id: string;
  label: string;
  icon?: import("react").ReactNode;
  at: number;
}

/** Where a mention's `@Label` stands in the inner text. */
export interface MentionSpan {
  start: number;
  end: number;
  mention: ChatMention;
}

/**
 * The inner text: `value` with `@Label` put in at each mention. A position outside the value is brought back to it,
 * and one between the two halves of a character (an emoji) moves before it.
 */
export function mentionInner(value: string, mentions: readonly ChatMention[]) {
  const spans: MentionSpan[] = [];
  let text = "";
  let done = 0;
  // a stable sort: mentions of one position stay in the order of the list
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
