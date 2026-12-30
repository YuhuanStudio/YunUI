"use client";

import { ConfirmHostDemo, ContextMenuDemo, CopyButtonDemo, CopyFieldDemo, DateRangeDemo, DateTimeDemo, FieldDemo, FileDropzoneDemo, HoverCardDemo, InputSlotsDemo, InspectorDemo, JsonInputDemo, NavItemFoldDemo, SidebarNestedDemo, SortableListDemo, SplitPanesDemo, StepsAcrossDemo, TagsInputDemo, TreeDemo, UnsavedBarDemo, UploadQueueDemo } from "@/components/docs/late-demos";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Checkbox, Combobox, CustomSelect, Input, Kbd, Label, NumberInput, PasswordInput, Popover, RadioGroup, RadioGroupItem, SearchInput, SegmentedSelect, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Slider, Steps, Switch, Textarea } from "yunui";
import { CapabilitySelector, PROVIDER_ICON_SLUGS, ProviderIcon, getIconPath } from "yunui/ai";
import { ModelIcon, getProviderName } from "yunui/model";
import { Demo, Own, Section, brandsFeaturedFirst } from "./parts";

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

export function FormsSection() {
  const t = useTranslations("showcase");
  return (
      <Section id="forms" title={t("forms.title")}>
        <Demo id="input-textarea" title={t("demos.inputTextarea.title")}>
          <div className="w-full max-w-sm space-y-3">
            <div>
              <Label>{t("demos.inputTextarea.email")}</Label>
              <Input placeholder="you@example.com" icon={<Search className="w-4 h-4" />} />
            </div>
            <Textarea placeholder={t("demos.inputTextarea.writePlaceholder")} rows={3} />
            <SearchInputDemo />
          </div>
        </Demo>
        <Demo id="copyfield-and-copybutton" title="CopyField and CopyButton" description="A value on one line, cut in the middle, with a copy button; secrets stay dots until revealed.">
          <CopyFieldDemo />
          <CopyButtonDemo />
        </Demo>
        <Demo id="field" title="Field" description="Label, hint, error and count tied to one control.">
          <FieldDemo />
        </Demo>
        <Demo id="datepicker-a-time-and-a-range" title="DatePicker: a time and a range" description="Typed times, two months side by side, presets from the host.">
          <DateTimeDemo />
          <DateRangeDemo />
        </Demo>
        <Demo id="sortablelist" title="SortableList" description="Drag by the handle, or Space, arrows and Space.">
          <SortableListDemo />
        </Demo>
        <Demo id="tree" title="Tree" description="Open, choose, rename, drag; a right press for the menu.">
          <TreeDemo />
        </Demo>
        <Demo id="splitpanes" title="SplitPanes" description="The short line between two areas comes to where you point.">
          <SplitPanesDemo />
        </Demo>
        <Demo id="contextmenu" title="ContextMenu" description="Right press, held finger or Shift+F10.">
          <ContextMenuDemo />
        </Demo>
        <Demo id="hover-card" title="Hover card" description="A Popover that also opens to a resting pointer and the keyboard.">
          <HoverCardDemo />
        </Demo>
        <Demo id="nested-navigation" title="Nested navigation" description="Folders that keep the page you are on in sight; in the rail they open beside.">
          <SidebarNestedDemo />
          <NavItemFoldDemo />
        </Demo>
        <Demo id="steps-across" title="Steps across" description="Each step is a length of the line; narrow, one line says which.">
          <StepsAcrossDemo />
        </Demo>
        <Demo id="inspector" title="Inspector" description="Number fields dragged sideways, segmented choices and rows.">
          <InspectorDemo />
        </Demo>
        <Demo id="await-confirm" title="await confirm()" description="The browser's confirm() as a promise: queued, busy while it runs, and above a dialog that is already open.">
          <ConfirmHostDemo />
        </Demo>
        <Demo id="unsavedbar" title="UnsavedBar" description="Stays at the foot of a form while something is unsaved; its room is kept, so nothing moves.">
          <UnsavedBarDemo />
        </Demo>
        <Demo id="tags-input" title="Tags input" description="Picker with free values: paste a list, each value checked, the wrong ones kept with their reason.">
          <TagsInputDemo />
        </Demo>
        <Demo id="input-slots" title="Input slots" description="Prefix, unit, suffix and a clear button inside one field.">
          <InputSlotsDemo />
        </Demo>
        <Demo id="jsoninput" title="JsonInput" description="Checking, the line of the error, format and the host's schema errors, without a code editor.">
          <JsonInputDemo />
        </Demo>
        <Demo id="password-number-keys" title="Password, number & keys">
          <NewInputsDemo />
        </Demo>
        <Demo id="checkbox-switch" title={t("demos.checkboxSwitch.title")}>
          <Own initial={true}>{([checked, setChecked]) => <Own initial={true}>{([sw, setSw]) => <>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox checked={checked} onCheckedChange={setChecked} aria-label="Select row" />
            {t("demos.checkboxSwitch.subscribe")}
          </label>
          <Switch checked={sw} onCheckedChange={setSw} label="Demo switch" />
          <Switch checked={!sw} onCheckedChange={(v) => setSw(!v)} variant="success" label="Demo switch, success" />
          </>}</Own>}</Own>
        </Demo>
        <Demo id="segmented-select" title={t("demos.segmentedSelect.title")}>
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
        <Demo id="custom-select-combobox" title={t("demos.customSelect.title")}>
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
        <Demo id="radix-select"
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
        <Demo id="slider" title={t("demos.slider.title")}>
          <Own initial={[40]}>{([slider, setSlider]) => <>
          <div className="w-72">
            <Slider label="Example slider" value={slider} onValueChange={setSlider} max={100} step={1} />
            <p className="text-caption mt-2">{t("demos.slider.value")}: {slider[0]}</p>
          </div>
          </>}</Own>
        </Demo>
        <Demo id="capability-selector-ai" title={t("demos.capabilitySelector.title")} description={t("demos.capabilitySelector.description")}>
          <Own<string[]> initial={["vision", "thinking"]}>{([caps, setCaps]) => <>
          <div className="w-full max-w-md">
            <CapabilitySelector selected={caps} onChange={setCaps} columns={3} />
            <p className="text-caption mt-2">{t("demos.capabilitySelector.selected")}: {caps.join(", ") || t("demos.capabilitySelector.none")}</p>
          </div>
          </>}</Own>
        </Demo>
        <Demo id="provider-select-real-provider-icons-ai" title={t("demos.providerSelect.title")} description={t("demos.providerSelect.description")}>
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
        <Demo id="radiogroup" title="RadioGroup" description="Single-choice group — keyboard-navigable, label-wrapped items.">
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
        <Demo id="upload-queue" title="Upload queue" description="Limits with a reason per refused file, and the host's uploads with progress, retry and remove.">
          <UploadQueueDemo />
        </Demo>
        <Demo id="filedropzone" title="FileDropzone" description="Drag-and-drop (or click-to-browse) upload target. Reports files via onFiles; the host owns the upload.">
          <FileDropzoneDemo />
        </Demo>
      </Section>
  );
}
