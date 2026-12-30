import { test as base } from "@playwright/test";

export * from "@playwright/test";

/**
 * A docs page is there once its demos answer. Each comes as a file of its own (components/docs/late.tsx); before that
 * it is the server's drawing, which knows no widths and takes no press, and what is read from it differs by the run.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      // a page that never runs its scripts is a test's own doing: it goes on after this
      if (new URL(page.url()).pathname.startsWith("/docs")) await page.waitForFunction(() => !document.querySelector("[data-late]"), undefined, { timeout: 10_000 }).catch(() => {});
      return response;
    };
    await use(page);
  },
});
