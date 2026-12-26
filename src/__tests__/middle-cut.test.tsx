import { describe, expect, it } from "vitest";
import { middleCut } from "../primitives/middle-cut";

const within = (n: number) => (words: string) => words.length <= n;

describe("middleCut", () => {
    it("keeps both ends and uses all the room", () => {
        expect(middleCut("huge-photo-from-the-camera.png", 10, within(21))).toBe("huge-photo…camera.png");
        expect(middleCut("short.txt", 4, within(20))).toBe("short.txt");
    });
    it("gives up some of the end only when nothing else is left to give", () => {
        expect(middleCut("abcdefghij.png", 10, within(6))).toBe("a….png");
    });
});
