"use client";

/** Live examples for the copy, unsaved bar, confirm, tags, time, input, waveform, upload and JSON pages. Registered in `mdx-components.tsx`. */
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Button, Checkbox, confirm, ConfirmHost, CopyButton, CopyField, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, FileDropzone, type UploadItem, Input, JsonInput, NavTabs, Picker, RelativeTime, Tabs, TabsContent, TabsList, TabsTrigger } from "yunui";
import { ActionBar, AudioPlayer, DetailList, DetailRow, UnsavedBar, Waveform } from "yunui/patterns";

export type DemoLang = "en" | "zh-CN" | "zh-TW";
const pick = <T,>(lang: DemoLang | undefined, words: Record<DemoLang, T>): T => words[lang ?? "en"];

const COPY_WORDS = {
    en: { labels: { copy: "Copy", copied: "Copied", failed: "Copy failed", show: "Show", hide: "Hide", warning: "Copy it now. It will not be shown again." }, endpoint: "Endpoint", key: "API key", once: "New secret key", request: "Request id", iconOnly: "Copy the id" },
    "zh-CN": { labels: { copy: "复制", copied: "已复制", failed: "复制失败", show: "显示", hide: "隐藏", warning: "请现在复制，之后不会再次显示。" }, endpoint: "接口地址", key: "API 密钥", once: "新的密钥", request: "请求编号", iconOnly: "复制编号" },
    "zh-TW": { labels: { copy: "複製", copied: "已複製", failed: "複製失敗", show: "顯示", hide: "隱藏", warning: "請現在複製，之後不會再次顯示。" }, endpoint: "端點網址", key: "API 金鑰", once: "新的密鑰", request: "請求編號", iconOnly: "複製編號" },
};

export function CopyFieldDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, COPY_WORDS);
    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <CopyField label={w.endpoint} value="https://api.example.com/v1/organisations/acme/projects/atlas/chat/completions" labels={w.labels} />
            <CopyField label={w.key} value="sk-proj-4f9a2c7e81b05d3a6c9e0f1b2a3c4d5e6f708192" secret labels={w.labels} />
            <CopyField label={w.once} value="sk-proj-9d1e5b7a3c2f8064b1a9e7d5c3f10284a6b8c9d0" secret showOnce labels={w.labels} />
        </div>
    );
}

export function CopyButtonDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, COPY_WORDS);
    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <div className="flex items-center gap-2">
                <CopyButton size="md" value="npm i @yuhuanowo/yunui" labels={w.labels} />
                <CopyButton iconOnly size="md" value="req_8f3k2m" labels={{ ...w.labels, copy: w.iconOnly }} />
            </div>
            <DetailList>
                <DetailRow label={w.request} value="req_8f3k2m9q1x" copyValue="req_8f3k2m9q1x" labels={w.labels} />
            </DetailList>
        </div>
    );
}

const UNSAVED_WORDS = {
    en: {
        fields: ["Workspace name", "Billing email", "Monthly limit", "Webhook URL"], fail: "Fail the next save", preview: "Preview", error: "The server did not answer. Nothing was saved.",
        labels: { unsaved: (n: number) => `${n} unsaved ${n === 1 ? "change" : "changes"}`, save: "Save", discard: "Discard", saving: "Saving…", saved: "Saved", retry: "Try again", bar: "Unsaved changes" },
    },
    "zh-CN": {
        fields: ["工作区名称", "账单邮箱", "每月上限", "Webhook 地址"], fail: "让下一次保存失败", preview: "预览", error: "服务器没有回应，尚未保存任何内容。",
        labels: { unsaved: (n: number) => `${n} 项未保存`, save: "保存", discard: "放弃", saving: "保存中…", saved: "已保存", retry: "重试", bar: "未保存的更改" },
    },
    "zh-TW": {
        fields: ["工作區名稱", "帳單信箱", "每月上限", "Webhook 網址"], fail: "讓下一次儲存失敗", error: "伺服器沒有回應，尚未儲存任何內容。",
        preview: "預覽", labels: { unsaved: (n: number) => `${n} 項未儲存`, save: "儲存", discard: "捨棄", saving: "儲存中…", saved: "已儲存", retry: "重試", bar: "未儲存的變更" },
    },
};
const SAVED_VALUES = ["Acme", "billing@acme.test", "200", "https://acme.test/hooks"];

export function UnsavedBarDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, UNSAVED_WORDS);
    const [kept, setKept] = useState(SAVED_VALUES);
    const [values, setValues] = useState(SAVED_VALUES);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [fail, setFail] = useState(false);
    const [preview, setPreview] = useState("");
    const changes = w.fields.filter((_, i) => values[i] !== kept[i]);
    const save = () => {
        setSaving(true);
        setError("");
        // stands in for the host's request
        setTimeout(() => {
            setSaving(false);
            if (fail) { setFail(false); setError(w.error); } else setKept(values);
        }, 1200);
    };
    return (
        // on a phone the example takes the preview's padding too: the bar is then as wide as on a real page
        <div className="flex w-full max-w-md flex-col gap-2 max-sm:w-[calc(100%+2.5rem)] max-sm:max-w-none max-sm:shrink-0">
            <label className="flex items-center gap-2 text-xs text-muted-foreground"><Checkbox aria-label={w.fail} checked={fail} onCheckedChange={setFail} />{w.fail}</label>
            {preview && <p className="m-0 text-xs text-muted-foreground">{w.preview}: {preview}</p>}
            <div data-demo="unsaved" tabIndex={0} role="group" aria-label={w.labels.bar} className="h-72 overflow-y-auto rounded-2xl border border-border bg-background px-2 pt-4 focus-ring">
                <div className="flex flex-col gap-3">
                    {w.fields.map((field, i) => (
                        <label key={field} className="flex flex-col gap-1 text-xs font-medium">
                            {field}
                            <Input value={values[i]} onChange={(e) => setValues(values.map((v, j) => (j === i ? e.target.value : v)))} />
                        </label>
                    ))}
                </div>
                <UnsavedBar changes={changes} saving={saving} error={error || undefined} labels={w.labels} onSave={save} onDiscard={() => { setValues(kept); setError(""); }} actions={<Button type="button" variant="outline" size="sm" onClick={() => setPreview(preview ? "" : changes.join(", "))}>{w.preview}</Button>} />
            </div>
        </div>
    );
}

const SELECTION_WORDS = {
    en: { add: "Choose one more", remove: "Remove", labels: { selected: (n: number) => `${n} selected`, selectAll: "Select all", clear: "Clear" } },
    "zh-CN": { add: "再选一个", remove: "移除", labels: { selected: (n: number) => `已选 ${n} 项`, selectAll: "全选", clear: "清除" } },
    "zh-TW": { add: "再選一個", remove: "移除", labels: { selected: (n: number) => `已選 ${n} 項`, selectAll: "全選", clear: "清除" } },
};

export function ActionBarSelectionDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, SELECTION_WORDS);
    const [count, setCount] = useState(3);
    return (
        <div className="flex w-full max-w-md flex-col gap-2">
            <Button type="button" variant="outline" size="sm" className="self-start" disabled={count >= 8} onClick={() => setCount(count + 1)}>{w.add}</Button>
            {/* in place here: in a box this short a bar stuck to the window would ride over the button */}
            <ActionBar
                className="static"
                selection={{ count, total: 8, onSelectAll: () => setCount(8), onClear: () => setCount(0), labels: w.labels }}
                actions={<Button type="button" size="sm" onClick={() => setCount(0)}>{w.remove}</Button>}
            />
        </div>
    );
}

const CONFIRM_WORDS = {
    en: {
        ask: "Ask in one line", gone: "Delete this provider? Its keys stop working at once.", revoke: "Revoke a key", revokeTitle: "Revoke the key?", revokeBody: "Requests signed with it fail from now on.", revokeDo: "Revoke", still: "The server did not answer. Try again.",
        inside: "Ask from a dialog", settings: "Project settings", archive: "Archive project", archiveAsk: "Archive Atlas?", cancel: "Cancel", confirm: "Confirm", title: "Are you sure?", yes: "Confirmed", no: "Cancelled",
    },
    "zh-CN": {
        ask: "一行提问", gone: "删除这个服务商？它的密钥会立即失效。", revoke: "撤销密钥", revokeTitle: "撤销密钥？", revokeBody: "之后用它签名的请求都会失败。", revokeDo: "撤销", still: "服务器没有回应，请重试。",
        inside: "在对话框里提问", settings: "项目设置", archive: "归档项目", archiveAsk: "归档 Atlas？", cancel: "取消", confirm: "确定", title: "确定吗？", yes: "已确认", no: "已取消",
    },
    "zh-TW": {
        ask: "一行提問", gone: "刪除這個供應商？它的金鑰會立即失效。", revoke: "撤銷金鑰", revokeTitle: "撤銷金鑰？", revokeBody: "之後用它簽署的請求都會失敗。", revokeDo: "撤銷", still: "伺服器沒有回應，請再試一次。",
        inside: "在對話框裡提問", settings: "專案設定", archive: "封存專案", archiveAsk: "封存 Atlas？", cancel: "取消", confirm: "確定", title: "確定嗎？", yes: "已確認", no: "已取消",
    },
};

export function ConfirmHostDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, CONFIRM_WORDS);
    const [said, setSaid] = useState("");
    const [open, setOpen] = useState(false);
    const tries = useRef(0);
    const words = { title: w.title, confirmText: w.confirm, cancelText: w.cancel };
    const told = (yes: boolean) => setSaid(yes ? w.yes : w.no);
    return (
        <div className="flex w-full flex-col items-center gap-2">
            <ConfirmHost />
            <div className="flex flex-wrap justify-center gap-2">
                <Button variant="secondary" size="sm" onClick={async () => told(await confirm({ ...words, message: w.gone }))}>{w.ask}</Button>
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={async () => told(await confirm({
                        title: w.revokeTitle, message: w.revokeBody, variant: "danger", confirmText: w.revokeDo, cancelText: w.cancel,
                        // stands in for the host's request: it fails the first time
                        action: () => new Promise<void>((done, fail) => setTimeout(() => (tries.current++ % 2 === 0 ? fail(new Error(w.still)) : done()), 1200)),
                    }))}
                >
                    {w.revoke}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>{w.inside}</Button>
            </div>
            <p role="status" className="m-0 min-h-4 text-xs text-muted-foreground">{said}</p>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent aria-describedby={undefined}>
                    <DialogHeader><DialogTitle>{w.settings}</DialogTitle></DialogHeader>
                    <DialogFooter>
                        <Button variant="secondary" onClick={async () => { if (await confirm({ ...words, title: w.archiveAsk, variant: "danger" })) setOpen(false); }}>{w.archive}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

const TAB_WORDS = {
    en: { names: ["Overview", "Activity", "Deployments", "Domains", "Members", "Usage", "Billing", "Settings"], nav: "Project", jump: "Open Billing from elsewhere" },
    "zh-CN": { names: ["概览", "动态", "部署记录", "域名", "成员", "用量", "账单", "设置"], nav: "项目", jump: "从别处打开账单" },
    "zh-TW": { names: ["概覽", "動態", "部署紀錄", "網域", "成員", "用量", "帳單", "設定"], nav: "專案", jump: "從別處開啟帳單" },
};

export function OverflowTabsDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, TAB_WORDS);
    const [active, setActive] = useState("0");
    const [tab, setTab] = useState("0");
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <NavTabs ariaLabel={w.nav} className="w-full" tabs={w.names.map((label, i) => ({ key: String(i), label }))} activeKey={active} onChange={setActive} />
            <Tabs value={tab} onValueChange={setTab} className="flex w-full flex-col items-center gap-2">
                <TabsList indicator aria-label={w.nav}>
                    {w.names.map((label, i) => <TabsTrigger key={label} value={String(i)}>{label}</TabsTrigger>)}
                </TabsList>
                {w.names.map((label, i) => <TabsContent key={label} value={String(i)} className="m-0 text-xs text-muted-foreground">{label}</TabsContent>)}
            </Tabs>
            <Button variant="ghost" size="xs" onClick={() => { setActive("6"); setTab("6"); }}>{w.jump}</Button>
        </div>
    );
}

const CLOSE_WORDS = {
    en: { files: ["Chat", "report.md", "server.ts", "schema.sql"], nav: "Open files", reopen: "Reopen all", close: (name: string) => `Close ${name}` },
    "zh-CN": { files: ["对话", "report.md", "server.ts", "schema.sql"], nav: "打开的文件", reopen: "全部重新打开", close: (name: string) => `关闭 ${name}` },
    "zh-TW": { files: ["對話", "report.md", "server.ts", "schema.sql"], nav: "開啟的檔案", reopen: "全部重新開啟", close: (name: string) => `關閉 ${name}` },
};

export function ClosableTabsDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, CLOSE_WORDS);
    const all = [0, 1, 2, 3];
    const [files, setFiles] = useState(all);
    const [active, setActive] = useState("1");
    const [panels, setPanels] = useState(all);
    const [panel, setPanel] = useState("1");
    return (
        <div className="flex w-full max-w-md flex-col items-center gap-3">
            <NavTabs
                ariaLabel={w.nav}
                className="max-w-full"
                tabs={files.map((i) => ({ key: String(i), label: w.files[i], closable: i !== 0 }))}
                activeKey={active}
                onChange={setActive}
                closeLabel={w.close}
                onClose={(key) => setFiles((now) => now.filter((i) => String(i) !== key))}
            />
            <Tabs value={panel} onValueChange={setPanel} className="flex w-full flex-col items-center gap-2">
                <TabsList aria-label={w.nav}>
                    {panels.map((i) => (
                        <TabsTrigger key={i} value={String(i)} onClose={i === 0 ? undefined : () => setPanels((now) => now.filter((each) => each !== i))}>{w.files[i]}</TabsTrigger>
                    ))}
                </TabsList>
                {panels.map((i) => <TabsContent key={i} value={String(i)} className="m-0 text-xs text-muted-foreground">{w.files[i]}</TabsContent>)}
            </Tabs>
            <Button variant="ghost" size="xs" onClick={() => { setFiles(all); setPanels(all); }}>{w.reopen}</Button>
        </div>
    );
}

const TAGS_WORDS = {
    en: { ips: "Allowed addresses", bad: "not an IP address", models: "Models", paste: "Type, or paste a list", empty: "Type an address", labels: { removeChip: (l: string) => `Remove ${l}`, clearAll: "Clear all", maxReached: "Maximum reached" } },
    "zh-CN": { ips: "允许的地址", bad: "不是 IP 地址", models: "模型", paste: "输入或粘贴一串", empty: "输入地址", labels: { removeChip: (l: string) => `移除 ${l}`, clearAll: "全部清除", maxReached: "已达上限", selectedCount: (n: number) => `已选 ${n} 项`, placeholder: "输入地址" } },
    "zh-TW": { ips: "允許的位址", bad: "不是 IP 位址", models: "模型", paste: "輸入或貼上一串", empty: "輸入位址", labels: { removeChip: (l: string) => `移除 ${l}`, clearAll: "全部清除", maxReached: "已達上限", selectedCount: (n: number) => `已選 ${n} 項`, placeholder: "輸入位址" } },
};

export function TagsInputDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, TAGS_WORDS);
    const [ips, setIps] = useState(["10.0.0.1", "192.168.1.20"]);
    const [models, setModels] = useState(["gpt-5"]);
    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <Picker
                multiple
                allowCustom
                clearable
                aria-label={w.ips}
                options={[]}
                value={ips}
                onChange={setIps}
                max={8}
                validate={(v) => (/^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/.test(v) ? null : w.bad)}
                labels={{ ...w.labels, placeholder: w.empty }}
            />
            <Picker
                multiple
                allowCustom
                aria-label={w.models}
                options={[{ value: "gpt-5", label: "GPT-5" }, { value: "opus", label: "Claude Opus" }, { value: "gemini", label: "Gemini Pro" }]}
                value={models}
                onChange={setModels}
                labels={{ ...w.labels, placeholder: w.paste }}
            />
        </div>
    );
}

const TIME_WORDS = {
    en: [["Deployment finished", "Key created", "Invoice paid", "Workspace opened", "Certificate renews"], "en"],
    "zh-CN": [["部署完成", "密钥已创建", "账单已支付", "工作区开通", "证书续期"], "zh-CN"],
    "zh-TW": [["部署完成", "金鑰已建立", "帳單已付款", "工作區開通", "憑證續期"], "zh-TW"],
} as const;

export function RelativeTimeDemo({ lang }: { lang?: DemoLang }) {
    const [names, locale] = pick<readonly [readonly string[], string]>(lang, TIME_WORDS);
    // the example's dates are counted from when it is opened, which the server cannot know
    const [now, setNow] = useState<number>();
    useEffect(() => setNow(Date.now()), []);
    const offsets = [-20, -7 * 60, -26 * 3600, -90 * 86_400, 12 * 86_400];
    return (
        <DetailList className="w-full max-w-xs">
            {names.map((name, i) => <DetailRow key={name} mono={false} label={name} value={now === undefined ? "—" : <RelativeTime date={now + offsets[i] * 1000} locale={locale} />} />)}
        </DetailList>
    );
}

const INPUT_WORDS = {
    en: { url: "Endpoint", budget: "Monthly budget", timeout: "Timeout", name: "Project name", clear: "Clear", max: "Use the maximum" },
    "zh-CN": { url: "接口地址", budget: "每月预算", timeout: "超时", name: "项目名称", clear: "清除", max: "用最大值" },
    "zh-TW": { url: "端點網址", budget: "每月預算", timeout: "逾時", name: "專案名稱", clear: "清除", max: "用最大值" },
};

export function InputSlotsDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, INPUT_WORDS);
    const [budget, setBudget] = useState("200");
    return (
        <div className="flex w-full max-w-xs flex-col gap-3">
            <Input aria-label={w.url} prefix="https://" defaultValue="api.example.com/v1" clearable clearLabel={w.clear} />
            <Input aria-label={w.budget} inputMode="decimal" prefix="$" unit="USD" value={budget} onChange={(e) => setBudget(e.target.value)} suffix={<Button variant="ghost" size="xs" aria-label={w.max} onClick={() => setBudget("5000")}>Max</Button>} />
            <Input aria-label={w.timeout} inputMode="numeric" unit="ms" defaultValue="30000" />
            <Input aria-label={w.name} icon={<Search className="size-4" />} placeholder={w.name} clearable clearLabel={w.clear} />
        </div>
    );
}

const WAVE_WORDS = {
    en: { title: "Voice note", worked: "Shape worked out from the file", record: "Record", stop: "Stop", denied: "The microphone could not be used.", level: "Recording level", seek: "Seek" },
    "zh-CN": { title: "语音备忘", worked: "波形由文件算出", record: "录音", stop: "停止", denied: "无法使用麦克风。", level: "录音音量", seek: "跳转" },
    "zh-TW": { title: "語音備忘", worked: "波形由檔案算出", record: "錄音", stop: "停止", denied: "無法使用麥克風。", level: "錄音音量", seek: "跳轉" },
};

/** Twelve seconds of a tone that swells like speech, so the example needs no file. */
function toneUrl() {
    const rate = 8000, seconds = 12;
    const samples = rate * seconds;
    const view = new DataView(new ArrayBuffer(44 + samples * 2));
    const text = (at: number, word: string) => Array.from(word, (c, i) => view.setUint8(at + i, c.charCodeAt(0)));
    text(0, "RIFF"); view.setUint32(4, 36 + samples * 2, true); text(8, "WAVEfmt ");
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    text(36, "data"); view.setUint32(40, samples * 2, true);
    for (let i = 0; i < samples; i++) {
        const t = i / rate;
        const swell = Math.abs(Math.sin(t * 2.3) * Math.sin(t * 0.9 + 1)) * (0.4 + 0.6 * Math.abs(Math.sin(t * 7.1)));
        view.setInt16(44 + i * 2, Math.sin(t * 2 * Math.PI * 220) * swell * 9000, true);
    }
    return URL.createObjectURL(new Blob([view], { type: "audio/wav" }));
}

export function WaveformDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, WAVE_WORDS);
    const [src, setSrc] = useState<string>();
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [denied, setDenied] = useState(false);
    useEffect(() => {
        const url = toneUrl();
        setSrc(url);
        return () => URL.revokeObjectURL(url);
    }, []);
    useEffect(() => () => stream?.getTracks().forEach((track) => track.stop()), [stream]);
    const record = async () => {
        if (stream) return setStream(null);
        setDenied(false);
        try {
            setStream(await navigator.mediaDevices.getUserMedia({ audio: true }));
        } catch {
            setDenied(true);
        }
    };
    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            {/* the tone is made after load; its player has its room from the start */}
            <div className={src ? undefined : "invisible"}>
                <AudioPlayer key={src} src={src ?? "data:audio/wav;base64,"} title={w.worked} waveform labels={{ seek: w.seek }} downloadName="tone.wav" />
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                <Button variant="secondary" size="sm" onClick={record}>{stream ? w.stop : w.record}</Button>
                <Waveform live={stream} label={w.level} className="flex-1" />
            </div>
            {denied && <p role="alert" className="m-0 text-xs text-error">{w.denied}</p>}
        </div>
    );
}

const UPLOAD_WORDS = {
    en: { label: "Drop, paste or click to add files", hint: "Images and PDF, up to 2 MB, five files", failed: "The server did not take it.", labels: {} },
    "zh-CN": { label: "拖放、粘贴或点击添加文件", hint: "图片和 PDF，单个最大 2 MB，最多五个", failed: "服务器没有接收。", labels: { queued: "等待中", uploading: "上传中", done: "已上传", failed: "上传失败", remove: (n: string) => `移除 ${n}`, retry: (n: string) => `重试 ${n}`, list: "文件", wrongType: "不接受这种文件", tooLarge: (l: string) => `超过 ${l}`, tooMany: (n: number) => `最多 ${n} 个文件`, dismiss: (n: string) => `关闭 ${n}` } },
    "zh-TW": { label: "拖放、貼上或點按加入檔案", hint: "圖片和 PDF，單一最大 2 MB，最多五個", failed: "伺服器沒有接收。", labels: { queued: "等待中", uploading: "上傳中", done: "已上傳", failed: "上傳失敗", remove: (n: string) => `移除 ${n}`, retry: (n: string) => `重試 ${n}`, list: "檔案", wrongType: "不接受這種檔案", tooLarge: (l: string) => `超過 ${l}`, tooMany: (n: number) => `最多 ${n} 個檔案`, dismiss: (n: string) => `關閉 ${n}` } },
};

export function UploadQueueDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, UPLOAD_WORDS);
    const [items, setItems] = useState<UploadItem[]>([
        { id: "a", name: "cover.png", size: 184_000, previewUrl: "/yuhuanstudio-logo.png", status: "done" },
        { id: "b", name: "quarterly-report-with-a-long-name.pdf", size: 1_240_000, progress: 45 },
        { id: "c", name: "scan.pdf", size: 820_000, status: "error", error: w.failed },
    ]);
    const next = useRef(0);
    const moving = items.some((item) => item.status !== "error" && item.status !== "done" && item.progress !== undefined && item.progress < 100 && item.id !== "b");
    // stands in for the host's uploading
    useEffect(() => {
        if (!moving) return;
        const timer = setInterval(() => setItems((all) => all.map((item) => (item.id !== "b" && item.status === undefined && item.progress !== undefined && item.progress < 100 ? { ...item, progress: Math.min(100, item.progress + 8) } : item))), 250);
        return () => clearInterval(timer);
    }, [moving]);
    return (
        <div className="w-full max-w-sm">
            <FileDropzone
                multiple
                paste
                accept="image/*,.pdf"
                maxSize={2_000_000}
                maxFiles={5}
                label={w.label}
                hint={w.hint}
                labels={w.labels}
                items={items}
                onFiles={(files) => setItems((all) => [...all, ...files.map((file) => ({ id: `n${next.current++}`, file, progress: 0 }))])}
                onRemove={(id) => setItems((all) => all.filter((item) => item.id !== id))}
                onRetry={(id) => setItems((all) => all.map((item) => (item.id === id ? { ...item, status: undefined, error: undefined, progress: 0 } : item)))}
            />
        </div>
    );
}

const JSON_WORDS = {
    en: { name: "Model settings", missing: '"temperature" must be a number from 0 to 2', labels: {} },
    "zh-CN": { name: "模型设置", missing: "“temperature” 必须是 0 到 2 的数字", labels: { format: "格式化", line: (n: number) => `第 ${n} 行`, syntax: (code: string) => ({ value: "这里需要一个值", name: "这里需要带引号的名称", colon: "这里需要冒号", comma: "这里需要逗号或右括号", string: "缺少结束引号", escape: "这个字符需要转义", number: "数字写法不对", end: "结束之后还有内容", depth: "嵌套太深" })[code] ?? code } },
    "zh-TW": { name: "模型設定", missing: "「temperature」必須是 0 到 2 的數字", labels: { format: "格式化", line: (n: number) => `第 ${n} 行`, syntax: (code: string) => ({ value: "這裡需要一個值", name: "這裡需要帶引號的名稱", colon: "這裡需要冒號", comma: "這裡需要逗號或右括號", string: "缺少結束引號", escape: "這個字元需要跳脫", number: "數字寫法不對", end: "結束之後還有內容", depth: "巢狀太深" })[code] ?? code } },
};

export function JsonInputDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, JSON_WORDS);
    return (
        <div className="w-full max-w-md">
            <JsonInput
                aria-label={w.name}
                labels={w.labels}
                defaultValue={'{\n  "model": "claude-opus",\n  "temperature": 3,\n  "stop": ["\\n\\n"]\n}'}
                validate={(value) => {
                    const t = (value as { temperature?: unknown } | null)?.temperature;
                    return t === undefined || (typeof t === "number" && t >= 0 && t <= 2) ? [] : [{ message: w.missing, path: ["temperature"] }];
                }}
            />
        </div>
    );
}
