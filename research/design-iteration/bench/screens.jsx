import { useEffect, useMemo, useState } from "react";
import * as Y from "../../../dist/index.js";
import * as P from "../../../dist/patterns.js";
import * as C from "../../../dist/charts.js";
import * as A from "../../../dist/ai.js";
import { MarkdownRenderer } from "../../../dist/content.js";
import { CodeScreen, DataTableScreen, Gallery, PickerScreen } from "./large.jsx";

// Props are passed as the hosts pass them: arrays and handlers made in render.
const md = (i) => `Answer ${i} with **bold**, a [link](https://a.example) and a list:\n\n- first point about the thing\n- second point, \`inline code\`\n\n${i % 3 === 0 ? "```ts\nexport const add = (a: number, b: number) => a + b;\nconsole.log(add(1, 2));\n```\n\n" : ""}${i % 5 === 0 ? "| name | value |\n| --- | --- |\n| alpha | 1 |\n| beta | 2 |\n" : ""}`;
// Everything is written inline, as the owner's apps write it: a new function and new elements on every render.
const COUNT = Number(new URLSearchParams(location.search).get("n") ?? 200);

function Chat() {
  const [messages, setMessages] = useState(() => Array.from({ length: COUNT }, (_, i) => i % 2
    ? { id: `m${i}`, role: "assistant", name: "Model", content: md(i), ...(i % 10 === 1 ? { tools: [{ kind: "tool", id: `t${i}`, verb: "Search", summary: "the docs", status: "done", icon: "search" }] } : null) }
    : { id: `m${i}`, role: "user", content: `Question number ${i}, with a little more text to wrap.` }));
  const [value, setValue] = useState("");
  window.__ops = {
    prepend: (count) => setMessages((all) => [...Array.from({ length: count }, (_, i) => ({ id: `old${all.length}-${i}`, role: i % 2 ? "assistant" : "user", name: "Model", content: i % 2 ? md(i) : `Older question ${i}` })), ...all]),
    stream: (perSecond, seconds) => new Promise((done) => {
      const id = `live${performance.now()}`;
      setMessages((all) => [...all, { id, role: "assistant", name: "Model", content: "", streaming: true }]);
      let n = 0;
      // a reply as models write one: paragraphs, a short list, a code block, again and again
      const reply = "## Heading\n\nA paragraph of plain words with **bold** and `code` in it, long enough to wrap onto a second line of the column.\n\n- first point about the thing\n- second point with `detail`\n- third point\n\nAnother paragraph that follows the list and says a little more about it.\n\n```ts\nconst total = items.reduce((sum, item) => sum + item.value, 0);\nif (total > limit) {\n  throw new Error(\"over\");\n}\nreturn total;\n```\n\n";
      const words = reply.repeat(8).match(/\S+\s*/g);
      const timer = setInterval(() => {
        n += 1;
        setMessages((all) => all.map((m) => (m.id === id ? { ...m, content: m.content + words[n - 1], streaming: n < perSecond * seconds } : m)));
        if (n >= perSecond * seconds) { clearInterval(timer); done(n); }
      }, 1000 / perSecond);
    }),
  };
  return <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
    <A.AgentChat messages={messages.map((m) => (m.role === "assistant" ? { ...m, actions: <button type="button" onClick={() => setValue(m.id)}>Copy</button>, sources: [{ id: "s", name: "Docs", href: "https://a.example" }] } : m))} renderContent={(text, { streaming }) => <MarkdownRenderer content={text} streaming={streaming} onCodeEdit={undefined} />} composer={{ value, onChange: setValue, onSend: () => setValue(""), placeholder: "Type here" }} />
  </div>;
}

function Agent() {
  const [tick, setTick] = useState(0);
  const blocks = Array.from({ length: 150 }, (_, i) => ({ kind: "tool", id: `t${i}`, verb: "Read", summary: `file number ${i}.ts`, status: i === 149 ? "running" : "done", icon: "file", ...(i === 149 ? { startedAt: Date.now() - 4000 } : null) }));
  window.__ops = { tick: () => setTick((t) => t + 1) };
  return <div className="mx-auto max-w-2xl space-y-4 p-4">
    <A.AgentPlan items={Array.from({ length: 20 }, (_, i) => ({ id: `p${i}`, label: `Step ${i}`, status: i < 8 ? "done" : i === 8 ? "running" : "pending" }))} elapsedMs={42000 + tick * 1000} />
    <A.AgentJobCard title="Index the archive" status="running" done={3 + (tick % 5)} total={10} statusText={`Reading ${tick}`} onCancel={() => {}} />
    <A.AgentTimeline blocks={blocks} labels={{ summary: ({ steps }) => `${steps} steps`, toolOutput: (verb) => `${verb} output` }} onToggleRow={() => {}} />
  </div>;
}

function Dashboard() {
  const [seed, setSeed] = useState(1);
  const value = (i) => Math.round(50 + 40 * Math.sin((i + seed * 3) / 9) + ((i * 37 + seed) % 11));
  const points = Array.from({ length: 500 }, (_, i) => ({ x: i, values: { a: value(i), b: value(i + 20) } }));
  const numbers = points.map((p) => p.values.a);
  window.__ops = { tick: () => setSeed((s) => s + 1) };
  return <div className="space-y-4 p-4">
    <div className="grid grid-cols-6 gap-3">{Array.from({ length: 12 }, (_, i) => <P.StatCard key={i} label={`Metric ${i}`} value={String(value(i))} trend={{ value: 2.5, positive: true }} />)}</div>
    <div className="grid grid-cols-2 gap-4">
      <Y.AreaChart data={numbers} ariaLabel="area" />
      <C.ColumnChart data={numbers.map((v, i) => ({ id: `c${i}`, label: `${i}`, value: v }))} ariaLabel="columns" />
      <Y.TimeSeriesChart data={points} series={[{ key: "a", label: "A" }, { key: "b", label: "B" }]} ariaLabel="series" />
      <C.MetricChart data={points} series={[{ key: "a", label: "A" }, { key: "b", label: "B" }]} ariaLabel="metric" />
      <Y.Sparkline data={numbers} width={300} height={40} />
      <Y.SegmentedBar segments={[{ id: "a", label: "A", value: value(1) }, { id: "b", label: "B", value: value(2) }]} ariaLabel="share" />
    </div>
  </div>;
}

// ?v=plain: the same rows as plain elements with the same classes; ?v=nomenu: without the row menu; ?v=button: its trigger alone
const variant = new URLSearchParams(location.search).get("v");
function Lists() {
  const rows = useMemo(() => Array.from({ length: Number(new URLSearchParams(location.search).get("n") ?? 1000) }, (_, i) => ({ id: i, name: `Item ${i}`, state: i % 3 ? "Active" : "Paused" })), []);
  const [sort, setSort] = useState(1);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(() => new Set());
  const shown = rows.filter((r) => r.name.includes(query)).sort((a, b) => sort * (a.id - b.id));
  window.__ops = { sort: () => setSort((s) => -s), all: () => setPicked((p) => new Set(p.size ? [] : rows.map((r) => r.id))) };
  return <div className="p-4">
    <Y.Input aria-label="filter" value={query} onChange={(e) => setQuery(e.target.value)} />
    <Y.Table><Y.TableHeader><Y.TableRow><Y.TableHead>pick</Y.TableHead><Y.TableHead>name</Y.TableHead><Y.TableHead>state</Y.TableHead><Y.TableHead>actions</Y.TableHead></Y.TableRow></Y.TableHeader>
      <Y.TableBody>{variant === "plain" ? shown.map((r) => <tr key={r.id} className="border-b border-hairline">
        <td className="px-4 py-3"><input type="checkbox" aria-label={r.name} checked={picked.has(r.id)} onChange={(e) => setPicked((p) => { const n = new Set(p); e.target.checked ? n.add(r.id) : n.delete(r.id); return n; })} /></td>
        <td className="px-4 py-3">{r.name}</td>
        <td className="px-4 py-3"><span className="badge">{r.state}</span></td>
        <td className="px-4 py-3"><button type="button" aria-label="Open" className="btn h-7 w-7"><span>o</span></button><button type="button" className="btn btn-ghost btn-sm">More</button></td>
      </tr>) : shown.map((r) => <Y.TableRow key={r.id}>
        <Y.TableCell><Y.Checkbox aria-label={r.name} checked={picked.has(r.id)} onCheckedChange={(on) => setPicked((p) => { const n = new Set(p); on ? n.add(r.id) : n.delete(r.id); return n; })} /></Y.TableCell>
        <Y.TableCell>{r.name}</Y.TableCell>
        <Y.TableCell><Y.Badge variant={r.id % 3 ? "success" : "warning"}>{r.state}</Y.Badge></Y.TableCell>
        <Y.TableCell>
          <Y.IconButton size="sm" label="Open" icon={<span>o</span>} />
          {variant === "nomenu" ? null : variant === "button" ? <Y.Button size="sm" variant="ghost">More</Y.Button> : <Y.DropdownMenu><Y.DropdownMenuTrigger asChild><Y.Button size="sm" variant="ghost">More</Y.Button></Y.DropdownMenuTrigger><Y.DropdownMenuContent><Y.DropdownMenuItem onSelect={() => {}}>Rename</Y.DropdownMenuItem></Y.DropdownMenuContent></Y.DropdownMenu>}
        </Y.TableCell>
      </Y.TableRow>)}</Y.TableBody></Y.Table>
  </div>;
}

const OPTIONS = Array.from({ length: 500 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }));
function Forms() {
  const [form, setForm] = useState({});
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  window.__ops = {};
  // ?v=k3: the Input being typed in and the ten fields of one kind (0 Input, 1 Select, 2 Picker, 3 Switch, 4 Slider, 5 Combobox)
  return <div className="grid grid-cols-3 gap-3 p-4">{Array.from({ length: 60 }, (_, i) => {
    if (variant?.startsWith("k") && i && i % 6 !== Number(variant.slice(1))) return null;
    const k = `f${i}`;
    switch (i % 6) {
      case 0: return <Y.Input key={k} aria-label={k} value={form[k] ?? ""} onChange={(e) => set(k)(e.target.value)} />;
      case 1: return <Y.Select key={k} value={form[k] ?? "a"} onValueChange={set(k)}><Y.SelectTrigger aria-label={k}><Y.SelectValue /></Y.SelectTrigger><Y.SelectContent>{["a", "b", "c"].map((v) => <Y.SelectItem key={v} value={v}>{v}</Y.SelectItem>)}</Y.SelectContent></Y.Select>;
      case 2: return <Y.Picker key={k} aria-label={k} options={OPTIONS} value={form[k] ?? "v1"} onChange={set(k)} />;
      case 3: return <Y.Switch key={k} aria-label={k} checked={!!form[k]} onCheckedChange={set(k)} />;
      case 4: return <Y.Slider key={k} aria-label={k} value={[form[k] ?? 30]} max={100} onValueChange={(v) => set(k)(v[0])} />;
      default: return <Y.Combobox key={k} options={OPTIONS.slice(0, 50)} value={form[k] ?? ""} onChange={set(k)} />;
    }
  })}</div>;
}

function Shell() {
  const [dialog, setDialog] = useState(false), [sheet, setSheet] = useState(false), [palette, setPalette] = useState(false), [query, setQuery] = useState(""), [brand, setBrand] = useState("blue");
  const sections = Array.from({ length: 4 }, (_, s) => ({ title: `Group ${s}`, items: Array.from({ length: 8 }, (_, i) => ({ href: `/${s}/${i}`, label: `Page ${s}.${i}` })) }));
  const items = Array.from({ length: 500 }, (_, i) => ({ id: `c${i}`, title: `Command ${i}`, onSelect: () => setPalette(false) })).filter((c) => c.title.includes(query));
  window.__ops = {
    theme: () => document.documentElement.classList.toggle("dark"),
    brand: () => { const next = brand === "blue" ? "orange" : "blue"; setBrand(next); Object.assign(document.documentElement.dataset, { brand: next, accentSource: "brand" }); },
    closeAll: () => { setDialog(false); setSheet(false); setPalette(false); },
  };
  return <div>
    <A.Navbar appName="Host" links={[{ href: "/", label: "Home" }, { href: "/a", label: "Apps" }]} currentPath="/" />
    <P.Sidebar appName="Host" sections={sections} currentPath="/0/1" layout="inline" />
    <div className="p-4 flex gap-2"><Y.Button onClick={() => setDialog(true)}>Open dialog</Y.Button><Y.Button onClick={() => setSheet(true)}>Open sheet</Y.Button><Y.Button onClick={() => setPalette(true)}>Open palette</Y.Button></div>
    <Y.Dialog open={dialog} onOpenChange={setDialog}><Y.DialogContent><Y.DialogHeader><Y.DialogTitle>Title</Y.DialogTitle><Y.DialogDescription>Text</Y.DialogDescription></Y.DialogHeader></Y.DialogContent></Y.Dialog>
    <Y.Sheet open={sheet} onClose={() => setSheet(false)} title="Sheet">content</Y.Sheet>
    <Y.CommandPalette open={palette} onClose={() => setPalette(false)} query={query} onQueryChange={setQuery} items={items} />
  </div>;
}

export const screens = { chat: Chat, agent: Agent, dashboard: Dashboard, lists: Lists, forms: Forms, shell: Shell, datatable: DataTableScreen, gallery: Gallery, picker: PickerScreen, code: CodeScreen };
