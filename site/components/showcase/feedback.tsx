"use client";

import { SettingsShellDemo } from "@/components/docs/late-demos";
import { Activity, Boxes, Code, Image as ImageIcon, Inbox, Pencil, Rocket, Settings, Sparkles, Star, Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Alert, Avatar, AvatarFallback, AvatarGroup, Badge, Button, EmptyState, IconButton, InlineCode, PageLoader, Separator, Skeleton, Spinner, StatusIndicator, Steps, Switch, Tag, TextShimmer, toast } from "yunui";
import { ProviderIcon } from "yunui/ai";
import { ChatAttachment } from "yunui/chat";
import { InlineCitation } from "yunui/content";
import { CTASection, Eyebrow, FeatureCard, HeroAccent, MarketingHero, MediaEmptyState, MediaErrorState, MediaLoadingState, NavStateIndicator, PageEmptyState, PageErrorState, PageLoadingState, PullQuote, SectionHeading } from "yunui/patterns";
import { Demo, Section } from "./parts";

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

export function FeedbackSection() {
  const t = useTranslations("showcase");
  return (
      <Section id="feedback" title={t("feedback.title")}>
        <Demo id="skeleton-spinner" title={t("demos.skeletonSpinner.title")}>
          <div className="space-y-2 w-60">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </Demo>
        <Demo id="empty-state" title={t("demos.emptyState.title")}>
          <EmptyState icon={<Inbox className="w-8 h-8" />} title={t("demos.emptyState.noMessages")} description={t("demos.emptyState.noMessagesDesc")} action={<Button variant="primary" size="sm">{t("demos.emptyState.refresh")}</Button>} />
        </Demo>
        <Demo id="page-loader" title={t("demos.pageLoader.title")} description={t("demos.pageLoader.description")}>
          <div className="w-full h-44 rounded-2xl border border-border overflow-hidden [&>*]:min-h-full!">
            <PageLoader title={t("demos.pageLoader.loadingTitle")} subtitle={t("demos.pageLoader.loadingSubtitle")} />
          </div>
        </Demo>
        <Demo id="page-states" title={t("demos.pageStates.title")} description={t("demos.pageStates.description")}>
          <div className="grid sm:grid-cols-3 gap-3 w-full">
            <div className="rounded-2xl border border-border bg-card"><PageLoadingState message={t("demos.pageStates.loading")} /></div>
            <div className="rounded-2xl border border-border bg-card"><PageErrorState message={t("demos.pageStates.errorMsg")} onRetry={() => toast.info(t("demos.pageStates.retrying"))} /></div>
            <div className="rounded-2xl border border-border bg-card"><PageEmptyState icon={Inbox} title={t("demos.pageStates.emptyTitle")} description={t("demos.pageStates.emptyDesc")} action={<Button size="sm" variant="primary">{t("demos.pageStates.add")}</Button>} /></div>
          </div>
        </Demo>
        <Demo id="media-states" title={t("demos.mediaStates.title")} description={t("demos.mediaStates.description")}>
          <div className="grid sm:grid-cols-3 gap-3 w-full">
            <div className="rounded-2xl border border-border bg-card"><MediaLoadingState message={t("demos.mediaStates.generating")} /></div>
            <div className="rounded-2xl border border-border bg-card"><MediaErrorState message={t("demos.mediaStates.errorMsg")} onRetry={() => toast.info(t("demos.mediaStates.retrying"))} /></div>
            <div className="rounded-2xl border border-border bg-card"><MediaEmptyState icon={ImageIcon} title={t("demos.mediaStates.emptyTitle")} description={t("demos.mediaStates.emptyDesc")} action={<Button size="sm" variant="primary">{t("demos.mediaStates.generate")}</Button>} /></div>
          </div>
        </Demo>
        <Demo id="text-shimmer" title="Text shimmer">
          <div className="w-full max-w-lg flex flex-col gap-3">
            <TextShimmer text="Thinking…" className="text-sm" />
          </div>
        </Demo>
        <Demo id="chat-attachment" title="Chat attachment">
          <div className="w-full max-w-sm flex flex-col gap-2">
            <ChatAttachment name="quarterly-report.pdf" meta="2.4 MB · PDF" />
            <ChatAttachment name="dataset.csv" meta="Uploading… 68%" status="loading" progress={68} />
            <ChatAttachment name="video.mov" meta="File exceeds 25 MB limit" status="error" />
          </div>
        </Demo>
        <Demo id="inline-citation" title="Inline citation">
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
        <Demo id="marketing-kit" title="Marketing kit" description="Extracted from Yunxin: section rhythm, feature tile, hero, CTA band and pull quote.">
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
        <Demo id="nav-state-indicator" title="Nav state indicator">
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
        <Demo id="settings-shell" title="Settings shell" description="Grouped desktop nav, compact mobile picker, one scroll-safe content lane.">
          <div className="w-full max-w-2xl">
            <SettingsShellDemo />
          </div>
        </Demo>
        <Demo id="toast-sonner" title={t("demos.toast.title")} description={t("demos.toast.description")}>
          <Button variant="primary" size="sm" onClick={() => toast.success(t("demos.toast.successTitle"), t("demos.toast.successBody"))}>{t("demos.toast.success")}</Button>
          <Button variant="red" size="sm" onClick={() => toast.error(t("demos.toast.errorTitle"), t("demos.toast.errorBody"))}>{t("demos.toast.error")}</Button>
          <Button variant="outline" size="sm" onClick={() => toast.info(t("demos.toast.infoTitle"), t("demos.toast.infoBody"))}>{t("demos.toast.info")}</Button>
          <Button variant="amber" size="sm" onClick={() => toast.warning(t("demos.toast.warningTitle"), t("demos.toast.warningBody"))}>{t("demos.toast.warning")}</Button>
        </Demo>
        <Demo id="alert" title="Alert">
          <div className="w-full max-w-lg flex flex-col gap-2">
            <Alert variant="info" title="Heads up">Your trial ends in 3 days.</Alert>
            <Alert variant="success" title="Saved">Your changes have been saved.</Alert>
            <Alert variant="warning">Usage is approaching your monthly limit.</Alert>
            <Alert variant="error" title="Payment failed">Update your billing details to continue.</Alert>
          </div>
        </Demo>
        <Demo id="tags-avatars-separator" title="Tags, avatars & separator">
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
        <Demo id="status-inline-code-steps" title="Status, inline code & steps">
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
        <Demo id="provider-card-footer-alignment-in-a-grid" title="Provider card — footer alignment in a grid" description="A real provider-card layout: card-col + card-footer pin the model count + toggle to the bottom, so cards with different badge rows still line up across the grid.">
          <ProviderCardGridDemo />
        </Demo>
      </Section>
  );
}
