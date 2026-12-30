"use client";

/** Live examples for the app shell, the notice stack, a sidebar's own list and a toolbar with too little room. */
import { useState } from "react";
import { BookOpen, Folder, Home, MessageSquare, Plus, Search, Sun } from "lucide-react";
import { Button, IconButton, Toolbar, ToolbarItem } from "yunui";
import { AppShell, NoticeStack, Sidebar, SidebarSection, SidebarSelectBar, StatusPill, StatusPillBar, type Notice } from "yunui/patterns";
import type { DemoLang } from "./gap-demos";

const pick = <T,>(lang: DemoLang | undefined, words: Record<DemoLang, T>): T => words[lang ?? "en"];

const WORDS = {
    en: {
        bar: "Page", model: "A model with a very long name", docs: "Documentation", search: "Search", theme: "Theme",
        home: "Home", chat: "Chat", title: "Playground", line: "A line of the page that scrolls under the bar", ready: "Ready", engine: "Engine", idle: "Idle",
        chats: "Conversations", projects: "Projects", none: "No projects yet", add: "New", choose: "Choose", rows: ["A plan for the week", "Why the cache misses on long prompts", "Notes"],
        lost: "Connection lost", retry: "Trying again in 5 seconds", download: "Downloading the model", size: "2.1 of 5.6 GB", key: "An admin key is wanted", enter: "Enter key", again: "Bring back",
    },
    "zh-CN": {
        bar: "页面", model: "一个名字非常非常长的模型", docs: "文档", search: "搜索", theme: "主题",
        home: "首页", chat: "对话", title: "试玩场", line: "页面中的一行，会滚到工具栏下面", ready: "就绪", engine: "引擎", idle: "空闲",
        chats: "会话", projects: "项目", none: "还没有项目", add: "新建", choose: "选择", rows: ["本周计划", "长提示词为什么总是缓存未命中", "笔记"],
        lost: "连接已断开", retry: "5 秒后重试", download: "正在下载模型", size: "2.1 / 5.6 GB", key: "需要管理员密钥", enter: "输入密钥", again: "再显示",
    },
    "zh-TW": {
        bar: "頁面", model: "一個名字非常非常長的模型", docs: "文件", search: "搜尋", theme: "主題",
        home: "首頁", chat: "對話", title: "試玩場", line: "頁面中的一行，會捲到工具列下面", ready: "就緒", engine: "引擎", idle: "閒置",
        chats: "對話紀錄", projects: "專案", none: "還沒有專案", add: "新增", choose: "選取", rows: ["本週計畫", "長提示詞為什麼總是快取未命中", "筆記"],
        lost: "連線已中斷", retry: "5 秒後重試", download: "正在下載模型", size: "2.1 / 5.6 GB", key: "需要管理員金鑰", enter: "輸入金鑰", again: "再顯示",
    },
};

export function ToolbarFitDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, WORDS);
    return (
        <div className="w-full min-w-0 text-left">
            {/* drag the corner to take its room away */}
            <div className="flex w-full max-w-full min-w-56 resize-x overflow-hidden rounded-2xl bg-muted p-3">
                <Toolbar label={w.bar} surface="capsules">
                    <ToolbarItem label={w.model} showLabel truncate />
                    <ToolbarItem label={w.docs} icon={<BookOpen />} showLabel priority={2} />
                    <ToolbarItem label={w.search} icon={<Search />} showLabel priority={1} />
                    <ToolbarItem label={w.theme} icon={<Sun />} priority={0} />
                </Toolbar>
            </div>
        </div>
    );
}

export function SidebarContentDemo({ lang }: { lang?: DemoLang }) {
    const w = pick(lang, WORDS);
    const [chosen, setChosen] = useState<string[] | null>(null);
    return (
        <div className="h-[28rem] w-full overflow-hidden rounded-2xl border border-border text-left">
            <Sidebar
                layout="inline"
                appName="Harbour"
                homeHref="#"
                currentPath="#home"
                onNavigate={() => {}}
                sections={[{ items: [{ label: w.home, href: "#home", icon: Home }, { label: w.chat, href: "#chat", icon: MessageSquare }] }]}
                content={
                    <>
                        <SidebarSection
                            title={w.chats}
                            collapsible
                            action={<IconButton size="sm" label={w.choose} icon={<Folder />} onClick={() => setChosen([])} />}
                            selectBar={chosen && <SidebarSelectBar count={chosen.length} total={w.rows.length} onSelectAll={() => setChosen(w.rows)} onDelete={() => setChosen([])} onDone={() => setChosen(null)} />}
                        >
                            {w.rows.map((row) => (
                                <button
                                    key={row}
                                    type="button"
                                    aria-pressed={chosen ? chosen.includes(row) : undefined}
                                    onClick={() => chosen && setChosen(chosen.includes(row) ? chosen.filter((each) => each !== row) : [...chosen, row])}
                                    className={`nav-item w-full text-left focus-ring-inset${chosen?.includes(row) ? " active" : ""}`}
                                >
                                    <span className="truncate">{row}</span>
                                </button>
                            ))}
                        </SidebarSection>
                        <SidebarSection title={w.projects} empty={w.none} action={<IconButton size="sm" label={w.add} icon={<Plus />} />} />
                    </>
                }
            />
        </div>
    );
}

function useNotices(lang: DemoLang | undefined) {
    const w = pick(lang, WORDS);
    const [dismissed, setDismissed] = useState(false);
    const notices: Notice[] = [
        { id: "download", tone: "info", title: w.download, detail: w.size, progress: 38 },
        ...(dismissed ? [] : [{ id: "key", tone: "warning" as const, title: w.key, action: <Button size="xs" variant="secondary">{w.enter}</Button>, onDismiss: () => setDismissed(true) }]),
        { id: "lost", tone: "error", title: w.lost, detail: w.retry },
    ];
    return { w, notices, dismissed, restore: () => setDismissed(false) };
}

export function NoticeStackDemo({ lang }: { lang?: DemoLang }) {
    const { w, notices, dismissed, restore } = useNotices(lang);
    return (
        <div className="flex min-h-64 w-full flex-col justify-end gap-3 text-left">
            {dismissed && <Button size="sm" variant="ghost" className="self-center" onClick={restore}>{w.again}</Button>}
            <NoticeStack notices={notices} />
        </div>
    );
}

export function AppShellDemo({ lang }: { lang?: DemoLang }) {
    const { w, notices } = useNotices(lang);
    return (
        // the transform keeps the sidebar, which is fixed to the window, inside the frame
        <div className="w-full overflow-hidden rounded-2xl border border-border text-left" style={{ transform: "translateZ(0)" }}>
            <AppShell
                className="h-[34rem]"
                mainId="app-shell-demo-main"
                mainAs="div"
                sidebar={(drawer) => (
                    <Sidebar
                        {...drawer}
                        className={`${drawer.className} h-full!`}
                        appName="Harbour"
                        homeHref="#"
                        currentPath="#home"
                        onNavigate={() => {}}
                        sections={[{ items: [{ label: w.home, href: "#home", icon: Home }, { label: w.chat, href: "#chat", icon: MessageSquare }] }]}
                    />
                )}
                topStart={w.title}
                topEnd={
                    <>
                        <ToolbarItem label={w.docs} icon={<BookOpen />} showLabel />
                        <ToolbarItem label={w.search} icon={<Search />} />
                        <ToolbarItem label={w.theme} icon={<Sun />} />
                    </>
                }
                notices={<NoticeStack notices={notices} />}
                statusBar={
                    <StatusPillBar ariaLabel={w.engine}>
                        <StatusPill label={w.engine} value={w.idle} tone="success" />
                        <StatusPill label="TTFT" value="180 ms" />
                    </StatusPillBar>
                }
            >
                {Array.from({ length: 20 }, (_, i) => <p key={i} className="my-3 text-sm">{w.line} #{i + 1}</p>)}
            </AppShell>
        </div>
    );
}
