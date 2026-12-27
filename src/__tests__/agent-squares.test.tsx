import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AgentAvatar, AgentAvatarGroup } from "../ai/agent-avatar";
import { AgentActivity, AgentHandoff } from "../ai/agent-squares";

const team = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `agent-${i}` }));
const fields = (root: HTMLElement) => Array.from(root.querySelectorAll("[data-cells]"));
const colours = (field: Element) => new Set(Array.from(field.children, (el) => (el as HTMLElement).style.color).filter(Boolean));

describe("AgentAvatarGroup", () => {
  it.each([[2, 3], [5, 3], [9, 3], [10, 4], [16, 4], [17, 5], [40, 5]])("%i members stand on a field of %i a side", (n, side) => {
    const { container } = render(<AgentAvatarGroup agents={team(n)} />);
    const [field, more] = fields(container);
    expect(more).toBeUndefined();
    expect(field!.children).toHaveLength(side * side);
    expect(field).toHaveAttribute("data-cells", String(side));
  });

  it.each([2, 3, 4, 5, 6, 7, 8, 9])("each of %i has a colour of its own", (n) => {
    const { container } = render(<AgentAvatarGroup agents={team(n)} />);
    expect(colours(fields(container)[0]!).size).toBe(n);
  });

  it("one alone is its own avatar; a leader is drawn whole and the rest are the badge", () => {
    const alone = render(<AgentAvatarGroup agents={team(1)} />);
    expect(alone.container.querySelector("[data-yunui=agent-avatar]")).not.toBeNull();
    const led = render(<AgentAvatarGroup agents={team(5)} lead="agent-0" size={48} />);
    const [leader, badge] = fields(led.container);
    expect([colours(leader!).size, colours(badge!).size]).toEqual([0, 4]);
    // too small for a badge: all five share the squares
    const small = fields(render(<AgentAvatarGroup agents={team(5)} lead="agent-0" />).container);
    expect(small).toHaveLength(1);
    expect(colours(small[0]!).size).toBe(5);
  });
});

it("progress fills a square a ninth and never says done too soon", () => {
  const full = (progress: number) => Array.from(render(<AgentAvatar seed="a" progress={progress} />).container.querySelectorAll("[data-cells] > :not([data-off])")).length;
  expect([0, 0.11, 1 / 9, 0.5, 0.99, 1, 2].map(full)).toEqual([0, 0, 1, 4, 8, 9, 9]);
});

it("a hand-off tells its two agents apart even when their seeds share a hue, and says its label", () => {
  const { container, getByRole } = render(<AgentHandoff from={{ id: "x" }} to={{ id: "x" }} label="Research hands on" />);
  expect(colours(fields(container)[0]!).size).toBe(2);
  expect(getByRole("img", { name: "Research hands on" })).toBeInTheDocument();
});

it("activity puts the latest day last", () => {
  const { container } = render(<AgentActivity days={[1, 0, 1]} />);
  expect(Array.from(fields(container)[0]!.children, (el) => (el as HTMLElement).style.opacity).slice(-3)).toEqual(["1", "0.12", "1"]);
});
