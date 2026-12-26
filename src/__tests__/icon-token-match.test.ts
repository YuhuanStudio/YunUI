import { describe, expect, it } from "vitest";
import { getDeveloperIconPath, getIconPath } from "../ai";
import { getModelIconPath, getProviderName } from "../ai/model";

// The partial-match fallback used to be a substring scan: "inkling2mini" contains "ling" and got Ling's logo. A key now matches only as a
// whole token or the start of a token of the id.
describe("icon lookup matches whole tokens, never the middle of one", () => {
  it("Inkling is not Ling", () => {
    expect(getDeveloperIconPath("Inkling-2-Mini")).toBeNull();
    expect(getDeveloperIconPath("mlx-community/Inkling-2-Mini-4bit")).toBeNull();
    expect(getIconPath("Inkling-2-Mini")).toBeNull();
    // its maker's
    expect(getModelIconPath("", "mlx-community/Inkling-2-Mini-4bit")).toBe("/icons/providers/thinkingmachines.webp");
    expect(getProviderName("inkling-2-mini")).toBe("Inkling-2-mini");
  });

  it("Ling itself still resolves", () => {
    expect(getDeveloperIconPath("Ling-lite")).toBe("/icons/models/ling.webp");
    expect(getDeveloperIconPath("inclusionAI/Ling-2.0")).toBe("/icons/models/ling.webp");
  });

  it.each([
    ["mlx-community/Qwen3-30B-A3B-4bit", "qwen.webp"],
    ["mlx-community/gemma-4-12b-it-4bit", "gemma.webp"],
    ["mlx-community/DeepSeek-V4-Flash", "deepseek.webp"],
    ["mlx-community/GLM-5-4bit", "zai.webp"],
    ["mlx-community/Kimi-K2-Instruct", "moonshot.webp"],
    ["mlx-community/Llama-3.1-8B-Instruct", "llama.png"],
  ])("%s keeps its developer's icon", (id, file) => {
    expect(getModelIconPath("", id)).toContain(file);
  });

  it("a token prefix matches (deepseekv4 -> deepseek), the middle of a token does not", () => {
    expect(getDeveloperIconPath("deepseekv4")).toBe("/icons/models/deepseek.webp");
    expect(getDeveloperIconPath("xqwenx")).toBeNull();
    expect(getDeveloperIconPath("blinglike")).toBeNull();
  });
});
