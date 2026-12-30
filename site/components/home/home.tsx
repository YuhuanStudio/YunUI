"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight } from "lucide-react";
import { Badge, Button, CopyField } from "yunui";
import { BackgroundEffects, CodeBlock, Eyebrow, FAQ } from "yunui/patterns";
import { version } from "yunui/package.json";
import { LogoMark } from "@/components/logo";
import { ThemeControls } from "@/components/showcase/theme-controls";
import { AgentCell, ChartCell, Conversation, DateCell, OrbCell, RankCell } from "./late-cells";
import { Near } from "./near";

export interface HomeFacts { documented: number; icons: number; entries: { name: string; count: number }[] }

const wide = "mx-auto w-[calc(100%-48px)] max-w-6xl";

const SETUP = `/* app/globals.css */
@import "tailwindcss";
@import "@yuhuanowo/yunui/css";
@source "../node_modules/@yuhuanowo/yunui/dist";`;
const USE = `import { AgentChat } from "@yuhuanowo/yunui/ai";

<AgentChat
  messages={messages}
  composer={{ value, onChange: setValue, onSend: send }}
/>`;
const AGENTS = `npx yunui init --css app/globals.css   # rules for Codex and Claude
npx yunui find composer                # what is there
npx yunui info ./chat/ChatComposer     # its exact props
npx yunui doctor --strict              # is it wired right
npx yunui audit                        # what was built by hand`;

/** One live piece on the wall, with the way to its page. */
function Cell({ title, note, href, className, children }: { title: string; note?: string; href: string; className: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={`card flex min-w-0 flex-col overflow-hidden ${className}`}>
      <Link href={href} className="group flex items-center gap-2 px-4 pt-3 pb-1 text-xs text-muted-foreground no-underline hover:text-foreground focus-ring-inset">
        <span className="font-medium text-foreground">{title}</span>
        {note && <span className="truncate">{note}</span>}
        <ChevronRight aria-hidden className="ms-auto size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </Link>
      <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6">{children}</div>
    </section>
  );
}

function Part({ id, title, text, children }: { id: string; title: string; text: string; children: ReactNode }) {
  return (
    <section id={id} className={`${wide} scroll-mt-28 py-14`}>
      <h2 className="heading-xl m-0">{title}</h2>
      <p className="text-body mt-2 mb-8 max-w-2xl">{text}</p>
      {children}
    </section>
  );
}

export function Home({ facts }: { facts: HomeFacts }) {
  const t = useTranslations("landing");
  const numbers = { documented: facts.documented, icons: Math.floor(facts.icons / 10) * 10 };
  return (
    <div className="relative isolate">
      <BackgroundEffects />

      <section id="overview" className="relative flex min-h-[88vh] scroll-mt-20 flex-col items-center justify-center px-6 py-16 text-center">
        <Link href="/changelog" className="mb-8 rounded-full animate-enter focus-ring">
          <Eyebrow icon={<LogoMark size={16} />}>
            <span className="inline-flex items-center gap-2">{t("whatsNew", { version: `v${version}` })}<ArrowRight aria-hidden className="size-3.5" /></span>
          </Eyebrow>
        </Link>
        <h1 className="mb-6 max-w-4xl text-5xl font-bold tracking-tight animate-enter md:text-7xl" style={{ animationDelay: "100ms" }}>
          <span className="inline-block">{t("titleLead")}</span>{" "}
          <span className="inline-block pb-[0.15em] -mb-[0.15em] bg-linear-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">{t("titleRest")}</span>
        </h1>
        <p className="mx-auto mb-10 max-w-2xl text-xl leading-relaxed text-muted-foreground animate-enter" style={{ animationDelay: "300ms" }}>{t("intro")}</p>
        <div className="mb-10 flex flex-col items-center justify-center gap-4 animate-enter sm:flex-row" style={{ animationDelay: "400ms" }}>
          <Button variant="primary" size="lg" asChild>
            <Link href="/showcase" className="group whitespace-nowrap">{t("browse")}<ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" /></Link>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <Link href="/docs" className="group whitespace-nowrap"><BookOpen aria-hidden className="size-4" />{t("docs")}</Link>
          </Button>
        </div>
        <ul className="m-0 flex list-none flex-wrap items-center justify-center gap-x-8 gap-y-3 p-0 text-sm text-muted-foreground animate-enter" style={{ animationDelay: "500ms" }}>
          {(["documented", "icons", "palettes", "themes"] as const).map((fact) => (
            <li key={fact} className="flex items-center gap-2"><Check aria-hidden className="size-4 text-success" />{t(`facts.${fact}`, numbers)}</li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 animate-enter" style={{ animationDelay: "600ms" }}>
          {[["npm", `v${version}`], ["react", "19"], ["tailwind", "v4"], ["license", "Apache-2.0"]].map(([name, value]) => (
            <Badge key={name} className="gap-1.5 font-mono"><span className="text-muted-foreground">{name}</span> {value}</Badge>
          ))}
        </div>
        <a href="#wall" aria-label={t("down")} className="absolute bottom-2 left-1/2 -ml-5 flex size-10 animate-bounce items-center justify-center rounded-full text-faint transition-colors hover:text-foreground focus-ring motion-reduce:animate-none"><ChevronDown aria-hidden className="size-5" /></a>
      </section>

      <div id="wall" className={`${wide} grid scroll-mt-28 grid-cols-1 gap-3 pb-14 pt-6 md:grid-cols-6`}>
        <Cell title={t("wall.agent")} note={t("wall.agentNote")} href="/showcase#agents" className="min-h-[21rem] md:col-span-4"><AgentCell /></Cell>
        <Cell title={t("wall.voice")} note={t("wall.next")} href="/showcase#voice" className="min-h-[21rem] md:col-span-2"><OrbCell /></Cell>
        <Cell title={t("wall.charts")} href="/showcase#charts" className="min-h-[19rem] md:col-span-3 lg:col-span-2"><ChartCell /></Cell>
        <Cell title={t("wall.forms")} href="/showcase#forms" className="min-h-[19rem] md:col-span-3 lg:col-span-2"><DateCell /></Cell>
        <Cell title={t("wall.data")} href="/showcase#data-display" className="min-h-[19rem] md:col-span-6 lg:col-span-2"><RankCell /></Cell>
      </div>

      <Part id="chat" title={t("chat.title")} text={t("chat.text")}>
        <Near className="min-h-[min(780px,max(600px,85vh))]"><Conversation /></Near>
      </Part>

      <Part id="theme" title={t("theme.title")} text={t("theme.text")}><ThemeControls /></Part>

      <Part id="start" title={t("start.title")} text={t("start.text")}>
        <CopyField value="npm i @yuhuanowo/yunui" label={t("install")} labels={{ copy: t("copy"), copied: t("copied") }} className="mb-3 max-w-sm" />
        <div className="grid min-w-0 gap-3 lg:grid-cols-2 [&>*]:min-w-0">
          <CodeBlock language="css" code={SETUP} />
          <CodeBlock language="tsx" code={USE} />
        </div>
        <ul className="m-0 mt-8 grid list-none gap-x-10 p-0 md:grid-cols-2">
          {facts.entries.map(({ name, count }) => (
            <li key={name} className="flex items-baseline gap-3 py-2">
              <code className="shrink-0 font-mono text-xs text-foreground">{name === "." ? "yunui" : `yunui/${name}`}</code>
              <span className="min-w-0 flex-1 text-xs leading-5 text-muted-foreground">{t(`entries.${name === "." ? "core" : name}`)}</span>
              <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
            </li>
          ))}
        </ul>
      </Part>

      <Part id="agents" title={t("agents.title")} text={t("agents.text")}><CodeBlock language="bash" code={AGENTS} /></Part>

      <Part id="used-by" title={t("usedBy.title")} text={t("usedBy.text")}>
        <div className="grid gap-3 md:grid-cols-2">
          {([["Yunxin", "yunxin", "https://api.yuhuanstudio.com"], ["Yunshu", "yunshu", "https://github.com/YuhuanStudio/Yunshu"]] as const).map(([name, key, href]) => (
            <a key={name} href={href} target="_blank" rel="noreferrer noopener" className="card group flex flex-col gap-1 p-5 no-underline transition-colors hover:bg-hover focus-ring">
              <span className="flex items-center gap-1.5 font-medium text-foreground">{name}<ArrowUpRight aria-hidden className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
              <span className="text-sm leading-6 text-muted-foreground">{t(`usedBy.${key}`)}</span>
            </a>
          ))}
        </div>
      </Part>

      <Part id="faq" title={t("faq.title")} text={t("faq.text")}>
        <FAQ items={[1, 2, 3, 4, 5].map((n) => ({ question: t(`faq.q${n}`), answer: t(`faq.a${n}`) }))} />
      </Part>
    </div>
  );
}
