"use client";

/** Live examples for doc pages, one per component. Registered in `mdx-components.tsx`; see `demos.tsx` for why they are client-side. */
import { useRef, useState } from "react";
import { Bell, Copy, Download, Eye, Maximize2, Pause, Play, Trash2 } from "lucide-react";
import {
  Button, Calendar, ChoiceCard, DatePicker, FloatingPanel, HoldButton, IconButton, MotionNumber, PaletteSwatches, Pressable,
  SegmentedMultiSelect, StepSlider, Toolbar, ToolbarItem, toast, useDismissOnOutside, type YunUIPalette, NavItem,
} from "yunui";
import { BrandTile, OAUTH_ICONS, OAuthButtons, QuotaRow, RankedList, SettingRow, SettingsGroup } from "yunui/patterns";
import {
  AgentJobCard, ArtifactCard, ArtifactKindTile, MemoryGroup, MemoryItem, MemoryList, MistakeCard, ModelUsageRow, QuizCard,
  type AgentJobStatus, type QuizAnswer, type QuizResultItem,
} from "yunui/ai";
import { ChatEmptyState, ChatNudgeBubble } from "yunui/chat";
import { Switch } from "yunui";

export function StepSliderDemo() {
  const [effort, setEffort] = useState<"off" | "low" | "medium" | "high">("medium");
  return (
    <div className="w-64">
      <StepSlider
        label="Effort"
        value={effort}
        onValueChange={setEffort}
        steps={[{ value: "off", label: "Off" }, { value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]}
      />
    </div>
  );
}

export function HoldButtonDemo() {
  const [ended, setEnded] = useState(0);
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap gap-2">
        <HoldButton duration={1500} onHold={() => setEnded((n) => n + 1)}>Hold to end session</HoldButton>
        <HoldButton duration={1500} variant="destructive" onHold={() => setEnded((n) => n + 1)}>Hold to erase</HoldButton>
      </div>
      <p role="status" className="text-xs text-muted-foreground">Completed holds: {ended}</p>
    </div>
  );
}

export function PressableDemo() {
  const [day, setDay] = useState(3);
  return (
    <div className="flex gap-1.5" role="group" aria-label="Day of the streak">
      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
        <Pressable key={n} aria-label={`Day ${n}`} aria-pressed={n === day} onClick={() => setDay(n)} className={`size-8 rounded-full text-xs tabular-nums ${n <= day ? "bg-foreground text-background" : "bg-muted text-muted-foreground"}`}>
          {n}
        </Pressable>
      ))}
    </div>
  );
}

export function DatePickerDemo() {
  const [day, setDay] = useState("2026-06-12");
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <DatePicker aria-label="Due date" value={day} onChange={setDay} min="2026-06-01" placeholder="Pick a day" clearable />
      <DatePicker aria-label="Reminder" size="sm" value="" onChange={() => {}} placeholder="Small size" />
    </div>
  );
}

export function CalendarDemo() {
  const [month, setMonth] = useState("2026-06-01");
  const [day, setDay] = useState("2026-06-12");
  return (
    <Calendar
      month={month}
      onMonthChange={setMonth}
      selected={day}
      onSelect={setDay}
      today="2026-06-10"
      marks={{ "2026-06-12": ["var(--chart-1)"], "2026-06-18": ["var(--chart-2)", "var(--chart-3)"] }}
      labels={{ day: (d, n) => (n ? `${d}, ${n} ${n === 1 ? "event" : "events"}` : d) }}
      className="w-72"
    />
  );
}

export function SegmentedMultiSelectDemo() {
  const [days, setDays] = useState(["mon", "wed"]);
  return <SegmentedMultiSelect label="Repeat on" value={days} onChange={setDays} options={["Mon", "Tue", "Wed", "Thu", "Fri"].map((label) => ({ value: label.toLowerCase(), label }))} />;
}

export function ToolbarDemo() {
  const [playing, setPlaying] = useState(false);
  return (
    <Toolbar label="Player">
      <ToolbarItem label={playing ? "Pause" : "Play"} icon={playing ? <Pause size={16} /> : <Play size={16} />} pressed={playing} onClick={() => setPlaying((on) => !on)} />
      <ToolbarItem label="Full screen" icon={<Maximize2 size={16} />} />
      <ToolbarItem label="Preview" icon={<Eye size={16} />} showLabel />
      <ToolbarItem label="Export" icon={<Download size={16} />} showLabel emphasis />
    </Toolbar>
  );
}

export function ChoiceCardDemo() {
  const [scene, setScene] = useState("dawn");
  const scenes = [["dawn", "Dawn", "Warm, low light", "from-orange-200 to-rose-300"], ["noon", "Noon", "Bright and neutral", "from-sky-200 to-blue-300"], ["dusk", "Dusk", "Cool, dim light", "from-indigo-400 to-slate-700"]];
  return (
    <div className="grid w-full max-w-lg grid-cols-3 gap-2" role="group" aria-label="Scene">
      {scenes.map(([id, title, description, tint]) => (
        <ChoiceCard key={id} selected={scene === id} title={title} description={description} media={<div className={`h-16 bg-linear-to-br ${tint}`} />} onClick={() => setScene(id)} />
      ))}
    </div>
  );
}

export function PaletteSwatchesDemo() {
  const [palette, setPalette] = useState<YunUIPalette>("violet");
  return <PaletteSwatches label="Accent color" value={palette} onChange={setPalette} palettes={["slate", "red", "orange", "amber", "green", "teal", "blue", "violet", "pink"]} />;
}

export function FloatingPanelDemo() {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useDismissOnOutside(open, () => setOpen(false), anchor, { extraRefs: [panel] });
  return (
    <div ref={anchor}>
      <Button variant="secondary" aria-expanded={open} onClick={() => setOpen((on) => !on)}>Details</Button>
      {open && (
        <FloatingPanel ref={panel} anchorRef={anchor} role="dialog" aria-label="Details" className="z-50 w-56 rounded-2xl border border-border bg-popover p-3 text-ui text-foreground shadow-raised">
          <p className="m-0">Placed under the button, or above it when there is more room there.</p>
          <div className="mt-2 flex justify-end">
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Close</Button>
          </div>
        </FloatingPanel>
      )}
    </div>
  );
}

export function MotionNumberDemo() {
  const [value, setValue] = useState(1280);
  return (
    <div className="flex items-center gap-4">
      <MotionNumber value={value} grouping className="text-2xl font-semibold" />
      <Button size="sm" variant="secondary" onClick={() => setValue((n) => n + 137)}>Add 137</Button>
    </div>
  );
}

export function BrandTileDemo() {
  return <div className="flex items-center gap-3"><BrandTile brand="github" labelled /><BrandTile brand="google" labelled /><BrandTile brand="spotify" labelled size={28} /></div>;
}

export function OAuthButtonsDemo() {
  const [loading, setLoading] = useState<string | null>(null);
  return (
    <div className="w-full max-w-xs">
      <OAuthButtons
        dividerLabel="or continue with"
        loadingId={loading}
        onSelect={(id) => { setLoading(id); setTimeout(() => setLoading(null), 1200); }}
        buttonLabel={(name) => `Continue with ${name}`}
        providers={[{ id: "google", name: "Google", icon: OAUTH_ICONS.google }, { id: "github", name: "GitHub", icon: OAUTH_ICONS.github }, { id: "discord", name: "Discord", icon: OAUTH_ICONS.discord, disabled: true }]}
      />
    </div>
  );
}

export function QuotaRowDemo() {
  const [limit, setLimit] = useState<number | null>(null);
  const [blocked, setBlocked] = useState(false);
  return (
    <div className="w-full max-w-lg">
      <QuotaRow name="Ada" subtitle={limit === null ? "18 messages today · default limit" : `18 messages today · limit ${limit}`} limits={[{ id: "messages", ariaLabel: "Messages a day for Ada", unit: "messages a day", value: limit, placeholder: "50", onCommit: setLimit }]} blocked={blocked} onBlockedChange={setBlocked} blockLabel="Pause Ada" resumeLabel="Resume Ada" />
    </div>
  );
}

export function RankedListDemo() {
  return (
    <div className="w-full max-w-md">
      <RankedList ariaLabel="Most used tools" items={[{ id: "search", title: "Search", subtitle: "Web and documents", value: "412 calls" }, { id: "read", title: "Read page", subtitle: "Opened links", value: "287 calls" }, { id: "notes", title: "Save note", value: "64 calls" }]} />
    </div>
  );
}

export function SettingsGroupDemo() {
  const [sounds, setSounds] = useState(true);
  const [badges, setBadges] = useState(false);
  return (
    <div className="w-full max-w-md">
      <SettingsGroup title="Notifications" footer="These apply to this device only.">
        <SettingRow stack={false} title="Sounds" control={<Switch label="Sounds" checked={sounds} onCheckedChange={setSounds} />} />
        <SettingRow stack={false} divider title="Badges" control={<Switch label="Badges" checked={badges} onCheckedChange={setBadges} />} />
      </SettingsGroup>
    </div>
  );
}

export function AgentJobCardDemo() {
  const [status, setStatus] = useState<AgentJobStatus>("running");
  const [done, setDone] = useState(1);
  const steps = ["Read the sources", "Write the summary", "Check the figures"];
  const next = () => { if (done + 1 >= steps.length) setStatus("done"); setDone((n) => n + 1); };
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <AgentJobCard
        title="Weekly summary"
        status={status}
        done={done}
        total={steps.length}
        statusText={status === "running" ? `Step ${done + 1} of ${steps.length}` : status === "done" ? "Ready" : "Stopped"}
        onCancel={() => setStatus("cancelled")}
        steps={steps.map((label, i) => ({ kind: "task", id: label, label, status: i < done ? "done" : status === "cancelled" ? "cancelled" : i === done ? "running" : "pending" }))}
        result={status === "done" ? <ArtifactCard variant="row" kind="note" title="Weekly summary" meta="Note · 3 sections" onOpen={() => toast.info("The host opens the note.")} openLabel="Open the weekly summary" /> : undefined}
      />
      <div className="flex gap-1.5">
        <Button size="sm" variant="secondary" disabled={status !== "running"} onClick={next}>Finish a step</Button>
        <Button size="sm" variant="ghost" onClick={() => { setDone(1); setStatus("running"); }}>Start again</Button>
      </div>
    </div>
  );
}

export function ArtifactCardDemo() {
  const open = () => toast.info("The host opens the artifact.");
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ArtifactCard kind="note" title="Release notes" meta="Note · 4 sections" onOpen={open} openLabel="Open the release notes" actions={<IconButton size="sm" label="Copy link" icon={<Copy className="size-4" />} onClick={open} />} />
      <div>
        <ArtifactCard variant="row" kind="quiz" title="Onboarding check" meta="Quiz · 5 questions" onOpen={open} />
        <ArtifactCard variant="row" kind="source" title="Style guide" meta="Source · example.org" onOpen={open} />
      </div>
      <div className="flex gap-2">{(["note", "pack", "quiz", "source"] as const).map((kind) => <ArtifactKindTile key={kind} kind={kind} size={28} />)}</div>
    </div>
  );
}

const QUIZ_KEY: QuizResultItem[] = [
  { id: "a", correct: false, answer: 1, explanation: "`Button` with `asChild` keeps the link a link and gives it the button's look." },
  { id: "b", correct: false, answer: [0, 2], explanation: "Colour alone does not reach everyone. An icon or a word does." },
  { id: "c", correct: false, answer: "tab", explanation: "Tab moves between controls; arrow keys move inside one." },
];

export function QuizCardDemo() {
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({});
  const [results, setResults] = useState<QuizResultItem[] | null>(null);
  const grade = () => setResults(QUIZ_KEY.map((key) => {
    const given = answers[key.id];
    const same = Array.isArray(key.answer) ? JSON.stringify([...((given as number[] | undefined) ?? [])].sort()) === JSON.stringify(key.answer) : String(given ?? "").trim().toLowerCase() === String(key.answer);
    return { ...key, correct: same };
  }));
  return (
    <QuizCard
      className="w-full max-w-lg"
      title="Accessible controls"
      questions={[
        { id: "a", type: "single", prompt: "How should a link look like a button?", choices: ["A div with onClick", "Button asChild around the link", "A button that sets location"] },
        { id: "b", type: "multi", prompt: "What can mark a failed field, besides colour?", choices: ["An icon", "A darker red", "A message"] },
        { id: "c", type: "short", prompt: "Which key moves between controls?" },
      ]}
      answers={answers}
      onAnswersChange={setAnswers}
      results={results}
      onSubmit={grade}
      onRetry={() => { setAnswers({}); setResults(null); }}
      renderText={(text) => text.replace(/`/g, "")}
    />
  );
}

export function MistakeCardDemo() {
  const [learned, setLearned] = useState(false);
  if (learned) return <Button size="sm" variant="secondary" onClick={() => setLearned(false)}>Show it again</Button>;
  return <MistakeCard className="w-full max-w-md" prompt="Which key moves between controls?" given="Arrow keys" answer="Tab" explanation="Arrow keys move inside one control, such as a menu." meta="Missed twice" onResolve={() => setLearned(true)} />;
}

export function MemoryListDemo() {
  const [gone, setGone] = useState<string[]>([]);
  const items = [["Prefers short answers", "Said on Monday"], ["Uses metric units", "Said last week"]].filter(([text]) => !gone.includes(text));
  const forget = (text: string) => { setGone((all) => [...all, text]); toast.undo("Memory removed", () => setGone((all) => all.filter((x) => x !== text))); };
  return (
    <div className="w-full max-w-md">
      {items.length ? (
        <MemoryGroup label="Preferences">
          {items.map(([text, meta]) => <MemoryItem key={text} value={text} meta={meta} onForget={() => forget(text)} forgetLabel={`Forget: ${text}`} />)}
        </MemoryGroup>
      ) : <MemoryList empty="Nothing remembered yet." />}
    </div>
  );
}

export function ModelUsageRowDemo() {
  return (
    <div className="w-full max-w-lg space-y-3">
      <ModelUsageRow name="Balanced" detail="Answers" calls={42} tokens={128_400} usd={0.31} share={62} />
      <ModelUsageRow name="Deep" detail="Reports" calls={6} tokens={71_200} usd={0.44} share={34} />
      <ModelUsageRow name="Local" detail="Titles" calls={57} tokens={8_900} usd={null} share={4} />
    </div>
  );
}

export function ChatEmptyStateDemo() {
  const [picked, setPicked] = useState("");
  return (
    <div className="w-full max-w-md">
      <ChatEmptyState title="What are we working on?" subtitle="I can read your files, answer, or draft something." suggestions={["Summarise the release notes", "Find the slowest page", "Draft a reply"]} onSuggest={setPicked} />
      <p role="status" className="text-center text-xs text-muted-foreground">{picked ? `Picked: ${picked}` : "Pick a suggestion."}</p>
    </div>
  );
}

export function ChatNudgeBubbleDemo() {
  const [open, setOpen] = useState(false);
  const [card, setCard] = useState(true);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <span ref={setAnchor} className="w-fit self-center">
        <Button variant="secondary" size="sm" onClick={() => setOpen(true)}><Bell aria-hidden className="size-3.5" />Show the bubble</Button>
      </span>
      {open && <ChatNudgeBubble anchor={anchor} label="Build finished" text="Two tests failed. Shall I look at them?" action={{ label: "Look now", onClick: () => setOpen(false) }} onDismiss={() => setOpen(false)} autoDismissMs={10_000} />}
      {card ? <ChatNudgeBubble variant="inline" label="Build finished" text="Two tests failed. Shall I look at them?" action={{ label: "Look now", onClick: () => toast.info("The host starts the work.") }} onDismiss={() => setCard(false)} /> : <Button variant="ghost" size="sm" className="self-center" onClick={() => setCard(true)}>Show the card again</Button>}
    </div>
  );
}

const CONVERSATIONS = [
  { id: "a", title: "Quarterly report: rewrite the summary for the board meeting", running: true },
  { id: "b", title: "Trip to Kyoto" },
  { id: "c", title: "幫我把這份研究計畫的摘要改得更精簡一點，並保留引用" },
];

export function NavItemActionDemo() {
  const [active, setActive] = useState("b");
  const [list, setList] = useState(CONVERSATIONS);
  return (
    <div className="flex w-60 max-w-full flex-col gap-0.5">
      {list.map((c) => (
        <NavItem
          key={c.id}
          label={c.title}
          active={active === c.id}
          running={c.running}
          onClick={() => setActive(c.id)}
          action={<IconButton size="sm" label={`Delete ${c.title}`} icon={<Trash2 />} tooltip={false} onClick={() => setList((l) => l.filter((x) => x.id !== c.id))} />}
        />
      ))}
      {list.length < CONVERSATIONS.length && <Button variant="ghost" size="sm" onClick={() => setList(CONVERSATIONS)}>Reset</Button>}
    </div>
  );
}
