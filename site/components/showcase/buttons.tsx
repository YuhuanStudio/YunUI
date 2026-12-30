"use client";

import { Activity, AudioLines, Clock, Heart, Image as ImageIcon, ListChecks, Music2, Settings } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button, ChoiceCard, IconButton, SegmentedSelect, ShinyButton, Toolbar, ToolbarItem } from "yunui";
import { Navbar, buttonVariants } from "yunui/ai";
import { Demo, Section } from "./parts";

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

export function ButtonsSection() {
  const t = useTranslations("showcase");
  return (
      <Section id="buttons" title={t("buttons.title")}>
        <Demo id="variants"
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
        <Demo id="sizes-states" title={t("demos.buttonSizes.title")}>
          <Button size="sm">{t("demos.buttonSizes.small")}</Button>
          <Button size="md">{t("demos.buttonSizes.medium")}</Button>
          <Button size="lg">{t("demos.buttonSizes.large")}</Button>
          <Button loading>{t("demos.buttonSizes.loading")}</Button>
          <Button disabled>{t("demos.buttonSizes.disabled")}</Button>
        </Demo>
        <Demo id="icon-button-shiny" title={t("demos.iconButton.title")}>
          <IconButton icon={<Heart className="w-4 h-4" />} label={t("demos.iconButton.like")} />
          <IconButton icon={<Settings className="w-4 h-4" />} label={t("demos.iconButton.settings")} />
          <ShinyButton>{t("demos.iconButton.shiny")}</ShinyButton>
        </Demo>
        <Demo id="toolbar" title="Toolbar" description="A floating group of controls for media and canvases — the Navbar surface at the height of a control (36px, 44 for fingers), one Tab stop, arrow keys between items. ToolbarItem is its round item: icon-only with a tooltip, a labelled segment, or the one emphasised action.">
          <ToolbarDemo />
        </Demo>
        <Demo id="choicecard" title="ChoiceCard" description="Pick by preview: backgrounds, themes, fonts. A real toggle button; the choice takes the foreground outline used by SegmentedSelect.">
          <ChoiceCardDemo />
        </Demo>
      </Section>
  );
}
