"use client";

import { Activity, Coins, KeyRound, Layers, MessageSquare, Plus, Sparkles, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatedNumber, Button } from "yunui";
import { CodeBlock, PageHeader, StatCard } from "yunui/patterns";
import { Demo, Section } from "./parts";


export function DashboardSection() {
  const t = useTranslations("showcase");
  return (
      <Section id="dashboard" title={t("dashboard.title")}>
        <Demo id="dashboard-demo" bleed title={t("dashboard.title")} height="34rem"><div className="space-y-6">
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
        </div></Demo>
      </Section>
  );
}
