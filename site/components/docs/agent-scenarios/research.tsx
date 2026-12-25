import type { AgentJobStatus, AgentReplyPart, AgentSubJob } from "yunui/ai";
import type { Scenario } from "./types";

const en = {
  tab: "Research",
  greeting: "What should I look into?",
  intro: "Three sub-agents search at once, then one report with its sources.",
  prompt: "Compare three ways to cache our API responses.",
  start: "I'll send three searches out at once, one for each approach.",
  job: "Compare caching approaches",
  working: (done: number) => `${done} of 3 finished · you can keep chatting`,
  finished: "All three finished",
  paused: "Paused",
  stopped: "Stopped. No report was written.",
  subs: ["HTTP cache headers", "A shared key-value cache", "Caching at the edge"],
  pages: (n: number) => `${n} pages`,
  reading: "reading",
  progress: "Research progress",
  pause: "Pause", resume: "Resume", stop: "Stop",
  subTasks: (n: number) => `${n} sub-tasks`,
  answer: "Start with **HTTP cache headers** [1](#yunui-cite-source-0): they cost nothing to run. Add a shared cache only for responses that are slow to build and the same for everyone [2](#yunui-cite-source-1).",
  reportTitle: "Caching the API: three approaches",
  reportMeta: "Report · 3 sections",
  open: "Open the report",
  report: "### HTTP cache headers\n\nThe browser and any proxy keep the response. Nothing new to run.\n\n### Shared key-value cache\n\n| Good for | Cost |\n| --- | --- |\n| Slow, shared responses | One more service |\n\n### Edge caching\n\nFast for public pages. Purging takes care.",
  sources: [{ name: "HTTP caching", domain: "example.org" }, { name: "Cache-aside pattern", domain: "example.com" }],
  activity: "Researching",
};

const zhTW: typeof en = {
  tab: "研究",
  greeting: "要我查什麼？",
  intro: "三個子代理同時搜尋，最後給一份附來源的報告。",
  prompt: "比較三種快取我們 API 回應的做法。",
  start: "我同時派出三組搜尋，每種做法一組。",
  job: "比較快取做法",
  working: (done) => `已完成 ${done} / 3 · 可以繼續聊`,
  finished: "三組都完成了",
  paused: "已暫停",
  stopped: "已停止，沒有寫報告。",
  subs: ["HTTP 快取標頭", "共用的鍵值快取", "邊緣節點快取"],
  pages: (n) => `${n} 個頁面`,
  reading: "閱讀中",
  progress: "研究進度",
  pause: "暫停", resume: "繼續", stop: "停止",
  subTasks: (n) => `${n} 個子任務`,
  answer: "先從 **HTTP 快取標頭**做起 [1](#yunui-cite-source-0)：不用多跑任何服務。只有產生很慢、而且人人相同的回應，才值得再加共用快取 [2](#yunui-cite-source-1)。",
  reportTitle: "API 快取的三種做法",
  reportMeta: "報告 · 3 節",
  open: "開啟報告",
  report: "### HTTP 快取標頭\n\n瀏覽器和代理伺服器會保留回應，不用多架任何東西。\n\n### 共用的鍵值快取\n\n| 適合 | 代價 |\n| --- | --- |\n| 慢且共用的回應 | 多一個服務 |\n\n### 邊緣節點快取\n\n公開頁面很快，但清除快取要小心。",
  sources: [{ name: "HTTP 快取", domain: "example.org" }, { name: "旁路快取模式", domain: "example.com" }],
  activity: "研究中",
};

const zhCN: typeof en = {
  tab: "研究",
  greeting: "要我查什么？",
  intro: "三个子代理同时搜索，最后给一份附来源的报告。",
  prompt: "比较三种缓存我们 API 响应的做法。",
  start: "我同时派出三组搜索，每种做法一组。",
  job: "比较缓存做法",
  working: (done) => `已完成 ${done} / 3 · 可以继续聊`,
  finished: "三组都完成了",
  paused: "已暂停",
  stopped: "已停止，没有写报告。",
  subs: ["HTTP 缓存标头", "共享的键值缓存", "边缘节点缓存"],
  pages: (n) => `${n} 个页面`,
  reading: "阅读中",
  progress: "研究进度",
  pause: "暂停", resume: "继续", stop: "停止",
  subTasks: (n) => `${n} 个子任务`,
  answer: "先从 **HTTP 缓存标头**做起 [1](#yunui-cite-source-0)：不用多跑任何服务。只有生成很慢、而且人人相同的响应，才值得再加共享缓存 [2](#yunui-cite-source-1)。",
  reportTitle: "API 缓存的三种做法",
  reportMeta: "报告 · 3 节",
  open: "打开报告",
  report: "### HTTP 缓存标头\n\n浏览器和代理服务器会保留响应，不用多部署任何东西。\n\n### 共享的键值缓存\n\n| 适合 | 代价 |\n| --- | --- |\n| 慢且共享的响应 | 多一个服务 |\n\n### 边缘节点缓存\n\n公开页面很快，但清缓存要小心。",
  sources: [{ name: "HTTP 缓存", domain: "example.org" }, { name: "旁路缓存模式", domain: "example.com" }],
  activity: "研究中",
};

export const research: Scenario<typeof en> = {
  id: "research",
  copy: { en, "zh-TW": zhTW, "zh-CN": zhCN },
  // load, plan out loud, three searches finishing one by one, report
  beats: [600, 1100, 1700, 1700, 1700, 1400],
  reply({ copy: c, step, state, stopped, live, set, stop, openArtifact }) {
    const parts: AgentReplyPart[] = [];
    if (step >= 1) parts.push({ id: "start", type: "text", content: c.start, streaming: live(1) });
    if (step >= 2) {
      const done = Math.min(3, step - 2);
      const status: AgentJobStatus = done === 3 ? "done" : stopped ? "cancelled" : state.paused ? "paused" : "running";
      const subs: AgentSubJob[] = c.subs.map((title, i) => {
        const finished = done > i;
        return {
          id: `sub-${i}`, title,
          status: finished ? "done" : status === "running" ? "running" : status,
          statusText: finished ? c.pages(3 + i) : status === "running" ? c.reading : undefined,
        };
      });
      parts.push({
        id: "job", type: "job", title: c.job, status, done, total: 3, children: subs,
        statusText: status === "done" ? c.finished : status === "cancelled" ? c.stopped : status === "paused" ? c.paused : c.working(done),
        onPause: () => set({ paused: true }),
        onResume: () => set({ paused: false }),
        onCancel: stop,
        labels: { progress: c.progress, pause: c.pause, resume: c.resume, cancel: c.stop, subJobs: c.subTasks },
      });
    }
    if (step >= 5) {
      parts.push(
        { id: "answer", type: "text", content: c.answer, streaming: live(5) },
        { id: "report", type: "artifact", kind: "document", title: c.reportTitle, meta: c.reportMeta, openLabel: c.open, onOpen: () => openArtifact(c.reportTitle, c.report) },
      );
    }
    return {
      parts,
      activity: state.paused ? { label: c.paused, phase: "waiting" } : { label: c.activity },
      sources: step >= 5 ? c.sources.map((source, i) => ({ id: `source-${i}`, ...source })) : undefined,
    };
  },
};
