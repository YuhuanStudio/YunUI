"use client";

// Field, Textarea autoGrow, DatePicker with a range or a time, SortableList, NumberInput scrubbing and Inspector.
import { useState } from "react";
import {
    Badge, Button, Checkbox, CustomSelect, DatePicker, Field, Input, NumberInput, PasswordInput, RadioGroup, RadioGroupItem,
    Segmented, SortableList, Switch, Textarea, Picker, type DateRange,
} from "yunui";
import { Inspector, InspectorRow, InspectorSection } from "yunui/patterns";

export function FieldDemo() {
    const [name, setName] = useState("");
    const [note, setNote] = useState("Rotates every 90 days.");
    const [region, setRegion] = useState("eu");
    const [active, setActive] = useState(true);
    const [agreed, setAgreed] = useState(false);
    const [sent, setSent] = useState(false);
    const missing = sent && !name.trim();
    return (
        <form
            noValidate
            className="flex w-full max-w-sm flex-col gap-4 text-left"
            onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
            }}
        >
            <Field label="Key name" required hint="Shown in the usage log." error={missing ? "Give the key a name." : undefined} count>
                <Input value={name} maxLength={32} onChange={(e) => setName(e.target.value)} placeholder="Production server" />
            </Field>
            <Field label="Secret" action={<Button type="button" variant="link" size="xs">Generate</Button>}>
                <PasswordInput autoComplete="off" />
            </Field>
            <Field label="Notes" optional count maxLength={80}>
                <Textarea autoGrow value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
            <Field label="Region">
                <CustomSelect value={region} onChange={setRegion} options={[{ value: "eu", label: "Europe" }, { value: "us", label: "United States" }, { value: "ap", label: "Asia Pacific" }]} />
            </Field>
            <Field label="Requests per minute" hint="0 means no limit.">
                <NumberInput defaultValue={60} min={0} max={6000} step={10} />
            </Field>
            <Field label="Scope">
                <RadioGroup defaultValue="read" className="flex gap-4" orientation="horizontal">
                    {["read", "write"].map((value) => (
                        <label key={value} className="flex items-center gap-2 text-ui">
                            <RadioGroupItem value={value} />
                            {value === "read" ? "Read" : "Read and write"}
                        </label>
                    ))}
                </RadioGroup>
            </Field>
            <Field label="Active" layout="row" hint="Turn off to pause the key.">
                <Switch checked={active} onCheckedChange={setActive} />
            </Field>
            <Field label="I will keep the secret safe" layout="check" error={sent && !agreed ? "Needed before the key is made." : undefined}>
                <Checkbox checked={agreed} onCheckedChange={setAgreed} />
            </Field>
            <Button type="submit" className="self-end">Create key</Button>
        </form>
    );
}

export function AutoGrowDemo() {
    return (
        <div className="w-full max-w-sm text-left">
            <Field label="Announcement" hint="Grows from two lines to six, then scrolls.">
                <Textarea autoGrow maxRows={6} placeholder="Write as much as you need" />
            </Field>
        </div>
    );
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const ago = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return iso(d);
};

export function DateRangeDemo() {
    const [range, setRange] = useState<DateRange>({ start: "", end: "" });
    const [window, setWindow] = useState<DateRange>({ start: "2026-12-01T09:00", end: "2026-12-14T18:30" });
    return (
        <div className="flex w-full max-w-sm flex-col gap-4 text-left">
            <Field label="Period" hint={range.start ? `${range.start} to ${range.end}` : "Days only."}>
                <DatePicker
                    mode="range"
                    value={range}
                    onChange={setRange}
                    max={iso(new Date())}
                    clearable
                    placeholder="Pick a range"
                    presets={[
                        { label: "Today", value: { start: ago(0), end: ago(0) } },
                        { label: "Last 7 days", value: { start: ago(6), end: ago(0) } },
                        { label: "Last 30 days", value: { start: ago(29), end: ago(0) } },
                        { label: "Last 90 days", value: { start: ago(89), end: ago(0) } },
                    ]}
                />
            </Field>
            <Field label="Promotion runs" hint={`${window.start || "—"} to ${window.end || "—"}`}>
                <DatePicker mode="range" withTime minuteStep={5} value={window} onChange={setWindow} clearable placeholder="Start and end" />
            </Field>
        </div>
    );
}

export function DateTimeDemo() {
    const [at, setAt] = useState("2026-12-26T09:30");
    return (
        <div className="w-full max-w-sm text-left">
            <Field label="Publish at" hint={at ? `Value: ${at} (local time)` : "Not scheduled."}>
                <DatePicker withTime minuteStep={15} value={at} onChange={setAt} clearable placeholder="Now" />
            </Field>
        </div>
    );
}

const PROVIDERS = [
    { id: "openai", name: "OpenAI", note: "12 models" },
    { id: "anthropic", name: "Anthropic", note: "6 models" },
    { id: "google", name: "Google", note: "9 models" },
    { id: "deepseek", name: "DeepSeek", note: "3 models" },
    { id: "local", name: "A gateway with a very long name that has to be cut off at the end of its row", note: "Self-hosted, always last" },
];

export function SortableListDemo() {
    const [items, setItems] = useState(PROVIDERS);
    return (
        <div className="w-full max-w-sm text-left">
            <SortableList
                variant="cards"
                aria-label="Provider order"
                items={items}
                onReorder={setItems}
                getName={(p) => p.name}
                canMove={(p) => p.id !== "local"}
                renderItem={(p, i) => (
                    <div className="flex items-center gap-2">
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-ui font-medium" title={p.name}>{p.name}</div>
                            <div className="truncate text-xs text-muted-foreground">{p.note}</div>
                        </div>
                        {i === 0 ? <Badge variant="success">Default</Badge> : null}
                    </div>
                )}
            />
        </div>
    );
}

export function ScrubDemo() {
    const [radius, setRadius] = useState(18);
    const [duration, setDuration] = useState(160);
    return (
        <div className="flex w-full max-w-xs flex-col gap-3 text-left">
            <Field label="Corner radius">
                <NumberInput scrub value={radius} onChange={setRadius} min={0} max={64} unit="px" />
            </Field>
            <NumberInput size="sm" scrubLabel="Duration" value={duration} onChange={setDuration} min={0} max={2000} step={10} unit="ms" />
        </div>
    );
}

const START = { width: 324, height: 96, radius: 18, opacity: 100 };

export function InspectorDemo() {
    const [values, setValues] = useState(START);
    const [layout, setLayout] = useState("row");
    const [type, setType] = useState("seasonal");
    const set = (key: keyof typeof START) => (value: number) => setValues((v) => ({ ...v, [key]: value }));
    const edited = layout !== "row" || (Object.keys(START) as (keyof typeof START)[]).some((key) => values[key] !== START[key]);
    return (
        <Inspector
            title="Flavor card"
            action={edited ? <Button variant="ghost" size="xs" onClick={() => { setValues(START); setLayout("row"); }}>Reset</Button> : null}
            className="text-left"
        >
            <InspectorSection title="Layout" columns={1}>
                <Segmented aria-label="Direction" value={layout} onChange={setLayout} fill options={[{ value: "row", label: "Row" }, { value: "column", label: "Column" }, { value: "grid", label: "Grid" }]} />
            </InspectorSection>
            <InspectorSection>
                <NumberInput size="sm" scrubLabel="W" value={values.width} onChange={set("width")} min={40} max={999} />
                <NumberInput size="sm" scrubLabel="H" value={values.height} onChange={set("height")} min={24} max={999} />
                <NumberInput size="sm" scrubLabel="R" aria-label="Radius" value={values.radius} onChange={set("radius")} min={0} max={64} />
                <NumberInput size="sm" scrubLabel="O" aria-label="Opacity" value={values.opacity} onChange={set("opacity")} min={0} max={100} unit="%" />
            </InspectorSection>
            <InspectorSection columns={1}>
                <InspectorRow label="Type">
                    <Picker size="sm" value={type} onChange={setType} options={["Seasonal", "Classic", "Limited"].map((label) => ({ value: label.toLowerCase(), label }))} />
                </InspectorRow>
            </InspectorSection>
        </Inspector>
    );
}
