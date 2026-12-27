"use client";

import { useState, useMemo, useEffect, useRef, type ReactNode } from "react";
import { AgentWorkspaceDemo } from "@/components/docs/agent-workspace";
import { ChatFlowDemo, ConversationListDemo } from "@/components/docs/chat-flow-demos";
import { AgentScreenDemo, InsightCardsDemo, WorkflowDemo } from "@/components/docs/watch-demos";
import { ArtifactPanelDemo, ArtifactReviewDemo, CommandOutputDemo, ReplyTableDemo } from "@/components/docs/artifact-demos";
import { AgentPlanProposalDemo, AutomationWritingDemo, LapsedRequestsDemo, RecommendationCardDemo } from "@/components/docs/gap-agent-demos";
import { CopyButtonDemo, CopyFieldDemo, UnsavedBarDemo, ConfirmHostDemo, OverflowTabsDemo, ClosableTabsDemo, TagsInputDemo, RelativeTimeDemo, InputSlotsDemo, WaveformDemo, UploadQueueDemo, JsonInputDemo } from "@/components/docs/gap-demos";
import { DataTableDemo } from "@/components/docs/data-table-demos";
import { useTranslations } from "next-intl";
import {
  Button,
  IconButton,
  ShinyButton,
  Input,
  Textarea,
  SearchInput,
  PasswordInput,
  NumberInput,
  Kbd,
  Label,
  Checkbox,
  Chip,
  Switch,
  CustomSelect,
  SegmentedSelect,
  SegmentedTray,
  Toolbar,
  ToolbarItem,
  ChoiceCard,
  Combobox,
  Slider,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Card,
  Badge,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  Separator,
  Alert,
  Tag,
  StatusIndicator,
  InlineCode,
  Steps,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Progress,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  BentoGrid,
  BentoCard,
  Marquee,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Modal,
  Sheet,
  Popover,
  PopoverTrigger,
  PopoverContent,
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  Skeleton,
  Spinner,
  EmptyState,
  PageLoader,
  NavTabs,
  AnimatedNumber,
  ConfirmModal,
  DeleteConfirmModal,
  RegenerateConfirmModal,
  toast,
  useYunUITheme,
  YUNUI_THEME_PRESETS,
  PaletteSwatches,
  type YunUIPalette,
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
  Flex,
  Pagination,
  RadioGroup,
  RadioGroupItem,
  ThemeToggle,
  AreaChart,
  Sparkline,
  Gauge,
  SegmentedBar,
  TextShimmer,
  useSkipOffscreen,
} from "yunui";
import { ChatAttachment } from "yunui/chat";
import {
  LanguageSwitcher,
  Navbar,
  Footer,
  ModelManagerCard,
  CapabilitySelector,
  ProviderIcon,
  ProviderAvatar,
  ModelTypeIcon,
  ProviderIconImg,
  PROVIDER_ICON_SLUGS,
  getIconPath,
  buttonVariants,
} from "yunui/ai";
import { ModelSelect, type ModelSelectOption } from "yunui/pickers";
import { ModelIcon, ModelAvatar, IDBadge, CapabilityIcon, getProviderName } from "yunui/model";
import { ModelCard } from "yunui/model-card";
import {
  CodeBlock,
  CodeDemo,
  FAQ,
  BlogCard,
  BlogPostHeader,
  BlogPagination,
  ReadingProgress,
  SimplePagination,
  CategoryFilter,
  BackgroundEffects,
  PageHeader,
  PageLoadingState,
  PageErrorState,
  PageEmptyState,
  StatCard,
  FellowBadge,
  StatusBadge,
  CapabilityBadge,
  SourceBadge,
  ActiveBadge,
  DeprecatedBadge,
  FellowsBanner,
  ErrorBoundary,
  AccountLockedCard,
  Sidebar,
  type SidebarSection,
  MediaPageHeader,
  MediaEmptyState,
  MediaLoadingState,
  MediaErrorState,
  LLMCopyButton,
  ViewOptions,
  AudioPlayer,
  NavStateIndicator,
  SectionHeading,
  Eyebrow,
  FeatureCard,
  MarketingHero,
  HeroAccent,
  CTASection,
  PullQuote,
} from "yunui/patterns";
import {
  NotificationDemo,
  BannerDemo,
  InlineStatusDemo,
  FeatureLockedStateDemo,
  SessionItemDemo,
  MetricBarDemo,
  StatusPillDemo,
  SegmentMeterDemo,
  TimeSeriesIdleDemo,
  ScrollFadeDemo,
  SegmentedSelectWrapDemo,
  DisclosureCardDemo,
  DetailListDemo,
  WorkspaceLayoutDemo,
  BoundedTextDemo,
  HoverRowDemo,
  EmptyStateInlineDemo,
  SettingRowDemo,
  LinkRowDemo,
  ConnectedAccountRowDemo,
  AvatarUploaderDemo,
  PaginationDemo,
  PageLayoutDemo,
  FileDropzoneDemo,
  AudioPlayerDemo,
  MediaGalleryDemo,
  MarkdownRendererDemo,
  SettingsShellDemo,
} from "@/components/docs/demos";
import {
  CodeBlock as ContentCodeBlock,
  CalloutBlock,
  MathRenderer,
  MermaidDiagram,
  ContentImage,
  InlineCitation,
} from "yunui/content";
import {
  Heart,
  Settings,
  Trash2,
  Search,
  Plus,
  Inbox,
  Zap,
  Rocket,
  Boxes,
  Star,
  Coins,
  Activity,
  KeyRound,
  TrendingUp,
  MessageSquare,
  Layers,
  LayoutGrid,
  Sparkles,
  PanelLeft,
  Database,
  Image as ImageIcon,
  Lock,
  FileText,
  Power,
  Pencil,
  Server,
  Cpu,
  CheckCircle2,
  Globe,
  RefreshCw,
  Eye,
  Brain,
  Waves,
  Code,
  AlertTriangle,
  Crown,
  PauseCircle,
  CheckCircle,
  Clock,
  FileCode,
  ListChecks,
  AudioLines,
  Music2,
} from "lucide-react";

import { TreeDemo, SplitPanesDemo, ContextMenuDemo } from "@/components/docs/tree-demos";
import { HoverCardDemo, NavItemFoldDemo, SidebarNestedDemo, StepsAcrossDemo } from "@/components/docs/nav-step-demos";
import { DateRangeDemo, DateTimeDemo, FieldDemo, InspectorDemo, SortableListDemo } from "@/components/docs/form-demos";

// ---- layout helpers -------------------------------------------------------

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 mb-20">
      <h2 className="heading-lg">{title}</h2>
      {description && <p className="text-body mt-1 max-w-2xl">{description}</p>}
      <div className="mt-6 space-y-10">{children}</div>
    </section>
  );
}

// documented example: framed live preview (dotted backdrop) with
// an optional Preview / Code tab toggle.
function ToolbarDemo() {
  const [open, setOpen] = useState<string | null>("tasks");
  const [mode, setMode] = useState("focus");
  const tools = [
    { id: "tasks", label: "Tasks", icon: ListChecks },
    { id: "sounds", label: "Sounds", icon: AudioLines },
    { id: "music", label: "Music", icon: Music2 },
    { id: "scenes", label: "Scenes", icon: ImageIcon },
  ];
  const modes = [
    { id: "clock", label: "Clock", icon: Clock },
    { id: "focus", label: "Focus", icon: Activity },
  ];
  return (
    <div className="relative flex h-44 w-full max-w-xl flex-col items-center justify-end gap-2 overflow-hidden rounded-2xl bg-[linear-gradient(160deg,#1e293b,#334155_45%,#c2410c)] p-4 sm:flex-row sm:items-end sm:justify-between">
      <Toolbar label="Room tools">
        {tools.map((x) => (
          <ToolbarItem key={x.id} label={x.label} icon={<x.icon />} pressed={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)} />
        ))}
      </Toolbar>
      <Toolbar label="Mode">
        {modes.map((m) => (
          <ToolbarItem key={m.id} label={m.label} icon={<m.icon />} showLabel pressed={mode === m.id} onClick={() => setMode(m.id)} />
        ))}
        <ToolbarItem label="Start" emphasis showLabel />
      </Toolbar>
    </div>
  );
}

function ChoiceCardDemo() {
  const [pick, setPick] = useState("dusk");
  const options = [
    { id: "dawn", title: "Dawn", note: "Soft and bright", bg: "linear-gradient(160deg,#fde68a,#fca5a5)" },
    { id: "dusk", title: "Dusk", note: "Warm, low light", bg: "linear-gradient(160deg,#312e81,#c2410c)" },
    { id: "night", title: "Night", note: "Quiet and dark", bg: "linear-gradient(160deg,#020617,#1e3a8a)" },
  ];
  return (
    <div className="grid w-full max-w-lg grid-cols-3 gap-3 max-sm:grid-cols-1">
      {options.map((o) => (
        <ChoiceCard key={o.id} title={o.title} description={o.note} selected={pick === o.id} onClick={() => setPick(o.id)} media={<span className="block aspect-video" style={{ background: o.bg }} />} />
      ))}
    </div>
  );
}

function Demo({ title, description, code, bleed, children }: { title: string; description?: string; code?: string; bleed?: boolean; children: ReactNode }) {
  const t = useTranslations("showcase");
  const [view, setView] = useState<"preview" | "code">("preview");
  const showCode = view === "code" && !!code;
  return (
    <div>
      <div className="flex items-end justify-between gap-3 mb-3">
        <div>
          <p className="text-sm font-medium">{title}</p>
          {description && <p className="text-caption mt-0.5">{description}</p>}
        </div>
        {code && (
          <SegmentedTray
            aria-label={title}
            value={view}
            onChange={setView}
            options={[{ value: "preview", label: t("toggle.preview") }, { value: "code", label: t("toggle.code") }]}
            className="shrink-0"
          />
        )}
      </div>
      {showCode ? (
        <CodeBlock language="tsx" code={code!} />
      ) : bleed ? (
        <div>{children}</div>
      ) : (
        <div
          className="rounded-2xl border border-border p-10 flex flex-wrap items-center justify-center gap-4 min-h-[150px]"
          style={{ backgroundImage: "radial-gradient(var(--border-subtle) 1px, transparent 1px)", backgroundSize: "16px 16px" }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

// Self-contained checkbox so the showcase model cards actually toggle.
function MmcSelect({ defaultChecked = false }: { defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked);
  return <Checkbox checked={checked} onCheckedChange={setChecked} aria-label="Select this model" />;
}

function ErrorBoundaryDemo() {
  const t = useTranslations("showcase.demos.errorBoundary");
  const [boom, setBoom] = useState(false);
  if (!boom) {
    return (
      <div className="text-center">
        <p className="text-caption mb-3">{t("childFine")}</p>
        <Button variant="red" size="sm" onClick={() => setBoom(true)}>
          {t("throw")}
        </Button>
      </div>
    );
  }
  // Show the fallback that `<ErrorBoundary>` renders when a child throws. We
  // render it directly instead of throwing a real error, so Next's dev error
  // overlay doesn't take over the page — the real ErrorBoundary still catches
  // genuine render crashes in your app.
  return (
    <div className="w-full max-w-md flex flex-col items-center gap-3 text-center">
      <Alert variant="error" title={t("caughtTitle")} className="text-left">
        {t("caughtMessage")}
      </Alert>
      <Button variant="secondary" size="sm" onClick={() => setBoom(false)}>
        <RefreshCw size={14} />
        {t("retry")}
      </Button>
    </div>
  );
}

// A framed stage that contains `position: fixed` children (Navbar/Sidebar/
// Footer). A `transform` on the wrapper makes fixed descendants resolve against
// it instead of the viewport — the standard trick for previewing app chrome.
function Stage({ height = 180, children }: { height?: number; children: ReactNode }) {
  return (
    <div
      className="relative w-full rounded-2xl border border-border overflow-hidden"
      style={{ height, transform: "translateZ(0)" }}
    >
      {children}
    </div>
  );
}

function SidebarCollapseDemo() {
  const t = useTranslations("showcase.demos.sidebar");
  const sections: SidebarSection[] = [
    {
      items: [
        { label: t("navOverview"), href: "#overview", icon: LayoutGrid },
        { label: t("navPlayground"), href: "#playground", icon: MessageSquare },
        { label: t("navModels"), href: "#models", icon: Layers },
      ],
    },
    {
      title: t("navAccount"),
      items: [
        { label: t("navApiKeys"), href: "#api-keys", icon: KeyRound },
        { label: t("navAnalytics"), href: "#analytics", icon: Activity },
        { label: t("navLogs"), href: "#logs", icon: Database },
      ],
    },
  ];
  // Drive a single `collapsed` state and feed isOpen={!collapsed} so the sidebar
  // genuinely slides in/out at ALL widths. Driving `isOpen` alone left the aside
  // pinned by its own `lg:translate-x-0` on desktop, so the toggle did nothing —
  // exactly the "doesn't actually collapse" report. The content area reflows to
  // full width when collapsed, giving the toggle a visible purpose.
  const [path, setPath] = useState("#overview");
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Stage height={360}>
      <Sidebar
        appName="YunUI"
        logoSrc="/favicon.ico"
        homeHref="#"
        sections={sections}
        currentPath={path}
        isOpen={!collapsed}
        collapsed={collapsed}
        onClose={() => setCollapsed(true)}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        onNavigate={setPath}
      />
      {/* Content area — offset by the sidebar width, reflowing to full width when
          collapsed. Inline margin (not an `lg:ml-*` utility): the lg breakpoint
          keys off the viewport, not this bounded stage. */}
      <div
        className="h-full flex flex-col transition-[margin] duration-200 ease-in-out"
        style={{ marginLeft: collapsed ? 0 : 256 }}
      >
        <div className="flex items-center gap-3 px-4 h-14 shrink-0">
          {/* Re-open button slides into the header once the sidebar (and its own
              collapse button) goes off-canvas. */}
          <div
            className="overflow-hidden transition-all"
            style={{ width: collapsed ? 36 : 0, opacity: collapsed ? 1 : 0, marginRight: collapsed ? 0 : -12, visibility: collapsed ? "visible" : "hidden" }}
          >
            <IconButton label={t("toggleSidebar")} icon={<PanelLeft />} onClick={() => setCollapsed(false)} />
          </div>
          <div className="h-3.5 w-36 rounded-md bg-muted" />
          <div className="ml-auto w-8 h-8 rounded-full bg-muted shrink-0" />
        </div>
        <div className="flex-1 p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl border border-border bg-muted-soft" />
          ))}
        </div>
      </div>
    </Stage>
  );
}

// Confirm-modal family — each opens a portal-rendered dialog.
function ConfirmModalsDemo() {
  const t = useTranslations("showcase.demos.confirmModals");
  const [confirm, setConfirm] = useState(false);
  const [del, setDel] = useState(false);
  const [regen, setRegen] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setConfirm(true)}>{t("confirmAction")}</Button>
      <Button variant="red" onClick={() => setDel(true)}>{t("delete")}</Button>
      <Button variant="amber" onClick={() => setRegen(true)}>{t("regenerate")}</Button>
      <ConfirmModal
        isOpen={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          toast.success(t("confirmedToast"));
        }}
        title={t("publishTitle")}
        subtitle={t("publishSubtitle")}
        message={t("publishMessage")}
        variant="info"
        confirmText={t("publishConfirm")}
        cancelText={t("cancel")}
      />
      <DeleteConfirmModal
        isOpen={del}
        onClose={() => setDel(false)}
        onConfirm={() => {
          setDel(false);
          toast.error(t("deletedToast"));
        }}
        itemName={t("deleteItem")}
      />
      <RegenerateConfirmModal
        isOpen={regen}
        onClose={() => setRegen(false)}
        onConfirm={() => {
          setRegen(false);
          toast.warning(t("regeneratedToast"));
        }}
        itemName={t("regenItem")}
      />
    </>
  );
}

// Dropdown with checkbox + radio items (controlled state).
function DropdownChoicesDemo() {
  const t = useTranslations("showcase.demos.dropdownChoices");
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [density, setDensity] = useState("comfortable");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">{t("viewOptions")}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuLabel>{t("display")}</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
          {t("showGrid")}
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={showLabels} onCheckedChange={setShowLabels}>
          {t("showLabels")}
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t("density")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
          <DropdownMenuRadioItem value="compact">{t("compact")}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="comfortable">{t("comfortable")}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="spacious">{t("spacious")}</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Blog pagination + category filter are controlled — keep their state local.
function BlogControlsDemo() {
  const t = useTranslations("showcase.demos.blogControls");
  const [page, setPage] = useState(3);
  const [category, setCategory] = useState<string | null>("Engineering");
  return (
    <div className="w-full max-w-2xl space-y-6">
      <CategoryFilter
        categories={["Engineering", "Design", "Product", "Research"]}
        selectedCategory={category ?? undefined}
        onSelect={setCategory}
      />
      <BlogPagination currentPage={page} totalPages={12} onPageChange={setPage} />
      {/* Fixed to the viewport, so it demonstrates itself against this
          page's own scroll rather than inside a card. */}
      <ReadingProgress />
      {/* SimplePagination — cursor / has-more lists with no known total */}
      <SimplePagination
        currentPage={page}
        hasNext={page < 12}
        onPrevious={() => setPage((p) => Math.max(1, p - 1))}
        onNext={() => setPage((p) => p + 1)}
      />
      <p className="text-caption text-center">{t("page")} {page} · {t("category")}: {category ?? t("all")}</p>
    </div>
  );
}

function SearchInputDemo() {
  const [q, setQ] = useState("gpt-4o");
  const [q2, setQ2] = useState("");
  return (
    <div className="flex flex-col gap-2">
      <SearchInput value={q} onChange={setQ} placeholder="Search models…" />
      <SearchInput size="sm" value={q2} onChange={setQ2} placeholder="Compact (size=sm)…" />
    </div>
  );
}

function NewInputsDemo() {
  const [qty, setQty] = useState(8);
  return (
    <div className="w-full max-w-sm flex flex-col gap-3">
      <div>
        <Label>Password</Label>
        <PasswordInput placeholder="••••••••" />
      </div>
      <div>
        <Label>Quantity</Label>
        <NumberInput value={qty} onChange={setQty} min={0} max={20} aria-label="Quantity" />
      </div>
      <p className="text-sm text-muted-foreground">
        Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to open search.
      </p>
    </div>
  );
}

// One provider: its mark and name lead; how it does stands under the name; the rest is one quiet line and a foot.
function ProviderCard({ provider, name, facts, latency, slow, models }: { provider: string; name: string; facts: string[]; latency: string; slow?: boolean; models: number }) {
  const [on, setOn] = useState(true);
  return (
    <div className="card card-col p-4">
      <div className="flex items-start gap-3">
        <ProviderIcon provider={provider} size={32} rounded />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold leading-5" title={name}>{name}</h3>
          <div className="flex items-center gap-2 text-xs leading-4 text-muted-foreground">
            <Badge variant={!on ? "default" : slow ? "warning" : "success"}>{!on ? "Off" : slow ? "Slow" : "Healthy"}</Badge>
            {on && <span className="tabular-nums">{latency}</span>}
          </div>
        </div>
        <div className="-mr-1 -mt-1 flex shrink-0 items-center">
          <IconButton size="sm" label="Test connection" icon={<Activity />} />
          <IconButton size="sm" label="Edit provider" icon={<Pencil />} />
        </div>
      </div>
      <p className="mt-3 truncate text-xs text-muted-foreground" title={facts.join(" · ")}>{facts.join(" · ")}</p>
      <div className="card-footer flex items-center justify-between text-xs">
        <span className="tabular-nums text-soft">{models} models</span>
        <Switch size="sm" checked={on} onCheckedChange={setOn} aria-label={`Use ${name}`} />
      </div>
    </div>
  );
}

function ProviderCardGridDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <ProviderCard provider="anthropic" name="Claude Code" facts={["Local", "Built-in adapter"]} latency="50 ms" models={10} />
      <ProviderCard provider="cloudflare" name="Cloudflare Worker" facts={["Key set", "Built-in adapter", "api.cloudflare.com/client/v4"]} latency="1,588 ms" slow models={95} />
    </div>
  );
}

// Well-known brands lead the icon displays (a plain A–Z sort would bury OpenAI
// under "ace"/"adobe"). Featured first in this order, then everything else A–Z.
const FEATURED_BRANDS = [
  "openai", "anthropic", "claude", "claudecode", "google", "gemini", "gemma",
  "deepseek", "meta", "llama", "mistral", "qwen", "grok", "xai", "groq", "ollama",
  "perplexity", "cohere", "microsoft", "azure", "aws", "bedrock", "huggingface",
  "nvidia", "cloudflare", "openrouter", "together", "fireworks", "replicate",
  "stability", "midjourney", "zhipu", "moonshot", "minimax", "baidu", "alibaba",
  "alibabacloud", "bytedance", "tencent", "github", "vercel", "google cloud",
  "googlecloud", "deepmind", "x", "doubao", "yi", "siliconcloud", "modelscope",
  "opencode", "zai",
];
function brandsFeaturedFirst(slugs: string[]): string[] {
  const rank = new Map(FEATURED_BRANDS.map((s, i) => [s, i]));
  return [...slugs].sort((a, b) => {
    const ra = rank.has(a) ? rank.get(a)! : Infinity;
    const rb = rank.has(b) ? rank.get(b)! : Infinity;
    return ra !== rb ? ra - rb : a.localeCompare(b);
  });
}

// Dogfoods the generic ModelSelect: maps a small mock catalog to ModelSelectOption
// (icon/badges/meta supplied by the consumer), with controlled pinning + a couple
// of capability filters. Mirrors how an app would adapt its own model type.
type DemoCap = "streaming" | "vision" | "thinking" | "functions";
type DemoModel = {
  id: string; name: string; provider: string; providerLabel: string;
  caps: DemoCap[]; context: string; maxOut?: string; aliases?: string[];
  price?: { in: number; out: number }; tier?: "pro"; deprecated?: boolean;
};
const DEMO_MODELS: DemoModel[] = [
  { id: "claude-opus-4-8", name: "Claude Opus 4.8", provider: "anthropic", providerLabel: "Anthropic", caps: ["streaming", "vision", "thinking", "functions"], context: "200K", maxOut: "64K", aliases: ["opus-latest"], price: { in: 15, out: 75 }, tier: "pro" },
  { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", provider: "anthropic", providerLabel: "Anthropic", caps: ["streaming", "vision", "functions"], context: "200K", maxOut: "64K", price: { in: 3, out: 15 } },
  { id: "gpt-5", name: "GPT-5", provider: "openai", providerLabel: "OpenAI", caps: ["streaming", "vision", "thinking", "functions"], context: "256K", maxOut: "100K", price: { in: 10, out: 30 }, tier: "pro" },
  { id: "gpt-5-mini", name: "GPT-5 mini", provider: "openai", providerLabel: "OpenAI", caps: ["streaming", "vision", "functions"], context: "128K", maxOut: "64K", price: { in: 0.25, out: 2 } },
  { id: "gpt-4o", name: "GPT-4o", provider: "openai", providerLabel: "OpenAI", caps: ["streaming", "vision"], context: "128K", price: { in: 2.5, out: 10 }, deprecated: true },
  { id: "gemini-2-5-pro", name: "Gemini 2.5 Pro", provider: "google", providerLabel: "Google", caps: ["streaming", "vision", "thinking", "functions"], context: "1M", maxOut: "64K", price: { in: 1.25, out: 10 } },
  { id: "deepseek-r1", name: "DeepSeek R1", provider: "deepseek", providerLabel: "DeepSeek", caps: ["streaming", "thinking"], context: "64K", maxOut: "8K", price: { in: 0.55, out: 2.19 } },
];

function ModelSelectDemo() {
  const [value, setValue] = useState("claude-opus-4-8");
  const [pinned, setPinned] = useState<string[]>(["gpt-5"]);
  const [showPricing, setShowPricing] = useState(true);
  const options: ModelSelectOption[] = DEMO_MODELS.map((m) => ({
    id: m.id,
    label: m.name,
    group: m.provider,
    groupLabel: m.providerLabel,
    searchText: `${m.id} ${(m.aliases ?? []).join(" ")}`,
    icon: <ModelIcon provider={m.provider} developer={m.provider} size={24} rounded className="shrink-0" />,
    groupIcon: <ProviderIcon provider={m.provider} size={16} rounded />,
    badges: (
      <>
        {/* Capability glyphs come from YunUI's shared capability config, so the
            showcase and Yunxin can't drift on icon/color. */}
        {m.caps.includes("streaming") && <CapabilityIcon capability="streaming" />}
        {m.caps.includes("vision") && <CapabilityIcon capability="vision" />}
        {m.caps.includes("thinking") && <CapabilityIcon capability="thinking" />}
        {m.caps.includes("functions") && <CapabilityIcon capability="function_calling" />}
        {m.deprecated && <span title="Deprecated"><AlertTriangle size={14} className="text-warning shrink-0" /></span>}
        {m.tier === "pro" && <span title="Pro tier"><Crown size={14} className="text-muted-foreground shrink-0" /></span>}
      </>
    ),
    detail: `${m.context} context`,
    // Input and output as a column at the right; the footer says the unit once.
    meta: showPricing && m.price ? `$${m.price.in} / $${m.price.out}` : undefined,
  }));
  const has = (id: string, cap: DemoCap) => DEMO_MODELS.find((m) => m.id === id)?.caps.includes(cap) ?? false;
  return (
    <div className="w-full max-w-md space-y-3">
      <ModelSelect
        options={options}
        value={value}
        onChange={setValue}
        pinned={pinned}
        onTogglePin={(id) => setPinned((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))}
        filters={[
          { key: "streaming", title: "Streaming", node: <CapabilityIcon capability="streaming" />, match: (o) => has(o.id, "streaming") },
          { key: "vision", title: "Vision", node: <CapabilityIcon capability="vision" />, match: (o) => has(o.id, "vision") },
          { key: "thinking", title: "Thinking", node: <CapabilityIcon capability="thinking" />, match: (o) => has(o.id, "thinking") },
          { key: "functions", title: "Function calling", node: <CapabilityIcon capability="function_calling" />, match: (o) => has(o.id, "functions") },
        ]}
        renderFooter={(count) => <span className="flex justify-between gap-3"><span>{count} models</span>{showPricing && <span>In / out, per 1M tokens</span>}</span>}
      />
      <div className="flex items-center gap-2 text-caption">
        <Checkbox checked={showPricing} onCheckedChange={(v) => setShowPricing(v === true)} aria-label="Show pricing in rows" />
        <span className="cursor-pointer select-none" onClick={() => setShowPricing((p) => !p)}>Show pricing in rows</span>
      </div>
    </div>
  );
}

// A searchable gallery of every bundled brand icon, mapped straight from the
// exported PROVIDER_ICON_SLUGS set — so the showcase always reflects the full set.
function IconGalleryDemo() {
  const [q, setQ] = useState("");
  const all = useMemo(() => brandsFeaturedFirst([...PROVIDER_ICON_SLUGS]), []);
  const shown = q.trim() ? all.filter((s) => s.includes(q.trim().toLowerCase())) : all;
  return (
    <div className="w-full">
      <div className="mb-4 max-w-xs">
        <SearchInput value={q} onChange={setQ} placeholder={`Filter ${all.length} icons…`} />
      </div>
      {/* Inline gridTemplateColumns (not a Tailwind arbitrary grid-cols-[…]
          class) — Safari mis-parsed the escaped repeat()/minmax() class and
          collapsed the grid to a single centered column. */}
      <div tabIndex={0} className="grid gap-3 max-h-96 overflow-y-auto pr-1 rounded-xl focus-ring-inset" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(74px, 1fr))" }}>
        {shown.map((slug) => (
          <div key={slug} className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-hover transition-colors">
            {/* Subtle inset ring so dark brand tiles (openai/github) keep a visible
                edge against a dark background instead of blending in. */}
            <div className="rounded-lg ring-1 ring-inset ring-foreground/10">
              <ProviderAvatar provider={slug} size={40} />
            </div>
            <span className="text-2xs text-muted-foreground truncate max-w-full" title={slug}>{slug}</span>
          </div>
        ))}
        {shown.length === 0 && <p className="text-sm text-muted-foreground col-span-full py-6 text-center">No icon matches “{q}”.</p>}
      </div>
    </div>
  );
}

// AccountLockedCard renders a full-screen (min-h-dvh) auth screen — frame it in a
// scaled-down stage so it previews like the others without taking over the page.
function AccountLockedDemo() {
  const t = useTranslations("showcase.demos.accountLocked");
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-border [&>*]:min-h-full!" style={{ height: 440 }}>
      <AccountLockedCard
        appName="YunUI"
        logoSrc="/favicon.ico"
        icon={<Lock className="w-6 h-6 text-error" />}
        title={t("lockedTitle")}
        subtitle={t("lockedSubtitle")}
        appeal={t("lockedAppeal")}
        backLabel={t("backLabel")}
        onBack={() => toast.info(t("backToast"))}
      />
    </div>
  );
}

// Live theming switcher — dogfoods YunUI's runtime theming API (useYunUITheme).
// Curated multi-color presets + the full 24-palette brand picker + a row of
// token-driven effects, all flipping data-brand/accent/neutral on <html> so the
// whole page re-themes with no rebuild.
function ThemeControls() {
  const [theme, setTheme] = useYunUITheme({ accentSource: "mono", brand: "blue" });
  const brandOn = theme.accentSource === "brand";
  const active = theme.brand ?? "blue";
  const presets = Object.entries(YUNUI_THEME_PRESETS);
  const activePreset = brandOn
    ? presets.find(
        ([, p]) => theme.brand === p.brand && theme.accent === p.accent && theme.neutral === p.neutral
      )?.[0]
    : undefined;

  return (
    <div className="mt-6 rounded-2xl border border-border bg-card p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-sm font-medium">Live theming</p>
          <p className="text-caption">
            Pick a preset or a single brand palette — the whole page re-themes
            instantly, no rebuild. Drives <code className="text-xs">data-brand</code>/
            <code className="text-xs">accent</code>/<code className="text-xs">neutral</code>{" "}
            via <code className="text-xs">useYunUITheme()</code>.
          </p>
        </div>
        <SegmentedTray
          aria-label="Accent source"
          value={brandOn ? "brand" : "mono"}
          onChange={(source) => setTheme(source === "brand" ? { accentSource: "brand", brand: active } : { accentSource: "mono" })}
          options={[{ value: "mono", label: "Mono" }, { value: "brand", label: "Brand" }]}
          className="shrink-0"
        />
      </div>

      {/* Curated multi-color presets (brand + accent + neutral in one click). */}
      <div className="flex flex-wrap gap-2">
        {presets.map(([key, p]) => (
          <Chip key={key} pressed={activePreset === key} onClick={() =>
              setTheme({ accentSource: "brand", brand: p.brand, accent: p.accent, neutral: p.neutral })
            }>
            <span className="relative inline-block h-4 w-7 shrink-0">
              <span
                className="absolute left-0 top-0 h-4 w-4 rounded-full ring-1 ring-card"
                style={{ background: `var(--scheme-${p.brand}-600)` }}
              />
              <span
                className="absolute left-3 top-0 h-4 w-4 rounded-full ring-1 ring-card"
                style={{ background: `var(--scheme-${p.accent}-600)` }}
              />
            </span>
            {p.label}
          </Chip>
        ))}
      </div>

      {/* Token-driven effects — restyle with the active brand/accent. */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-2xl font-bold leading-none text-brand-gradient">Aa</span>
        <span className="h-7 w-16 rounded-full bg-brand-gradient" title="bg-brand-gradient" />
        <span className="h-7 w-16 rounded-full bg-brand-sheen" title="bg-brand-sheen" />
        <span
          className="h-7 w-16 rounded-full border border-border bg-card glow-brand"
          title="glow-brand"
        />
        <span className="text-caption">.text-brand-gradient · .bg-brand-sheen · .glow-brand</span>
      </div>

      {/* Full 24-palette brand picker (fine control). */}
      {brandOn && (
        <PaletteSwatches label="Brand palette" value={active as YunUIPalette} onChange={(p) => setTheme({ brand: p })} />
      )}
    </div>
  );
}

// ---- page -----------------------------------------------------------------

const COLOR_TOKENS: { name: string; varName: string }[] = [
  { name: "bg-base", varName: "--bg-base" },
  { name: "bg-elevated", varName: "--bg-elevated" },
  { name: "bg-card", varName: "--bg-card" },
  { name: "border-subtle", varName: "--border-subtle" },
  { name: "border-default", varName: "--border-default" },
  { name: "accent", varName: "--accent" },
  { name: "success", varName: "--success" },
  { name: "warning", varName: "--warning" },
  { name: "error", varName: "--error" },
];

/** One example's state, kept in the example: held by the page, a press drew all hundred examples again. */
function Own<T>({ initial, children }: { initial: T; children: (state: [T, (value: T) => void]) => ReactNode }) {
  return children(useState(initial));
}

export default function Showcase() {
  // over a hundred live examples: only those near the screen cost anything
  const page = useRef<HTMLDivElement>(null);
  useSkipOffscreen(page, "section[id] > div > *");
  const t = useTranslations("showcase");
  const CATEGORY_NAV: { label: string; href: string }[] = [
    { label: t("nav.foundations"), href: "#foundations" },
    { label: t("nav.design"), href: "#design" },
    { label: t("nav.dashboard"), href: "#dashboard" },
    { label: t("nav.layout"), href: "#layout" },
    { label: t("nav.buttons"), href: "#buttons" },
    { label: t("nav.forms"), href: "#forms" },
    { label: t("nav.overlays"), href: "#overlays" },
    { label: t("nav.dataDisplay"), href: "#data-display" },
    { label: t("nav.feedback"), href: "#feedback" },
    { label: t("nav.navigation"), href: "#navigation" },
    { label: t("nav.patterns"), href: "#patterns" },
    { label: t("nav.content"), href: "#content" },
    { label: t("nav.chat"), href: "#chat" },
  ];

  return (
    // The old Shell wrapped content in max-w-5xl; now the page owns its own
    // readable, centered container (the floating navbar is full-bleed above).
    <div ref={page} className="max-w-6xl w-[calc(100%-48px)] mx-auto pb-8">
      {/* Header / intro */}
      <section id="overview" className="scroll-mt-20 mb-12">
        <Badge className="mb-4">{t("badge")}</Badge>
        <h1 className="heading-xl text-3xl sm:text-4xl leading-[1.1] max-w-3xl">
          {t("title")}
        </h1>
        <p className="text-body mt-4 max-w-2xl">
          {t("intro")}
        </p>
        {/* In-page category nav (anchor links) */}
        <nav className="mt-6 flex flex-wrap gap-2">
          {CATEGORY_NAV.map((c) => (
            <Chip key={c.href} asChild>
              <a href={c.href}>{c.label}</a>
            </Chip>
          ))}
        </nav>
        <ThemeControls />
      </section>

      {/* Foundations — the design tokens everything is built on */}
      <Section id="foundations" title={t("foundations.title")} description={t("foundations.description")}>
        <Demo title={t("demos.colorTokens.title")} description={t("demos.colorTokens.description")}>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 w-full">
            {COLOR_TOKENS.map((tk) => (
              <div key={tk.varName} className="text-center">
                <div className="h-14 rounded-xl border border-border" style={{ background: `var(${tk.varName})` }} />
                <div className="text-caption mt-1.5 font-mono">{tk.name}</div>
              </div>
            ))}
          </div>
        </Demo>
        <Demo title={t("demos.typeScale.title")}>
          <div className="space-y-2 w-full">
            <p className="heading-xl">Heading XL</p>
            <p className="heading-lg">Heading LG</p>
            <p className="heading-md">Heading MD</p>
            <p className="text-body">{t("demos.typeScale.body")}</p>
            <p className="text-caption">{t("demos.typeScale.caption")}</p>
            <p className="text-label">{t("demos.typeScale.label")}</p>
            <p className="font-mono text-sm">font-mono · JetBrains Mono 0123456789</p>
          </div>
        </Demo>
        <Demo title={t("demos.surfaces.title")} description=".card · .glass-card · .glass-panel · .stat-card">
          <div className="card p-5 w-44"><p className="font-medium mb-1">.card</p><p className="text-caption">{t("demos.surfaces.baseSurface")}</p></div>
          <div className="glass-card p-5 w-44"><p className="font-medium mb-1">.glass-card</p><p className="text-caption">{t("demos.surfaces.frosted")}</p></div>
          <div className="glass-panel rounded-2xl p-5 w-44"><p className="font-medium mb-1">.glass-panel</p><p className="text-caption">{t("demos.surfaces.elevatedGlass")}</p></div>
          <div className="stat-card p-5 w-44"><p className="text-label">.stat-card</p><p className="stat-number text-xl font-semibold">128K</p></div>
        </Demo>
        <Demo title={t("demos.radiiShadows.title")}>
          <div className="flex flex-wrap gap-4">
            {([["xs", "--shadow-xs"], ["sm", "--shadow-sm"], ["md", "--shadow-md"], ["lg", "--shadow-lg"]] as const).map(([n, v]) => (
              <div key={n} className="h-16 w-28 rounded-2xl bg-card border border-border flex items-center justify-center text-caption" style={{ boxShadow: `var(${v})` }}>
                shadow-{n}
              </div>
            ))}
          </div>
        </Demo>
      </Section>

      {/* Utility classes — the raw Yunxin classes components are built on */}
      <Section id="design" title={t("design.title")} description={t("design.description")}>
        <Demo title={t("demos.badges.title")}>
          <span className="badge badge-success">success</span>
          <span className="badge badge-warning">warning</span>
          <span className="badge badge-error">error</span>
          <span className="badge badge-info">info</span>
          <FellowBadge variant="pill" />
          <StatusBadge status="approved" />
          <StatusBadge status="pending" />
          <CapabilityBadge capability="vision" />
          <CapabilityBadge capability="thinking" />
          <CapabilityBadge capability="function_calling" />
          <SourceBadge source="yaml" />
          <SourceBadge source="api" />
          <ActiveBadge isActive />
          <ActiveBadge isActive={false} />
          <DeprecatedBadge isDeprecated />
          <IDBadge text="claude-opus-4-8" />
        </Demo>
        <Demo title={t("demos.rawButtons.title")}>
          <button className="btn btn-primary">.btn-primary</button>
          <button className="btn btn-secondary">.btn-secondary</button>
          <button className="btn btn-ghost">.btn-ghost</button>
          <button className="btn btn-outline">.btn-outline</button>
        </Demo>
        <Demo title={t("demos.navItems.title")}>
          <div className="w-56">
            <div className="nav-section">{t("demos.navItems.section")}</div>
            <a className="nav-item active"><LayoutGrid size={18} strokeWidth={1.75} /><span>{t("demos.navItems.active")}</span></a>
            <a className="nav-item"><Activity size={18} strokeWidth={1.75} /><span>{t("demos.navItems.inactive")}</span></a>
            <a className="nav-item"><KeyRound size={18} strokeWidth={1.75} /><span>{t("demos.navItems.another")}</span></a>
          </div>
        </Demo>
      </Section>

      {/* Dashboard demo — what a real Yunxin page looks like */}
      <Section id="dashboard" title={t("dashboard.title")}>
        <PageHeader
          title={t("demos.dashboard.pageTitle")}
          description={t("demos.dashboard.pageDescription")}
          actions={<Button variant="primary" size="sm"><Plus className="size-3.5" />{t("demos.dashboard.newKey")}</Button>}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Coins} label={t("demos.dashboard.statBalance")} value={<AnimatedNumber value={1250} prefix="$" decimals={2} fixed />} trend={{ value: 4.2, positive: true }} />
          <StatCard icon={Activity} label={t("demos.dashboard.statRequests")} value={<AnimatedNumber value={48213} />} trend={{ value: 12, positive: true }} />
          <StatCard icon={KeyRound} label={t("demos.dashboard.statApiKeys")} value={<AnimatedNumber value={3} />} />
          {/* less spent is good news: the arrow points down and is green */}
          <StatCard icon={TrendingUp} label={t("demos.dashboard.statSpend")} value={<AnimatedNumber value={72.4} prefix="$" decimals={2} fixed />} trend={{ value: 3, positive: true, direction: "down" }} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { icon: MessageSquare, title: t("demos.dashboard.quickPlayground") },
            { icon: Layers, title: t("demos.dashboard.quickModels") },
            { icon: KeyRound, title: t("demos.dashboard.quickApiKeys") },
            { icon: Activity, title: t("demos.dashboard.quickAnalytics") },
          ].map((q) => (
            <button key={q.title} type="button" className="card-interactive card p-4 flex items-center gap-3 text-left focus-ring">
              <q.icon className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-sm">{q.title}</span>
            </button>
          ))}
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-muted-foreground" />
            <h3 className="heading-md">{t("demos.dashboard.gettingStarted")}</h3>
          </div>
          <CodeBlock language="bash" code={'curl https://api.example.com/v1/models \\\n  -H "Authorization: Bearer $KEY"'} />
        </div>
      </Section>

      {/* Layout & chrome — the real app shell pieces */}
      <Section id="layout" title={t("layout.title")} description={t("layout.description")}>
        <Demo title={t("demos.navbar.title")} description={t("demos.navbar.description")}>
          <Stage height={120}>
            <Navbar
              appName="YunUI"
              logoSrc="/favicon.ico"
              variant="public"
              links={[
                { href: "#nav-models", label: t("demos.navbar.linkModels") },
                { href: "#nav-docs", label: t("demos.navbar.linkDocs") },
                { href: "#nav-pricing", label: t("demos.navbar.linkPricing") },
              ]}
              labels={{ signIn: t("demos.navbar.signIn"), signUp: t("demos.navbar.signUp") }}
            />
          </Stage>
        </Demo>
        <Demo title={t("demos.sidebar.title")} description={t("demos.sidebar.description")}>
          <SidebarCollapseDemo />
        </Demo>
        <Demo title={t("demos.footer.title")} description={t("demos.footer.description")}>
          {/* Footer isn't position:fixed, so it doesn't need a fixed-height Stage —
              render it full-width and let it size to content (a fixed Stage clipped
              the brand block on mobile, where the footer is taller). */}
          <div className="w-full">
            <Footer
              appName="YunUI"
              logoSrc="/favicon.ico"
              tagline={t("demos.footer.tagline")}
              sections={[
                { title: t("demos.footer.secProduct"), links: [{ label: t("demos.footer.linkModels"), href: "#f-models" }, { label: t("demos.footer.linkDocs"), href: "#f-docs" }, { label: t("demos.footer.linkPricing"), href: "#f-pricing" }] },
                { title: t("demos.footer.secCompany"), links: [{ label: t("demos.footer.linkAbout"), href: "#f-about" }, { label: t("demos.footer.linkBlog"), href: "#f-blog" }] },
                { title: t("demos.footer.secLegal"), links: [{ label: t("demos.footer.linkPrivacy"), href: "#f-privacy" }, { label: t("demos.footer.linkTerms"), href: "#f-terms" }] },
              ]}
            />
          </div>
        </Demo>
        <Demo title="Flex" description="Flexbox layout primitive — direction, gap, align/justify as props.">
          <Flex direction="row" gap={4}>
            <Card className="size-14 rounded-xl! rounded-xl! rounded-xl! grid place-items-center font-mono">1</Card>
            <Card className="size-14 grid place-items-center font-mono">2</Card>
            <Card className="size-14 grid place-items-center font-mono">3</Card>
          </Flex>
        </Demo>
        <Demo title="PageLayout" description="Full-height page shell — navbar slot · offset main · footer slot.">
          <PageLayoutDemo />
        </Demo>
      </Section>

      {/* Buttons */}
      <Section id="buttons" title={t("buttons.title")}>
        <Demo
          title={t("demos.buttonVariants.title")}
          code={`import { Button } from "@yuhuanowo/yunui";

<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="outline">Outline</Button>
<Button variant="accent">Accent</Button>
<Button variant="amber">Amber</Button>
<Button variant="red">Red</Button>`}
        >
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="amber">Amber</Button>
          <Button variant="red">Red</Button>
        </Demo>
        <Demo title={t("demos.buttonSizes.title")}>
          <Button size="sm">{t("demos.buttonSizes.small")}</Button>
          <Button size="md">{t("demos.buttonSizes.medium")}</Button>
          <Button size="lg">{t("demos.buttonSizes.large")}</Button>
          <Button loading>{t("demos.buttonSizes.loading")}</Button>
          <Button disabled>{t("demos.buttonSizes.disabled")}</Button>
        </Demo>
        <Demo title={t("demos.iconButton.title")}>
          <IconButton icon={<Heart className="w-4 h-4" />} label={t("demos.iconButton.like")} />
          <IconButton icon={<Settings className="w-4 h-4" />} label={t("demos.iconButton.settings")} />
          <ShinyButton>{t("demos.iconButton.shiny")}</ShinyButton>
        </Demo>
        <Demo title="Toolbar" description="A floating group of controls for media and canvases — the Navbar surface at the height of a control (36px, 44 for fingers), one Tab stop, arrow keys between items. ToolbarItem is its round item: icon-only with a tooltip, a labelled segment, or the one emphasised action.">
          <ToolbarDemo />
        </Demo>
        <Demo title="ChoiceCard" description="Pick by preview: backgrounds, themes, fonts. A real toggle button; the choice takes the foreground outline used by SegmentedSelect.">
          <ChoiceCardDemo />
        </Demo>
      </Section>

      {/* Forms */}
      <Section id="forms" title={t("forms.title")}>
        <Demo title={t("demos.inputTextarea.title")}>
          <div className="w-full max-w-sm space-y-3">
            <div>
              <Label>{t("demos.inputTextarea.email")}</Label>
              <Input placeholder="you@example.com" icon={<Search className="w-4 h-4" />} />
            </div>
            <Textarea placeholder={t("demos.inputTextarea.writePlaceholder")} rows={3} />
            <SearchInputDemo />
          </div>
        </Demo>
        <Demo title="CopyField and CopyButton" description="A value on one line, cut in the middle, with a copy button; secrets stay dots until revealed.">
          <CopyFieldDemo />
          <CopyButtonDemo />
        </Demo>
        <Demo title="Field" description="Label, hint, error and count tied to one control.">
          <FieldDemo />
        </Demo>
        <Demo title="DatePicker: a time and a range" description="Typed times, two months side by side, presets from the host.">
          <DateTimeDemo />
          <DateRangeDemo />
        </Demo>
        <Demo title="SortableList" description="Drag by the handle, or Space, arrows and Space.">
          <SortableListDemo />
        </Demo>
        <Demo title="Tree" description="Open, choose, rename, drag; a right press for the menu.">
          <TreeDemo />
        </Demo>
        <Demo title="SplitPanes" description="The short line between two areas comes to where you point.">
          <SplitPanesDemo />
        </Demo>
        <Demo title="ContextMenu" description="Right press, held finger or Shift+F10.">
          <ContextMenuDemo />
        </Demo>
        <Demo title="Hover card" description="A Popover that also opens to a resting pointer and the keyboard.">
          <HoverCardDemo />
        </Demo>
        <Demo title="Nested navigation" description="Folders that keep the page you are on in sight; in the rail they open beside.">
          <SidebarNestedDemo />
          <NavItemFoldDemo />
        </Demo>
        <Demo title="Steps across" description="Each step is a length of the line; narrow, one line says which.">
          <StepsAcrossDemo />
        </Demo>
        <Demo title="Inspector" description="Number fields dragged sideways, segmented choices and rows.">
          <InspectorDemo />
        </Demo>
        <Demo title="await confirm()" description="The browser's confirm() as a promise: queued, busy while it runs, and above a dialog that is already open.">
          <ConfirmHostDemo />
        </Demo>
        <Demo title="UnsavedBar" description="Stays at the foot of a form while something is unsaved; its room is kept, so nothing moves.">
          <UnsavedBarDemo />
        </Demo>
        <Demo title="Tags input" description="Picker with free values: paste a list, each value checked, the wrong ones kept with their reason.">
          <TagsInputDemo />
        </Demo>
        <Demo title="Input slots" description="Prefix, unit, suffix and a clear button inside one field.">
          <InputSlotsDemo />
        </Demo>
        <Demo title="JsonInput" description="Checking, the line of the error, format and the host's schema errors, without a code editor.">
          <JsonInputDemo />
        </Demo>
        <Demo title="Password, number & keys">
          <NewInputsDemo />
        </Demo>
        <Demo title={t("demos.checkboxSwitch.title")}>
          <Own initial={true}>{([checked, setChecked]) => <Own initial={true}>{([sw, setSw]) => <>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox checked={checked} onCheckedChange={setChecked} aria-label="Select row" />
            {t("demos.checkboxSwitch.subscribe")}
          </label>
          <Switch checked={sw} onCheckedChange={setSw} label="Demo switch" />
          <Switch checked={!sw} onCheckedChange={(v) => setSw(!v)} variant="success" label="Demo switch, success" />
          </>}</Own>}</Own>
        </Demo>
        <Demo title={t("demos.segmentedSelect.title")}>
          <Own initial={"week"}>{([seg, setSeg]) => <>
          <SegmentedSelect
            value={seg}
            onChange={setSeg}
            options={[
              { value: "day", label: t("demos.segmentedSelect.day") },
              { value: "week", label: t("demos.segmentedSelect.week") },
              { value: "month", label: t("demos.segmentedSelect.month") },
            ]}
          />
          </>}</Own>
        </Demo>
        <Demo title={t("demos.customSelect.title")}>
          <Own initial={""}>{([sel, setSel]) => <Own initial={""}>{([combo, setCombo]) => <>
          <div className="w-56">
            <CustomSelect
              value={sel}
              onChange={setSel}
              searchable
              options={[
                { value: "gpt", label: "GPT-4o", icon: <ModelIcon provider="openai" size={18} rounded /> },
                { value: "claude", label: "Claude Opus", icon: <ModelIcon provider="anthropic" developer="claude" size={18} rounded /> },
                { value: "deepseek", label: "DeepSeek R1", icon: <ModelIcon provider="deepseek" developer="deepseek" size={18} rounded /> },
              ]}
            />
          </div>
          <div className="w-56">
            <Combobox
              value={combo}
              onChange={setCombo}
              options={[
                { value: "openai", label: "OpenAI", iconUrl: getIconPath("openai") },
                { value: "anthropic", label: "Anthropic", iconUrl: getIconPath("anthropic") },
                { value: "deepseek", label: "DeepSeek", iconUrl: getIconPath("deepseek") },
                { value: "mistral", label: "Mistral", iconUrl: getIconPath("mistral") },
              ]}
            />
          </div>
          </>}</Own>}</Own>
        </Demo>
        <Demo
          title={t("demos.radixSelect.title")}
          code={`import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, ProviderIcon } from "@yuhuanowo/yunui";

<Select>
  <SelectTrigger aria-label="Example select" className="w-56">
    <SelectValue placeholder="Pick a provider" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="openai">
      <span className="flex items-center gap-2"><ProviderIcon provider="openai" size={16} rounded />OpenAI</span>
    </SelectItem>
    <SelectItem value="anthropic">
      <span className="flex items-center gap-2"><ProviderIcon provider="anthropic" size={16} rounded />Anthropic</span>
    </SelectItem>
    <SelectItem value="google">
      <span className="flex items-center gap-2"><ProviderIcon provider="google" size={16} rounded />Google</span>
    </SelectItem>
  </SelectContent>
</Select>`}
        >
          <Select>
            <SelectTrigger aria-label="Example select" className="w-56">
              <SelectValue placeholder={t("demos.radixSelect.placeholder")} />
            </SelectTrigger>
            <SelectContent>
              {["openai", "anthropic", "google"].map((p) => (
                <SelectItem key={p} value={p}>
                  <span className="flex items-center gap-2"><ProviderIcon provider={p} size={16} rounded />{getProviderName(p)}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Demo>
        <Demo title={t("demos.slider.title")}>
          <Own initial={[40]}>{([slider, setSlider]) => <>
          <div className="w-72">
            <Slider label="Example slider" value={slider} onValueChange={setSlider} max={100} step={1} />
            <p className="text-caption mt-2">{t("demos.slider.value")}: {slider[0]}</p>
          </div>
          </>}</Own>
        </Demo>
        <Demo title={t("demos.capabilitySelector.title")} description={t("demos.capabilitySelector.description")}>
          <Own<string[]> initial={["vision", "thinking"]}>{([caps, setCaps]) => <>
          <div className="w-full max-w-md">
            <CapabilitySelector selected={caps} onChange={setCaps} columns={3} />
            <p className="text-caption mt-2">{t("demos.capabilitySelector.selected")}: {caps.join(", ") || t("demos.capabilitySelector.none")}</p>
          </div>
          </>}</Own>
        </Demo>
        <Demo title={t("demos.providerSelect.title")} description={t("demos.providerSelect.description")}>
          <Own initial={"openai"}>{([prov, setProv]) => <>
          <div className="w-64">
            <CustomSelect
              value={prov}
              onChange={setProv}
              searchable
              // Label by the icon slug itself — getProviderName collapses many
              // distinct brands to one name (aws/azure/bedrock/github → "GitHub
              // Models"), which produced duplicate-looking rows. The slug is the
              // unique id you'd pass to ProviderIcon.
              options={brandsFeaturedFirst([...PROVIDER_ICON_SLUGS]).map((p) => ({
                value: p,
                label: p,
                icon: <ProviderIcon provider={p} size={18} rounded />,
              }))}
            />
          </div>
          <div className="flex items-center gap-2">
            {["openai", "anthropic", "deepseek", "google", "mistral", "qwen", "groq", "cohere"].map((p) => (
              <ProviderIcon key={p} provider={p} size={28} rounded />
            ))}
          </div>
          </>}</Own>
        </Demo>
        <Demo title="RadioGroup" description="Single-choice group — keyboard-navigable, label-wrapped items.">
          <RadioGroup defaultValue="comfortable" className="text-left">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <RadioGroupItem value="compact" id="sc-r1" /> Compact
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <RadioGroupItem value="comfortable" id="sc-r2" /> Comfortable
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <RadioGroupItem value="spacious" id="sc-r3" /> Spacious
            </label>
          </RadioGroup>
        </Demo>
        <Demo title="Upload queue" description="Limits with a reason per refused file, and the host's uploads with progress, retry and remove.">
          <UploadQueueDemo />
        </Demo>
        <Demo title="FileDropzone" description="Drag-and-drop (or click-to-browse) upload target. Reports files via onFiles; the host owns the upload.">
          <FileDropzoneDemo />
        </Demo>
      </Section>

      {/* Overlays */}
      <Section id="overlays" title={t("overlays.title")}>
        <Demo
          title={t("demos.dialog.title")}
          code={`import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, Button } from "@yuhuanowo/yunui";

<Dialog>
  <DialogTrigger asChild>
    <Button variant="primary">Open dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Confirm change</DialogTitle>
      <DialogDescription>Radix-backed, styled by YunUI.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="ghost">Cancel</Button>
      <Button variant="primary">Confirm</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`}
        >
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="primary">{t("demos.dialog.open")}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("demos.dialog.confirmTitle")}</DialogTitle>
                <DialogDescription>{t("demos.dialog.confirmDescription")}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="secondary">{t("demos.dialog.cancel")}</Button>
                <Button variant="primary">{t("demos.dialog.confirm")}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Demo>
        <Demo title={t("demos.modalSheet.title")}>
          <Own initial={false}>{([modalOpen, setModalOpen]) => <Own initial={false}>{([sheetOpen, setSheetOpen]) => <>
          <Button variant="secondary" onClick={() => setModalOpen(true)}>{t("demos.modalSheet.openModal")}</Button>
          <Button variant="secondary" onClick={() => setSheetOpen(true)}>{t("demos.modalSheet.openSheet")}</Button>
          <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={t("demos.modalSheet.modalTitle")} subtitle={t("demos.modalSheet.modalSubtitle")}>
            <p className="text-body">{t("demos.modalSheet.modalBody")}</p>
          </Modal>
          <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={t("demos.modalSheet.sheetTitle")}>
            <p className="text-body">{t("demos.modalSheet.sheetBody")}</p>
          </Sheet>
          </>}</Own>}</Own>
        </Demo>
        <Demo title={t("demos.popoverTooltipDropdown.title")}>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">{t("demos.popoverTooltipDropdown.popover")}</Button>
            </PopoverTrigger>
            <PopoverContent className="p-4 w-56">
              <p className="text-caption">{t("demos.popoverTooltipDropdown.popoverContent")}</p>
            </PopoverContent>
          </Popover>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost">{t("demos.popoverTooltipDropdown.hoverMe")}</Button>
              </TooltipTrigger>
              <TooltipContent>{t("demos.popoverTooltipDropdown.hint")}</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">{t("demos.popoverTooltipDropdown.menu")}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>{t("demos.popoverTooltipDropdown.actions")}</DropdownMenuLabel>
              <DropdownMenuItem><Plus className="size-3.5" />{t("demos.popoverTooltipDropdown.new")}</DropdownMenuItem>
              <DropdownMenuItem><Settings className="size-3.5" />{t("demos.popoverTooltipDropdown.settings")}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem><Trash2 className="size-3.5" />{t("demos.popoverTooltipDropdown.delete")}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </Demo>
        <Demo title={t("demos.dropdownChoices.title")} description={t("demos.dropdownChoices.description")}>
          <DropdownChoicesDemo />
        </Demo>
        <Demo title={t("demos.confirmModals.title")} description={t("demos.confirmModals.description")}>
          <ConfirmModalsDemo />
        </Demo>
      </Section>

      {/* Data display */}
      <Section id="data-display" title={t("dataDisplay.title")}>
        <Demo
          title={t("demos.cardsBadges.title")}
          code={`import { Card, Badge } from "@yuhuanowo/yunui";

<Card hover className="p-5 w-60">
  <div className="flex items-center justify-between mb-2">
    <span className="font-medium">Pro plan</span>
    <Badge variant="success">Active</Badge>
  </div>
  <p className="text-caption">Everything in Basic, plus higher limits.</p>
</Card>`}
        >
          <Card hover className="p-5 w-60">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">{t("demos.cardsBadges.proPlan")}</span>
              <Badge variant="success">{t("demos.cardsBadges.active")}</Badge>
            </div>
            <p className="text-caption">{t("demos.cardsBadges.proDesc")}</p>
          </Card>
          <div className="flex flex-col gap-2">
            <Badge>{t("demos.cardsBadges.default")}</Badge>
            <Badge variant="info">{t("demos.cardsBadges.info")}</Badge>
            <Badge variant="warning">{t("demos.cardsBadges.warning")}</Badge>
            <Badge variant="error">{t("demos.cardsBadges.error")}</Badge>
          </div>
        </Demo>
        <Demo title={t("demos.modelAdmin.tableTitle")} description={t("demos.modelAdmin.tableDescription")}>
          <Table containerClassName="rounded-2xl border border-border">
            <TableHeader>
              <TableRow>
                <TableHead className="w-8"><Checkbox aria-label={t("demos.modelAdmin.selectAll")} /></TableHead>
                <TableHead>{t("demos.modelAdmin.name")}</TableHead>
                <TableHead>{t("demos.modelAdmin.provider")}</TableHead>
                <TableHead>{t("demos.modelAdmin.developer")}</TableHead>
                <TableHead>{t("demos.modelAdmin.type")}</TableHead>
                <TableHead>{t("demos.modelAdmin.status")}</TableHead>
                <TableHead>{t("demos.modelAdmin.context")}</TableHead>
                <TableHead>{t("demos.modelAdmin.maxOutput")}</TableHead>
                <TableHead>{t("demos.modelAdmin.price")}</TableHead>
                <TableHead>{t("demos.modelAdmin.capabilities")}</TableHead>
                <TableHead className="text-right">{t("demos.modelAdmin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { name: "Claude Opus (Agent)", dev: "anthropic", devName: "Anthropic", prov: "claude", provName: "Claude Code", ids: ["claude/opus-agent"], type: "chat" as const, typeLabel: t("demos.modelAdmin.chat"), ctx: "200K", maxOut: "128K", price: "$5.00 / $25.00", caps: ["chat", "function_calling", "streaming", "thinking"] },
                { name: "GPT-5.1", dev: "openai", devName: "OpenAI", prov: "openai", provName: "OpenAI", ids: ["openai/gpt-5.1", "gpt-5.1-latest"], type: "chat" as const, typeLabel: t("demos.modelAdmin.chat"), ctx: "400K", maxOut: "128K", price: "$1.25 / $10.00", caps: ["chat", "vision", "function_calling", "streaming"] },
              ].map((r) => (
                <TableRow key={r.name} className="group">
                  <TableCell>
                    <Checkbox aria-label={t("demos.modelAdmin.select", { name: r.name })} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-start gap-3">
                      <div className="shrink-0"><ModelIcon developer={r.dev} provider={r.prov} size={40} rounded /></div>
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="font-medium">{r.name}</div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {r.ids.map((id) => <IDBadge key={id} text={id} />)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <ProviderIconImg provider={r.prov} size={18} />
                      <span className="text-sm text-muted-foreground">{r.provName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <ProviderIcon provider={r.dev} size={18} rounded />
                      <span className="text-sm">{r.devName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-2"><ModelTypeIcon type={r.type} size={16} /><span className="text-sm capitalize">{r.typeLabel}</span></div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge variant="success" icon={<CheckCircle />}>{t("demos.modelAdmin.approved")}</Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground"><span className="text-sm">{r.ctx}</span></TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground"><span className="text-sm">{r.maxOut}</span></TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="text-sm"><div className="font-mono text-muted-foreground">{r.price}</div></div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">{r.caps.map((c) => <CapabilityBadge key={c} capability={c} />)}</div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1 text-muted-foreground">
                      <IconButton size="sm" label={t("demos.modelAdmin.edit")} icon={<Pencil />} />
                      <IconButton size="sm" label={t("demos.modelAdmin.disable")} icon={<Power />} />
                      <IconButton size="sm" label={t("demos.modelAdmin.deprecate")} icon={<Eye />} />
                      <IconButton size="sm" label={t("demos.modelAdmin.pause")} icon={<PauseCircle />} />
                      <IconButton size="sm" label={t("demos.modelAdmin.delete")} icon={<Trash2 />} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Demo>
        <Demo title="DataTable">
          <DataTableDemo />
        </Demo>
        <Demo title={t("demos.modelAdmin.cardTitle")} description={t("demos.modelAdmin.cardDescription")}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            {/* Faithful to Yunxin admin/models/components/table-row.tsx — the real
                "Claude Opus (Agent)" row (provider Claude Code, developer Anthropic). */}
            <ModelManagerCard
              selectSlot={<MmcSelect />}
              icon={<ProviderIcon provider="anthropic" size={40} rounded />}
              name="Claude Opus (Agent)"
              ids={<>
                <IDBadge text="claude/opus-agent" />
                <IDBadge text="claude-opus-agent" />
              </>}
              actions={<>
                <IconButton size="sm" label={t("demos.modelAdmin.edit")} icon={<Pencil />} />
                <IconButton size="sm" label={t("demos.modelAdmin.disable")} icon={<Power />} />
                <IconButton size="sm" label={t("demos.modelAdmin.deprecate")} icon={<Eye />} />
                <IconButton size="sm" label={t("demos.modelAdmin.pause")} icon={<PauseCircle />} />
                <IconButton size="sm" label={t("demos.modelAdmin.delete")} icon={<Trash2 />} />
              </>}
              fields={[
                { label: t("demos.modelAdmin.provider"), value: <span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><ProviderIcon provider="claude" size={18} rounded />Claude Code</span> },
                { label: t("demos.modelAdmin.developer"), value: <span className="inline-flex items-center gap-2 text-sm"><ProviderIcon provider="anthropic" size={18} rounded />Anthropic</span> },
                { label: t("demos.modelAdmin.type"), value: <span className="inline-flex items-center gap-2 text-sm"><ModelTypeIcon type="chat" size={16} />{t("demos.modelAdmin.chat")}</span> },
                { label: t("demos.modelAdmin.status"), value: <Badge variant="success" icon={<CheckCircle />}>{t("demos.modelAdmin.approved")}</Badge> },
                { label: t("demos.modelAdmin.context"), value: <span className="text-sm text-muted-foreground">200K</span> },
                { label: t("demos.modelAdmin.maxOutput"), value: <span className="text-sm text-muted-foreground">128K</span> },
                { label: t("demos.modelAdmin.price"), value: <span className="font-mono text-sm text-muted-foreground">$5.00 / $25.00</span>, full: true },
              ]}
              capabilities={{ label: t("demos.modelAdmin.capabilities"), value: ["chat", "function_calling", "streaming", "thinking"].map((c) => <CapabilityBadge key={c} capability={c} />) }}
            />
            {/* Image model + the name-badge modifiers (YAML / suspended) the real row supports */}
            <ModelManagerCard
              selectSlot={<MmcSelect defaultChecked />}
              icon={<ProviderIcon provider="flux" size={40} rounded />}
              name="FLUX.1 Kontext"
              nameBadges={<>
                <Badge icon={<FileCode />}>YAML</Badge>
                <Badge variant="warning" icon={<PauseCircle />}>{t("demos.modelAdmin.suspended")}</Badge>
              </>}
              ids={<IDBadge text="fal/flux-kontext" />}
              actions={<>
                <IconButton size="sm" label={t("demos.modelAdmin.edit")} icon={<Pencil />} />
                <IconButton size="sm" label={t("demos.modelAdmin.disable")} icon={<Power />} />
                <IconButton size="sm" label={t("demos.modelAdmin.deprecate")} icon={<Eye />} />
                <IconButton size="sm" label={t("demos.modelAdmin.pause")} icon={<PauseCircle />} />
                <IconButton size="sm" label={t("demos.modelAdmin.delete")} icon={<Trash2 />} />
              </>}
              fields={[
                { label: t("demos.modelAdmin.provider"), value: <span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><ProviderIcon provider="fal" size={18} rounded />fal.ai</span> },
                { label: t("demos.modelAdmin.developer"), value: <span className="inline-flex items-center gap-2 text-sm"><ProviderIcon provider="flux" size={18} rounded />Black Forest</span> },
                { label: t("demos.modelAdmin.type"), value: <span className="inline-flex items-center gap-2 text-sm"><ModelTypeIcon type="image_generation" size={16} />{t("demos.modelAdmin.imageGeneration")}</span> },
                { label: t("demos.modelAdmin.status"), value: <Badge variant="warning" icon={<Clock />}>{t("demos.modelAdmin.pending")}</Badge> },
                { label: t("demos.modelAdmin.context"), value: <span className="text-sm text-muted-foreground">256–2048 × 256–2048</span> },
                { label: t("demos.modelAdmin.maxOutput"), value: <span className="text-sm text-muted-foreground">—</span> },
                { label: t("demos.modelAdmin.price"), value: <span className="font-mono text-sm text-muted-foreground">$0.04 {t("demos.modelAdmin.perRequest")}</span>, full: true },
              ]}
              capabilities={{ label: t("demos.modelAdmin.capabilities"), value: ["image_edit", "negative_prompt", "seed_control", "lora"].map((c) => <CapabilityBadge key={c} capability={c} />) }}
            />
          </div>
        </Demo>
        <Demo title={t("demos.avatarProgress.title")}>
          <Avatar>
            <AvatarImage src="https://github.com/yuhuanowo.png" alt="avatar" />
            <AvatarFallback>YX</AvatarFallback>
          </Avatar>
          <div className="w-60"><Progress value={66} label="Demo progress" /></div>
        </Demo>
        <Demo title={t("demos.animatedNumber.title")} description={t("demos.animatedNumber.description")}>
          <div className="flex flex-wrap gap-8">
            <StatCard className="min-w-40" label={t("demos.animatedNumber.requests")} value={<AnimatedNumber value={48213} />} />
            <StatCard className="min-w-40" label={t("demos.animatedNumber.uptime")} value={<AnimatedNumber value={99.98} suffix="%" decimals={2} />} />
            <StatCard className="min-w-40" label={t("demos.animatedNumber.latency")} value={<AnimatedNumber value={142} suffix="ms" />} />
          </div>
        </Demo>
        <Demo title={t("demos.tabs.title")}>
          <Own initial={"inbox"}>{([tab, setTab]) => <>
          <Tabs value={tab} onValueChange={setTab} className="w-full max-w-md">
            <TabsList>
              <TabsTrigger value="inbox">{t("demos.tabs.inbox")}</TabsTrigger>
              <TabsTrigger value="archive">{t("demos.tabs.archive")}</TabsTrigger>
              <TabsTrigger value="spam">{t("demos.tabs.spam")}</TabsTrigger>
            </TabsList>
            <TabsContent value="inbox"><p className="text-body">{t("demos.tabs.inboxContent")}</p></TabsContent>
            <TabsContent value="archive"><p className="text-body">{t("demos.tabs.archiveContent")}</p></TabsContent>
            <TabsContent value="spam"><p className="text-body">{t("demos.tabs.spamContent")}</p></TabsContent>
          </Tabs>
          </>}</Own>
        </Demo>
        <Demo title={t("demos.collapsible.title")}>
          <Collapsible className="w-full max-w-md">
            <CollapsibleTrigger asChild>
              <Button variant="outline">{t("demos.collapsible.toggle")}</Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-3 p-4 rounded-2xl border border-border bg-card text-caption">{t("demos.collapsible.hidden")}</div>
            </CollapsibleContent>
          </Collapsible>
        </Demo>
        <Demo title={t("demos.bento.title")}>
          <BentoGrid className="w-full">
            <BentoCard icon={<Zap className="w-5 h-5" />} title={t("demos.bento.fastTitle")} description={t("demos.bento.fastDesc")} />
            <BentoCard icon={<Rocket className="w-5 h-5" />} title={t("demos.bento.scalableTitle")} description={t("demos.bento.scalableDesc")} />
            <BentoCard icon={<Star className="w-5 h-5" />} title={t("demos.bento.polishedTitle")} description={t("demos.bento.polishedDesc")} />
          </BentoGrid>
        </Demo>
        <Demo title={t("demos.marquee.title")}>
          <Marquee className="w-full [--duration:18s]">
            {["OpenAI", "Anthropic", "DeepSeek", "Mistral", "Google"].map((n) => (
              <span key={n} className="mx-6 text-muted-foreground font-medium">{n}</span>
            ))}
          </Marquee>
        </Demo>
        <Demo title="RelativeTime" description="How long ago, in the page's language, kept current by one shared timer.">
          <RelativeTimeDemo />
        </Demo>
        <Demo title="Accordion" description="Collapsible sections — single or multiple open.">
          <Accordion type="single" collapsible className="w-full max-w-md text-left">
            <AccordionItem value="a">
              <AccordionTrigger>What is YunUI?</AccordionTrigger>
              <AccordionContent>A versioned React + Tailwind design system — quietly considered, down to the details.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="b">
              <AccordionTrigger>How do projects sync?</AccordionTrigger>
              <AccordionContent>Bump the yunui version; the design follows on the next release.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="c">
              <AccordionTrigger>Does it support theming?</AccordionTrigger>
              <AccordionContent>Yes — light, zinc-dark and true-black.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Demo>
        <Demo title="AreaChart" description="Interactive line/area chart for a time series — smooth curve, gradient fill, dashed grid, and a hover tooltip. Fills its container.">
          <div className="w-full max-w-xl">
            <AreaChart
              data={[12, 19, 15, 24, 22, 30, 26, 34, 29, 38, 33, 41].map((value, i) => ({ value, label: `${8 + i}:00` }))}
              tone="accent"
              height={160}
              showXAxis
              formatValue={(v) => `$${v.toFixed(2)}`}
              ariaLabel="Hourly cost"
            />
          </div>
        </Demo>
        <Demo title="Sparkline" description="Tiny inline line/area charts for a rolling number series — throughput, GPU utilization, latency. Pure SVG, tone-colored.">
          <div className="flex flex-wrap items-center gap-8">
            <Sparkline label="Example sparkline" data={[4, 7, 5, 9, 6, 11, 8, 13, 10, 15]} className="w-40 h-8" />
            <Sparkline label="Example sparkline" area data={[8, 6, 9, 7, 12, 10, 14, 11, 16, 13]} className="w-40 h-10" />
            <Sparkline label="Example sparkline" tone="success" area data={[2, 4, 3, 6, 5, 8, 7, 10]} className="w-32 h-8" />
            <Sparkline label="Example sparkline" tone="error" area data={[10, 8, 9, 6, 7, 4, 5, 2]} className="w-32 h-8" />
          </div>
        </Demo>
        <Demo title="Gauge" description="Circular percentage rings for GPU / cache / disk. The arc color follows a semantic tone (often a threshold).">
          <div className="flex flex-wrap items-center gap-6">
            <Gauge ariaLabel="Example gauge" value={38} tone="success" />
            <Gauge ariaLabel="Example gauge" value={71} tone="warning" />
            <Gauge ariaLabel="Example gauge" value={94} tone="error" size={88} thickness={8} />
            <Gauge ariaLabel="Example gauge" value={64} tone="info" size={96} label={<div className="text-center"><div className="text-lg font-bold">64%</div><div className="text-2xs text-muted-foreground">CACHE</div></div>} />
          </div>
        </Demo>
        <Demo title="SegmentedBar" description="A proportional multi-segment bar for memory allocation or a request mix, with an optional legend.">
          <div className="w-full max-w-md space-y-5">
            <SegmentedBar
              segments={[
                { value: 42, tone: "accent", label: "Active" },
                { value: 18, tone: "info", label: "Cache" },
                { value: 9, tone: "warning", label: "Peak" },
              ]}
            />
            <SegmentedBar
              total={64}
              legend
              formatValue={(v) => `${v} GB`}
              segments={[
                { value: 22, tone: "accent", label: "Active" },
                { value: 12, tone: "info", label: "Cache" },
              ]}
            />
          </div>
        </Demo>
        <Demo title="AudioPlayer" description="A controls bar around an HTML5 audio element — play/pause, seek, time, download. For TTS output and ASR inputs.">
          <AudioPlayerDemo />
        </Demo>
        <Demo title="Waveform" description="The seek bar as the shape of the sound, and live levels while recording; one path, not hundreds of elements.">
          <WaveformDemo />
        </Demo>
        <Demo title="Media Gallery" description="A unified grid/list of generated media results with per-item status, progress, expiry handling, and download/delete/preview controls.">
          <MediaGalleryDemo />
        </Demo>
      </Section>

      <Section id="watch" title="Watch and follow">
        <Demo title="AgentScreen" description="What a computer-using agent sees: a resting card that opens into a viewer.">
          <AgentScreenDemo />
        </Demo>
        <Demo bleed title="WorkflowCanvas" description="Steps on a dotted canvas with branches, pan, zoom and run states.">
          <WorkflowDemo />
        </Demo>
        <Demo title="InsightCards" description="Findings one at a time, each with its chart.">
          <InsightCardsDemo />
        </Demo>
      </Section>

      {/* Feedback */}
      <Section id="feedback" title={t("feedback.title")}>
        <Demo title={t("demos.skeletonSpinner.title")}>
          <div className="space-y-2 w-60">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </Demo>
        <Demo title={t("demos.emptyState.title")}>
          <EmptyState icon={<Inbox className="w-8 h-8" />} title={t("demos.emptyState.noMessages")} description={t("demos.emptyState.noMessagesDesc")} action={<Button variant="primary" size="sm">{t("demos.emptyState.refresh")}</Button>} />
        </Demo>
        <Demo title={t("demos.pageLoader.title")} description={t("demos.pageLoader.description")}>
          <div className="w-full h-44 rounded-2xl border border-border overflow-hidden [&>*]:min-h-full!">
            <PageLoader title={t("demos.pageLoader.loadingTitle")} subtitle={t("demos.pageLoader.loadingSubtitle")} />
          </div>
        </Demo>
        <Demo title={t("demos.pageStates.title")} description={t("demos.pageStates.description")}>
          <div className="grid sm:grid-cols-3 gap-3 w-full">
            <div className="rounded-2xl border border-border bg-card"><PageLoadingState message={t("demos.pageStates.loading")} /></div>
            <div className="rounded-2xl border border-border bg-card"><PageErrorState message={t("demos.pageStates.errorMsg")} onRetry={() => toast.info(t("demos.pageStates.retrying"))} /></div>
            <div className="rounded-2xl border border-border bg-card"><PageEmptyState icon={Inbox} title={t("demos.pageStates.emptyTitle")} description={t("demos.pageStates.emptyDesc")} action={<Button size="sm" variant="primary">{t("demos.pageStates.add")}</Button>} /></div>
          </div>
        </Demo>
        <Demo title={t("demos.mediaStates.title")} description={t("demos.mediaStates.description")}>
          <div className="grid sm:grid-cols-3 gap-3 w-full">
            <div className="rounded-2xl border border-border bg-card"><MediaLoadingState message={t("demos.mediaStates.generating")} /></div>
            <div className="rounded-2xl border border-border bg-card"><MediaErrorState message={t("demos.mediaStates.errorMsg")} onRetry={() => toast.info(t("demos.mediaStates.retrying"))} /></div>
            <div className="rounded-2xl border border-border bg-card"><MediaEmptyState icon={ImageIcon} title={t("demos.mediaStates.emptyTitle")} description={t("demos.mediaStates.emptyDesc")} action={<Button size="sm" variant="primary">{t("demos.mediaStates.generate")}</Button>} /></div>
          </div>
        </Demo>
        <Demo title="Text shimmer">
          <div className="w-full max-w-lg flex flex-col gap-3">
            <TextShimmer text="Thinking…" className="text-sm" />
          </div>
        </Demo>
        <Demo title="Chat attachment">
          <div className="w-full max-w-sm flex flex-col gap-2">
            <ChatAttachment name="quarterly-report.pdf" meta="2.4 MB · PDF" />
            <ChatAttachment name="dataset.csv" meta="Uploading… 68%" status="loading" progress={68} />
            <ChatAttachment name="video.mov" meta="File exceeds 25 MB limit" status="error" />
          </div>
        </Demo>
        <Demo title="Inline citation">
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            The Transformer architecture was introduced in 2017
            <InlineCitation
              label="1"
              title="Attention Is All You Need"
              meta="arxiv.org · Vaswani et al."
              description="The Transformer relies entirely on an attention mechanism to draw global dependencies between input and output, dispensing with recurrence."
            />
            and now underpins most large language models.
          </p>
        </Demo>
        <Demo title="Marketing kit" description="Extracted from Yunxin: section rhythm, feature tile, hero, CTA band and pull quote.">
          <div className="w-full flex flex-col gap-10">
            <SectionHeading
              badge="Why YunUI"
              icon={<Sparkles className="w-4 h-4" />}
              title="Care, in the details."
              subtitle="Not the most components — the most considered ones."
              animate={false}
              className="mb-0"
            />
            <div className="grid gap-6 md:grid-cols-3">
              <FeatureCard icon={<Boxes className="w-6 h-6" />} title="Composed" description="Primitives, patterns and AI components, typed end to end." />
              <FeatureCard icon={<Zap className="w-6 h-6" />} title="Token-driven" description="Light, dark and a true-black OLED theme." />
              <FeatureCard icon={<Star className="w-6 h-6" />} title="Considered" description="Every hover, every stagger, decided once." />
            </div>
            <MarketingHero
              fullHeight={false}
              className="pt-8 pb-8"
              badge={<Eyebrow icon={<Rocket className="w-4 h-4" />}>Fellows programme</Eyebrow>}
              title={<>Build with us. <HeroAccent>On us.</HeroAccent></>}
              subtitle="Six weeks of credits, review and a room full of people shipping the same week you are."
              actions={<>
                <Button variant="primary" size="lg">Apply now</Button>
                <Button variant="secondary" size="lg">Learn more</Button>
              </>}
              facts={["Free to apply", "6 weeks", "Open source"]}
            />
            <PullQuote cite="— The Fellows charter">
              We would rather ship one screen that feels considered than ten that feel generated.
            </PullQuote>
            <CTASection
              title="Ready when you are."
              body="Install the package, wire the adapter, ship the first screen this afternoon."
              actions={<Button variant="primary" size="lg">Get started</Button>}
            />
          </div>
        </Demo>
        <Demo title="Nav state indicator">
          <div className="flex w-56 flex-col gap-1">
            <button type="button" className="nav-item w-full text-left">
              <NavStateIndicator />
              <span className="flex-1">Inactive</span>
            </button>
            <button type="button" className="nav-item active w-full text-left">
              <NavStateIndicator active />
              <span className="flex-1">Active</span>
            </button>
            <button type="button" className="nav-item w-full text-left">
              <NavStateIndicator running />
              <span className="flex-1">Running</span>
            </button>
          </div>
        </Demo>
        <Demo title="Settings shell" description="Grouped desktop nav, compact mobile picker, one scroll-safe content lane.">
          <div className="w-full max-w-2xl">
            <SettingsShellDemo />
          </div>
        </Demo>
        <Demo title={t("demos.toast.title")} description={t("demos.toast.description")}>
          <Button variant="primary" size="sm" onClick={() => toast.success(t("demos.toast.successTitle"), t("demos.toast.successBody"))}>{t("demos.toast.success")}</Button>
          <Button variant="red" size="sm" onClick={() => toast.error(t("demos.toast.errorTitle"), t("demos.toast.errorBody"))}>{t("demos.toast.error")}</Button>
          <Button variant="outline" size="sm" onClick={() => toast.info(t("demos.toast.infoTitle"), t("demos.toast.infoBody"))}>{t("demos.toast.info")}</Button>
          <Button variant="amber" size="sm" onClick={() => toast.warning(t("demos.toast.warningTitle"), t("demos.toast.warningBody"))}>{t("demos.toast.warning")}</Button>
        </Demo>
        <Demo title="Alert">
          <div className="w-full max-w-lg flex flex-col gap-2">
            <Alert variant="info" title="Heads up">Your trial ends in 3 days.</Alert>
            <Alert variant="success" title="Saved">Your changes have been saved.</Alert>
            <Alert variant="warning">Usage is approaching your monthly limit.</Alert>
            <Alert variant="error" title="Payment failed">Update your billing details to continue.</Alert>
          </div>
        </Demo>
        <Demo title="Tags, avatars & separator">
          <div className="w-full max-w-lg flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              <Tag>vision</Tag>
              <Tag>streaming</Tag>
              <Tag onRemove={() => {}}>function-calling</Tag>
            </div>
            {/* design-ok: the Separator demo itself */}
            <Separator />
            <AvatarGroup max={3}>
              <Avatar><AvatarFallback>YH</AvatarFallback></Avatar>
              <Avatar><AvatarFallback>AI</AvatarFallback></Avatar>
              <Avatar><AvatarFallback>UI</AvatarFallback></Avatar>
              <Avatar><AvatarFallback>ML</AvatarFallback></Avatar>
              <Avatar><AvatarFallback>GP</AvatarFallback></Avatar>
            </AvatarGroup>
          </div>
        </Demo>
        <Demo title="Status, inline code & steps">
          <div className="w-full max-w-lg flex flex-col gap-4">
            <div className="flex flex-wrap gap-4">
              <StatusIndicator status="online">Online</StatusIndicator>
              <StatusIndicator status="busy">Busy</StatusIndicator>
              <StatusIndicator status="away">Away</StatusIndicator>
              <StatusIndicator status="offline">Offline</StatusIndicator>
            </div>
            <p className="text-sm">Install with <InlineCode>pnpm add @yuhuanowo/yunui</InlineCode></p>
            <Steps
              current={1}
              steps={[
                { title: "Create account", description: "Sign up with email or OAuth." },
                { title: "Add an API key", description: "Generate a key in the dashboard." },
                { title: "Make a request", description: "Call the gateway from your app." },
              ]}
            />
          </div>
        </Demo>
        <Demo title="Provider card — footer alignment in a grid" description="A real provider-card layout: card-col + card-footer pin the model count + toggle to the bottom, so cards with different badge rows still line up across the grid.">
          <ProviderCardGridDemo />
        </Demo>
      </Section>

      {/* Navigation */}
      <Section id="navigation" title={t("navigation.title")}>
        <Demo title={t("demos.navTabs.title")}>
          <Own initial={"inbox"}>{([tab, setTab]) => <>
          <NavTabs
            activeKey={tab}
            onChange={setTab}
            tabs={[
              { key: "inbox", label: t("demos.navTabs.inbox") },
              { key: "archive", label: t("demos.navTabs.archive") },
              { key: "spam", label: t("demos.navTabs.spam") },
            ]}
          />
          </>}</Own>
        </Demo>
        <Demo title={t("demos.languageSwitcher.title")}>
          <LanguageSwitcher
            variant="pill"
            currentLocale="en"
            onChange={() => {}}
            locales={[
              { value: "en", label: "English" },
              { value: "zh-TW", label: "繁體中文" },
              { value: "ja", label: "日本語" },
            ]}
          />
        </Demo>
        <Demo title="Tabs wider than the screen" description="The chosen tab is brought into view and cut edges fade.">
          <OverflowTabsDemo />
        </Demo>
        <Demo title="Closable tabs" description="A cross on each tab; Delete and the middle button close too.">
          <ClosableTabsDemo />
        </Demo>
        <Demo title="Breadcrumb" description="Accessible trail — nav landmark + aria-current.">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Docs</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Demo>
        <Demo title="Pagination" description="Numbered pager with sibling/boundary truncation.">
          <PaginationDemo />
        </Demo>
        <Demo title="ThemeToggle" description="light / zinc-dark / true-black / system — backed by next-themes.">
          <ThemeToggle variant="pill" />
        </Demo>
      </Section>

      {/* Patterns */}
      <Section id="patterns" title={t("patterns.title")}>
        <Demo title={t("demos.mediaPageHeader.title")} description={t("demos.mediaPageHeader.description")}>
          <div className="w-full max-w-2xl">
            <MediaPageHeader
              title={t("demos.mediaPageHeader.headerTitle")}
              description={t("demos.mediaPageHeader.headerDescription")}
              isSyncing={false}
              syncError={null}
              onSync={() => toast.info(t("demos.mediaPageHeader.syncing"))}
              stats={[
                { label: t("demos.mediaPageHeader.statImages"), value: 128 },
                { label: t("demos.mediaPageHeader.statThisMonth"), value: 42 },
              ]}
            />
          </div>
        </Demo>
        <Demo title={t("demos.modelCard.title")} description={t("demos.modelCard.description")}>
          <div className="grid sm:grid-cols-2 gap-4 w-full max-w-2xl">
            <ModelCard
              name="Claude Opus 4.8"
              icon={<ModelIcon provider="anthropic" developer="claude" size={40} rounded />}
              ids={["claude-opus-4-8", "opus-latest"]}
              description={t("demos.modelCard.opusDesc")}
              capabilities={["vision", "thinking", "function_calling", "streaming"]}
              developer={{ label: "Anthropic", iconUrl: getIconPath("anthropic") ?? undefined }}
              context="200K"
              tier="pro"
              price="$15/M"
            />
            <ModelCard
              name="DeepSeek R1"
              icon={<ModelIcon provider="deepseek" developer="deepseek" size={40} rounded />}
              ids={["deepseek-r1"]}
              description={t("demos.modelCard.deepseekDesc")}
              capabilities={["thinking", "streaming"]}
              developer={{ label: "DeepSeek", iconUrl: getIconPath("deepseek") ?? undefined }}
              context="64K"
              price="$0.55/M"
              nonofficial
            />
          </div>
        </Demo>
        <Demo title="Model select" description="A generic, searchable model picker — provider grouping + capability filters + a pinned section. Domain-agnostic: map your models to options.">
          <ModelSelectDemo />
        </Demo>
        <Demo title="Full icon set" description={`Every bundled brand icon (${PROVIDER_ICON_SLUGS.size} brands, lobe avatar tiles). Resolved by id from /icons — search to filter.`}>
          <IconGalleryDemo />
        </Demo>
        <Demo title={t("demos.aiAvatars.title")} description={t("demos.aiAvatars.description")}>
          <div className="space-y-5 w-full max-w-2xl">
            <div>
              <p className="text-label mb-2">ProviderAvatar</p>
              <div className="flex flex-wrap items-center gap-2">
                {["openai", "anthropic", "google", "deepseek", "mistral", "groq", "cohere"].map((p) => (
                  <ProviderAvatar key={p} provider={p} size={36} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-label mb-2">ModelAvatar (developer-resolved, with iconUrl fallback)</p>
              <div className="flex items-center gap-2">
                <ModelAvatar provider="anthropic" developer="claude" size={36} />
                <ModelAvatar provider="openai" developer="openai" iconUrl="/icons/models/gpt-5.png" size={36} />
                <ModelAvatar provider="deepseek" developer="deepseek" size={36} />
                <ModelAvatar provider="meta" developer="llama" size={36} />
                <ModelAvatar provider="qwen" developer="qwen" size={36} />
              </div>
            </div>
            <div>
              <p className="text-label mb-2">ProviderIconImg (rounded alias)</p>
              <div className="flex items-center gap-2">
                {["openai", "anthropic", "google", "mistral", "perplexity"].map((p) => (
                  <ProviderIconImg key={p} provider={p} size={28} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-label mb-2">ModelTypeIcon</p>
              <div className="flex flex-wrap items-center gap-3">
                {["chat", "embedding", "image_generation", "tts", "stt", "video", "rerank", "moderation"].map((tp) => (
                  <span key={tp} className="inline-flex items-center gap-1.5 text-caption">
                    <ModelTypeIcon type={tp} />
                    {tp}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Demo>
        <Demo title={t("demos.fumadocsButtons.title")} description={t("demos.fumadocsButtons.description")}>
          <button className={buttonVariants({ variant: "primary" })}>Primary</button>
          <button className={buttonVariants({ variant: "secondary" })}>Secondary</button>
          <button className={buttonVariants({ variant: "outline" })}>Outline</button>
          <button className={buttonVariants({ variant: "ghost" })}>Ghost</button>
          <button className={buttonVariants({ color: "primary", size: "sm" })}>{t("demos.buttonSizes.small")}</button>
          <button className={buttonVariants({ variant: "outline", size: "icon" })} aria-label="Docs"><FileText className="size-5" /></button>
        </Demo>
        <Demo title={t("demos.codeBlock.title")}>
          <div className="w-full max-w-2xl">
            <CodeBlock
              language="bash"
              code={'curl https://api.example.com/v1/chat/completions \\\n  -H "Authorization: Bearer $KEY"'}
            />
          </div>
        </Demo>
        <Demo title={t("demos.faq.title")}>
          <div className="w-full">
            <FAQ
              items={[
                { question: t("demos.faq.q1"), answer: t("demos.faq.a1") },
                { question: t("demos.faq.q2"), answer: t("demos.faq.a2") },
                { question: t("demos.faq.q3"), answer: t("demos.faq.a3") },
              ]}
            />
          </div>
        </Demo>
        <Demo title={t("demos.blogCard.title")}>
          <div className="w-80">
            <BlogCard
              title={t("demos.blogCard.postTitle")}
              description={t("demos.blogCard.postDescription")}
              category="Engineering"
              date="2026-06-21"
              readingTime={4}
              author={{ name: "yuhuan" }}
              url="#"
            />
          </div>
        </Demo>
        <Demo title={t("demos.blogPostHeader.title")} description={t("demos.blogPostHeader.description")}>
          <div className="w-full max-w-2xl">
            <BlogPostHeader
              title={t("demos.blogPostHeader.postTitle")}
              description={t("demos.blogPostHeader.postDescription")}
              category="Engineering"
              date="2026-06-21"
              readingTime={6}
              author={{ name: "yuhuan", url: "#" }}
              tags={["design-system", "react", "monorepo"]}
            />
          </div>
        </Demo>
        <Demo title={t("demos.blogControls.title")} description={t("demos.blogControls.description")}>
          <BlogControlsDemo />
        </Demo>
        <Demo title={t("demos.codeDemo.title")} description={t("demos.codeDemo.description")}>
          <div className="w-full">
            <CodeDemo />
          </div>
        </Demo>
        <Demo title={t("demos.docsActions.title")} description={t("demos.docsActions.description")}>
          <div className="flex items-center gap-1 rounded-full border border-border bg-card px-1 py-1">
            <LLMCopyButton markdownUrl="/docs/overview.md" />
            <ViewOptions markdownUrl="/docs/overview.md" githubUrl="https://github.com/YuhuanStudio/YunUI" />
          </div>
        </Demo>
        <Demo title={t("demos.accountLocked.title")} description={t("demos.accountLocked.description")}>
          <AccountLockedDemo />
        </Demo>
        <Demo title="Banner" description="Tinted announcement / release / verification rows (info · warning · critical · success). Dismissible; icon, meta and actions are slots.">
          <BannerDemo />
        </Demo>
        <Demo title="Notification" description="Presentational notification center — a bell with an unread badge, the dropdown panel chrome, and rows with type icons, time and a hover dismiss. The host owns data.">
          <NotificationDemo />
        </Demo>
        <Demo title="Inline status" description="A compact async-job status: a (spinning) icon plus a label, or a percentage while running.">
          <InlineStatusDemo />
        </Demo>
        <Demo title="Session item" description="A row in an active-sessions / signed-in-devices list — device glyph, name with current/inactive badges, browser·OS, IP + last-seen, revoke.">
          <SessionItemDemo />
        </Demo>
        <Demo title="Metric bar" description="A labelled row with a thin proportion bar for 'top N' breakdowns — spend by provider, usage by category, storage by bucket.">
          <MetricBarDemo />
        </Demo>
        <Demo title="Status pill bar" description="A wrapping row of capsule chips for live readings: dot, label, mono value, tooltip sentence. Pills with nothing to say are not rendered.">
          <StatusPillDemo />
        </Demo>
        <Demo title="Segment meter" description="A segmented level meter with a warning and danger headroom band and a peak-hold marker. Linear by default; a broadcast curve is available for audio amplitude.">
          <SegmentMeterDemo />
        </Demo>
        <Demo title="Chart idle treatment" description="TimeSeriesChart with idle on: 35% opacity and two faint hairline rules, so a quiet chart reads as headroom, not as broken.">
          <TimeSeriesIdleDemo />
        </Demo>
        <Demo title="Scroll fade" description="A bottom fade of a constant 22px depth, shown only while more content is below.">
          <ScrollFadeDemo />
        </Demo>
        <Demo title="Segmented select, wrap and fill" description="Balanced line breaks (three and three, never five and one) and equal-share lines so both edges are flush.">
          <SegmentedSelectWrapDemo />
        </Demo>
        <Demo title="Disclosure card" description="A collapsible card whose summary is shown only while it is collapsed.">
          <DisclosureCardDemo />
        </Demo>
        <Demo title="Detail rows and figures" description="Caption and mono value rows bounded to three lines with the full text in a tooltip, plus captioned figures.">
          <DetailListDemo />
        </Demo>
        <Demo title="Workspace layout" description="Master-detail with a fixed inspector column, no rules between columns, and a group label above each card.">
          <WorkspaceLayoutDemo />
        </Demo>
        <Demo title="Bounded text" description="Repeated sentences collapsed, lines clamped, full text in the tooltip.">
          <BoundedTextDemo />
        </Demo>
        <Demo title="Hover row" description="A list row with a hover fill and a focus ring; a real button when clickable.">
          <HoverRowDemo />
        </Demo>
        <Demo title="Inline empty state" description="The compact empty state for a card or pane: light glyph over a short tertiary message.">
          <EmptyStateInlineDemo />
        </Demo>
        <Demo title="Feature locked state" description="The centered 'feature unavailable' screen — icon medallion, title, description and an optional dashed restricted-note card.">
          <FeatureLockedStateDemo />
        </Demo>
        <Demo title="Setting row" description="One labelled row in a settings list — title, optional description, and a trailing control slot (Switch, Select, button). Stack several; a divider separates them.">
          <SettingRowDemo />
        </Demo>
        <Demo title="Link row" description="A tappable row that links somewhere — leading icon, title + description, trailing chevron. For support links and settings navigation.">
          <LinkRowDemo />
        </Demo>
        <Demo title="Connected account row" description="A row in a connected-accounts list — provider avatar with a badge overlay, name + sub-name, detail line, connected-time footer, and an unlink button.">
          <ConnectedAccountRowDemo />
        </Demo>
        <Demo title="Avatar uploader" description="A clickable avatar that opens a file picker — image or initials fallback, a camera overlay on hover, and a spinner while uploading.">
          <AvatarUploaderDemo />
        </Demo>
        <Demo title={t("demos.fellowsBanner.title")}>
          <div className="w-full max-w-xl">
            <FellowsBanner
              title={t("demos.fellowsBanner.bannerTitle")}
              description={t("demos.fellowsBanner.bannerDescription")}
              ctaText={t("demos.fellowsBanner.cta")}
              features={[t("demos.fellowsBanner.feature1"), t("demos.fellowsBanner.feature2"), t("demos.fellowsBanner.feature3")]}
              href="#"
            />
          </div>
        </Demo>
        <Demo title={t("demos.errorBoundary.title")}>
          <div className="w-full max-w-md">
            <ErrorBoundaryDemo />
          </div>
        </Demo>
        <Demo title={t("demos.backgroundEffects.title")} description={t("demos.backgroundEffects.description")}>
          <div className="relative isolate w-full h-48 rounded-2xl border border-border overflow-hidden flex items-center justify-center">
            <BackgroundEffects />
            <div className="text-center">
              <p className="font-semibold">{t("demos.backgroundEffects.yourContent")}</p>
              <p className="text-caption mt-1">{t("demos.backgroundEffects.behindIt")}</p>
            </div>
          </div>
        </Demo>
      </Section>

      {/* Content-rendering stack (@yuhuanowo/yunui/content) */}
      <Section
        id="content"
        title={t("content.title")}
        description={t("content.description")}
      >
        <Demo title={t("demos.markdownRenderer.title")} description={t("demos.markdownRenderer.description")}>
          <MarkdownRendererDemo />
        </Demo>
        <Demo title={t("demos.contentCodeBlock.title")} description={t("demos.contentCodeBlock.description")}>
          <div className="w-full max-w-xl text-left">
            <ContentCodeBlock language="tsx" filename="button.tsx" showLineNumbers highlightLines={[2]}>{`export function Button({ label }: { label: string }) {
  return <button className="btn btn-primary">{label}</button>;
}`}</ContentCodeBlock>
          </div>
        </Demo>
        <Demo title={t("demos.calloutBlock.title")} description={t("demos.calloutBlock.description")}>
          <div className="w-full max-w-xl text-left space-y-3">
            <CalloutBlock type="note">Useful information the user should know.</CalloutBlock>
            <CalloutBlock type="tip">A helpful suggestion for doing things better.</CalloutBlock>
            <CalloutBlock type="warning">Urgent info that needs immediate attention.</CalloutBlock>
            <CalloutBlock type="success" title="Deployed">The operation completed successfully.</CalloutBlock>
          </div>
        </Demo>
        <Demo title={t("demos.mathRenderer.title")} description={t("demos.mathRenderer.description")}>
          <div className="w-full max-w-xl text-left space-y-4">
            <p>
              Inline: the quadratic formula is <MathRenderer math="x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}" /> for <MathRenderer math="ax^2 + bx + c = 0" />.
            </p>
            <MathRenderer block math="\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}" />
          </div>
        </Demo>
        <Demo title={t("demos.mermaidDiagram.title")} description={t("demos.mermaidDiagram.description")}>
          <div className="w-full max-w-xl">
            <MermaidDiagram intrinsicSize={{ width: 610, height: 407 }} chart={`sequenceDiagram
  participant U as User
  participant A as App
  participant M as Model
  U->>A: Prompt
  A->>M: Request
  M-->>A: Stream tokens
  A-->>U: Rendered markdown`} />
          </div>
        </Demo>
        <Demo title={t("demos.contentImage.title")} description={t("demos.contentImage.description")}>
          <div className="w-full max-w-md">
            <ContentImage
              src="/sample-scene.svg"
              width={1200}
              height={800}
              alt="Stylized night landscape with a full moon over mountain ridges"
            />
          </div>
        </Demo>
      </Section>

      {/* Chat pattern (@yuhuanowo/yunui/chat) */}
      <Section
        id="chat"
        title={t("chat.title")}
        description={t("chat.description")}
      >
        {/* Unframed: a whole screen needs the width a preview card would take from it on a phone. */}
        <div className="space-y-3">
          <p className="max-w-2xl text-caption">{t("demos.chatDemo.description")}</p>
          <AgentWorkspaceDemo />
        </div>
        <Demo title="Around the messages" description="The new turn comes to the top, a queue while it replies, long pastes, quoting and earlier messages."><ChatFlowDemo /></Demo>
        <Demo title="ConversationList" description="By day, searched, pinned, renamed and taken back."><ConversationListDemo /></Demo>
        <Demo title="AgentPlan" description="Proposed, edited, then run."><AgentPlanProposalDemo /></Demo>
        <Demo title="AutomationSentence" description="Written, with the ending offered."><AutomationWritingDemo /></Demo>
        <Demo title="RecommendationCard"><RecommendationCardDemo /></Demo>
        <Demo bleed title="ArtifactPanel" description="What was made, beside the thread: versions, source, download."><ArtifactPanelDemo /></Demo>
        <Demo title="Reviewing changes" description="Each change accepted, rejected or left; A, R and the arrows."><ArtifactReviewDemo /></Demo>
        <Demo title="CommandOutput" description="Follows the end, keeps the colours, folds the middle."><CommandOutputDemo /></Demo>
        <Demo title="Tables in replies" description="One copy for cells or Markdown, and a CSV download."><ReplyTableDemo /></Demo>
        <Demo title="Lapsed requests" description="Expired, timed out and failed."><LapsedRequestsDemo /></Demo>
      </Section>
    </div>
  );
}
