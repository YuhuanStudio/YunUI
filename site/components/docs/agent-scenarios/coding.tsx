import type { AgentPlanStatus, AgentReplyPart } from "yunui/ai";
import type { Scenario } from "./types";

const en = {
  tab: "Coding",
  greeting: "What should we fix?",
  intro: "The agent plans, reads the code, edits it, runs the tests and asks before it pushes.",
  prompt: "The date range picker drops the last day. Fix it.",
  think: "A range that loses its last day is usually an exclusive end. Read the code before guessing.",
  thought: (s: string) => `Thought for ${s} s`,
  thinking: "Thinking",
  start: "I'll read the range code and its tests first.",
  plan: "Plan",
  items: ["Read the range code", "Fix the end of the range", "Run the tests", "Push the branch"],
  notes: { second: "One test still failed", declined: "You declined the push" },
  read: "Read", search: "Search", edit: "Edit", run: "Run", push: "Push",
  failOut: "FAIL  range.test.ts\n  keeps the last day across a month\n  expected 2026-03-31, got 2026-03-30",
  passOut: "Test files  1 passed\n     Tests  9 passed",
  failed: "One test still fails: the month end is built from local time and compared in UTC. I'll fix that too.",
  passed: "Both fixes are in and all tests pass. Here is the change.",
  diffMeta: "2 files · +3 −2",
  approval: "This sends the branch to the shared repository.",
  allow: "Allow", deny: "Deny", allowed: "Allowed", denied: "Denied",
  done: "Pushed to `fix/date-range`. The last day is now included.",
  declined: "Nothing was pushed. The change stays in your working copy.",
  activity: { reading: "Reading", editing: "Editing", testing: "Running tests", pushing: "Pushing" },
};

const zhTW: typeof en = {
  tab: "寫程式",
  greeting: "要修什麼？",
  intro: "助理會列計畫、讀程式、改程式、跑測試，推送前先問你。",
  prompt: "日期區間選擇器漏掉最後一天，幫我修好。",
  think: "區間少了最後一天，多半是結束端沒有包含在內。先讀程式，不要用猜的。",
  thought: (s) => `思考了 ${s} 秒`,
  thinking: "思考中",
  start: "我先讀區間的程式和它的測試。",
  plan: "計畫",
  items: ["讀區間的程式", "修正區間的結束端", "跑測試", "推送分支"],
  notes: { second: "還有一個測試沒過", declined: "你拒絕了推送" },
  read: "閱讀", search: "搜尋", edit: "編輯", run: "執行", push: "推送",
  failOut: en.failOut,
  passOut: en.passOut,
  failed: "還有一個測試沒過：月底是用本地時間建立，卻用 UTC 比較。這裡也一起修。",
  passed: "兩處都修好了，測試全部通過。這是這次的變更。",
  diffMeta: "2 個檔案 · +3 −2",
  approval: "這會把分支送到共用的儲存庫。",
  allow: "允許", deny: "拒絕", allowed: "已允許", denied: "已拒絕",
  done: "已推送到 `fix/date-range`，最後一天現在會算進去了。",
  declined: "沒有推送任何東西，變更還留在你的工作目錄。",
  activity: { reading: "閱讀中", editing: "編輯中", testing: "測試中", pushing: "推送中" },
};

const zhCN: typeof en = {
  tab: "写代码",
  greeting: "要修什么？",
  intro: "助手会列计划、读代码、改代码、跑测试，推送前先问你。",
  prompt: "日期范围选择器漏掉最后一天，帮我修好。",
  think: "范围少了最后一天，多半是结束端没有包含在内。先读代码，不要靠猜。",
  thought: (s) => `思考了 ${s} 秒`,
  thinking: "思考中",
  start: "我先读范围的代码和它的测试。",
  plan: "计划",
  items: ["读范围的代码", "修正范围的结束端", "跑测试", "推送分支"],
  notes: { second: "还有一个测试没过", declined: "你拒绝了推送" },
  read: "阅读", search: "搜索", edit: "编辑", run: "运行", push: "推送",
  failOut: en.failOut,
  passOut: en.passOut,
  failed: "还有一个测试没过：月末是用本地时间构造，却按 UTC 比较。这里也一起修。",
  passed: "两处都修好了，测试全部通过。这是这次的改动。",
  diffMeta: "2 个文件 · +3 −2",
  approval: "这会把分支送到共享仓库。",
  allow: "允许", deny: "拒绝", allowed: "已允许", denied: "已拒绝",
  done: "已推送到 `fix/date-range`，最后一天现在会算进去了。",
  declined: "没有推送任何东西，改动还留在你的工作目录。",
  activity: { reading: "阅读中", editing: "编辑中", testing: "测试中", pushing: "推送中" },
};

const FIRST_EDIT = [
  { id: "1", tone: "del" as const, text: "- while (day < end) {" },
  { id: "2", tone: "add" as const, text: "+ while (day <= end) {" },
];
const SECOND_EDIT = [
  { id: "1", tone: "del" as const, text: "- const end = new Date(year, month + 1, 0);" },
  { id: "2", tone: "add" as const, text: "+ const end = new Date(Date.UTC(year, month + 1, 0));" },
];

const CHANGES = [
  {
    name: "src/range.ts",
    lines: [
      { number: 12, oldNumber: 12, content: "  const days: Date[] = [];" },
      { number: null, oldNumber: 13, kind: "remove" as const, content: "  while (day < end) {" },
      { number: 13, kind: "add" as const, content: "  while (day <= end) {" },
      { number: 14, oldNumber: 14, content: "    days.push(new Date(day));" },
    ],
  },
  {
    name: "src/month.ts",
    lines: [
      { number: 4, oldNumber: 4, content: "export function monthEnd(year: number, month: number) {" },
      { number: null, oldNumber: 5, kind: "remove" as const, content: "  return new Date(year, month + 1, 0);" },
      { number: 5, kind: "add" as const, content: "  // compared in UTC, so built in UTC" },
      { number: 6, kind: "add" as const, content: "  return new Date(Date.UTC(year, month + 1, 0));" },
      { number: 7, oldNumber: 6, content: "}" },
    ],
  },
];

export const coding: Scenario<typeof en> = {
  id: "coding",
  copy: { en, "zh-TW": zhTW, "zh-CN": zhCN },
  // load, think, plan, read, edit, test, explain, edit, test, result, approval, push, last words
  beats: [600, "think", 1000, 900, 900, 1300, 1400, 900, 1100, 1300, "wait", 900, 900],
  reply({ copy: c, step, state, stopped, effort, toolsLabels, status, live }) {
    const declined = state.decision === "rejected";
    const item = (from: number, until: number): AgentPlanStatus => (step > until ? "done" : step >= from && !stopped ? "active" : "pending");
    const parts: AgentReplyPart[] = [];
    if (step >= 1 && effort > 0) {
      parts.push({ id: "reasoning", type: "reasoning", content: c.think, streaming: live(1), doneLabel: live(1) ? undefined : c.thought(((effort * 1100) / 1000).toFixed(1)), labels: { title: c.thinking } });
    }
    if (step >= 2) {
      parts.push(
        { id: "start", type: "text", content: c.start, streaming: live(2) },
        {
          id: "plan", type: "plan", labels: { title: c.plan },
          items: [
            { id: "read", label: c.items[0], status: item(2, 3) },
            { id: "fix", label: c.items[1], status: item(4, 7), note: step === 6 || step === 7 ? c.notes.second : undefined },
            { id: "test", label: c.items[2], status: item(8, 8) },
            { id: "push", label: c.items[3], status: declined ? "skipped" : item(10, 11), note: declined ? c.notes.declined : undefined },
          ],
        },
      );
    }
    if (step >= 3) {
      parts.push({
        id: "explore", type: "tools", labels: toolsLabels,
        entries: [
          { kind: "tool", id: "find", verb: c.search, summary: "buildRange", icon: "search", status: status(3) },
          { kind: "tool", id: "read", verb: c.read, summary: "src/range.ts", icon: "read", status: status(3) },
        ],
      });
    }
    if (step >= 4) {
      parts.push({ id: "edit-1", type: "tools", entries: [{ kind: "tool", id: "edit", verb: c.edit, summary: "src/range.ts", icon: "write", status: status(4), files: [{ id: "range", file: "src/range.ts", additions: 1, deletions: 1, lines: FIRST_EDIT }] }] });
    }
    if (step >= 5) {
      const ran = step > 5;
      parts.push({ id: "test-1", type: "tools", entries: [{ kind: "tool", id: "test", verb: c.run, summary: "pnpm test range", icon: "terminal", status: ran ? "error" : status(5), output: ran ? c.failOut : undefined }] });
    }
    if (step >= 6) parts.push({ id: "failed", type: "text", content: c.failed, streaming: live(6) });
    if (step >= 7) {
      parts.push({
        id: "edit-2", type: "tools", labels: toolsLabels,
        entries: [
          { kind: "tool", id: "edit", verb: c.edit, summary: "src/month.ts", icon: "write", status: status(7), files: [{ id: "month", file: "src/month.ts", additions: 2, deletions: 1, lines: SECOND_EDIT }] },
          ...(step >= 8 ? [{ kind: "tool" as const, id: "test", verb: c.run, summary: "pnpm test range", icon: "terminal" as const, status: status(8), output: step > 8 ? c.passOut : undefined }] : []),
        ],
      });
    }
    if (step >= 9) {
      parts.push(
        { id: "passed", type: "text", content: c.passed, streaming: live(9) },
        { id: "diff", type: "artifact", kind: "diff", title: "fix/date-range", meta: c.diffMeta, changes: CHANGES },
      );
    }
    if (step >= 10) {
      parts.push({
        id: "push", type: "tools",
        entries: [{
          kind: "tool", id: "push", verb: c.push, summary: "origin fix/date-range", icon: "run",
          status: declined ? "cancelled" : state.decision ? status(11) : stopped ? "cancelled" : "running",
          approval: { message: c.approval, argsText: "git push origin fix/date-range", allowLabel: c.allow, denyLabel: c.deny, decision: state.decision, decidedLabel: declined ? c.denied : c.allowed },
        }],
      });
    }
    if (step >= 12) parts.push({ id: "done", type: "text", content: declined ? c.declined : c.done, streaming: live(12) });
    const activity = step < 4 ? c.activity.reading : step === 5 || step === 8 ? c.activity.testing : step === 11 ? c.activity.pushing : c.activity.editing;
    return { parts, activity: { label: activity } };
  },
};
