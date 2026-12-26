"use client";

/** Live examples for AgentScreen, WorkflowCanvas, InsightCards and Pager. Registered in `mdx-components.tsx`. */
import { useState } from "react";
import { GitBranch, Mail, ShoppingBag } from "lucide-react";
import { BarChart, Button, Pager, Segmented, SegmentedBar, Sparkline, Switch } from "yunui";
import { AgentScreen, type AgentScreenStatus } from "yunui/ai";
import { InsightCards } from "yunui/patterns";
import { WorkflowCanvas, type WorkflowStatus, type WorkflowStep } from "yunui/workflow";

type Locale = "en" | "zh-CN" | "zh-TW";
const pick = (locale: string | undefined) => (locale === "zh-CN" || locale === "zh-TW" ? locale : "en") as Locale;

/* ---------------- AgentScreen ---------------- */

const SCREEN = {
  en: {
    title: "Research browser", heading: "Order 4102", filled: "Filling in the delivery address", move: "Move the pointer", offline: "The computer did not answer within 30 seconds.",
    states: { connecting: "Connecting", live: "Live", paused: "Paused", ended: "Ended", failed: "Failed" },
    labels: undefined,
  },
  "zh-CN": {
    title: "调研浏览器", heading: "订单 4102", filled: "正在填写收货地址", move: "移动指针", offline: "这台电脑 30 秒内没有回应。",
    states: { connecting: "连接中", live: "实时", paused: "已暂停", ended: "已结束", failed: "失败" },
    labels: { connecting: "正在连接画面…", live: "实时", paused: "已暂停", ended: "会话已结束", failed: "连接失败", retry: "重试", open: "打开画面", close: "关闭", takeOver: "接手", handBack: "交还", inControl: "由你操作", record: "录制", stopRecording: "停止录制", recording: "录制中", rec: "录制", recStopped: "录制已停止", screen: "画面", pointer: "助手的指针" },
  },
  "zh-TW": {
    title: "研究用瀏覽器", heading: "訂單 4102", filled: "正在填寫收件地址", move: "移動指標", offline: "這台電腦 30 秒內沒有回應。",
    states: { connecting: "連線中", live: "即時", paused: "已暫停", ended: "已結束", failed: "失敗" },
    labels: { connecting: "正在連接畫面…", live: "即時", paused: "已暫停", ended: "工作階段已結束", failed: "連線失敗", retry: "重試", open: "開啟畫面", close: "關閉", takeOver: "接手", handBack: "交還", inControl: "由你操作", record: "錄製", stopRecording: "停止錄製", recording: "錄製中", rec: "錄製", recStopped: "錄製已停止", screen: "畫面", pointer: "助理的指標" },
  },
} as const;

/** Stands in for a live element of the host: any page, canvas or video. */
function Page({ heading, note }: { heading: string; note: string }) {
  return (
    <div className="flex size-full flex-col gap-[4%] bg-muted-soft p-[5%]" style={{ containerType: "inline-size" }}>
      <div className="flex items-center justify-between">
        <span className="text-[length:4cqw] font-semibold text-foreground">{heading}</span>
        <span className="h-[4cqw] w-[14cqw] rounded-full bg-muted" />
      </div>
      <span className="text-[length:2.6cqw] text-muted-foreground">{note}</span>
      {[72, 88, 56].map((width) => <span key={width} className="h-[5cqw] rounded-full bg-card" style={{ width: `${width}%` }} />)}
      <span className="mt-auto h-[6cqw] w-[24cqw] self-end rounded-full bg-primary" />
    </div>
  );
}

const SPOTS = [{ x: 0.3, y: 0.42 }, { x: 0.55, y: 0.57 }, { x: 0.86, y: 0.86 }];

export function AgentScreenDemo({ locale }: { locale?: string }) {
  const t = SCREEN[pick(locale)];
  const [status, setStatus] = useState<AgentScreenStatus>("live");
  const [recording, setRecording] = useState(false);
  const [by, setBy] = useState<"agent" | "user">("agent");
  const [spot, setSpot] = useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <AgentScreen
        className="w-full"
        status={status}
        title={t.title}
        address="https://shop.example.com/orders/4102/delivery"
        message={status === "failed" ? t.offline : undefined}
        pointer={SPOTS[spot]}
        controlledBy={by}
        onTakeOver={() => setBy("user")}
        onHandBack={() => setBy("agent")}
        recording={recording}
        onRecordingChange={setRecording}
        onRetry={() => setStatus("connecting")}
        labels={t.labels}
      >
        <Page heading={t.heading} note={t.filled} />
      </AgentScreen>
      <Segmented wrap aria-label={t.title} value={status} onChange={(value) => setStatus(value as AgentScreenStatus)} options={(Object.keys(t.states) as AgentScreenStatus[]).map((value) => ({ value, label: t.states[value] }))} />
      <Button size="sm" variant="ghost" onClick={() => setSpot((spot + 1) % SPOTS.length)}>{t.move}</Button>
    </div>
  );
}

/* ---------------- WorkflowCanvas ---------------- */

const FLOW = {
  en: {
    edit: "Editable", run: "Next state",
    kind: { trigger: "Trigger", check: "Condition", action: "Action" },
    order: "New order", orderNote: "When an order is paid for", total: "Order over 100?", yes: "Yes", no: "No",
    review: "Ask a person to approve", reviewNote: "Holds the order until someone answers", ship: "Create the shipment", mail: "Email the customer", to: "To", buyer: "the buyer",
    labels: undefined,
  },
  "zh-CN": {
    edit: "可编辑", run: "下一个状态",
    kind: { trigger: "触发", check: "条件", action: "动作" },
    order: "新订单", orderNote: "订单付款后开始", total: "订单超过 100？", yes: "是", no: "否",
    review: "请人审批", reviewNote: "有人回复前先保留订单", ship: "建立出货单", mail: "给顾客发邮件", to: "收件人", buyer: "买家",
    labels: { canvas: "流程", steps: "流程步骤", zoomIn: "放大", zoomOut: "缩小", fit: "适应画面", help: "方向键在步骤间移动，回车选取，加号和减号缩放，0 适应画面。", editHelp: "方向键在步骤间移动，Shift 加方向键移动步骤，回车选取，加号和减号缩放，0 适应画面。", stepOf: (at: number, count: number) => `第 ${at} 步，共 ${count} 步`, next: "接着", end: "最后一步", empty: "还没有步骤", touchHint: "两指移动与缩放；点一下画布后可用单指。", status: { pending: "排队中", running: "执行中", done: "完成", warning: "注意", failed: "失败", waiting: "等待中", paused: "已暂停", cancelled: "已停止" } },
  },
  "zh-TW": {
    edit: "可編輯", run: "下一個狀態",
    kind: { trigger: "觸發", check: "條件", action: "動作" },
    order: "新訂單", orderNote: "訂單付款後開始", total: "訂單超過 100？", yes: "是", no: "否",
    review: "請人核准", reviewNote: "有人回覆前先保留訂單", ship: "建立出貨單", mail: "寄信給顧客", to: "收件人", buyer: "買家",
    labels: { canvas: "流程", steps: "流程步驟", zoomIn: "放大", zoomOut: "縮小", fit: "符合畫面", help: "方向鍵在步驟間移動，Enter 選取，加號和減號縮放，0 符合畫面。", editHelp: "方向鍵在步驟間移動，Shift 加方向鍵移動步驟，Enter 選取，加號和減號縮放，0 符合畫面。", stepOf: (at: number, count: number) => `第 ${at} 步，共 ${count} 步`, next: "接著", end: "最後一步", empty: "還沒有步驟", touchHint: "兩指移動與縮放；點一下畫布後可用單指。", status: { pending: "排隊中", running: "執行中", done: "完成", warning: "注意", failed: "失敗", waiting: "等待中", paused: "已暫停", cancelled: "已停止" } },
  },
} as const;

const RUNS: (WorkflowStatus | undefined)[][] = [
  [undefined, undefined, undefined, undefined, undefined],
  ["done", "running", "pending", "pending", "pending"],
  ["done", "done", "waiting", "pending", "pending"],
  ["done", "done", "done", "running", "pending"],
  ["done", "done", "done", "done", "failed"],
];

export function WorkflowDemo({ locale }: { locale?: string }) {
  const t = FLOW[pick(locale)];
  const [editable, setEditable] = useState(false);
  const [run, setRun] = useState(2);
  const status = RUNS[run];
  const steps: WorkflowStep[] = [
    { id: "order", title: t.order, kind: t.kind.trigger, description: t.orderNote, icon: <ShoppingBag className="size-3.5" />, status: status[0] },
    { id: "total", title: t.total, kind: t.kind.check, icon: <GitBranch className="size-3.5" />, status: status[1] },
    { id: "review", title: t.review, kind: t.kind.action, description: t.reviewNote, status: status[2] },
    { id: "ship", title: t.ship, kind: t.kind.action, status: status[3] },
    { id: "mail", title: t.mail, kind: t.kind.action, icon: <Mail className="size-3.5" />, status: status[4], body: <span className="flex justify-between gap-2"><span className="text-muted-foreground">{t.to}</span><span>{t.buyer}</span></span> },
  ];
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <WorkflowCanvas
        height={640}
        editable={editable}
        defaultSelected="total"
        labels={t.labels}
        steps={steps}
        links={[{ from: "order", to: "total" }, { from: "total", to: "review", label: t.yes }, { from: "total", to: "ship", label: t.no }, { from: "review", to: "ship" }, { from: "ship", to: "mail" }]}
      />
      <div className="flex flex-wrap items-center justify-center gap-4">
        <label className="flex items-center gap-2 text-ui text-soft"><Switch checked={editable} onCheckedChange={setEditable} aria-label={t.edit} />{t.edit}</label>
        <Button size="sm" variant="secondary" onClick={() => setRun((run + 1) % RUNS.length)}>{t.run}</Button>
      </div>
    </div>
  );
}

/* ---------------- InsightCards and Pager ---------------- */

const INSIGHTS = {
  en: {
    spend: "Storage spend rose 38% in December, almost all of it from one project.", usage: "Requests are steady, but the slowest ones now take twice as long.", share: "One model answers 72% of requests.",
    ask: "What changed?", months: ["Sep", "Oct", "Nov", "Dec"], chart: "Spend by month", trend: "Slowest requests, last 12 days", split: "Requests by model", other: "Others",
    pages: ["Connect a source of data.", "Choose what to watch.", "Decide who hears about it."],
    labels: undefined,
  },
  "zh-CN": {
    spend: "12 月的存储费用涨了 38%，几乎都来自同一个项目。", usage: "请求量平稳，但最慢的那部分耗时翻了一倍。", share: "72% 的请求由同一个模型回答。",
    ask: "发生了什么变化？", months: ["9 月", "10 月", "11 月", "12 月"], chart: "每月费用", trend: "最近 12 天最慢的请求", split: "各模型请求量", other: "其他",
    pages: ["接入一个数据来源。", "选择要关注的指标。", "决定通知谁。"],
    labels: { title: "洞察", previous: "上一个", next: "下一个", position: (page: number, count: number) => `${page} / ${count}`, pause: "停止轮播", play: "开始轮播", carousel: "轮播", slide: "页", empty: "还没有洞察", loading: "正在分析…", error: "无法载入洞察", retry: "重试" },
  },
  "zh-TW": {
    spend: "12 月的儲存費用漲了 38%，幾乎都來自同一個專案。", usage: "請求量平穩，但最慢的那部分耗時翻了一倍。", share: "72% 的請求由同一個模型回答。",
    ask: "發生了什麼變化？", months: ["9 月", "10 月", "11 月", "12 月"], chart: "每月費用", trend: "最近 12 天最慢的請求", split: "各模型請求量", other: "其他",
    pages: ["接上一個資料來源。", "選擇要關注的指標。", "決定通知誰。"],
    labels: { title: "洞察", previous: "上一個", next: "下一個", position: (page: number, count: number) => `${page} / ${count}`, pause: "停止輪播", play: "開始輪播", carousel: "輪播", slide: "頁", empty: "還沒有洞察", loading: "正在分析…", error: "無法載入洞察", retry: "重試" },
  },
} as const;

export function InsightCardsDemo({ locale }: { locale?: string }) {
  const t = INSIGHTS[pick(locale)];
  const ask = <Button size="sm" variant="secondary">{t.ask}</Button>;
  return (
    <InsightCards
      className="w-full max-w-sm"
      labels={t.labels}
      insights={[
        { id: "spend", text: t.spend, visual: <BarChart density="compact" height={120} ariaLabel={t.chart} data={[212, 230, 241, 333].map((value, i) => ({ id: t.months[i], label: t.months[i], value }))} />, actions: ask },
        { id: "slow", text: t.usage, visual: <Sparkline area label={t.trend} data={[8, 9, 8, 10, 9, 11, 12, 14, 13, 16, 17, 19]} width={320} height={120} className="h-[120px] w-full" />, actions: ask },
        { id: "share", text: t.share, visual: <SegmentedBar legend height={8} label={t.split} segments={[{ label: "Sonnet", value: 72 }, { label: "Haiku", value: 19 }, { label: t.other, value: 9 }]} formatValue={(value) => `${value}%`} /> },
      ]}
    />
  );
}

export function PagerDemo({ locale }: { locale?: string }) {
  const t = INSIGHTS[pick(locale)];
  return (
    <Pager className="w-full max-w-sm" ariaLabel={t.labels?.carousel ?? "Setup"} labels={t.labels}>
      {t.pages.map((words) => (
        <div key={words} className="flex h-28 items-center justify-center rounded-2xl border border-border bg-card px-6 text-center text-sm text-foreground">{words}</div>
      ))}
    </Pager>
  );
}
