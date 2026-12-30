"use client";

import { AvatarUploaderDemo, BannerDemo, BoundedTextDemo, ConnectedAccountRowDemo, DetailListDemo, DisclosureCardDemo, EmptyStateInlineDemo, FeatureLockedStateDemo, HoverRowDemo, InlineStatusDemo, LinkRowDemo, MetricBarDemo, NotificationDemo, ScrollFadeDemo, SegmentMeterDemo, SegmentedSelectWrapDemo, SessionItemDemo, SettingRowDemo, StatusPillDemo, TimeSeriesIdleDemo, WorkspaceLayoutDemo } from "@/components/docs/late-demos";
import { AlertTriangle, Crown, FileText, Lock, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Alert, Avatar, Button, Checkbox, SearchInput, Select, Switch, toast } from "yunui";
import { ModelTypeIcon, PROVIDER_ICON_SLUGS, ProviderAvatar, ProviderIcon, ProviderIconImg, buttonVariants, getIconPath } from "yunui/ai";
import { CapabilityIcon, ModelAvatar, ModelIcon } from "yunui/model";
import { ModelCard } from "yunui/model-card";
import { AccountLockedCard, BackgroundEffects, BlogCard, BlogPagination, BlogPostHeader, CategoryFilter, CodeBlock, CodeDemo, FAQ, FellowsBanner, LLMCopyButton, MediaPageHeader, SimplePagination, ViewOptions } from "yunui/patterns";
import { ModelSelect, type ModelSelectOption } from "yunui/pickers";
import { Demo, Section, brandsFeaturedFirst } from "./parts";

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

export function PatternsSection() {
  const t = useTranslations("showcase");
  return (
      <Section id="patterns" title={t("patterns.title")}>
        <Demo id="media-page-header" title={t("demos.mediaPageHeader.title")} description={t("demos.mediaPageHeader.description")}>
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
        <Demo id="model-card" title={t("demos.modelCard.title")} description={t("demos.modelCard.description")}>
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
        <Demo id="model-select" title="Model select" description="A generic, searchable model picker — provider grouping + capability filters + a pinned section. Domain-agnostic: map your models to options.">
          <ModelSelectDemo />
        </Demo>
        <Demo id="full-icon-set" title="Full icon set" description={`Every bundled brand icon (${PROVIDER_ICON_SLUGS.size} brands, lobe avatar tiles). Resolved by id from /icons — search to filter.`}>
          <IconGalleryDemo />
        </Demo>
        <Demo id="ai-avatars-type-icons" title={t("demos.aiAvatars.title")} description={t("demos.aiAvatars.description")}>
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
        <Demo id="fumadocs-button-variants" title={t("demos.fumadocsButtons.title")} description={t("demos.fumadocsButtons.description")}>
          <button className={buttonVariants({ variant: "primary" })}>Primary</button>
          <button className={buttonVariants({ variant: "secondary" })}>Secondary</button>
          <button className={buttonVariants({ variant: "outline" })}>Outline</button>
          <button className={buttonVariants({ variant: "ghost" })}>Ghost</button>
          <button className={buttonVariants({ color: "primary", size: "sm" })}>{t("demos.buttonSizes.small")}</button>
          <button className={buttonVariants({ variant: "outline", size: "icon" })} aria-label="Docs"><FileText className="size-5" /></button>
        </Demo>
        <Demo id="code-block" title={t("demos.codeBlock.title")}>
          <div className="w-full max-w-2xl">
            <CodeBlock
              language="bash"
              code={'curl https://api.example.com/v1/chat/completions \\\n  -H "Authorization: Bearer $KEY"'}
            />
          </div>
        </Demo>
        <Demo id="faq" title={t("demos.faq.title")}>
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
        <Demo id="blog-card" title={t("demos.blogCard.title")}>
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
        <Demo id="blog-post-header" title={t("demos.blogPostHeader.title")} description={t("demos.blogPostHeader.description")}>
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
        <Demo id="category-filter-pagination" title={t("demos.blogControls.title")} description={t("demos.blogControls.description")}>
          <BlogControlsDemo />
        </Demo>
        <Demo id="code-demo-tabbed" title={t("demos.codeDemo.title")} description={t("demos.codeDemo.description")}>
          <div className="w-full">
            <CodeDemo />
          </div>
        </Demo>
        <Demo id="docs-page-actions" title={t("demos.docsActions.title")} description={t("demos.docsActions.description")}>
          <div className="flex items-center gap-1 rounded-full border border-border bg-card px-1 py-1">
            <LLMCopyButton markdownUrl="/docs/overview.md" />
            <ViewOptions markdownUrl="/docs/overview.md" githubUrl="https://github.com/YuhuanStudio/YunUI" />
          </div>
        </Demo>
        <Demo id="account-locked-card" title={t("demos.accountLocked.title")} description={t("demos.accountLocked.description")}>
          <AccountLockedDemo />
        </Demo>
        <Demo id="banner" title="Banner" description="Tinted announcement / release / verification rows (info · warning · critical · success). Dismissible; icon, meta and actions are slots.">
          <BannerDemo />
        </Demo>
        <Demo id="notification" title="Notification" description="Presentational notification center — a bell with an unread badge, the dropdown panel chrome, and rows with type icons, time and a hover dismiss. The host owns data.">
          <NotificationDemo />
        </Demo>
        <Demo id="inline-status" title="Inline status" description="A compact async-job status: a (spinning) icon plus a label, or a percentage while running.">
          <InlineStatusDemo />
        </Demo>
        <Demo id="session-item" title="Session item" description="A row in an active-sessions / signed-in-devices list — device glyph, name with current/inactive badges, browser·OS, IP + last-seen, revoke.">
          <SessionItemDemo />
        </Demo>
        <Demo id="metric-bar" title="Metric bar" description="A labelled row with a thin proportion bar for 'top N' breakdowns — spend by provider, usage by category, storage by bucket.">
          <MetricBarDemo />
        </Demo>
        <Demo id="status-pill-bar" title="Status pill bar" description="A wrapping row of capsule chips for live readings: dot, label, mono value, tooltip sentence. Pills with nothing to say are not rendered.">
          <StatusPillDemo />
        </Demo>
        <Demo id="segment-meter" title="Segment meter" description="A segmented level meter with a warning and danger headroom band and a peak-hold marker. Linear by default; a broadcast curve is available for audio amplitude.">
          <SegmentMeterDemo />
        </Demo>
        <Demo id="chart-idle-treatment" title="Chart idle treatment" description="TimeSeriesChart with idle on: 35% opacity and two faint hairline rules, so a quiet chart reads as headroom, not as broken.">
          <TimeSeriesIdleDemo />
        </Demo>
        <Demo id="scroll-fade" title="Scroll fade" description="A bottom fade of a constant 22px depth, shown only while more content is below.">
          <ScrollFadeDemo />
        </Demo>
        <Demo id="segmented-select-wrap-and-fill" title="Segmented select, wrap and fill" description="Balanced line breaks (three and three, never five and one) and equal-share lines so both edges are flush.">
          <SegmentedSelectWrapDemo />
        </Demo>
        <Demo id="disclosure-card" title="Disclosure card" description="A collapsible card whose summary is shown only while it is collapsed.">
          <DisclosureCardDemo />
        </Demo>
        <Demo id="detail-rows-and-figures" title="Detail rows and figures" description="Caption and mono value rows bounded to three lines with the full text in a tooltip, plus captioned figures.">
          <DetailListDemo />
        </Demo>
        <Demo id="workspace-layout" title="Workspace layout" description="Master-detail with a fixed inspector column, no rules between columns, and a group label above each card.">
          <WorkspaceLayoutDemo />
        </Demo>
        <Demo id="bounded-text" title="Bounded text" description="Repeated sentences collapsed, lines clamped, full text in the tooltip.">
          <BoundedTextDemo />
        </Demo>
        <Demo id="hover-row" title="Hover row" description="A list row with a hover fill and a focus ring; a real button when clickable.">
          <HoverRowDemo />
        </Demo>
        <Demo id="inline-empty-state" title="Inline empty state" description="The compact empty state for a card or pane: light glyph over a short tertiary message.">
          <EmptyStateInlineDemo />
        </Demo>
        <Demo id="feature-locked-state" title="Feature locked state" description="The centered 'feature unavailable' screen — icon medallion, title, description and an optional dashed restricted-note card.">
          <FeatureLockedStateDemo />
        </Demo>
        <Demo id="setting-row" title="Setting row" description="One labelled row in a settings list — title, optional description, and a trailing control slot (Switch, Select, button). Stack several; a divider separates them.">
          <SettingRowDemo />
        </Demo>
        <Demo id="link-row" title="Link row" description="A tappable row that links somewhere — leading icon, title + description, trailing chevron. For support links and settings navigation.">
          <LinkRowDemo />
        </Demo>
        <Demo id="connected-account-row" title="Connected account row" description="A row in a connected-accounts list — provider avatar with a badge overlay, name + sub-name, detail line, connected-time footer, and an unlink button.">
          <ConnectedAccountRowDemo />
        </Demo>
        <Demo id="avatar-uploader" title="Avatar uploader" description="A clickable avatar that opens a file picker — image or initials fallback, a camera overlay on hover, and a spinner while uploading.">
          <AvatarUploaderDemo />
        </Demo>
        <Demo id="fellows-banner" title={t("demos.fellowsBanner.title")}>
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
        <Demo id="error-boundary-catches-a-crashing-child" title={t("demos.errorBoundary.title")}>
          <div className="w-full max-w-md">
            <ErrorBoundaryDemo />
          </div>
        </Demo>
        <Demo id="background-effects-decorative" title={t("demos.backgroundEffects.title")} description={t("demos.backgroundEffects.description")}>
          <div className="relative isolate w-full h-48 rounded-2xl border border-border overflow-hidden flex items-center justify-center">
            <BackgroundEffects />
            <div className="text-center">
              <p className="font-semibold">{t("demos.backgroundEffects.yourContent")}</p>
              <p className="text-caption mt-1">{t("demos.backgroundEffects.behindIt")}</p>
            </div>
          </div>
        </Demo>
      </Section>
  );
}
