// What becomes Swift, and every way it can look. One entry is one Swift view.
//   axes    every value of these is drawn, and `emit.mjs` finds out which of them a colour or a length depends on.
//           `state` is made by class (`capture.mjs`): rest, hover, pressed, focus, disabled.
//   words   text the caller gives. They must be words that occur nowhere else in the component.
//           `hasX` is told from the caller giving `x` or not.
//   views   the words among them that a caller may give as a view of any kind.
//   root    where the component starts, when that isn't the first element drawn.
import type { ReactNode } from "react";
import { Badge } from "../src/primitives/badge";
import { Button } from "../src/primitives/button";
import { CustomSelect } from "../src/primitives/custom-select";
import { Switch } from "../src/primitives/switch";
import { DetailRow } from "../src/patterns/detail-row";
import { DisclosureCard } from "../src/patterns/disclosure-card";
import { SettingRow } from "../src/patterns/setting-row";
import { StatCard } from "../src/patterns/stat-card";
import { StatusPill } from "../src/patterns/status-pill";
import { ThinkingBlock } from "../src/ai/thinking-block";
import { ToolCall } from "../src/ai/tool-call";
import { Alert } from "../src/primitives/alert";
import { Card } from "../src/primitives/card";
import { Checkbox } from "../src/primitives/checkbox";
import { Chip } from "../src/primitives/chip";
import { EmptyState } from "../src/primitives/empty-state";
import { IconButton } from "../src/primitives/icon-button";
import { Input } from "../src/primitives/input";
import { Kbd } from "../src/primitives/kbd";
import { NavItem } from "../src/primitives/nav-item";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../src/primitives/tooltip";

type Look = Record<string, string>;
export interface Spec {
    axes: Record<string, string[]>;
    words?: Record<string, string>;
    /** Other words, and another width, that only `check.mjs` draws: what is generated must hold for them too. */
    other?: { words: Record<string, string>; width?: number };
    views?: string[];
    /** Views the caller may leave out: a stand-in is drawn in their place. */
    slots?: string[];
    /** The slots that are as large as what the caller puts there. */
    free?: string[];
    root?: string;
    /** The element a state is put on, inside the root. */
    state?: string;
    /** An attribute that is taken off for `rest`. */
    rest?: string;
    /** CSS that Swift does otherwise on purpose, and how. */
    accept?: Record<string, string>;
    /** Opened first, for what lies in a panel. */
    press?: string;
    width?: number;
    render: (look: Look, words: Record<string, string>, slot: (name: string) => ReactNode) => ReactNode;
}
const none = () => {};
const states = ["rest", "hover", "pressed", "focus", "disabled"];

export const specs: Record<string, Spec> = {
    Button: {
        axes: { variant: ["primary", "secondary", "ghost", "outline", "amber", "destructive"], size: ["xs", "sm", "md", "lg"], state: states },
        words: { label: "Label" },
        other: { words: { label: "Save all the changes" } },
        views: ["label"],
        render: (a, w) => <Button variant={a.variant as "primary"} size={a.size as "sm"} disabled={a.state === "disabled"}>{w.label}</Button>,
    },
    Badge: {
        axes: { variant: ["default", "success", "warning", "error", "info", "outline"], size: ["sm", "md"], hasIcon: ["false", "true"] },
        words: { text: "Words" },
        other: { words: { text: "Waiting for review" } },
        slots: ["icon"],
        render: (a, w, slot) => <Badge variant={a.variant as "info"} size={a.size as "sm"} icon={a.hasIcon === "true" ? slot("icon") : undefined}>{w.text}</Badge>,
    },
    Switch: {
        axes: { variant: ["default", "success", "warning", "danger"], size: ["sm", "md"], isOn: ["false", "true"], state: states },
        accept: { "second-shadow": "the knob's, which shows by half a point: every shadow is a pass of its own to draw" },
        render: (a) => <Switch checked={a.isOn === "true"} onCheckedChange={none} variant={a.variant as "danger"} size={a.size as "sm"} disabled={a.state === "disabled"} />,
    },
    DetailRow: {
        axes: { tone: ["neutral", "success", "warning", "error"], mono: ["true", "false"] },
        words: { label: "Label", value: "Value" },
        other: { words: { label: "Input device", value: "A studio microphone with a rather long name on channel 2" }, width: 280 },
        width: 320,
        render: (a, w) => <DetailRow label={w.label} value={w.value} tone={a.tone as "error"} mono={a.mono === "true"} />,
    },
    SelectTrigger: {
        axes: { filled: ["true", "false"], state: [...states, "open"] },
        words: { title: "Chosen" },
        other: { words: { title: "A choice whose name is far too long for its field" }, width: 200 },
        width: 240,
        state: "button",
        render: (a, w) => <CustomSelect options={[{ value: "a", label: w.title! }]} value={a.filled === "true" ? "a" : ""} placeholder={w.title} onChange={none} disabled={a.state === "disabled"} />,
    },
    SelectRow: {
        axes: { isSelected: ["true", "false"], hasDetail: ["true", "false"], state: ["rest", "hover"] },
        words: { title: "First", detail: "Second" },
        other: { words: { title: "Another option", detail: "What it is for" }, width: 300 },
        width: 240,
        press: "button",
        root: ".dropdown-item",
        // the list opens with a row pointed at by the keys; at rest there is none
        rest: "data-highlighted",
        accept: { mask: "a long second line ends in an ellipsis, as text does on a Mac", "-webkit-mask": "the same" },
        render: (a, w) => <CustomSelect options={[{ value: "a", label: w.title!, description: a.hasDetail === "true" ? w.detail : undefined }]} value={a.isSelected === "true" ? "a" : "b"} onChange={none} />,
    },
    Alert: {
        axes: { variant: ["info", "success", "warning", "error", "neutral"], hasText: ["true", "false"] },
        words: { title: "Title", text: "Text" },
        other: { words: { title: "Something to know first", text: "This model needs more memory than the Mac has free, so the first answer takes longer." }, width: 300 },
        width: 380,
        render: (a, w) => <Alert variant={a.variant as "info"} title={w.title}>{a.hasText === "true" ? w.text : undefined}</Alert>,
    },
    EmptyState: {
        axes: { size: ["default", "inline"], hasDetail: ["true", "false"] },
        words: { title: "Title", detail: "Text" },
        other: { words: { title: "Nothing here yet", detail: "What you start is kept here." }, width: 300 },
        width: 420,
        accept: { "text-wrap": "the web makes the lines of a long text alike; SwiftUI fills them" },
        render: (a, w) => <EmptyState size={a.size as "inline"} title={w.title} description={a.hasDetail === "true" ? w.detail : undefined} />,
    },
    StatusPill: {
        axes: { tone: ["neutral", "success", "warning", "danger", "info"], dot: ["true", "false"], hasValue: ["true", "false"], flat: ["true", "false"] },
        words: { label: "Label", value: "Value" },
        other: { words: { label: "Memory", value: "7.1 / 128 GB" } },
        render: (a, w) => <StatusPill label={w.label} value={a.hasValue === "true" ? w.value : undefined} tone={a.tone as "danger"} dot={a.dot === "true"} flat={a.flat === "true"} />,
    },
    StatCard: {
        axes: { hasNote: ["true", "false"] },
        words: { label: "Label", value: "Value", note: "Note" },
        other: { words: { label: "Tokens per second", value: "138.0", note: "median of the last hour" }, width: 220 },
        width: 260,
        render: (a, w) => <StatCard label={w.label!} value={<span>{w.value}</span>} subtext={a.hasNote === "true" ? w.note : undefined} />,
    },
    SettingRow: {
        axes: { hasDetail: ["true", "false"] },
        words: { title: "Title", detail: "Text" },
        other: { words: { title: "Keep the model loaded", detail: "It stays in memory between requests, so that the next answer starts at once." }, width: 340 },
        slots: ["control"], free: ["control"],
        width: 420,
        accept: { "flex-wrap": "the control stays beside the words; in a very narrow row the web puts it under them" },
        render: (a, w, slot) => <SettingRow title={w.title} description={a.hasDetail === "true" ? w.detail : undefined} control={slot("control")} stack={false} />,
    },
    Checkbox: {
        axes: { isOn: ["false", "true"], state: states },
        render: (a) => <Checkbox checked={a.isOn === "true"} onCheckedChange={none} disabled={a.state === "disabled"} />,
    },
    Card: {
        axes: {},
        slots: ["content"], free: ["content"],
        width: 300,
        render: (_, __, slot) => <Card>{slot("content")}</Card>,
    },
    Kbd: { axes: {}, words: { keys: "K" }, other: { words: { keys: "Space" } }, render: (_, w) => <Kbd>{w.keys}</Kbd> },
    Chip: {
        axes: { isOn: ["false", "true"], state: states },
        words: { text: "Words" }, other: { words: { text: "Only the open ones" } },
        render: (a, w) => <Chip pressed={a.isOn === "true"} disabled={a.state === "disabled"}>{w.text}</Chip>,
    },
    IconButton: {
        axes: { size: ["xs", "sm", "md", "lg"], isOn: ["false", "true"], state: states },
        slots: ["icon"],
        render: (a, _, slot) => <IconButton size={a.size as "sm"} pressed={a.isOn === "true" || undefined} label="x" tooltip={false} icon={slot("icon")} disabled={a.state === "disabled"} />,
    },
    ToolCall: {
        // (`running` moves: its shimmer is written by hand)
        axes: { outcome: ["success", "warning", "error", "denied"], state: ["rest", "hover"] },
        words: { title: "Title", detail: "Text" }, other: { words: { title: "Search", detail: "a few files" }, width: 420 },
        width: 360, state: "button",
        accept: { "max-width": "the shares of title and detail: the title has the first claim", "flex-wrap": "with no room for the detail the web leaves it out; here it is cut" },
        render: (a, w) => <ToolCall title={w.title!} summary={w.detail} status={a.outcome as "success"} output="x" />,
    },
    ThinkingBlock: {
        axes: { state: ["rest", "hover"] },
        words: { title: "Title" }, width: 320, state: "button",
        render: (_, w) => <ThinkingBlock content="x" doneLabel={w.title} />,
    },
    SidebarItem: {
        axes: { isSelected: ["true", "false"], state: ["rest", "hover"] },
        words: { title: "Title" }, other: { words: { title: "A page with a longer name" }, width: 200 }, width: 240,
        slots: ["icon"],
        render: (a, w, slot) => <NavItem href="#" label={w.title!} icon={slot("icon")} active={a.isSelected === "true"} />,
    },
    Tooltip: {
        accept: { "soft-edge": "WebKit blurs an eighth less than CSS defines, SwiftUI does as CSS says; and the two join a ring to its ground differently, by less than a pixel" },
        axes: {}, words: { text: "Words" }, other: { words: { text: "Copy the address" } }, root: "[data-radix-popper-content-wrapper] > *", render: (_, w) => <TooltipProvider><Tooltip open><TooltipTrigger>.</TooltipTrigger><TooltipContent>{w.text}</TooltipContent></Tooltip></TooltipProvider> },
    Disclosure: {
        axes: { state: ["rest", "hover"] },
        words: { title: "Title" }, width: 320, state: "button",
        accept: { "max-width": "the title's share beside a summary, which is left out here" },
        render: (_, w) => <DisclosureCard title={w.title}>x</DisclosureCard>,
    },
    TextField: {
        axes: { state: ["rest", "hover", "focus", "disabled"] }, width: 240, state: "input",
        render: (a) => <Input disabled={a.state === "disabled"} />,
    },
};
