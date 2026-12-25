import type { AgentChatMessage, AgentReplyPart, AgentRunState, AgentTimelineLabels, ApprovalQuestionAnswers, QuizAnswer, QuizResultItem } from "yunui/ai";
import type { Locale } from "@/i18n/config";

/** A pause in a script, in ms; `think` follows the effort setting; `wait` holds until the person answers. */
export type Beat = number | "think" | "wait";

export const THINK_MS = [0, 1100, 2200, 3300];

/** What the person has done to one run. One shape for every scenario, so the engine stays ignorant of them. */
export interface RunState {
  decision?: "approved" | "rejected";
  paused?: boolean;
  choice?: ApprovalQuestionAnswers;
  dismissed?: boolean;
  quiz?: Record<string, QuizAnswer>;
  results?: QuizResultItem[] | null;
  learned?: string[];
}

export interface ScenarioContext<C> {
  copy: C;
  /** How many beats have passed. A part appears at its beat and settles after it. */
  step: number;
  state: RunState;
  stopped: boolean;
  effort: number;
  toolsLabels: AgentTimelineLabels;
  /** A tool that runs during the beat `at`. */
  status: (at: number) => "running" | "done" | "cancelled";
  /** True while the beat `at` is playing, so its text streams in. */
  live: (at: number) => boolean;
  set: (change: RunState) => void;
  /** Answer what the script waits for and go on; `to` skips to a later beat. */
  go: (change?: RunState, to?: number) => void;
  stop: () => void;
  openArtifact: (title: string, markdown: string) => void;
}

export interface Reply {
  parts: AgentReplyPart[];
  /** What it is doing now, shown beside the assistant's name. */
  activity?: { label: string; phase?: AgentRunState };
  sources?: AgentChatMessage["sources"];
}

/** The words every scenario has. */
export interface ScenarioWords {
  tab: string;
  greeting: string;
  intro: string;
  prompt: string;
}

export interface Scenario<C extends ScenarioWords = ScenarioWords> {
  id: string;
  copy: Record<Locale, C>;
  beats: readonly Beat[];
  reply: (context: ScenarioContext<C>) => Reply;
}
