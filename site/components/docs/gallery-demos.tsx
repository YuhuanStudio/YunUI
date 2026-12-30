"use client";

import { useState, type FormEvent } from "react";
import { Activity, Database, KeyRound, Server, ShieldCheck, Terminal, Users, Zap } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CustomSelect,
  DonutChart,
  EmptyValue,
  Heatmap,
  IconTile,
  Input,
  Label,
  MetricChartGroup,
  MetricHero,
  ScrollArea,
  ScrollBar,
  StackedProgress,
  UnitValue,
} from "yunui";
import { MetricChart } from "yunui/charts";
import {
  AuthShell,
  BackLink,
  DashboardPage,
  Figure,
  FigureGrid,
  LogViewer,
  MembershipCard,
  PageTurn,
  ProseArticle,
  RecordList,
  RecordRow,
  SectionCard,
  SectionRow,
  StatCard,
  StatGrid,
  TableState,
  TagList,
  TraceInspector,
  type LogLine,
} from "yunui/patterns";
import { AgentRunStatus, type AgentRunState } from "yunui/ai";
import { ChatMessage, ChatMessageList, ChatQuote, MessageVersions } from "yunui/chat";
import { useYunUI, YunUIProvider, type TranslateFactory } from "yunui/adapters";

export function DonutChartDemo() {
  const [picked, setPicked] = useState<string | null>(null);
  const data = [
    { id: "chat", label: "Chat", value: 6120 },
    { id: "embed", label: "Embeddings", value: 3480 },
    { id: "speech", label: "Speech", value: 910 },
    { id: "image", label: "Images", value: null },
  ];
  const one = data.find((d) => d.id === picked);
  return (
    <div className="min-w-0 w-full max-w-md">
      <DonutChart
        ariaLabel="Gateway requests today, by route"
        data={data}
        monochrome
        size={168}
        unavailableLabel="Not routed yet"
        formatValue={(value) => value.toLocaleString("en-US")}
        onSelect={(datum) => setPicked(datum.id)}
        center={
          <span className="text-center">
            <span className="block text-lg font-semibold tabular-nums">{(one?.value ?? 10510).toLocaleString("en-US")}</span>
            <span className="block text-xs text-muted-foreground">{one?.label ?? "requests"}</span>
          </span>
        }
      />
    </div>
  );
}

export function HeatmapDemo() {
  return (
    <div className="flex min-w-0 w-full max-w-lg flex-col gap-2">
      <p className="m-0 text-xs text-muted-foreground">Build minutes by weekday and runner</p>
      <Heatmap
        ariaLabel="Build minutes by weekday and runner"
        rows={["Mon", "Tue", "Wed", "Thu", "Fri"]}
        columns={["linux-a", "linux-b", "mac-1"]}
        data={[
          [42, 18, 9],
          [51, 22, 0],
          [38, 40, 14],
          [64, 35, null],
          [29, 12, 21],
        ]}
        unavailableLabel="Offline"
        tone="neutral"
      />
    </div>
  );
}

export function MetricHeroDemo() {
  const readings = [78, 81, 76, 84, 82, 88, 79, 83];
  const [step, setStep] = useState(0);
  const [live, setLive] = useState(true);
  const history = Array.from({ length: 10 }, (_, i) => readings[(step + i) % readings.length]);
  return (
    <div className="flex min-w-0 w-full max-w-md flex-col gap-4">
      <MetricHero label="Decode speed" value={history[9]} decimals={1} unit="tok/s" state={live ? "live" : "held"} history={history} />
      <MetricHero label="Queue" value={null} unit="requests" />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" disabled={!live} onClick={() => setStep((s) => s + 1)}>Take a reading</Button>
        <Button size="sm" variant="ghost" onClick={() => setLive((v) => !v)}>{live ? "Stop the model" : "Start the model"}</Button>
      </div>
    </div>
  );
}

const SAMPLES = [
  [120, 310], [134, 290], [162, 340], [158, 420], [190, 510], [176, 470],
  [141, 380], [128, 330], [150, 360], [183, 450], [171, 400], [149, 350],
];
const clockAt = (minute: number) => `14:${String(minute).padStart(2, "0")}`;

export function MetricChartGroupDemo() {
  const requests = SAMPLES.map(([req], i) => ({ x: i * 5, values: { req } }));
  const latency = SAMPLES.map(([, ms], i) => ({ x: i * 5, values: { ms } }));
  return (
    <div className="flex min-w-0 w-full max-w-2xl flex-col gap-4">
      <MetricChartGroup>
        <div>
          <p className="m-0 mb-1 text-xs font-medium">Requests per minute</p>
          <MetricChart ariaLabel="Requests per minute" data={requests} series={[{ key: "req", label: "Requests" }]} formatX={clockAt} height={140} />
        </div>
        <div>
          <p className="m-0 mb-1 text-xs font-medium">Time to first token, ms</p>
          <MetricChart ariaLabel="Time to first token" data={latency} series={[{ key: "ms", label: "First token" }]} formatX={clockAt} height={140} />
        </div>
      </MetricChartGroup>
    </div>
  );
}

export function StackedProgressDemo() {
  const [cached, setCached] = useState(true);
  const hit = cached ? 2600 : 0;
  const computed = cached ? 700 : 3300;
  return (
    <div className="flex min-w-0 w-full max-w-sm flex-col gap-2">
      <div className="flex justify-between gap-3 text-xs">
        <span className="font-medium">Prefill</span>
        <span className="tabular-nums text-muted-foreground">3,300 of 4,000 tokens</span>
      </div>
      <StackedProgress
        label="Prefill"
        total={4000}
        height={6}
        segments={[
          { value: hit, tone: "info", label: `From cache ${hit} tokens` },
          { value: computed, tone: "neutral", label: `Computed ${computed} tokens` },
        ]}
      />
      <p className="m-0 text-xs text-muted-foreground">{hit.toLocaleString("en-US")} from cache, {computed.toLocaleString("en-US")} computed</p>
      <Button size="sm" variant="secondary" className="self-start" onClick={() => setCached((v) => !v)}>
        {cached ? "Clear the cache" : "Warm the cache"}
      </Button>
    </div>
  );
}

export function UnitValueDemo() {
  const [measured, setMeasured] = useState(false);
  const rows = [
    { label: "Weights in memory", node: <UnitValue value="18.2" unit="GB" /> },
    { label: "Context window", node: <UnitValue value="128" unit="K tokens" /> },
    { label: "Decode speed", node: measured ? <UnitValue value="42" unit="tok/s" /> : <EmptyValue label="Not measured" why="Run a benchmark to measure this model." /> },
    { label: "Cold start", node: <EmptyValue label="No cold start yet" /> },
  ];
  return (
    <div className="flex min-w-0 w-full max-w-sm flex-col gap-3">
      <dl className="m-0 space-y-1 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 py-2">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="m-0 text-end">{row.node}</dd>
          </div>
        ))}
      </dl>
      <Button size="sm" variant="secondary" className="self-start" onClick={() => setMeasured((v) => !v)}>
        {measured ? "Discard the result" : "Run benchmark"}
      </Button>
    </div>
  );
}

export function IconTileDemo() {
  const rows = [
    { icon: <Server />, name: "Build server", note: "8 cores, idle" },
    { icon: <Database />, name: "Artifact store", note: "212 GB used" },
    { icon: <ShieldCheck />, name: "Signing service", note: "Certificate valid" },
  ];
  return (
    <div className="flex min-w-0 w-full max-w-sm flex-col gap-3">
      {rows.map((row, i) => (
        <div key={row.name} className="flex items-center gap-3">
          <IconTile bordered={i === 2} className="[&>svg]:size-4">{row.icon}</IconTile>{/* design-ok: the demo of IconTile itself */}
          <div className="min-w-0">
            <p className="m-0 truncate text-sm font-medium">{row.name}</p>
            <p className="m-0 truncate text-xs text-muted-foreground">{row.note}</p>
          </div>
        </div>
      ))}
      <div className="flex items-center gap-2 pt-1">
        <IconTile size="sm" shape="circle" className="text-2xs font-medium" label="Mara Lin">ML</IconTile> {/* design-ok: the demo of IconTile itself */}
        <IconTile size="sm" shape="circle" className="text-2xs font-medium" label="Theo Park">TP</IconTile> {/* design-ok: the demo of IconTile itself */}
        <IconTile size="sm" shape="circle" className="text-2xs font-medium" label="Ana Ruiz">AR</IconTile> {/* design-ok: the demo of IconTile itself */}
        <span className="text-xs text-muted-foreground">Platform team</span>
      </div>
    </div>
  );
}

const DEPLOYS = [
  "gateway 2.14.0", "worker 2.14.0", "scheduler 1.9.3", "gateway 2.13.4", "indexer 0.8.1",
  "worker 2.13.2", "scheduler 1.9.2", "gateway 2.13.3", "web 5.2.0", "indexer 0.8.0",
  "worker 2.13.1", "gateway 2.13.2",
];
const REGIONS = ["eu-central", "eu-west", "us-east", "us-west", "ap-south", "ap-northeast", "sa-east", "me-central"];

export function ScrollAreaDemo() {
  return (
    <div className="flex min-w-0 w-full max-w-xs flex-col gap-3">
      <ScrollArea className="h-52 w-full rounded-2xl border border-border bg-card">
        <ul className="m-0 list-none px-3 py-1">
          {DEPLOYS.map((name, i) => (
            <li key={name} className="flex items-baseline justify-between gap-3 py-1.5 text-sm">
              <span className="truncate">{name}</span>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">#{412 - i}</span>
            </li>
          ))}
        </ul>
      </ScrollArea>
      <ScrollArea className="min-w-0 w-full whitespace-nowrap rounded-2xl border border-border bg-card">
        <div className="flex w-max gap-2 p-3">
          {REGIONS.map((region) => <Badge key={region} variant="outline">{region}</Badge>)}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}

export function CardPartsDemo() {
  const [limit, setLimit] = useState(5);
  return (
    <Card className="min-w-0 w-full max-w-sm">
      <CardHeader>
        <CardTitle>Monthly usage</CardTitle>
        <CardDescription>Resets on the 1st.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="m-0 text-2xl font-semibold tabular-nums">2,481,930</p>
        <p className="m-0 text-xs text-muted-foreground">tokens of {limit},000,000</p>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={() => setLimit((v) => (v === 5 ? 10 : 5))}>
          {limit === 5 ? "Raise the limit" : "Restore the limit"}
        </Button>
      </CardFooter>
    </Card>
  );
}

const FIRST_LINES: LogLine[] = [
  { id: 1, time: "12:00:00.104", level: "info", source: "http", text: "listening on 8000" },
  { id: 2, time: "12:00:00.982", level: "debug", source: "engine", text: "warming the cache" },
  { id: 3, time: "12:00:02.310", level: "warn", source: "engine", text: "memory is \u001b[33m82%\u001b[0m used" },
  { id: 4, time: "12:00:03.551", level: "error", source: "http", text: "request failed", data: { status: 503, request: "req_8f2c" } },
  { id: 5, time: "12:00:04.020", level: "info", source: "http", text: "retry succeeded" },
];
const MORE_LINES: Omit<LogLine, "id" | "time">[] = [
  { level: "info", source: "http", text: "POST /v1/chat/completions 200" },
  { level: "debug", source: "engine", text: "reused 1,820 cached tokens" },
  { level: "info", source: "scheduler", text: "2 requests in the batch" },
  { level: "warn", source: "http", text: "client closed the stream early" },
];

export function LogViewerDemo() {
  const [lines, setLines] = useState<LogLine[]>(FIRST_LINES);
  const add = () =>
    setLines((now) => [
      ...now,
      ...[0, 1, 2].map((offset) => {
        const id = now.length + offset + 1;
        const second = id % 60;
        return { id, time: `12:00:${String(second).padStart(2, "0")}.000`, ...MORE_LINES[id % MORE_LINES.length] };
      }),
    ]);
  return (
    <LogViewer
      className="min-w-0 w-full max-w-2xl"
      heightClass="h-40"
      lines={lines}
      toolbar={<Button size="sm" variant="secondary" onClick={add}>Add lines</Button>}
    />
  );
}

export function RecordListDemo() {
  const [keys, setKeys] = useState([
    { id: "ci", name: "CI pipeline", used: "4 min ago", scope: "Chat, embeddings", on: true },
    { id: "web", name: "Web app", used: "1 h ago", scope: "Chat", on: true },
    { id: "old", name: "Migration script", used: "3 weeks ago", scope: "All routes", on: false },
  ]);
  return (
    <RecordList surface="card" className="min-w-0 w-full max-w-xl">
      {keys.map((key) => (
        <RecordRow
          key={key.id}
          icon={<KeyRound />}
          title={key.name}
          badges={key.on ? null : <Badge variant="outline">Paused</Badge>}
          meta={key.used}
          description={key.scope}
          actions={
            <Button size="sm" variant="ghost" onClick={() => setKeys((now) => now.map((k) => (k.id === key.id ? { ...k, on: !k.on } : k)))}>
              {key.on ? "Pause" : "Resume"}
            </Button>
          }
          detail={
            <p className="m-0 text-muted-foreground">
              Created 2026-11-04 by Mara Lin. Limited to 120 requests a minute.
            </p>
          }
        />
      ))}
    </RecordList>
  );
}

export function SectionCardDemo() {
  const [keys, setKeys] = useState(3);
  return (
    <div className="flex min-w-0 w-full max-w-xl flex-col gap-3">
      <SectionCard
        icon={<KeyRound />}
        title="Access keys"
        description="Who may call this gateway"
        action={<Button size="sm" variant="secondary" onClick={() => setKeys((n) => n + 1)}>Add key</Button>}
      >
        <p className="m-0 text-ui text-muted-foreground">{keys} keys are active.</p>
      </SectionCard>
      <SectionCard collapsible title="Sampling defaults" description="Used when a request names none">
        <p className="m-0 text-ui text-muted-foreground">Temperature 0.7, top p 0.9, at most 2,048 tokens.</p>
      </SectionCard>
    </div>
  );
}

export function SectionRowDemo() {
  const [all, setAll] = useState(false);
  const builds = [
    ["main", "Passed in 4 min"],
    ["release/2.14", "Passed in 6 min"],
    ["fix/stream-close", "Failed at tests"],
    ["docs/quotas", "Passed in 2 min"],
  ];
  return (
    <div className="min-w-0 w-full max-w-lg">
      <SectionRow
        title="Recent builds"
        action={<Button variant="ghost" size="sm" onClick={() => setAll((v) => !v)}>{all ? "Show fewer" : "View all"}</Button>}
      />
      <RecordList surface="card">
        {builds.slice(0, all ? builds.length : 2).map(([branch, result]) => (
          <RecordRow key={branch} title={branch} meta={result} />
        ))}
      </RecordList>
    </div>
  );
}

export function TraceInspectorDemo() {
  return (
    <div className="min-w-0 w-full max-w-xl px-2">
      <TraceInspector
        status={{ label: "Completed", tone: "success" }}
        title="Chat completion"
        id="req_8f2c91a0d4e74b21"
        summary="Most of the time went to decoding the answer."
        figures={[
          { label: "Total", value: "4.2", unit: "s" },
          { label: "First token", value: "1.8", unit: "s" },
          { label: "Decode", value: "42", unit: "tok/s" },
        ]}
        spans={[
          { id: "q", track: "Queue", start: 0, end: 200, label: "queued", tone: "neutral" },
          { id: "p", track: "GPU", start: 200, end: 1800, label: "prefill", tone: "info" },
          { id: "d", track: "GPU", start: 1800, end: 4200, label: "decode", tone: "success" },
        ]}
        sections={[
          { key: "prompt", title: "Prompt", content: "Summarise last night's failed builds.", defaultOpen: true },
          { key: "reply", title: "Response", content: "One build failed: fix/stream-close, at the tests step." },
        ]}
      />
    </div>
  );
}

const PAGES = ["Installation", "Routing models", "Keys and quotas", "Reading the logs"];

export function PageTurnDemo() {
  const [at, setAt] = useState(1);
  const link = (index: number) => (PAGES[index] ? { href: `#page-${index}`, title: PAGES[index] } : undefined);
  return (
    <div
      className="flex min-w-0 w-full max-w-xl flex-col gap-3"
      onClickCapture={(event) => {
        const anchor = (event.target as HTMLElement).closest("a");
        if (!anchor) return;
        event.preventDefault();
        setAt(Number(anchor.getAttribute("href")?.split("-")[1] ?? at));
      }}
    >
      <p className="m-0 text-sm font-medium">{PAGES[at]}</p>
      <PageTurn previous={link(at - 1)} next={link(at + 1)} />
    </div>
  );
}

export function FigureGridDemo() {
  return (
    <FigureGrid dividers className="min-w-0 w-full max-w-2xl text-start">
      <Figure label="Requests" value="12,408" hint="last 24 h" />
      <Figure label="Median time to first token" value="212" unit="ms" />
      <Figure label="Errors" value="0.3" unit="%" />
      <Figure label="Cache hits" value="81" unit="%" />
    </FigureGrid>
  );
}

export function AuthShellDemo() {
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"out" | "missing" | "in">("out");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setState(password ? "in" : "missing");
  };
  return (
    <div className="min-w-0 w-full max-w-md overflow-hidden rounded-2xl border border-border">
      <AuthShell
        className="min-h-0 px-4 py-6"
        brand={<span className="text-[15px] font-semibold">Relay Gateway</span>}
        title={state === "in" ? "Signed in" : "Sign in"}
        error={state === "missing" ? "Enter your password." : undefined}
        footer={state === "in" ? undefined : "Accounts are created by your team admin."}
      >
        {state === "in" ? (
          <Button variant="secondary" className="w-full" onClick={() => { setPassword(""); setState("out"); }}>Sign out</Button>
        ) : (
          <form className="space-y-3" onSubmit={submit} noValidate>
            <div>
              <Label htmlFor="gallery-auth-email">Email</Label>
              <Input id="gallery-auth-email" type="email" autoComplete="off" defaultValue="mara@example.com" />
            </div>
            <div>
              <Label htmlFor="gallery-auth-password">Password</Label>
              <Input id="gallery-auth-password" type="password" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button type="submit" variant="primary" className="w-full">Continue</Button>
          </form>
        )}
      </AuthShell>
    </div>
  );
}

export function MembershipCardDemo() {
  return (
    <div className="min-w-0 w-full max-w-md">
      <MembershipCard
        brand="Relay Teams"
        badge={{ label: "Team", icon: <Users className="h-3 w-3" /> }}
        watermark={<Zap className="h-48 w-48" />}
        label="Plan"
        status="Active, renews 2027-01-24"
        stats={[
          { value: "5M", label: "tokens a month" },
          { value: "12", label: "seats" },
          { value: "120", label: "req / min" },
        ]}
      />
    </div>
  );
}

export function ProseArticleDemo() {
  return (
    <ProseArticle className="min-w-0 w-full px-0 py-0">
      <h2>How requests are routed</h2>
      <p>
        The gateway reads the model named in a request and picks the first healthy host that serves it. A host that
        fails twice in a minute is set aside, then tried again after a short pause.
      </p>
      <h3>When every host is busy</h3>
      <p>
        The request waits in line for up to thirty seconds. After that the caller receives <code>503</code> with the
        time to try again.
      </p>
    </ProseArticle>
  );
}

export function TagListDemo() {
  const [wide, setWide] = useState(false);
  const rows = [
    { name: "Mara Lin", tags: ["admin", "billing", "deploys", "on-call"] },
    { name: "Theo Park", tags: ["deploys", "models", "logs", "keys", "quotas"] },
    { name: "Ana Ruiz", tags: ["viewer"] },
  ];
  return (
    <div className="flex min-w-0 w-full max-w-md flex-col gap-3">
      <div className={wide ? "w-full" : "min-w-0 w-full max-w-64"}>
        {rows.map((row) => (
          <div key={row.name} className="flex items-center gap-3 py-1.5">
            <span className="w-20 shrink-0 truncate text-sm">{row.name}</span>
            <TagList tags={row.tags} className="min-w-0 flex-1" />
          </div>
        ))}
      </div>
      <Button size="sm" variant="secondary" className="self-start" onClick={() => setWide((v) => !v)}>
        {wide ? "Narrow the column" : "Widen the column"}
      </Button>
    </div>
  );
}

export function TableStateDemo() {
  const [state, setState] = useState<"empty" | "loading" | "found">("empty");
  return (
    <div className="flex min-w-0 w-full max-w-lg flex-col gap-3">
      {state === "found" ? (
        <RecordList surface="card">
          <RecordRow title="Nightly batch" meta="4 min" />
          <RecordRow title="Index rebuild" meta="1 h" />
        </RecordList>
      ) : (
        <TableState surface="card" loading={state === "loading"}>
          {state === "loading" ? "Loading jobs…" : "No jobs match those filters."}
        </TableState>
      )}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => setState("loading")}>Reload</Button>
        <Button size="sm" variant="ghost" onClick={() => setState("found")}>Clear filters</Button>
        <Button size="sm" variant="ghost" onClick={() => setState("empty")}>Filter to failed</Button>
      </div>
    </div>
  );
}

export function BackLinkDemo() {
  const [inside, setInside] = useState(true);
  return (
    <div
      className="min-w-0 w-full max-w-sm"
      onClickCapture={(event) => {
        if (!(event.target as HTMLElement).closest("a")) return;
        event.preventDefault();
        setInside(false);
      }}
    >
      {inside ? (
        <div className="flex flex-col items-start gap-2">
          <BackLink href="#changelog">Back to the changelog</BackLink>
          <p className="m-0 text-base font-semibold">Gateway 2.14</p>
          <p className="m-0 text-sm text-muted-foreground">Streams now close cleanly when the caller leaves.</p>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-2">
          <p className="m-0 text-base font-semibold">Changelog</p>
          <Button size="sm" variant="secondary" onClick={() => setInside(true)}>Open Gateway 2.14</Button>
        </div>
      )}
    </div>
  );
}

export function DashboardPageDemo() {
  const [runners, setRunners] = useState(3);
  return (
    <div className="min-w-0 w-full max-w-2xl overflow-hidden rounded-2xl border border-border p-4">
      <DashboardPage width="5xl" className="space-y-4">
        <div>
          <SectionRow
            title="Build farm"
            action={<Button size="sm" variant="secondary" onClick={() => setRunners((n) => n + 1)}>Add runner</Button>}
          />
          <StatGrid columns={2} className="gap-3">
            <StatCard icon={Server} label="Runners" value={String(runners)} />
            <StatCard icon={Activity} label="Builds today" value="48" />
          </StatGrid>
        </div>
        <SectionCard icon={<Terminal />} title="Queue">
          <p className="m-0 text-ui text-muted-foreground">Nothing is waiting.</p>
        </SectionCard>
      </DashboardPage>
    </div>
  );
}

const RUN_STEPS: { phase: AgentRunState; label: string }[] = [
  { phase: "thinking", label: "Thinking…" },
  { phase: "acting", label: "Reading the build log…" },
  { phase: "observing", label: "Reviewing the results…" },
  { phase: "reflecting", label: "Checking the fix…" },
  { phase: "responding", label: "Writing the reply…" },
  { phase: "waiting", label: "Waiting for approval" },
  { phase: "completed", label: "Turn completed" },
  { phase: "failed", label: "Test run failed" },
  { phase: "cancelled", label: "Stopped by you" },
];

export function AgentRunStatusDemo() {
  const [step, setStep] = useState(0);
  return (
    <div className="flex min-w-0 w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <AgentRunStatus {...RUN_STEPS[step]} elapsed={`${(step + 1) * 4}s`} />
        <Button size="sm" variant="secondary" onClick={() => setStep((s) => (s + 1) % RUN_STEPS.length)}>Next step</Button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-x-4">
        {RUN_STEPS.map((run) => <AgentRunStatus key={run.phase} {...run} />)}
        <AgentRunStatus label="Paused" phase="acting" active={false} />
      </div>
    </div>
  );
}

export function ChatQuoteDemo() {
  const passage = "The runner ran out of disk while unpacking the cache.";
  return (
    <div className="flex h-72 min-w-0 w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border">
      <ChatMessageList className="px-3">
        <div data-message-id="gallery-cause">
          <ChatMessage role="assistant" name="Assistant">
            {passage} The two builds after it passed, because a cleanup job freed 40 GB in between.
          </ChatMessage>
        </div>
        <ChatMessage role="user" name="Mara">How much is free on it now?</ChatMessage>
        <ChatMessage role="assistant" name="Assistant">62 GB of 200 GB. Most of the rest is cached images.</ChatMessage>
        <ChatMessage role="user" name="Mara">
          <ChatQuote text={passage} messageId="gallery-cause" />
          Can we stop that from happening again?
        </ChatMessage>
        <ChatMessage role="assistant" name="Assistant">
          Yes. Run the cleanup before each build when less than 20 GB is free, and keep only the two newest caches.
        </ChatMessage>
      </ChatMessageList>
    </div>
  );
}

const VERSIONS = [
  "The deploy finished. All three hosts run 2.14.0.",
  "Gateway 2.14.0 is live on all three hosts. No errors in the first ten minutes.",
  "Done: 3 of 3 hosts on 2.14.0, error rate unchanged at 0.3%.",
];

export function MessageVersionsDemo() {
  const [index, setIndex] = useState(2);
  return (
    <div className="flex min-w-0 w-full max-w-md flex-col items-start gap-2">
      <p className="m-0 min-h-10 text-sm">{VERSIONS[index]}</p>
      <MessageVersions index={index} count={VERSIONS.length} onChange={setIndex} />
    </div>
  );
}

const WORDS: Record<"en" | "de", Record<string, string>> = {
  en: { placeholder: "Choose a region", search: "Search regions", clearSearch: "Clear", noOptions: "No regions found" },
  de: { placeholder: "Region wählen", search: "Regionen suchen", clearSearch: "Leeren", noOptions: "Keine Region gefunden" },
};
// one factory per language, made once, so the provider's value only changes with the language
const adapterFor = (lang: "en" | "de"): TranslateFactory => () => (key) => WORDS[lang][key] ?? key;
const TRANSLATORS = { en: adapterFor("en"), de: adapterFor("de") };

function RegionPicker() {
  const [region, setRegion] = useState("");
  return (
    <CustomSelect
      searchable
      value={region}
      onChange={setRegion}
      options={[
        { value: "fra", label: "Frankfurt" },
        { value: "iad", label: "Virginia" },
        { value: "nrt", label: "Tokyo" },
      ]}
    />
  );
}

export function YunUIProviderDemo() {
  const outer = useYunUI();
  const [lang, setLang] = useState<"en" | "de">("de");
  return (
    <div className="flex min-h-64 min-w-0 w-full max-w-xs flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {(["en", "de"] as const).map((code) => (
          <Button key={code} size="sm" variant={lang === code ? "secondary" : "ghost"} aria-pressed={lang === code} onClick={() => setLang(code)}>
            {code === "en" ? "English" : "Deutsch"}
          </Button>
        ))}
      </div>
      <YunUIProvider adapters={{ ...outer, useT: TRANSLATORS[lang] }}>
        <RegionPicker />
      </YunUIProvider>
      <p className="m-0 text-xs text-muted-foreground">Open the list: its words come from the adapter, not from the component.</p>
    </div>
  );
}
