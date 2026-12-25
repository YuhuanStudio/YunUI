import type { AgentReplyPart } from "yunui/ai";
import { ColumnChart } from "yunui/charts";
import type { Scenario } from "./types";

const en = {
  tab: "Operations",
  greeting: "What is going wrong?",
  intro: "The agent queries the numbers, charts them and proposes a change for you to approve.",
  prompt: "Jobs are piling up since this morning. Find out why.",
  start: "I'll look at how long jobs wait, hour by hour.",
  query: "Query",
  rows: "hour   p95 wait\n07:00      2 s\n08:00      3 s\n09:00     41 s\n10:00     96 s",
  chartTitle: "Queue wait, p95",
  chartMeta: "Chart · today, by hour",
  seconds: "s",
  finding: "The wait jumped at 09:00, when the daily import started. All four workers are busy with it. I suggest eight workers until the import ends.",
  apply: "Apply",
  change: "workers 4 → 8",
  approval: "This changes the running service and can be undone.",
  allow: "Approve", deny: "Deny", allowed: "Approved", denied: "Denied",
  job: "Roll out: 8 workers",
  queued: "Queued behind the current deploy",
  rolling: (n: number) => `Rolling out, step ${n} of 3`,
  rolled: "8 workers running",
  progress: "Rollout progress",
  stop: "Stop",
  steps: ["Start four workers", "Check their health", "Watch the queue"],
  stepsLabel: (n: number) => `${n} steps`,
  done: "The wait is back to 3 s. I'll leave a note to scale down after the import.",
  rejected: "Nothing was changed. The queue will drain when the import ends, at about 13:00.",
  activity: "Looking",
};

const zhTW: typeof en = {
  tab: "維運",
  greeting: "哪裡出問題了？",
  intro: "助理查數據、畫圖表，再提出一項需要你核准的變更。",
  prompt: "今天早上起工作一直堆積，找出原因。",
  start: "我先按小時看工作等了多久。",
  query: "查詢",
  rows: "時間   p95 等待\n07:00      2 秒\n08:00      3 秒\n09:00     41 秒\n10:00     96 秒",
  chartTitle: "佇列等待時間（p95）",
  chartMeta: "圖表 · 今天，按小時",
  seconds: "秒",
  finding: "等待時間在 09:00 暴增，正好是每日匯入開始的時候，四個工作行程全被它佔滿。建議在匯入結束前改成八個。",
  apply: "套用",
  change: "工作行程 4 → 8",
  approval: "這會改動執行中的服務，之後可以復原。",
  allow: "核准", deny: "駁回", allowed: "已核准", denied: "已駁回",
  job: "部署：8 個工作行程",
  queued: "排在目前的部署後面",
  rolling: (n) => `部署中，第 ${n} 步，共 3 步`,
  rolled: "8 個工作行程運作中",
  progress: "部署進度",
  stop: "停止",
  steps: ["啟動四個工作行程", "檢查健康狀態", "觀察佇列"],
  stepsLabel: (n) => `${n} 個步驟`,
  done: "等待時間回到 3 秒了。我會記下匯入結束後要縮回原本的數量。",
  rejected: "沒有做任何變更。匯入大約 13:00 結束，佇列屆時會消化完。",
  activity: "查看中",
};

const zhCN: typeof en = {
  tab: "运维",
  greeting: "哪里出问题了？",
  intro: "助手查数据、画图表，再提出一项需要你批准的变更。",
  prompt: "今天早上起任务一直堆积，找出原因。",
  start: "我先按小时看任务等了多久。",
  query: "查询",
  rows: "时间   p95 等待\n07:00      2 秒\n08:00      3 秒\n09:00     41 秒\n10:00     96 秒",
  chartTitle: "队列等待时间（p95）",
  chartMeta: "图表 · 今天，按小时",
  seconds: "秒",
  finding: "等待时间在 09:00 暴涨，正好是每日导入开始的时候，四个工作进程全被它占满。建议在导入结束前改成八个。",
  apply: "应用",
  change: "工作进程 4 → 8",
  approval: "这会改动运行中的服务，之后可以撤销。",
  allow: "批准", deny: "驳回", allowed: "已批准", denied: "已驳回",
  job: "发布：8 个工作进程",
  queued: "排在当前的发布后面",
  rolling: (n) => `发布中，第 ${n} 步，共 3 步`,
  rolled: "8 个工作进程运行中",
  progress: "发布进度",
  stop: "停止",
  steps: ["启动四个工作进程", "检查健康状态", "观察队列"],
  stepsLabel: (n) => `${n} 个步骤`,
  done: "等待时间回到 3 秒了。我会记下导入结束后要缩回原来的数量。",
  rejected: "没有做任何变更。导入大约 13:00 结束，队列到时会消化完。",
  activity: "查看中",
};

const WAITS = [2, 3, 41, 96];
const HOURS = ["07:00", "08:00", "09:00", "10:00"];

export const operations: Scenario<typeof en> = {
  id: "operations",
  copy: { en, "zh-TW": zhTW, "zh-CN": zhCN },
  // load, say, query, chart, approval, queued, three rollout steps, last words
  beats: [600, 900, 1200, 1400, "wait", 1100, 1100, 1100, 1100, 900],
  reply({ copy: c, step, state, stopped, toolsLabels, status, live, go, stop }) {
    const rejected = state.decision === "rejected";
    const parts: AgentReplyPart[] = [];
    if (step >= 1) parts.push({ id: "start", type: "text", content: c.start, streaming: live(1) });
    if (step >= 2) {
      parts.push({ id: "query", type: "tools", labels: toolsLabels, entries: [{ kind: "tool", id: "sql", verb: c.query, summary: "jobs", icon: "terminal", status: status(2), command: "SELECT hour, p95(wait) FROM jobs WHERE day = today() GROUP BY hour", output: step > 2 ? c.rows : undefined }] });
    }
    if (step >= 3) {
      parts.push(
        {
          id: "chart", type: "artifact", kind: "chart", title: c.chartTitle, meta: c.chartMeta,
          preview: (
            // Muted columns, the worst hour in ink.
            <ColumnChart
              ariaLabel={c.chartTitle}
              data={WAITS.map((value, i) => ({ id: HOURS[i], label: HOURS[i], value }))}
              height={120}
              unit={c.seconds}
              formatValue={(value) => `${value} ${c.seconds}`}
              color="var(--color-edge)"
              className="[&_.yunui-column-bar:last-of-type_path]:fill-(--color-foreground)"
            />
          ),
        },
        { id: "finding", type: "text", content: c.finding, streaming: live(3) },
      );
    }
    if (step >= 4) {
      parts.push({
        id: "proposal", type: "tools",
        entries: [{
          kind: "tool", id: "scale", verb: c.apply, summary: c.change, icon: "run",
          status: rejected || (stopped && !state.decision) ? "cancelled" : state.decision ? "done" : "running",
          approval: { message: c.approval, argsText: "- workers: 4\n+ workers: 8", allowLabel: c.allow, denyLabel: c.deny, decision: state.decision, decidedLabel: rejected ? c.denied : c.allowed },
        }],
        onApprove: () => go({ decision: "approved" }),
        onReject: () => go({ decision: "rejected" }, 9),
      });
    }
    if (step >= 5 && !rejected) {
      const done = Math.max(0, Math.min(3, step - 6));
      const job = step >= 9 ? "done" : stopped ? "cancelled" : step === 5 ? "queued" : "running";
      parts.push({
        id: "rollout", type: "job", title: c.job, status: job, done, total: 3, onCancel: stop,
        statusText: job === "done" ? c.rolled : job === "queued" ? c.queued : job === "running" ? c.rolling(done + 1) : undefined,
        steps: c.steps.map((label, i) => ({ kind: "task", id: `step-${i}`, label, status: i < done || job === "done" ? "done" : job === "cancelled" ? "cancelled" : i === done && job === "running" ? "running" : "pending" })),
        labels: { progress: c.progress, cancel: c.stop, summary: () => c.stepsLabel(c.steps.length) },
      });
    }
    if (step >= 9) parts.push({ id: "done", type: "text", content: rejected ? c.rejected : c.done, streaming: live(9) });
    return { parts, activity: { label: c.activity } };
  },
};
