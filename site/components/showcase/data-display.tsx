"use client";

import { DataTableDemo, RelativeTimeDemo } from "@/components/docs/late-demos";
import { CheckCircle, Clock, Code, Eye, FileCode, PauseCircle, Pencil, Power, Rocket, Star, Trash2, Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, AnimatedNumber, Avatar, AvatarFallback, AvatarImage, Badge, BentoCard, BentoGrid, Button, Card, Checkbox, Collapsible, CollapsibleContent, CollapsibleTrigger, IconButton, Marquee, Progress, Select, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Tabs, TabsContent, TabsList, TabsTrigger } from "yunui";
import { ModelManagerCard, ModelTypeIcon, ProviderIcon, ProviderIconImg } from "yunui/ai";
import { IDBadge, ModelIcon } from "yunui/model";
import { CapabilityBadge, StatCard } from "yunui/patterns";
import { Demo, Own, Section } from "./parts";

function MmcSelect({ defaultChecked = false }: { defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked);
  return <Checkbox checked={checked} onCheckedChange={setChecked} aria-label="Select this model" />;
}

export function DataDisplaySection() {
  const t = useTranslations("showcase");
  return (
      <Section id="data-display" title={t("dataDisplay.title")}>
        <Demo id="cards-badges"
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
        <Demo id="table" title={t("demos.modelAdmin.tableTitle")} description={t("demos.modelAdmin.tableDescription")}>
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
        <Demo id="datatable" title="DataTable">
          <DataTableDemo />
        </Demo>
        <Demo id="model-manager-card" title={t("demos.modelAdmin.cardTitle")} description={t("demos.modelAdmin.cardDescription")}>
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
        <Demo id="avatar-progress" title={t("demos.avatarProgress.title")}>
          <Avatar>
            <AvatarImage src="https://github.com/yuhuanowo.png" alt="avatar" />
            <AvatarFallback>YX</AvatarFallback>
          </Avatar>
          <div className="w-60"><Progress value={66} label="Demo progress" /></div>
        </Demo>
        <Demo id="animated-number" title={t("demos.animatedNumber.title")} description={t("demos.animatedNumber.description")}>
          <div className="flex flex-wrap gap-8">
            <StatCard className="min-w-40" label={t("demos.animatedNumber.requests")} value={<AnimatedNumber value={48213} />} />
            <StatCard className="min-w-40" label={t("demos.animatedNumber.uptime")} value={<AnimatedNumber value={99.98} suffix="%" decimals={2} />} />
            <StatCard className="min-w-40" label={t("demos.animatedNumber.latency")} value={<AnimatedNumber value={142} suffix="ms" />} />
          </div>
        </Demo>
        <Demo id="tabs" title={t("demos.tabs.title")}>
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
        <Demo id="collapsible" title={t("demos.collapsible.title")}>
          <Collapsible className="w-full max-w-md">
            <CollapsibleTrigger asChild>
              <Button variant="outline">{t("demos.collapsible.toggle")}</Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-3 p-4 rounded-2xl border border-border bg-card text-caption">{t("demos.collapsible.hidden")}</div>
            </CollapsibleContent>
          </Collapsible>
        </Demo>
        <Demo id="bento-grid" title={t("demos.bento.title")}>
          <BentoGrid className="w-full">
            <BentoCard icon={<Zap className="w-5 h-5" />} title={t("demos.bento.fastTitle")} description={t("demos.bento.fastDesc")} />
            <BentoCard icon={<Rocket className="w-5 h-5" />} title={t("demos.bento.scalableTitle")} description={t("demos.bento.scalableDesc")} />
            <BentoCard icon={<Star className="w-5 h-5" />} title={t("demos.bento.polishedTitle")} description={t("demos.bento.polishedDesc")} />
          </BentoGrid>
        </Demo>
        <Demo id="marquee" title={t("demos.marquee.title")}>
          <Marquee className="w-full [--duration:18s]">
            {["OpenAI", "Anthropic", "DeepSeek", "Mistral", "Google"].map((n) => (
              <span key={n} className="mx-6 text-muted-foreground font-medium">{n}</span>
            ))}
          </Marquee>
        </Demo>
        <Demo id="relativetime" title="RelativeTime" description="How long ago, in the page's language, kept current by one shared timer.">
          <RelativeTimeDemo />
        </Demo>
        <Demo id="accordion" title="Accordion" description="Collapsible sections — single or multiple open.">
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
      </Section>
  );
}
