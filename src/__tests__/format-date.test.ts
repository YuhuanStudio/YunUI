import { afterEach, describe, expect, it } from "vitest";
import { formatDate, formatLongDate, formatShortDate } from "../lib/format-date";

const { env } = process as unknown as { env: Record<string, string | undefined> };
const zone = env.TZ;
afterEach(() => { if (zone === undefined) delete env.TZ; else env.TZ = zone; });

describe("a date without a time is a day", () => {
    it.each(["America/Los_Angeles", "UTC", "Asia/Taipei", "Pacific/Kiritimati"])("is the same day read in %s", (tz) => {
        env.TZ = tz;
        expect([formatDate("2026-01-15"), formatShortDate("2026-01-15"), formatLongDate("2026-01-15")]).toEqual(["Jan 15, 2026", "Jan 15", "January 15, 2026"]);
    });

    it("a moment is still told in the reader's zone", () => {
        env.TZ = "America/Los_Angeles";
        expect(formatDate("2026-01-15T02:00:00Z")).toBe("Jan 14, 2026");
    });
});
