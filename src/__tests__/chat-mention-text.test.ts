import { describe, expect, it } from "vitest";
import { mentionInner, type ChatMention } from "../chat/mention-inner";
import { applyMentionChange, insertMention, sameMentions, snapOutside, snapSelection, toInnerOffset, toValueOffset } from "../chat/mention-text";

const m = (label: string, at: number): ChatMention => ({ id: label.toLowerCase(), label, at });
const short = (list: readonly ChatMention[]) => list.map((x) => [x.label, x.at]);
/** An edit of the inner text as a browser makes it: [start, end) replaced, the caret after what was put in. */
function edit(value: string, mentions: ChatMention[], start: number, end: number, put = "") {
  const { text } = mentionInner(value, mentions);
  return applyMentionChange(value, mentions, text.slice(0, start) + put + text.slice(end), start + put.length);
}

describe("mentionInner", () => {
  it("puts @Label in at each place, keeping the order of the list at one place", () => {
    expect(mentionInner("ab", [m("X", 1), m("Y", 1)]).text).toBe("a@X@Yb");
    expect(mentionInner("ab", [m("Y", 1), m("X", 1)]).text).toBe("a@Y@Xb");
    expect(mentionInner("ab", [m("End", 2), m("Start", 0)]).text).toBe("@Startab@End");
    expect(mentionInner("", [m("A", 0)]).text).toBe("@A");
  });

  it("keeps places inside the value and outside a surrogate pair", () => {
    expect(mentionInner("ab", [m("X", 99), m("Y", -3)]).text).toBe("@Yab@X");
    const { text, spans } = mentionInner("a😀b", [m("X", 2)]);
    expect(text).toBe("a@X😀b");
    expect(spans[0]!.mention.at).toBe(1);
  });

  it("maps positions both ways", () => {
    const { spans } = mentionInner("hello", [m("A", 2)]); // he@Allo
    expect(toValueOffset(spans, 2)).toBe(2);
    expect(toValueOffset(spans, 3)).toBe(2);
    expect(toValueOffset(spans, 4)).toBe(2);
    expect(toValueOffset(spans, 7)).toBe(5);
    expect(toInnerOffset(spans, 1)).toBe(1);
    expect(toInnerOffset(spans, 2)).toBe(4);
    expect(toInnerOffset(spans, 2, "before")).toBe(2);
    expect(toInnerOffset(spans, 5)).toBe(7);
  });
});

describe("applyMentionChange", () => {
  it("shifts mentions behind typed text and leaves those before", () => {
    const next = edit("ab", [m("X", 1)], 0, 0, "zz");
    expect([next.value, short(next.mentions), next.text]).toEqual(["zzab", [["X", 3]], "zza@Xb"]);
    const after = edit("ab", [m("X", 1)], 3, 3, "q");
    expect([after.value, short(after.mentions)]).toEqual(["aqb", [["X", 1]]]);
  });

  it("types between two mentions of one place", () => {
    const next = edit("", [m("A", 0), m("B", 0)], 2, 2, "x");
    expect([next.value, short(next.mentions), next.text]).toEqual(["x", [["A", 0], ["B", 1]], "@Ax@B"]);
  });

  it("tells two equal mentions apart by the caret", () => {
    const twins = [{ id: "1", label: "A", at: 0 }, { id: "2", label: "A", at: 0 }];
    // backspace behind the second
    expect(applyMentionChange("", twins, "@A@", 3).mentions.map((x) => x.id)).toEqual(["1"]);
    // backspace behind the first
    expect(applyMentionChange("", twins, "@@A", 1).mentions.map((x) => x.id)).toEqual(["2"]);
    // delete in front of the first
    expect(applyMentionChange("", twins, "A@A", 0).mentions.map((x) => x.id)).toEqual(["2"]);
    // typing an @ in front
    const typed = applyMentionChange("", twins, "@@A@A", 1);
    expect([typed.value, typed.mentions.length, typed.text]).toEqual(["@", 2, "@@A@A"]);
  });

  it("takes a mention whole when a character of it goes", () => {
    const back = edit("ab", [m("Image", 1)], 6, 7); // a@Imag|e| b
    expect([back.value, back.mentions, back.text, back.caret]).toEqual(["ab", [], "ab", 1]);
    const forward = edit("ab", [m("Image", 1)], 1, 2);
    expect([forward.value, forward.mentions, forward.caret]).toEqual(["ab", [], 1]);
  });

  it("takes every mention a replaced selection touches", () => {
    // ab@Xcd@Yef: from the middle of X to the middle of Y
    const next = edit("abcdef", [m("X", 2), m("Y", 4)], 3, 7, "-");
    expect([next.value, next.mentions, next.text, next.caret]).toEqual(["ab-ef", [], "ab-ef", 3]);
    const some = edit("abcdef", [m("X", 2), m("Y", 4)], 1, 5);
    expect([some.value, short(some.mentions)]).toEqual(["ad" + "ef", [["Y", 2]]]);
  });

  it("works next to newlines and emoji, at the start and at the end", () => {
    const start = edit("\nx", [m("A", 0)], 2, 2, "😀");
    expect([start.value, short(start.mentions), start.text]).toEqual(["😀\nx", [["A", 0]], "@A😀\nx"]);
    const end = edit("一\n", [m("圖", 2)], 4, 4, "二");
    expect([end.value, short(end.mentions), end.text]).toEqual(["一\n二", [["圖", 2]], "一\n@圖二"]);
    const emoji = edit("😀😁", [m("A", 2)], 4, 6, "😂");
    expect([emoji.value, short(emoji.mentions)]).toEqual(["😀😂", [["A", 2]]]);
    const newline = edit("a\nb", [m("A", 1)], 3, 4);
    expect([newline.value, short(newline.mentions)]).toEqual(["ab", [["A", 1]]]);
  });

  it("takes a paste as text, even one that reads like a mention", () => {
    const next = edit("", [m("A", 0)], 2, 2, "@A and\nmore");
    expect([next.value, next.mentions.length]).toEqual(["@A and\nmore", 1]);
  });

  it("removes a mention without touching the value", () => {
    const next = edit("hi ", [m("A", 3)], 3, 5);
    expect([next.value, next.mentions]).toEqual(["hi ", []]);
  });

  it("says nothing changed for the same text, and follows a host's own value", () => {
    const list = [m("A", 9)];
    const same = applyMentionChange("abc", list, "abc@A", 5);
    expect([same.value, sameMentions(same.mentions, [m("A", 3)])]).toEqual(["abc", true]);
    // the host cleared the value: what is left of the mentions stands at the start
    expect(mentionInner("", list).text).toBe("@A");
  });

  it("works without a caret hint", () => {
    expect(applyMentionChange("ab", [m("X", 1)], "a@Xbc").value).toBe("abc");
  });
});

describe("insertMention", () => {
  it("replaces the typed query and keeps a space after", () => {
    const next = insertMention("hi @im", [], 3, 6, { id: "i", label: "Image" });
    expect([next.value, short(next.mentions), next.text, next.caret]).toEqual(["hi  ", [["Image", 3]], "hi @Image ", 10]);
  });

  it("goes over a space that is there already", () => {
    const next = insertMention("@im rest", [], 0, 3, { id: "i", label: "Image" });
    expect([next.value, next.text, next.caret]).toEqual([" rest", "@Image rest", 7]);
  });

  it("stands after the one before it and ahead of the one after", () => {
    // @A|@B
    const next = insertMention("", [m("A", 0), m("B", 0)], 2, 2, { id: "c", label: "C" });
    expect([next.value, short(next.mentions), next.text]).toEqual([" ", [["A", 0], ["C", 0], ["B", 1]], "@A@C @B"]);
  });

  it("adds a space before one that was not typed", () => {
    const next = insertMention("see", [], 3, 3, { id: "i", label: "Image" }, true);
    expect([next.value, next.text]).toEqual(["see  ", "see @Image "]);
  });
});

describe("snapping", () => {
  const { spans } = mentionInner("ab", [m("Long", 1)]); // a@Longb, span 1..6
  it("moves a caret on the way it was heading, else to the nearer side", () => {
    expect(snapOutside(spans, 2, 1)).toBe(6);
    expect(snapOutside(spans, 5, 6)).toBe(1);
    expect(snapOutside(spans, 2)).toBe(1);
    expect(snapOutside(spans, 5)).toBe(6);
    expect(snapOutside(spans, 6)).toBe(6);
  });
  it("widens a pointer selection to whole mentions and follows the keys", () => {
    expect(snapSelection(spans, 3, 7, { start: 0, end: 0 }, true)).toEqual({ start: 1, end: 7 });
    expect(snapSelection(spans, 0, 3, { start: 0, end: 0 }, true)).toEqual({ start: 0, end: 6 });
    // Shift+Left from the end of the mention
    expect(snapSelection(spans, 0, 5, { start: 0, end: 6 }, false)).toEqual({ start: 0, end: 1 });
  });
});
