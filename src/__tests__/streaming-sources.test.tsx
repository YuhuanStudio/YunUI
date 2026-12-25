import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StreamingText, siteName } from "../chat/chat-streaming-text";

describe("StreamingText sources", () => {
  const domains = [
    { id: "1", name: "链式法则 - 维基百科", domain: "zh.wikipedia.org" },
    { id: "2", name: "偏导数", domain: "en.wikipedia.org" },
    { id: "3", name: "拉格朗日乘数", domain: "khanacademy.org" },
    { id: "4", name: "稱伴", domain: "example.com" },
    { id: "5", name: "魅", domain: "math.stackexchange.com" },
  ];

  it("closed, shows one globe without favicons: letters are kept for the opened list", () => {
    render(<StreamingText content={[{ text: "答案" }]} state="complete" sources={domains} />);
    const toggle = screen.getByRole("button", { name: "5 sources" });
    const tiles = toggle.querySelectorAll("span[aria-hidden]");
    expect(tiles.length).toBe(1);
    expect(tiles[0].textContent).toBe("");
    expect(tiles[0].querySelector("svg.lucide-globe")).not.toBeNull();
    expect(tiles[0].className).toMatch(/rounded-sm/);
  });

  it("stacks at most three favicons, one per site", () => {
    const sources = [...domains, ...domains.map((source) => ({ ...source, id: `again-${source.id}` }))].map((source) => ({ ...source, image: `https://${source.domain}/favicon.ico` }));
    render(<StreamingText content={[{ text: "答案" }]} state="complete" sources={sources} />);
    expect(screen.getByRole("button", { name: "10 sources" }).querySelectorAll("img").length).toBe(3);
  });

  it("names the site, not the host's first label", () => {
    expect(siteName("zh.wikipedia.org")).toBe("wikipedia");
    expect(siteName("www.example.com")).toBe("example");
    expect(siteName("m.youtube.com")).toBe("youtube");
    expect(siteName("www.ntu.edu.tw")).toBe("ntu");
    expect(siteName("news.bbc.co.uk")).toBe("bbc");
    expect(siteName("https://en.m.wikipedia.org/wiki/X")).toBe("wikipedia");
    expect(siteName("127.0.0.1")).toBe("");
    expect(siteName("127.0.0.1:3000")).toBe("");
    expect(siteName("localhost")).toBe("");
  });

  it("puts a globe in the tile for an address with no site name", () => {
    render(<StreamingText content={[{ text: "答案" }]} state="complete" sources={[{ id: "1", name: "本機頁面", domain: "127.0.0.1" }]} />);
    const tile = screen.getByRole("button", { name: "1 source" }).querySelector("span[aria-hidden]")!;
    expect(tile.textContent).toBe("");
    expect(tile.querySelector("svg")).not.toBeNull();
  });
});
