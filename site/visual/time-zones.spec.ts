import { expect, test } from "./test";
import { openShowcase } from "./showcase";

// The server counts its own days. Words that differ for a reader elsewhere make React throw the page away and draw it
// again, which no run on one machine shows: server and browser share a zone there. One of these two always differs.
for (const timezoneId of ["Pacific/Honolulu", "Pacific/Kiritimati"]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });
    for (const path of ["/", "/showcase", "/docs/chat/conversation-list", "/docs/patterns/blog-card", "/docs/patterns/blog-post-header", "/docs/patterns/archive-calendar", "/docs/patterns/media-gallery", "/docs/components/date-picker", "/docs/components/relative-time", "/changelog"]) {
      test(`${path} is not redrawn`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message.slice(0, 160)));
        await (path === "/showcase" ? openShowcase(page) : page.goto(path, { waitUntil: "load" }));
        await page.waitForTimeout(800);
        expect(errors).toEqual([]);
      });
    }
  });
}
