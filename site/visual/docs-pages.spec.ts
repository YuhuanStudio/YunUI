import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";

/**
 * Every doc page, in every locale, renders to its end. MDX pages are Server Components, so a
 * function prop on a client component, or a component the page forgot to import, breaks a page
 * at request time while `next build` stays green: either a 500, or a 200 whose content stops
 * part way. Both show here as missing preview cards.
 */
const root = join(process.cwd(), "content/docs");
const locales = { en: "", "zh-CN": ".zh-CN", "zh-TW": ".zh-TW" } as const;
const slugs = readdirSync(root, { recursive: true })
  .map(String)
  .filter((file) => /^[^.]+\.mdx$/.test(file))
  .map((file) => file.slice(0, -".mdx".length));

for (const [locale, suffix] of Object.entries(locales)) {
  test(`every doc page renders in ${locale}`, async ({ request }) => {
    test.setTimeout(300_000);
    const broken: string[] = [];
    for (const slug of slugs) {
      const source = readFileSync(join(root, `${slug}${suffix}.mdx`), "utf8").replace(/^```[\s\S]*?^```/gm, "");
      const wanted = source.match(/^\s*<ComponentPreview/gm)?.length ?? 0;
      const response = await request.get(`/docs/${slug.replace(/(^|\/)index$/, "")}`, { headers: { Cookie: `NEXT_LOCALE=${locale}` } });
      const drawn = (await response.text()).match(/<[a-z]+ [^>]*data-docs-preview=/g)?.length ?? 0;
      if (response.status() !== 200 || drawn !== wanted) broken.push(`${slug}: ${response.status()}, ${drawn} of ${wanted} previews`);
    }
    expect(broken).toEqual([]);
  });
}
