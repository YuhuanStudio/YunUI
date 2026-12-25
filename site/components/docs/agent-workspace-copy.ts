import type { Locale } from "@/i18n/config";

/** The words of the workspace around the scripted runs; each scenario keeps its own in `agent-scenarios/`. */
const en = {
  assistant: "Assistant",
  title: "Agent",
  subtitle: "Scripted demo · no request is sent",
  scenarios: "Scenario",
  views: { label: "Workspace view", chat: "Chat", memory: "Memory", usage: "Usage" },
  newChat: "New chat",
  placeholder: "Message, or type / for commands",
  fallback: "This demo only plays scripted runs. Type `/` to see them.",
  send: "Send", stop: "Stop", commandsLabel: "Commands", model: "Select a model", prompt: "Message",
  noCommands: "No matching commands", jump: "Jump to latest", suggestions: "Suggestions",
  models: { quick: "Quick", balanced: "Balanced", deep: "Deep", quickD: "Short answers, lowest cost", balancedD: "The everyday choice", deepD: "Longer reasoning" },
  effort: "Effort", efforts: ["Off", "Low", "Medium", "High"],
  connecting: "Connecting", stopped: "Stopped", waiting: "Waiting for you", stoppedText: "Stopped before the run was finished.",
  toolSummary: (n: number) => `${n} ${n === 1 ? "tool call" : "tool calls"}`,
  copy: "Copy the reply", copied: "Copied", retry: "Run again",
  sourcesSummary: (n: number) => `${n} sources`,
  close: "Close",
  memory: { intro: "What the assistant keeps between chats. You can remove any of it.", prefs: "Preferences", goals: "Goals", items: [["prefs", "Prefers short answers with one example", "Said on Monday"], ["prefs", "Reads metric units", "Said last week"], ["goals", "Ship the new booking flow", "Until 12 June"]] as [string, string, string][], forget: "Forget", forgotten: "Memory removed", undo: "Undo", empty: "Nothing remembered yet." },
  usage: { intro: "This week, by model.", calls: (n: number) => `${n} calls`, tokens: (n: string) => `${n} tokens`, details: ["Answers", "Agent runs", "Titles"], limits: "Daily limits", people: [["Ada", "18 messages today"], ["Lin", "3 messages today"]] as [string, string][], limit: (name: string) => `Messages a day for ${name}`, pause: "Pause", pauseName: (name: string) => `Pause ${name}` },
};
export type AgentWorkspaceCopy = typeof en;

const zhTW: AgentWorkspaceCopy = {
  assistant: "助理",
  title: "代理",
  subtitle: "腳本示範，不會送出任何請求",
  scenarios: "情境",
  views: { label: "工作區檢視", chat: "對話", memory: "記憶", usage: "用量" },
  newChat: "新對話",
  placeholder: "輸入訊息，或打 / 看指令",
  fallback: "這個示範只會播放腳本。輸入 `/` 查看。",
  send: "送出", stop: "停止", commandsLabel: "指令", model: "選擇模型", prompt: "訊息",
  noCommands: "沒有符合的指令", jump: "跳到最新", suggestions: "建議問題",
  models: { quick: "快速", balanced: "均衡", deep: "深入", quickD: "回答短，成本最低", balancedD: "日常使用", deepD: "推理較久" },
  effort: "思考強度", efforts: ["關閉", "低", "中", "高"],
  connecting: "連線中", stopped: "已停止", waiting: "等你回覆", stoppedText: "還沒執行完就停止了。",
  toolSummary: (n) => `${n} 次工具呼叫`,
  copy: "複製回覆", copied: "已複製", retry: "重新執行",
  sourcesSummary: (n) => `${n} 個來源`,
  close: "關閉",
  memory: { intro: "助理在不同對話之間記得的事，每一項都可以移除。", prefs: "偏好", goals: "目標", items: [["prefs", "喜歡簡短的回答，附一個例子", "星期一提到"], ["prefs", "使用公制單位", "上週提到"], ["goals", "推出新的預約流程", "到 6 月 12 日"]], forget: "忘記", forgotten: "已移除這項記憶", undo: "復原", empty: "還沒有記住任何事。" },
  usage: { intro: "本週各模型的用量。", calls: (n) => `${n} 次`, tokens: (n) => `${n} tokens`, details: ["回答", "代理任務", "標題"], limits: "每日上限", people: [["Ada", "今天 18 則訊息"], ["Lin", "今天 3 則訊息"]], limit: (name) => `${name} 每天的訊息數`, pause: "暫停", pauseName: (name) => `暫停 ${name}` },
};

const zhCN: AgentWorkspaceCopy = {
  assistant: "助手",
  title: "代理",
  subtitle: "脚本演示，不会发送任何请求",
  scenarios: "场景",
  views: { label: "工作区视图", chat: "对话", memory: "记忆", usage: "用量" },
  newChat: "新对话",
  placeholder: "输入消息，或打 / 看命令",
  fallback: "这个演示只会播放脚本。输入 `/` 查看。",
  send: "发送", stop: "停止", commandsLabel: "命令", model: "选择模型", prompt: "消息",
  noCommands: "没有匹配的命令", jump: "跳到最新", suggestions: "建议问题",
  models: { quick: "快速", balanced: "均衡", deep: "深入", quickD: "回答短，成本最低", balancedD: "日常使用", deepD: "推理较久" },
  effort: "思考强度", efforts: ["关闭", "低", "中", "高"],
  connecting: "连接中", stopped: "已停止", waiting: "等你回复", stoppedText: "还没执行完就停止了。",
  toolSummary: (n) => `${n} 次工具调用`,
  copy: "复制回复", copied: "已复制", retry: "重新运行",
  sourcesSummary: (n) => `${n} 个来源`,
  close: "关闭",
  memory: { intro: "助手在不同对话之间记得的事，每一项都可以移除。", prefs: "偏好", goals: "目标", items: [["prefs", "喜欢简短的回答，附一个例子", "星期一提到"], ["prefs", "使用公制单位", "上周提到"], ["goals", "上线新的预订流程", "到 6 月 12 日"]], forget: "忘记", forgotten: "已移除这项记忆", undo: "撤销", empty: "还没有记住任何事。" },
  usage: { intro: "本周各模型的用量。", calls: (n) => `${n} 次`, tokens: (n) => `${n} tokens`, details: ["回答", "代理任务", "标题"], limits: "每日上限", people: [["Ada", "今天 18 条消息"], ["Lin", "今天 3 条消息"]], limit: (name) => `${name} 每天的消息数`, pause: "暂停", pauseName: (name) => `暂停 ${name}` },
};

export const AGENT_WORKSPACE_COPY: Record<Locale, AgentWorkspaceCopy> = { en, "zh-CN": zhCN, "zh-TW": zhTW };
