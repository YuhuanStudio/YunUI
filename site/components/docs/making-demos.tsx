"use client";

import { useState } from "react";
import { Button, Field, Segmented, Textarea } from "yunui";
import { GenerationWorkspace, MediaGallery, ResultStage, Waveform, type MediaResult, type ResultStageState } from "yunui/patterns";

const picture = (hue: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="hsl(${hue} 30% 55%)"/><circle cx="470" cy="100" r="55" fill="hsl(${hue} 40% 80%)"/><path d="M0 360L220 170L380 290L460 240L640 360Z" fill="hsl(${hue} 30% 30%)"/></svg>`)}`;
const peaks = Array.from({ length: 64 }, (_, i) => 0.2 + 0.7 * Math.abs(Math.sin(i / 3) * Math.cos(i / 11)));
const STATES: ResultStageState[] = ["empty", "waiting", "running", "failed", "cancelled", "done"];

export function ResultStageDemo() {
    const [state, setState] = useState<ResultStageState>("running");
    return (
        <div className="flex w-full max-w-xl flex-col gap-3 text-start">
            <Segmented aria-label="State" wrap value={state} onChange={(value) => setState(value as ResultStageState)} options={STATES.map((value) => ({ value, label: value }))} />
            <ResultStage
                state={state}
                ratio="16 / 10"
                progress={{ step: 12, steps: 30, label: "about 20 s left" }}
                preview={<Waveform peaks={peaks.slice(0, 26)} progress={1} label="So far" />}
                onCancel={() => setState("cancelled")}
                onRetry={() => setState("running")}
                error="The model ran out of memory."
                details={"RuntimeError: out of memory\n  requested 6.2 GB, 2.1 GB free"}
                actions={<Button size="sm" variant="secondary">Download</Button>}
            >
                <img src={picture(210)} alt="A harbour" className="w-full rounded-xl" />
            </ResultStage>
        </div>
    );
}

export function GenerationWorkspaceDemo() {
    const [prompt, setPrompt] = useState("A harbour at first light");
    const [size, setSize] = useState("wide");
    const [state, setState] = useState<ResultStageState>("done");
    const [items, setItems] = useState<MediaResult[]>(() => [200, 20, 120].map((hue) => ({ id: String(hue), url: picture(hue), prompt: `Study ${hue}` })));
    const run = () => {
        setState("running");
        setTimeout(() => setState("done"), 1800);
    };
    return (
        <GenerationWorkspace
            className="text-start"
            resizable
            defaultControlsWidth={260}
            controls={
                <>
                    <Field label="Prompt"><Textarea rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} /></Field>
                    <Segmented aria-label="Size" value={size} onChange={setSize} options={[{ value: "wide", label: "Wide" }, { value: "square", label: "Square" }]} />
                </>
            }
            primaryAction={<Button className="w-full" disabled={state === "running" || !prompt.trim()} onClick={run}>Generate</Button>}
            stage={
                <ResultStage state={state} ratio="16 / 9" onCancel={() => setState("cancelled")} onRetry={run}>
                    <img src={picture(210)} alt={prompt} className="w-full rounded-xl" />
                </ResultStage>
            }
            historyTitle="History"
            historyActions={<Button size="xs" variant="ghost" onClick={() => setItems([])}>Clear</Button>}
            history={<MediaGallery viewToggle={false} items={items} onDelete={(item) => setItems((all) => all.filter((one) => one.id !== item.id))} />}
        />
    );
}

export function GalleryTextDemo() {
    const [items, setItems] = useState<MediaResult[]>([
        { id: "a", url: "", kind: "text", prompt: "Stand-up, Tuesday", text: "We ship the reader on Friday.\nTwo things are still open: the index and the print view.", model: "speech-small", meta: "1 min 40 s" },
        { id: "b", url: "", kind: "text", prompt: "Receipt", text: "Coffee 4.50\nBread 3.20\nTotal 7.70", model: "vision-small" },
    ]);
    const [active, setActive] = useState("a");
    return <MediaGallery className="w-full max-w-xl text-start" viewToggle={false} items={items} activeId={active} onPreview={(item) => setActive(item.id)} onDelete={(item) => setItems((all) => all.filter((one) => one.id !== item.id))} />;
}
