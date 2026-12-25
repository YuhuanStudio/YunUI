"use client";

/** Live examples for the token usage docs. */
import { useState } from "react";
import { Button } from "yunui";
import { ContextBreakdown, ContextMeter, UsageDialog, type ContextSegment } from "yunui/ai";
import { ChatComposer } from "yunui/chat";

const WINDOW = 1_000_000;

const segments = (messages: number): ContextSegment[] => [
  { id: "messages", label: "Messages", tokens: messages },
  { id: "system-tools", label: "System tools", tokens: 13_000 },
  { id: "mcp-tools", label: "MCP tools", tokens: 7_000, items: [{ label: "search_documents", tokens: 2_400 }, { label: "read_page", tokens: 1_900 }, { label: "create_issue", tokens: 2_700 }] },
  { id: "skills", label: "Skills", tokens: 6_000, items: [{ label: "review", tokens: 3_500 }, { label: "release-notes", tokens: 2_500 }] },
  { id: "instructions", label: "MCP server instructions", tokens: 4_000 },
  { id: "system", label: "System prompt", tokens: 3_500 },
  { id: "memory", label: "Memory files", tokens: 3_000 },
  { id: "compact", label: "Auto-compact buffer", tokens: 33_000, kind: "reserved" },
  { id: "deferred", label: "Deferred tools", tokens: 18_000, kind: "deferred", items: [{ label: "calendar_events", tokens: 9_000 }, { label: "send_mail", tokens: 9_000 }] },
];

const context = (messages: number) => ({
  used: segments(messages).filter((s) => !s.kind).reduce((sum, s) => sum + s.tokens, 0),
  limit: WINDOW,
  segments: segments(messages),
});

export function ContextBreakdownDemo() {
  return <ContextBreakdown {...context(438_000)} className="w-full max-w-xs" />;
}

export function ContextNearFullDemo() {
  return <ContextBreakdown {...context(790_000)} className="w-full max-w-xs" />;
}

export function ContextNearLimitDemo() {
  return (
    <div className="flex items-center gap-4">
      <ContextMeter {...context(438_000)} />
      <ContextMeter {...context(790_000)} />
      <ContextMeter {...context(930_000)} />
    </div>
  );
}

const usage = {
  totals: { input: 402_000, output: 73_000, reasoning: 21_000, cacheRead: 1_240_000, cacheWrite: 88_000, total: 1_803_000, cacheHitRate: 71.7, cost: 4.82 },
  history: [38, 52, 0, 0, 71, 64, 90, 47, 33, 0, 12, 78, 100, 85].map((n, i) => ({
    id: `d${i}`,
    label: `Dec ${12 + i}`,
    input: n * 2_100,
    output: n * 640,
    cacheRead: n * 6_400,
    cacheWrite: n * 480,
  })),
  models: [
    { id: "opus", name: "Claude Opus 5.6", detail: "Answers", calls: 42, tokens: 1_284_000, usd: 3.1, share: 71 },
    { id: "gemini", name: "Gemini 3 Pro", detail: "Reports", calls: 6, tokens: 510_000, usd: 1.72, share: 28 },
    { id: "qwen", name: "Qwen3.8 27B", detail: "Titles", calls: 57, tokens: 9_000, usd: null, share: 1 },
  ],
  limits: [
    { id: "5h", label: "5-hour window", percent: 84, resets: "in 1 h 20 min" },
    { id: "week", label: "Weekly", percent: 37, resets: "Monday 09:00" },
  ],
};

export function UsageDialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>Open usage</Button>
      <UsageDialog open={open} onOpenChange={setOpen} context={context(438_000)} {...usage} />
    </>
  );
}

export function ContextComposerDemo() {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full max-w-xl">
      <ChatComposer value={value} onChange={setValue} onSend={() => setValue("")} toolbar={<ContextMeter {...context(438_000)} onOpenDetails={() => setOpen(true)} />} />
      <UsageDialog open={open} onOpenChange={setOpen} context={context(438_000)} {...usage} />
    </div>
  );
}
