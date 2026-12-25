"use client";

/** Live examples for the Picker, Segmented, StateMessage, RowList and AgentPlan pages. Registered in `mdx-components.tsx`. */
import { useState } from "react";
import { BookOpen, Inbox, KeyRound, LifeBuoy, LayoutGrid, List, Table } from "lucide-react";
import { Button, Picker, Segmented, StateMessage, type PickerOption } from "yunui";
import { LinkRow, RowList } from "yunui/patterns";
import { AgentPlan } from "yunui/ai";

const REGIONS: PickerOption[] = [
  { value: "tpe", label: "Taipei" },
  { value: "nrt", label: "Tokyo" },
  { value: "sin", label: "Singapore" },
  { value: "fra", label: "Frankfurt" },
];

const MODELS: PickerOption[] = [
  { value: "opus", label: "Claude Opus", group: "anthropic", groupLabel: "Anthropic", description: "claude-opus", meta: "200K" },
  { value: "sonnet", label: "Claude Sonnet", group: "anthropic", groupLabel: "Anthropic", description: "claude-sonnet", meta: "200K" },
  { value: "haiku", label: "Claude Haiku", group: "anthropic", groupLabel: "Anthropic", description: "claude-haiku", meta: "200K" },
  { value: "gpt", label: "GPT-5", group: "openai", groupLabel: "OpenAI", description: "gpt-5", meta: "400K" },
  { value: "gpt-mini", label: "GPT-5 mini", group: "openai", groupLabel: "OpenAI", description: "gpt-5-mini", meta: "400K" },
  { value: "gemini", label: "Gemini Pro", group: "google", groupLabel: "Google", description: "gemini-pro", meta: "1M" },
  { value: "flash", label: "Gemini Flash", group: "google", groupLabel: "Google", description: "gemini-flash", meta: "1M" },
  { value: "local", label: "Local model", group: "local", groupLabel: "On this machine", description: "not loaded", meta: "8K", disabled: true },
  { value: "qwen", label: "Qwen", group: "local", groupLabel: "On this machine", description: "qwen", meta: "128K" },
];

const Column = ({ children }: { children: React.ReactNode }) => <div className="flex w-full max-w-xs flex-col gap-2">{children}</div>;

export function PickerSingleDemo() {
  const [region, setRegion] = useState("tpe");
  const [model, setModel] = useState("sonnet");
  return (
    <Column>
      <Picker aria-label="Region" options={REGIONS} value={region} onChange={setRegion} />
      <Picker aria-label="Model" options={MODELS} value={model} onChange={setModel} />
    </Column>
  );
}

export function PickerMultipleDemo() {
  const [models, setModels] = useState(["opus", "gpt"]);
  return (
    <Column>
      <Picker multiple clearable max={3} aria-label="Models to compare" options={MODELS} value={models} onChange={setModels} />
    </Column>
  );
}

export function PickerCustomDemo() {
  const [tag, setTag] = useState("");
  return (
    <Column>
      <Picker
        allowCustom
        clearable
        aria-label="Branch"
        options={[{ value: "main", label: "main" }, { value: "dev", label: "dev" }]}
        value={tag}
        onChange={setTag}
        labels={{ placeholder: "Choose or type a branch" }}
      />
    </Column>
  );
}

export function PickerFilterDemo() {
  const [model, setModel] = useState("gemini");
  const [pinned, setPinned] = useState(["sonnet"]);
  return (
    <Column>
      <Picker
        aria-label="Model"
        options={MODELS}
        value={model}
        onChange={setModel}
        pinned={pinned}
        onTogglePin={(id) => setPinned((now) => (now.includes(id) ? now.filter((v) => v !== id) : [...now, id]))}
        filters={[{ key: "long", title: "1M context", match: (o) => o.meta === "1M" }]}
        footer={(count) => `${count} models`}
      />
    </Column>
  );
}

export function PickerGhostDemo() {
  const [model, setModel] = useState("sonnet");
  return <Picker variant="ghost" size="sm" aria-label="Model" options={MODELS} value={model} onChange={setModel} />;
}

const VIEWS = [
  { value: "grid", label: "Grid", icon: LayoutGrid },
  { value: "list", label: "List", icon: List },
  { value: "table", label: "Table", icon: Table },
];

export function SegmentedOneDemo() {
  const [view, setView] = useState("grid");
  return <Segmented aria-label="View" options={VIEWS} value={view} onChange={setView} />;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => ({ value: d, label: d }));

export function SegmentedSeveralDemo() {
  const [days, setDays] = useState(["Mon", "Wed"]);
  return <Segmented multiple aria-label="Repeat on" options={DAYS} value={days} onChange={setDays} />;
}

const SCOPES = ["Everything", "Messages", "Files", "Links", "Code", "Images"].map((s) => ({ value: s, label: s }));

export function SegmentedWrapDemo() {
  const [scope, setScope] = useState("Everything");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Segmented wrap aria-label="Scope, wrapped" options={SCOPES} value={scope} onChange={setScope} />
      <Segmented fill aria-label="Scope, filled" options={SCOPES} value={scope} onChange={setScope} />
    </div>
  );
}

export function StateEmptyDemo() {
  return <StateMessage size="panel" icon={<Inbox />} title="No runs yet" description="Runs show up here once one starts." action={<Button size="sm">New run</Button>} />;
}

export function StateLoadingDemo() {
  return <StateMessage status="loading" size="panel" title="Loading runs" />;
}

export function StateErrorDemo() {
  const [tries, setTries] = useState(0);
  return <StateMessage status="error" size="panel" title="Could not load runs" description={tries ? `Tried ${tries} more times.` : "The server did not answer."} onRetry={() => setTries((n) => n + 1)} />;
}

export function StateSizesDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {(["line", "panel", "section"] as const).map((size) => (
        <div key={size} className="rounded-2xl border border-border bg-card">
          <StateMessage size={size} title={`size="${size}"`} description="Nothing to review." icon={size === "line" ? undefined : <Inbox />} />
        </div>
      ))}
    </div>
  );
}

export function RowListDemo() {
  return (
    <RowList aria-label="Help" className="w-full max-w-sm">
      <LinkRow href="#docs" icon={<BookOpen />} title="Documentation" description="Guides and API reference" />
      <LinkRow href="#keys" icon={<KeyRound />} title="API keys" description="Create and revoke keys" />
      <LinkRow href="#support" icon={<LifeBuoy />} title="Support" />
    </RowList>
  );
}

export function AgentPlanDocsDemo() {
  return (
    <AgentPlan
      className="w-full max-w-sm"
      items={[
        { id: "read", label: "Read the failing test", status: "done" },
        { id: "cause", label: "Find the cause", status: "done" },
        { id: "fix", label: "Change the parser", status: "active" },
        { id: "lint", label: "Run the linter", status: "skipped", note: "No linter in this package" },
        { id: "test", label: "Run the tests", status: "pending" },
        { id: "docs", label: "Update the docs", status: "failed", note: "Docs folder is read-only" },
      ]}
    />
  );
}
