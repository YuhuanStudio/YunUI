import { createElement as h, Component, Fragment, useState } from "react";
import { flushSync } from "react-dom";

const noop = () => {};
const options = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }];
const points = Array.from({ length: 30 }, (_, i) => ({ x: i, values: { a: (i * 7) % 13 } }));
// Every export gets these; what needs a shape of its own is below.
const GENERIC = {
  children: "Label", label: "Label", title: "Title", name: "Name", description: "Text", value: "a", text: "Text",
  options, onChange: noop, onClose: noop, onClick: noop, onOpenChange: noop, onValueChange: noop, onSelect: noop, ariaLabel: "label", "aria-label": "label",
};
const OVERRIDES = {
  AreaChart: { data: [1, 4, 2, 6], children: undefined }, Sparkline: { data: [1, 4, 2, 6], children: undefined }, SparklineTip: { data: [1, 4, 2], readout: (v) => String(v), children: undefined },
  ColumnChart: { data: options.map((o, i) => ({ id: o.value, label: o.label, value: i + 1 })) },
  TimeSeriesChart: { data: points, series: [{ key: "a", label: "A" }] }, MetricChart: { data: points, series: [{ key: "a", label: "A" }] },
  SegmentedBar: { segments: [{ id: "a", label: "A", value: 1 }, { id: "b", label: "B", value: 2 }] }, StackedProgress: { segments: [{ id: "a", label: "A", value: 1 }] },
  AgentTimeline: { blocks: [{ kind: "tool", id: "t", verb: "Read", summary: "x", status: "done", icon: "file" }], children: undefined },
  AgentPlan: { items: [{ id: "a", label: "Step", status: "done" }] }, AgentJobCard: { status: "running" }, AgentChat: { messages: [], composer: { value: "", onChange: noop, onSend: noop }, children: undefined },
  ChatComposer: { value: "", onSend: noop, children: undefined }, AgentReply: { content: "text" }, MarkdownRenderer: { content: "**a** b", children: undefined },
  CodeBlock: { code: "a = 1", children: "a = 1", language: "text" }, MermaidDiagram: { chart: "graph LR; a-->b" }, MathRenderer: { math: "x^2" }, InlineMath: { value: "x^2" }, BlockMath: { value: "x^2" },
  Pagination: { page: 1, totalPages: 5, onPageChange: noop }, SimplePagination: { page: 1, totalPages: 5, onPageChange: noop }, BlogPagination: { currentPage: 1, totalPages: 5, onPageChange: noop, getPageHref: () => "#" },
  Picker: { options, value: "a" }, CustomSelect: { options, value: "a" }, Combobox: { options, value: "a" }, SegmentedSelect: { options, value: "a" }, Segmented: { options, value: "a" }, SegmentedTray: { options, value: "a" }, SegmentedMultiSelect: { options, value: ["a"] },
  Calendar: { value: undefined, children: undefined }, DatePicker: { value: undefined, children: undefined },
  Sidebar: { appName: "App", sections: [{ items: [{ href: "/a", label: "A" }] }], layout: "inline", children: undefined }, Navbar: { appName: "App", children: undefined },
  NavTabs: { items: [{ id: "a", label: "A", href: "#" }], tabs: [{ id: "a", label: "A" }], activeId: "a", value: "a" },
  FAQ: { items: [{ question: "Q", answer: "A" }] }, ShortcutSheet: { groups: [], open: false }, Gauge: { value: 0.4 }, Progress: { value: 40, children: undefined },
  Input: { children: undefined, value: "a" }, Textarea: { children: undefined, value: "a" }, SearchInput: { children: undefined, value: "a" }, PasswordInput: { children: undefined, value: "a" }, NumberInput: { children: undefined, value: 3 },
  Slider: { value: [3], children: undefined }, Switch: { children: undefined }, Checkbox: { children: undefined }, Separator: { children: undefined }, Skeleton: { children: undefined }, Spinner: { children: undefined },
  Image: { src: "x.png", alt: "x", children: undefined }, ContentImage: { src: "x.png", alt: "x", children: undefined }, TextShimmer: { children: "Label" }, AnimatedNumber: { value: 12 }, MotionNumber: { value: 12 }, LiveNumber: { value: 12 }, LiveBar: { value: 0.5 }, LiveSparkline: { data: [1, 2], value: 1 },
  ContextMeter: { used: 10, limit: 100, segments: [] }, ContextBreakdown: { used: 10, limit: 100, segments: [], labels: {} },
  ModelCard: { model: { id: "a/b", name: "Model", developer: "a" } }, ModelSelect: { options, value: "a" }, ModelMultiSelect: { options, value: [] },
  RankedList: { items: [{ id: "a", label: "A", value: 1 }] }, RowList: { items: [{ id: "a", title: "A" }] }, Breadcrumb: { items: [{ label: "A", href: "#" }] }, Steps: { steps: [{ label: "A" }], current: 0 }, StepSlider: { steps: options, value: "a" },
};

// Components with props of their own shape, or that only live inside a parent: measured as a host writes them, the
// parts together with the parent they need. `plain` still copies whatever the whole probe drew.
const reply = { content: "text" };
const DATA = {
  AgentAvatar: { seed: "a", children: undefined }, AgentCompare: { columns: [{ id: "a", title: "A", reply }, { id: "b", title: "B", reply }], children: undefined },
  AgentJobCard: { status: "running", title: "Job", children: undefined }, ApprovalQuestion: { questions: [{ id: "q", title: "Q", type: "single", options: [{ id: "a", label: "A" }] }], activeQuestionId: "q", answers: {}, onAnswersChange: noop },
  ArchiveCalendar: { dates: ["2026-01-02"], href: () => "#" }, AutomationSentence: { parts: ["Every ", { id: "a", label: "day", value: "a", kind: "choice", options }] },
  BrandTile: { brand: "github", children: undefined }, CapabilitySelector: { selected: [], onChange: noop }, CategoryFilter: { categories: ["a", "b"], onSelect: noop },
  ChatSources: { sources: [{ id: "s", name: "Docs", href: "#" }] }, ConnectRequest: { requests: [{ id: "a", title: "A", service: "s" }] }, ContextCards: { chunks: [{ id: "a", title: "A", content: "text" }] },
  CredentialSetup: { fields: [{ id: "k", label: "Key" }], children: undefined }, DiffTable: { rows: [{ id: "a", primary: "A", category: "c", secondary: "s", change: "added" }], selectedIds: [] },
  FloatingPanel: { anchorRef: { current: null }, open: false }, LanguageSwitcher: { locales: [{ code: "en", label: "English" }], currentLocale: "en", onChange: noop },
  MediaEmptyState: { icon: "span", children: undefined }, MediaGallery: { items: [{ id: "a", url: "x.png", status: "succeeded" }] }, MediaInspector: { src: "x.png", alt: "x", result: "r", labels: { preview: "p", result: "r" }, children: undefined },
  ModelMultiSelect: { options: [{ id: "a/b", name: "Model" }], value: [] }, ModelSelect: { options: [{ id: "a/b", name: "Model" }], value: "a/b" }, ModelTypeIcon: { type: "chat", children: undefined },
  QuizCard: { questions: [{ id: "q", type: "single", prompt: "Q", choices: ["a", "b"] }], answers: {}, onAnswersChange: noop, onSubmit: noop }, SectionNav: { items: [{ id: "a", label: "A" }] },
  SettingsShell: { header: "H", groups: [{ items: [{ key: "a", label: "A" }] }], value: "a", onValueChange: noop }, SourceBadge: { source: "yaml", children: undefined },
  StreamHealth: { state: "live", stateLabel: "Live", rows: [{ id: "a", label: "A", value: "1" }] }, StreamingText: { content: [{ text: "hello " }, { text: "world" }] },
  TokenConfidence: { tokens: [{ token: "a", logprob: -0.1 }], labels: { title: "T", summary: "S", legend: { high: "h", medium: "m", low: "l", veryLow: "v" }, describe: () => "d" } },
  TraceTimeline: { tracks: [{ id: "a", label: "A" }], spans: [{ id: "s", track: "a", start: 0, end: 5, label: "x" }] }, BarChart: { data: [{ id: "a", label: "A", value: 2 }] }, DonutChart: { data: [{ id: "a", label: "A", value: 2 }] },
  Heatmap: { rows: ["a"], columns: ["b"], data: [[1]] }, InlineStatus: { status: "idle" }, Calendar: { month: "2026-01-01", onMonthChange: noop, children: undefined }, LiveSparkline: { points: [{ t: 0, v: 1 }, { t: 1, v: 2 }], label: "l" },
};
const inside = (all, chain, leaf) => chain.reduceRight((child, [name, props]) => h(all[name], props ?? {}, child), leaf);
const accordion = [["Accordion", { type: "single" }], ["AccordionItem", { value: "a" }]];
const PARTS = {
  // as hosts write them: a trigger with its words, a select with its value and options
  Tooltip: (a) => h(a.Tooltip, null, h(a.TooltipTrigger, null, "x"), h(a.TooltipContent, null, "tip")),
  Select: (a) => h(a.Select, { value: "a" }, h(a.SelectTrigger, null, h(a.SelectValue)), h(a.SelectContent, null, ["a", "b", "c"].map((v) => h(a.SelectItem, { key: v, value: v }, v)))),
  AccordionContent: (a) => inside(a, [["Accordion", { type: "single", defaultValue: "a" }], ["AccordionItem", { value: "a" }]], h(a.AccordionContent, null, "text")),
  AccordionItem: (a) => inside(a, [["Accordion", { type: "single" }]], h(a.AccordionItem, { value: "a" }, "text")),
  AccordionTrigger: (a) => inside(a, accordion, h(a.AccordionTrigger, null, "Title")),
  AvatarFallback: (a) => inside(a, [["Avatar"]], h(a.AvatarFallback, null, "AB")), AvatarImage: (a) => inside(a, [["Avatar"]], h(a.AvatarImage, { src: "x.png", alt: "x" })),
  CollapsibleContent: (a) => inside(a, [["Collapsible", { open: true }]], h(a.CollapsibleContent, null, "text")), CollapsibleTrigger: (a) => inside(a, [["Collapsible"]], h(a.CollapsibleTrigger, null, "Title")),
  DialogClose: (a) => inside(a, [["Dialog"]], h(a.DialogClose, null, "x")), DialogTrigger: (a) => inside(a, [["Dialog"]], h(a.DialogTrigger, null, "Open")),
  DialogContent: (a) => inside(a, [["Dialog"]], h(a.DialogContent, null, "text")), DialogOverlay: (a) => inside(a, [["Dialog"]], h(a.DialogOverlay)), DialogPortal: (a) => inside(a, [["Dialog"]], h(a.DialogPortal, null, "x")),
  DialogTitle: (a) => inside(a, [["Dialog"]], h(a.DialogContent, null, h(a.DialogTitle, null, "T"))), DialogDescription: (a) => inside(a, [["Dialog"]], h(a.DialogContent, null, h(a.DialogDescription, null, "D"))),
  DropdownMenuTrigger: (a) => inside(a, [["DropdownMenu"]], h(a.DropdownMenuTrigger, null, "Menu")), DropdownMenuContent: (a) => inside(a, [["DropdownMenu"]], h(a.DropdownMenuContent, null, h(a.DropdownMenuItem, null, "A"))),
  DropdownMenuItem: (a) => inside(a, [["DropdownMenu"], ["DropdownMenuContent"]], h(a.DropdownMenuItem, null, "A")), DropdownMenuCheckboxItem: (a) => inside(a, [["DropdownMenu"], ["DropdownMenuContent"]], h(a.DropdownMenuCheckboxItem, null, "A")),
  DropdownMenuRadioItem: (a) => inside(a, [["DropdownMenu"], ["DropdownMenuContent"]], h(a.DropdownMenuRadioItem, { value: "a" }, "A")), DropdownMenuSub: (a) => inside(a, [["DropdownMenu"], ["DropdownMenuContent"]], h(a.DropdownMenuSub, null, "x")),
  DropdownMenuSubTrigger: (a) => inside(a, [["DropdownMenu"], ["DropdownMenuContent"], ["DropdownMenuSub"]], h(a.DropdownMenuSubTrigger, null, "A")), DropdownMenuSubContent: (a) => inside(a, [["DropdownMenu"], ["DropdownMenuContent"], ["DropdownMenuSub"]], h(a.DropdownMenuSubContent, null, "x")),
  DropdownMenuPortal: (a) => inside(a, [["DropdownMenu"]], h(a.DropdownMenuPortal, null, "x")),
  PopoverTrigger: (a) => inside(a, [["Popover"]], h(a.PopoverTrigger, null, "Open")), PopoverContent: (a) => inside(a, [["Popover"]], h(a.PopoverContent, null, "x")),
  PopoverAnchor: (a) => inside(a, [["Popover"]], h(a.PopoverAnchor, null, "x")), PopoverClose: (a) => inside(a, [["Popover"]], h(a.PopoverClose, null, "x")),
  RadioGroupItem: (a) => inside(a, [["RadioGroup"]], h(a.RadioGroupItem, { value: "a" })), ScrollBar: (a) => inside(a, [["ScrollArea"]], h(a.ScrollBar, { orientation: "horizontal" })),
  SelectTrigger: (a) => inside(a, [["Select"]], h(a.SelectTrigger, null, "x")), SelectValue: (a) => inside(a, [["Select"], ["SelectTrigger"]], h(a.SelectValue, { placeholder: "p" })),
  SelectContent: (a) => inside(a, [["Select"]], h(a.SelectContent, null, h(a.SelectItem, { value: "a" }, "A"))), SelectItem: (a) => inside(a, [["Select"], ["SelectContent"]], h(a.SelectItem, { value: "a" }, "A")),
  SelectLabel: (a) => inside(a, [["Select"], ["SelectContent"], ["SelectGroup"]], h(a.SelectLabel, null, "L")),
  SelectScrollDownButton: (a) => inside(a, [["Select"], ["SelectContent"]], h(a.SelectScrollDownButton)), SelectScrollUpButton: (a) => inside(a, [["Select"], ["SelectContent"]], h(a.SelectScrollUpButton)),
  TabsList: (a) => inside(a, [["Tabs", { value: "a" }]], h(a.TabsList, null, h(a.TabsTrigger, { value: "a" }, "A"))), TabsTrigger: (a) => inside(a, [["Tabs", { value: "a" }], ["TabsList"]], h(a.TabsTrigger, { value: "a" }, "A")),
  TabsContent: (a) => inside(a, [["Tabs", { value: "a" }]], h(a.TabsContent, { value: "a" }, "x")),
  TooltipTrigger: (a) => inside(a, [["Tooltip"]], h(a.TooltipTrigger, null, "x")), TooltipContent: (a) => inside(a, [["Tooltip"]], h(a.TooltipContent, null, "x")),
};

class Guard extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { this.props.onError?.(error); }
  render() { return this.state.error ? null : this.props.children; }
}

/** The same DOM as plain React elements: what the component would cost if it were only its markup and classes. */
function copy(node, key) {
  if (node.nodeType === 3) return node.textContent;
  if (node.nodeType !== 1) return null;
  const props = { key };
  for (const attr of node.attributes) {
    const n = attr.name === "class" ? "className" : attr.name === "for" ? "htmlFor" : attr.name === "tabindex" ? "tabIndex" : attr.name;
    if (n === "style") { props.style = Object.fromEntries(attr.value.split(";").filter(Boolean).map((s) => { const i = s.indexOf(":"); const k = s.slice(0, i).trim(); return [k.startsWith("--") ? k : k.replace(/-(\w)/g, (_, c) => c.toUpperCase()), s.slice(i + 1).trim()]; })); continue; }
    if (/^on|^value$|^checked$|^contenteditable$/.test(n)) continue;
    props[n.includes("-") || /^(className|htmlFor|tabIndex|id|role|type|title|href|src|alt|width|height|viewBox|d|x|y|cx|cy|r|rx|fill|stroke|points|x1|x2|y1|y2|disabled|hidden|name|placeholder|rows|target|rel|open|min|max|step)$/.test(n) ? n : n] = attr.value;
  }
  if ("disabled" in props) props.disabled = true;
  const kids = [...node.childNodes].map(copy);
  return h(node.localName, props, ...(kids.length ? kids : []));
}

export function catalog(all, root) {
  const names = Object.keys(all).filter((k) => /^[A-Z][a-z0-9]/.test(k) && (typeof all[k] === "function" || all[k]?.$$typeof) && !/Context$/.test(k)).sort();
  const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
  async function measure(name, N = 100, reps = 7) {
    const C = all[name];
    const props = { ...GENERIC, ...OVERRIDES[name], ...DATA[name] };
    let error = null, nodes = null;
    const one = PARTS[name] ? () => PARTS[name](all) : () => h(C, { ...props });
    flushSync(() => root.render(h(Guard, { key: name + "probe", onError: (e) => (error = e.message.slice(0, 90)) }, h("div", { id: "probe" }, one()))));
    const probe = document.getElementById("probe");
    if (error || !probe) return { name, error: error ?? "threw" };
    const html = [...probe.childNodes];
    nodes = probe.getElementsByTagName("*").length;
    const tree = html.map(copy);
    const Plain = () => h(Fragment, null, ...tree.map((t, i) => (t && t.type ? h(t.type, { ...t.props, key: i }) : t)));
    let rerender;
    const time = (make) => {
      const mounts = [], same = [];
      let renders = 0;
      for (let r = 0; r < reps; r++) {
        flushSync(() => root.render(null));
        function List() { const [n, set] = useState(0); rerender = () => set(n + 1); return h("div", { "data-n": n }, Array.from({ length: N }, (_, i) => h("div", { key: i }, make(i)))); }
        let t = performance.now();
        flushSync(() => root.render(h(Guard, { key: r }, h(List))));
        document.body.offsetHeight;
        mounts.push(performance.now() - t);
        window.__count = true; window.__c.renders = 0;
        t = performance.now();
        flushSync(() => rerender());
        document.body.offsetHeight;
        same.push(performance.now() - t);
        renders = window.__c.renders;
        window.__count = false;
      }
      return { mount: median(mounts), update: median(same), renders };
    };
    const real = time(one);
    flushSync(() => root.render(null));
    await new Promise((d) => setTimeout(d, 30));
    const listeners0 = window.__c.listeners, observers0 = window.__c.observers, intervals0 = window.__c.intervals.size;
    flushSync(() => root.render(h("div", null, Array.from({ length: N }, (_, i) => h(Guard, { key: i }, one())))));
    await new Promise((d) => setTimeout(d, 30));
    const per = { listeners: (window.__c.listeners - listeners0) / N, observers: (window.__c.observers - observers0) / N, intervals: (window.__c.intervals.size - intervals0) / N };
    flushSync(() => root.render(null));
    await new Promise((d) => setTimeout(d, 30));
    const left = { listeners: window.__c.listeners - listeners0, observers: window.__c.observers - observers0, intervals: window.__c.intervals.size - intervals0 };
    const plain = time(() => h(Plain));
    flushSync(() => root.render(null));
    return { name, nodes, mount: real.mount, update: real.update, renders: real.renders, plainMount: plain.mount, plainUpdate: plain.update, ...per, left };
  }
  return { names, measure };
}
