import { Brain, Eye, Wrench } from "lucide-react";
import { ProviderIcon, type ContextSegment, type UsageDay, type UsageModel } from "yunui/ai";
import type { ChatComposerModel } from "yunui/chat";
import type { AgentWorkspaceCopy } from "../agent-workspace-copy";

type Mark = keyof AgentWorkspaceCopy["marks"];
const MARK_ICONS = { vision: Eye, reasoning: Brain, tools: Wrench };
const ALL: Mark[] = ["vision", "reasoning", "tools"];

/** Id, name, provider mark, provider, context window, what it is for, abilities, USD per million tokens in and out. */
const MODELS = [
  ["claude-opus-5-6", "Claude Opus 5.6", "claude", "Anthropic", 1_000_000, "deep", ALL, 5, 25],
  ["claude-sonnet-5-6", "Claude Sonnet 5.6", "claude", "Anthropic", 1_000_000, "balanced", ALL, 3, 15],
  ["claude-haiku-5-5", "Claude Haiku 5.5", "claude", "Anthropic", 200_000, "fast", ["vision", "tools"], 1, 5],
  ["gpt-5-1", "GPT-5.1", "openai", "OpenAI", 400_000, "balanced", ALL, 1.25, 10],
  ["gpt-5-1-mini", "GPT-5.1 mini", "openai", "OpenAI", 400_000, "fast", ["vision", "tools"], 0.25, 2],
  ["gemini-3-pro", "Gemini 3 Pro", "gemini", "Google", 1_000_000, "deep", ALL, 2, 12],
  ["deepseek-r1", "DeepSeek R1", "deepseek", "DeepSeek", 128_000, "deep", ["reasoning", "tools"], 0.55, 2.19],
  ["qwen3-8-27b", "Qwen3.8 27B", "qwen", "", 128_000, "local", ["reasoning", "tools"], 0, 0],
  ["llama-4", "Llama 4", "meta", "", 128_000, "local", ["vision", "tools"], 0, 0],
] as const;

export const DEFAULT_MODEL: string = MODELS[0][0];

const size = (n: number) => (n >= 1_000_000 ? `${n / 1_000_000}M` : `${n / 1000}K`);
const icon = (provider: string) => <ProviderIcon provider={provider} size={16} rounded />;
const find = (id: string) => MODELS.find((m) => m[0] === id) ?? MODELS[0];
export const canReason = (id: string): boolean => (find(id)[6] as readonly Mark[]).includes("reasoning");
export const contextLimit = (id: string): number => find(id)[4];

export function modelItems(c: AgentWorkspaceCopy): ChatComposerModel[] {
  return MODELS.map(([id, label, provider, company, limit, kind, marks]) => ({
    id,
    label,
    icon: icon(provider),
    meta: c.context(size(limit)),
    description: c.speed[kind],
    marks: (marks as readonly Mark[]).map((mark) => {
      const Glyph = MARK_ICONS[mark];
      return <span key={mark} title={c.marks[mark]}><Glyph aria-hidden /></span>;
    }),
    group: company || "local",
    groupLabel: company || c.local,
  }));
}

/** What one exchange put into the window and cost, made up from how far it got. */
export interface TurnCost {
  model: string;
  prompt: string;
  step: number;
  effort: number;
  files: readonly { name: string; size: number }[];
  sources: readonly string[];
  tools: readonly string[];
}

const fileTokens = (file: { size: number }) => Math.min(12_000, Math.max(400, Math.round(file.size / 4)));

function spent(turn: TurnCost) {
  const reasoning = turn.effort * 320;
  const output = 180 + turn.step * 240 + reasoning;
  const input = 6_800 + turn.prompt.length * 2 + turn.files.reduce((sum, f) => sum + fileTokens(f), 0) + turn.sources.length * 1_400 + turn.tools.length * 1_900;
  return { input, output, reasoning };
}

export function usageOf(c: AgentWorkspaceCopy, turns: readonly TurnCost[], model: string, tools: readonly { id: string; label: string }[]) {
  const files = [...turns.flatMap((t) => t.files.map((f) => ({ label: f.name, tokens: fileTokens(f) }))), ...turns.flatMap((t) => t.sources.map((id) => ({ label: c.sources.find((s) => s[0] === id)?.[1] ?? id, tokens: 1_400 })))];
  const sum = (list: { tokens: number }[]) => list.reduce((all, item) => all + item.tokens, 0);
  const toolItems = [{ label: c.builtIn, tokens: 3_100 }, ...tools.map((tool) => ({ label: tool.label, tokens: 900 }))];
  const segments: ContextSegment[] = [
    { id: "system", label: c.segments.system, tokens: 4_200 },
    { id: "tools", label: c.segments.tools, tokens: sum(toolItems), items: toolItems },
    { id: "files", label: c.segments.files, tokens: sum(files), items: files.length ? files : undefined },
    { id: "messages", label: c.segments.messages, tokens: turns.reduce((all, t) => all + spent(t).output + t.prompt.length * 2, 0) },
  ];
  const context = { used: sum(segments as { tokens: number }[]), limit: contextLimit(model), segments };

  const totals = { input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheHitRate: 0, cost: 0 };
  const byModel = new Map<string, { calls: number; tokens: number; usd: number }>();
  turns.forEach((turn, i) => {
    const { input, output, reasoning } = spent(turn);
    const cached = i === 0 ? 0 : 4_200;
    const price = find(turn.model);
    const usd = ((input - cached) * price[7] + cached * price[7] * 0.1 + output * price[8]) / 1_000_000;
    totals.input += input - cached;
    totals.cacheRead += cached;
    totals.output += output;
    totals.reasoning += reasoning;
    totals.cost += usd;
    const row = byModel.get(turn.model) ?? { calls: 0, tokens: 0, usd: 0 };
    byModel.set(turn.model, { calls: row.calls + 1, tokens: row.tokens + input + output, usd: row.usd + usd });
  });
  totals.cacheHitRate = totals.cacheRead ? (totals.cacheRead / (totals.cacheRead + totals.input)) * 100 : 0;
  const all = [...byModel.values()].reduce((a, row) => a + row.tokens, 0);
  const models: UsageModel[] = [...byModel].map(([id, row]) => ({ id, name: find(id)[1], icon: icon(find(id)[2]), ...row, share: (row.tokens / all) * 100 }));
  const history: UsageDay[] = [
    // thirteen made-up days before today
    ...[22, 41, 18, 9, 4, 33, 47, 29, 38, 16, 6, 3, 35].map((k, i) => {
      const date = new Date();
      date.setDate(date.getDate() - 13 + i);
      return { id: `day-${i}`, label: c.day(date), input: k * 1_000, output: k * 270, cacheRead: k * 450 };
    }),
    { id: "today", label: c.today, input: totals.input, output: totals.output, cacheRead: totals.cacheRead },
  ];
  const limits = [
    { id: "five", label: c.plan.five, percent: Math.min(100, 18 + turns.length * 4), resets: c.plan.soon },
    { id: "week", label: c.plan.week, percent: Math.min(100, 41 + turns.length), resets: c.plan.monday },
  ];
  return { context, totals, models, history, limits };
}
