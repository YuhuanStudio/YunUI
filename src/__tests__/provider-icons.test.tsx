import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { YunUIProvider } from "../adapters/context";
import { ProviderIcon, getDeveloperIconPath } from "../ai/provider-icons";

describe("developer icon lookup matches whole name tokens", () => {
  it("inkling does not resolve to Ling (one token, not a substring of ling)", () => {
    expect(getDeveloperIconPath("inkling")).toBeNull();
    expect(getDeveloperIconPath("Inkling-2-Mini")).toBeNull();
  });

  it("Ling and ling-1t resolve to the Ling icon", () => {
    expect(getDeveloperIconPath("Ling")).toBe("/icons/models/ling.webp");
    expect(getDeveloperIconPath("ling-1t")).toBe("/icons/models/ling.webp");
  });

  it("existing mappings still resolve through their token: qwen2.5 and mistralai", () => {
    expect(getDeveloperIconPath("qwen2.5-7b")).toBe("/icons/models/qwen.webp");
    expect(getDeveloperIconPath("mistralai")).toBe("/icons/models/mistral.webp");
  });
});

describe("ProviderIcon — iconBasePath", () => {
  it("resolves built-in icons from the bundled jsDelivr CDN by default", () => {
    const { container } = render(<ProviderIcon provider="openai" />);
    expect(container.querySelector("img")?.getAttribute("src")).toMatch(
      /^https:\/\/cdn\.jsdelivr\.net\/npm\/@yuhuanowo\/yunui@[^/]+\/icons\/providers\//
    );
  });

  it("honors a consumer-configured iconBasePath", () => {
    const { container } = render(
      <YunUIProvider adapters={{ iconBasePath: "/assets/icons" }}>
        <ProviderIcon provider="openai" />
      </YunUIProvider>
    );
    expect(container.querySelector("img")?.getAttribute("src")).toMatch(/^\/assets\/icons\/providers\//);
  });

  it("passes custom icon URLs through untouched", () => {
    const { container } = render(
      <YunUIProvider adapters={{ iconBasePath: "/assets/icons" }}>
        <ProviderIcon provider="acme" iconUrl="https://cdn.example.com/acme.png" />
      </YunUIProvider>
    );
    expect(container.querySelector("img")?.getAttribute("src")).toBe("https://cdn.example.com/acme.png");
  });
});

describe("developer from a model card", () => {
    it("Z-Image resolves to the Tongyi / Qwen tile by its id or its card's base_model, not to Z.ai", async () => {
        const { getModelDeveloperId, getDeveloperIdFromBaseModel, getModelIconPath } = await import("../ai/provider-icons");
        expect(getModelDeveloperId("Z-Image-Turbo-MLX-4bit")).toBe("qwen");
        expect(getDeveloperIdFromBaseModel("Tongyi-MAI/Z-Image-Turbo")).toBe("qwen");
        expect(getModelIconPath("Tongyi Lab (Alibaba)", "Z-Image-Turbo-MLX-4bit")).toMatch(/qwen/);
    });
    it("base_model skips re-hosters and takes the first recognised owner", async () => {
        const { getDeveloperIdFromBaseModel } = await import("../ai/provider-icons");
        expect(getDeveloperIdFromBaseModel(["mlx-community/whatever", "Qwen/Qwen3.5-0.8B"])).toBe("qwen");
        expect(getDeveloperIdFromBaseModel("nobody-known/xyz")).toBe("");
        expect(getDeveloperIdFromBaseModel(undefined)).toBe("");
    });
    it("a developer without model-family art falls to its brand tile, and to null when there is none", async () => {
        const { getModelIconPath } = await import("../ai/provider-icons");
        expect(getModelIconPath("Cloudflare", "Clef-MLX-4bit")).toMatch(/providers\/cloudflare/);
        expect(getModelIconPath("Liquid AI", "d1-3B")).toMatch(/providers\/liquid/);
        expect(getModelIconPath("ByteDance", "Lance-3B-bf16")).toMatch(/byte_dance|bytedance/);
        expect(getModelIconPath("Hexgrad", "Kokoro-82M-bf16")).toBeNull();
    });
});

describe("icons never shrink in a flex row", () => {
  // a long model name beside an avatar in a narrow row squeezed the tile into a tall box, and its white
  // background showed above and below the logo
  it("every avatar tile and bare icon is shrink-0", async () => {
    const { ModelAvatar, ProviderAvatar } = await import("../ai/provider-icons");
    const { container } = render(
      <YunUIProvider adapters={{ iconBasePath: "/i" }}>
        <span style={{ display: "flex", width: 40 }}>
          <ModelAvatar developer="qwen" provider="qwen" size={18} />
          <span>Qwen3 TTS 12Hz, a long enough name to squeeze the row</span>
        </span>
        <ProviderAvatar provider="openai" size={18} />
        <ProviderIcon provider="openai" size={18} />
      </YunUIProvider>,
    );
    const tiles = container.querySelectorAll(".bg-white, .bg-tile, img.object-contain");
    expect(tiles.length).toBeGreaterThan(0);
    for (const el of tiles) expect(el.className).toContain("shrink-0");
  });
});

describe("model names measured against models.dev", () => {
  it.each([
    ["tencent/Hy3", "hunyuan"], ["hy4-flash", "hunyuan"], ["k3-256k", "moonshot"], ["devstral-2", "mistral"], ["voxtral-small", "mistral"],
    ["granite-4.1", "ibm"], ["nova-2-lite", "nova"], ["openpangu-7b", "pangu"], ["wan2.6-t2v", "qwen"], ["muse-spark-1.3", "muse"],
    ["cerebras/inkling-2-small", "thinkingmachines"], ["sonar-pro", "perplexity"], ["o3", "openai"], ["veo-3", "gemini"],
  ])("%s is %s", async (name, developer) => {
    const { getModelDeveloperId, getModelIconPath } = await import("../ai/provider-icons");
    expect(getModelDeveloperId(name)).toBe(developer);
    expect(getModelIconPath(null, name)).not.toBeNull();
  });

  it("the model's own name counts before the path in front of it, and the maker before the model it is built on", async () => {
    const { getModelDeveloperId } = await import("../ai/provider-icons");
    expect(getModelDeveloperId("openai/grok-5")).toBe("xai");
    expect(getModelDeveloperId("deepseek-r1-distill-qwen-32b")).toBe("deepseek");
    expect(getModelDeveloperId("nvidia/llama-3.3-nemotron-super")).toBe("nvidia");
  });

  it("names that only look alike get no icon", async () => {
    const { getModelIconPath } = await import("../ai/provider-icons");
    expect(getModelIconPath(null, "palmyra-x5")).toBeNull();
    expect(getModelIconPath(null, "intellect-3")).toBeNull();
  });

  it("finds a provider with a plan or a region after its name, and the brands that were missing", async () => {
    const { getIconPath } = await import("../ai/provider-icons");
    expect(getIconPath("tencent-token-plan-intl")).toBe("/icons/providers/tencent.webp");
    expect(getIconPath("Snowflake Cortex")).toBe("/icons/providers/snowflake.webp");
    for (const name of ["modal", "ovhcloud", "requesty", "helicone", "hostinger-router", "neon"]) expect(getIconPath(name)).not.toBeNull();
  });
});
