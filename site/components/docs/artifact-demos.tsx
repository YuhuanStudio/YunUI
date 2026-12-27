"use client";

import { useEffect, useRef, useState } from "react";
import { AgentChat, ArtifactCard, ArtifactPanel, CommandOutput, ToolCall, type AgentChatEntry, type ArtifactDecision, type ArtifactVersion } from "yunui/ai";
import { Button } from "yunui";
import { MarkdownRenderer } from "yunui/content";

const DRAFTS: { note: string; text: string }[] = [
  { note: "First draft", text: "# Release notes\n\nThe export now runs every night.\n\n- Runs at 02:00\n- Writes one file per team\n" },
  { note: "Shorter introduction", text: "# Release notes\n\nExports run nightly.\n\n- Runs at 02:00 in the team's time zone\n- Writes one file per team\n- Keeps the last 14 files\n" },
  { note: "Added what changed for admins", text: "# Release notes\n\nExports run nightly.\n\n- Runs at 02:00 in the team's time zone\n- Writes one file per team\n- Keeps the last 14 files\n\n## For admins\n\nTurn it off per team under **Settings, Data**. A failed run is tried again twice, then reported to the team's owner.\n\n| Plan | Files kept |\n| --- | --- |\n| Free | 3 |\n| Team | 14 |\n" },
];
const SCRIPT = `import { schedule } from "./schedule";

export async function nightly(teams: Team[]) {
  for (const team of teams) {
    await schedule(team, { at: "02:00", keep: 14, retries: 2 });
  }
}
`;
const asVersion = (draft: { note: string; text: string }, i: number): ArtifactVersion => ({ id: `v${i + 1}`, note: draft.note, source: draft.text, preview: <MarkdownRenderer content={draft.text} /> });

const TALK: [string, string][] = [
  ["What does the export do today?", "It runs by hand, from the Data page. Each run writes one file with every team in it, and nothing is kept after the download."],
  ["Who asked for it to be automatic?", "Three teams on the paid plan, mostly so that Monday reports are ready before anyone is at a desk."],
  ["Write release notes for the nightly export.", "Here is a draft. It says when it runs, what it writes and how long the files are kept."],
];

export function ArtifactPanelDemo() {
  const [open, setOpen] = useState<"notes" | "script" | null>("notes");
  const [last, setLast] = useState<"notes" | "script">("notes");
  const [drafts, setDrafts] = useState(DRAFTS);
  const [asked, setAsked] = useState<string[]>([]);
  const [value, setValue] = useState("");
  const show = (which: "notes" | "script") => { setLast(which); setOpen(which); };
  const messages: AgentChatEntry[] = [
    ...TALK.flatMap(([ask, answer], i): AgentChatEntry[] => [
      { id: `u${i}`, role: "user", content: ask },
      i < 2 ? { id: `a${i}`, role: "assistant", content: answer } : {
        id: `a${i}`, role: "assistant", parts: [
          { id: "t", type: "text", content: answer },
          { id: "n", type: "artifact", kind: "document", title: "Release notes", meta: `Document · ${drafts.length} versions`, active: open === "notes", onOpen: () => show("notes") },
          { id: "after", type: "text", content: "And the script that schedules it:" },
          { id: "s", type: "artifact", kind: "code", title: "nightly-export.ts", meta: "TypeScript · 7 lines", active: open === "script", onOpen: () => show("script") },
        ],
      },
    ]),
    ...asked.flatMap((ask, i): AgentChatEntry[] => [
      { id: `mu${i}`, role: "user", content: ask },
      { id: `ma${i}`, role: "assistant", content: "Done. It is a new version of the notes." },
    ]),
  ];
  return (
    <div className="h-[34rem] w-full">
      <ArtifactPanel
        open={open !== null}
        onOpenChange={(next) => setOpen(next ? last : null)}
        {...(last === "notes"
          ? { title: "Release notes", meta: "Document", kind: "document" as const, versions: drafts.map(asVersion), filename: "release-notes.md" }
          : { title: "nightly-export.ts", meta: "TypeScript", kind: "code" as const, versions: [{ id: "only", source: SCRIPT }], filename: "nightly-export.ts" })}
      >
        <AgentChat
          liftEmpty={false}
          messages={messages}
          composer={{
            value,
            onChange: setValue,
            placeholder: "Ask for a change",
            onSend: () => {
              if (!value.trim()) return;
              setAsked((all) => [...all, value]);
              setDrafts((all) => [...all, { note: value, text: `${all[all.length - 1]!.text}\n${value}.\n` }]);
              setValue("");
            },
          }}
        />
      </ArtifactPanel>
    </div>
  );
}

const CHANGES = [
  {
    name: "src/export/schedule.ts",
    hunks: [
      { id: "when", title: "When it runs", lines: [{ content: "export function schedule(team: Team) {", number: 12 }, { content: '  const at = "00:00";', number: null, oldNumber: 13, kind: "remove" as const }, { content: '  const at = team.exportAt ?? "02:00";', number: 13, kind: "add" as const }] },
      { id: "keep", title: "How long files are kept", lines: [{ content: "  write(team, at);", number: 21 }, { content: "  prune(team, { keep: 14 });", number: 22, kind: "add" as const }, { content: "}", number: 23 }] },
    ],
  },
  { name: "src/export/retry.ts", tag: "New", status: "added" as const, lines: [{ content: "export const retries = 2;", kind: "add" as const }, { content: "export const wait = 30_000;", kind: "add" as const }] },
  { name: "src/export/legacy/manual-export-button.tsx", tag: "Deleted", status: "deleted" as const, lines: [{ content: "export function ManualExport() {", kind: "remove" as const }, { content: "  return <Button>Export</Button>;", kind: "remove" as const }, { content: "}", kind: "remove" as const }] },
];

export function ArtifactReviewDemo() {
  const [decisions, setDecisions] = useState<Record<string, ArtifactDecision>>({});
  return (
    <div className="w-full max-w-xl">
      <ArtifactCard kind="diff" title="Nightly export" meta="3 files" changes={CHANGES} review={{ decisions, onDecisionsChange: (next) => setDecisions({ ...next }) }} />
    </div>
  );
}

const ESC = "\u001b[";
const BUILD = [
  `${ESC}1mnext build${ESC}0m`,
  `${ESC}2m   Creating an optimized production build${ESC}0m`,
  ` ${ESC}32m✓${ESC}0m Compiled successfully in 4.1s`,
  ` ${ESC}32m✓${ESC}0m Linting and checking validity of types`,
  ...Array.from({ length: 24 }, (_, i) => `${ESC}2m   Generating page ${i + 1} of 24${ESC}0m  /docs/components/page-${i + 1}`),
  ` ${ESC}33m⚠${ESC}0m ${ESC}33mThe image at /hero.png is 2.4 MB${ESC}0m`,
  `${ESC}36mRoute${ESC}0m                    ${ESC}35mSize${ESC}0m     ${ESC}34mFirst load${ESC}0m`,
  `○ /                        4.2 kB     102 kB`,
  `${ESC}31merror${ESC}0m  ${ESC}4msrc/export/schedule.ts${ESC}0m:13  Type 'undefined' is not assignable to type 'string'`,
  `${ESC}41;1m FAIL ${ESC}0m 1 test failed`,
];
const LONG = Array.from({ length: 10_000 }, (_, i) => `${ESC}2m${String(i + 1).padStart(5, "0")}${ESC}0m copied ${ESC}32mteam-${(i * 7) % 997}${ESC}0m/export-${i}.csv`).join("\n");

/** The demo plays the host: it owns the process and what it has written. */
export function CommandOutputDemo() {
  const [written, setWritten] = useState(BUILD.length);
  const running = written < BUILD.length;
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const run = () => {
    clearInterval(timer.current);
    setWritten(0);
    timer.current = setInterval(() => setWritten((n) => { if (n >= BUILD.length) clearInterval(timer.current); return Math.min(BUILD.length, n + 1); }), 180);
  };
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <CommandOutput command="pnpm build --filter web" output={BUILD.slice(0, written).join("\n")} running={running} exitCode={running ? undefined : 1} duration={running ? undefined : "8.3s"} />
      <Button size="sm" variant="secondary" className="self-start" onClick={run}>Run again</Button>
      <CommandOutput command="aws s3 sync ./exports s3://backups" output={LONG} exitCode={0} duration="2m 14s" />
      <ToolCall title="Ran the tests" status="warning" reason="Exit 1" duration="12s" defaultOpen input="pnpm test export" outputContent={<CommandOutput output={BUILD.slice(-5).join("\n")} />} />
    </div>
  );
}

const PLANS = [
  "Here is how the plans compare.",
  "",
  "| Plan | Files kept | Retries | Price per month |",
  "| :--- | ---: | ---: | ---: |",
  "| Free | 3 | 0 | $0 |",
  "| Team | 14 | 2 | $12 |",
  "| Business, with its own region | 90 | 5 | $48 |",
  "",
  "The files are the newest ones.",
].join("\n");

export function ReplyTableDemo() {
  return (
    <div className="w-full max-w-xl text-sm">
      <MarkdownRenderer content={PLANS} />
    </div>
  );
}
