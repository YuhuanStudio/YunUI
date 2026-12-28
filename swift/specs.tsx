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

type Look = Record<string, string>;
export interface Spec {
    axes: Record<string, string[]>;
    words?: Record<string, string>;
    /** Other words, and another width, that only `check.mjs` draws: what is generated must hold for them too. */
    other?: { words: Record<string, string>; width?: number };
    views?: string[];
    /** Views the caller may leave out: a stand-in is drawn in their place. */
    slots?: string[];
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
};
