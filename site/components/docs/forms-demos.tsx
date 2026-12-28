"use client";

/** Live examples for the status island's morph, the capsule toolbar, the skip link, the file button and the empty number field. */
import { useRef, useState } from "react";
import { ArrowLeft, Copy, Share2, Upload } from "lucide-react";
import { FileDropzone, NumberInput, SkipLink, Toolbar, ToolbarItem } from "yunui";
import { StatusIsland, StatusIslandCard, StatusIslandHeader, StatusIslandMetric, StatusIslandNavRow, StatusPill } from "yunui/patterns";
import type { DemoLang } from "./gap-demos";

const pick = <T,>(lang: DemoLang | undefined, words: Record<DemoLang, T>): T => words[lang ?? "en"];

const ENGINES = [
    { id: "chat", label: "Running", value: "Qwen3.8-27B", tone: "success" as const, lines: [["Throughput", "80.4 tok/s"], ["Active / queued", "2 / 0"]] },
    { id: "embed", label: "Idle", value: "bge-m3", tone: "neutral" as const, lines: [["Loaded", "1.2 GB"]] },
    { id: "voice", label: "Loading", value: "whisper-v3", tone: "warning" as const, lines: [["Weights", "64%"], ["Waiting", "3"], ["Device", "Metal"], ["Memory", "3.1 GB"]] },
];

export function StatusIslandMorphDemo() {
    const [open, setOpen] = useState(false);
    const [at, setAt] = useState(0);
    const group = useRef<HTMLDivElement>(null);
    const anchor = useRef<HTMLButtonElement>(null);
    const engine = ENGINES[at];
    return (
        <div ref={group} className="flex w-full flex-wrap items-end justify-center gap-2">
            {ENGINES.map((each, i) => (
                <StatusPill key={each.id} asChild label={each.label} value={each.value} tone={each.tone}>
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-expanded={open && at === i}
                        onClick={(event) => {
                            anchor.current = event.currentTarget;
                            setOpen(!(open && at === i));
                            setAt(i);
                        }}
                    />
                </StatusPill>
            ))}
            <StatusIsland open={open} onClose={() => setOpen(false)} anchorRef={anchor} anchorGroupRef={group} motion="morph" width={320} label={engine.value}>
                <StatusIslandHeader title={engine.value} subtitle={engine.label} />
                <StatusIslandCard title="Now">
                    {engine.lines.map(([name, value]) => <StatusIslandMetric key={name} label={name} value={value} />)}
                </StatusIslandCard>
                <StatusIslandNavRow label="Requests" detail="2 running" href="#requests" />
            </StatusIsland>
        </div>
    );
}

const BAR_WORDS = {
    en: { bar: "Page", back: "Back", title: "Qwen3.8-27B", copy: "Copy link", share: "Share", run: "Run", line: "A request that scrolls under the bar" },
    "zh-CN": { bar: "页面", back: "返回", title: "通义千问 3.8", copy: "复制链接", share: "分享", run: "运行", line: "在工具栏下面滚动的一条请求" },
    "zh-TW": { bar: "頁面", back: "返回", title: "通義千問 3.8", copy: "複製連結", share: "分享", run: "執行", line: "在工具列下方捲動的一筆請求" },
};

export function ToolbarCapsulesDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, BAR_WORDS);
    return (
        <div tabIndex={0} role="group" aria-label={w.bar} className="relative h-56 w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-background focus-ring">
            <div className="sticky top-0 z-10 flex justify-center p-2">
                <Toolbar label={w.bar} surface="capsules">
                    <ToolbarItem label={w.back} icon={<ArrowLeft />} />
                    <span>{w.title}</span>
                    <>
                        <ToolbarItem label={w.copy} icon={<Copy />} />
                        <ToolbarItem label={w.share} icon={<Share2 />} />
                    </>
                    <ToolbarItem label={w.run} showLabel emphasis />
                </Toolbar>
            </div>
            <ul className="m-0 list-none space-y-3 px-4 pb-4 text-sm">
                {Array.from({ length: 12 }, (_, i) => <li key={i}>{w.line} #{i + 1}</li>)}
            </ul>
        </div>
    );
}

export function SkipLinkDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, {
        en: { hint: "Press here, then Tab", target: "The main content", skip: undefined },
        "zh-CN": { hint: "先点这里，再按 Tab", target: "主要内容", skip: "跳到主要内容" },
        "zh-TW": { hint: "先點這裡，再按 Tab", target: "主要內容", skip: "跳到主要內容" },
    });
    return (
        <div className="flex w-full max-w-sm flex-col gap-3 text-sm">
            <p tabIndex={-1} className="m-0 text-muted-foreground outline-none">{w.hint}</p>
            <SkipLink href="#skip-demo-content">{w.skip}</SkipLink>
            <div id="skip-demo-content" className="rounded-2xl border border-border p-4 focus-ring">{w.target}</div>
        </div>
    );
}

export function FileButtonDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, { en: { pick: "Import", got: "Chosen" }, "zh-CN": { pick: "导入", got: "已选择" }, "zh-TW": { pick: "匯入", got: "已選擇" } });
    const [names, setNames] = useState<string[]>([]);
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-2">
            <FileDropzone variant="button" accept="application/json,.json" multiple maxSize={1024 * 1024} icon={<Upload />} label={w.pick} onFiles={(files) => setNames(files.map((file) => file.name))} />
            {names.length > 0 && <p className="m-0 text-xs text-muted-foreground">{w.got}: {names.join(", ")}</p>}
        </div>
    );
}

export function NumberInputEmptyDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, { en: { name: "Max tokens", auto: "Automatic" }, "zh-CN": { name: "最大 token 数", auto: "自动" }, "zh-TW": { name: "最大 token 數", auto: "自動" } });
    const [value, setValue] = useState<number>();
    return (
        <div className="flex w-full max-w-xs flex-col gap-1.5">
            <NumberInput aria-label={w.name} allowEmpty min={1} step={128} value={value} onChange={setValue} placeholder={w.auto} />
            <p className="m-0 text-xs text-muted-foreground">{w.name}: {value ?? w.auto}</p>
        </div>
    );
}
