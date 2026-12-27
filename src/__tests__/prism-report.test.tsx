import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ApprovalQuestion, type ApprovalQuestionData } from "../ai/approval-question";
import { InspectorRow } from "../patterns/inspector";
import { SettingsGroup } from "../patterns/setting-row";
import { ChoiceCard } from "../primitives/choice-card";

it("lays a choice card out from the top, whatever height its row gives it", () => {
  render(<ChoiceCard title="Quiet" />);
  expect(screen.getByRole("button")).toHaveClass("flex", "flex-col", "justify-start");
});

it("centres a group's heading on its action, which stays at the end without one", () => {
  const { container, rerender } = render(<SettingsGroup title="Host" action={<button type="button">Manage</button>}>x</SettingsGroup>);
  expect(screen.getByText("Host").parentElement).toHaveClass("items-center");
  rerender(<SettingsGroup action={<button type="button">Manage</button>}>x</SettingsGroup>);
  expect(container.querySelector("section > div")!.children).toHaveLength(2);
});

it("lets an inspector's control give way, and its width be set", () => {
  render(<InspectorRow label="Limit" controlClassName="w-20"><input /></InspectorRow>);
  expect(screen.getByRole("textbox").parentElement).toHaveClass("w-20", "min-w-20", "shrink");
});

it("starts the question marks on the title's edge", () => {
  const questions: ApprovalQuestionData[] = [{ id: "a", title: "A?", type: "single", options: [{ id: "1", label: "One" }] }, { id: "b", title: "B?", type: "single", options: [{ id: "1", label: "One" }] }];
  render(<ApprovalQuestion questions={questions} pageMarks activeQuestionId="a" onActiveQuestionChange={() => {}} answers={{}} onAnswersChange={() => {}} onSubmit={() => {}} />);
  expect(screen.getByRole("navigation").className).not.toMatch(/-ml/);
});
