import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { YunUIProvider } from "../adapters/context";
import { CapabilityBadge } from "../patterns/badges";

describe("a host whose messages predate a capability", () => {
  const known: Record<string, string> = { chat: "對話" };

  it.each([
    ["hands the key back", (key: string) => known[key] ?? key],
    ["hands back namespace.key", (key: string) => known[key] ?? `components.badges.${key}`],
  ])("shows English, never the key, when the translator %s", (_name, translate) => {
    render(
      <YunUIProvider adapters={{ useT: () => translate }}>
        <CapabilityBadge capability="tts" />
        <CapabilityBadge capability="chat" />
      </YunUIProvider>,
    );
    expect(screen.getByText("Text-to-Speech")).toBeInTheDocument();
    expect(screen.getByText("對話")).toBeInTheDocument();
    expect(screen.queryByText(/tts/)).toBeNull();
  });
});
