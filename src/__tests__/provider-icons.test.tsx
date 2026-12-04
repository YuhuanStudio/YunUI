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
