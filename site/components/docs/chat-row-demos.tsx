"use client";

/** Live examples for the message actions, chat marker and reply notice pages. Registered in `mdx-components.tsx`. */
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Segmented } from "yunui";
import { AgentChat, type AgentChatEntry } from "yunui/ai";
import { ChatMarker, MessageActions, ReplyNotice, type MessageActionsLabels, type MessageRating, type ReplyNoticeReason } from "yunui/chat";

export type DemoLang = "en" | "zh-CN" | "zh-TW";

const WORDS = {
  en: {
    ask: "Here is our launch checklist. Go through it and tell me what is missing.\n\n1. Freeze the schema on Monday.\n2. Run the migration on a copy of production.\n3. Compare row counts for every table.\n4. Turn on read-only mode.\n5. Run the migration.\n6. Point the app at the new database.\n7. Watch error rates for an hour.\n8. Announce in the status channel.\n9. Keep the old database for a week.\n10. Delete the temporary credentials.\n11. Write up what went wrong.\n12. Thank the on-call engineer.\n13. Close the ticket.\n14. Archive the runbook.",
    answer: "Two things are missing: a way back if step 6 fails, and a named person who decides to use it. Write both down before Monday.",
    more: "I can draft both now.",
    again: "What would the way back look like?",
    reply: "Keep writes to the old database replayable for the first hour. If errors pass the limit you agreed on, point the app back and replay.",
    follow: ["Draft the rollback steps", "Who should decide?"],
    me: "Ann",
    model: "Model changed to Sonnet",
    summary: "Planning a database move on Monday. Agreed: a rollback path and one person who decides.",
    reasons: ["Not correct", "Too long", "Did not follow the request", "Unsafe"],
    retry: [{ id: "opus", label: "Opus", hint: "Slower" }, { id: "haiku", label: "Haiku", hint: "Faster" }],
    idle: "Press an action. Nothing is sent.",
    states: { "rate-limit": "Rate limit", reconnecting: "Reconnecting", offline: "Offline", unavailable: "Unavailable", refused: "Refused", stopped: "Stopped", failed: "Failed" },
    notices: {} as Partial<Record<ReplyNoticeReason, string>>,
    details: { "rate-limit": "50 messages every 5 hours.", unavailable: "Opus is not answering right now.", stopped: "The connection closed.", failed: "The provider returned an error." } as Partial<Record<ReplyNoticeReason, string>>,
    noticeLabels: {},
    actionLabels: {} as MessageActionsLabels,
    markerLabels: {},
    fold: {},
    say: (what: string) => `Host: ${what}`,
    placeholder: "Message",
  },
  "zh-CN": {
    ask: "这是我们的上线清单。请过一遍，告诉我还缺什么。\n\n1. 周一冻结数据结构。\n2. 在生产副本上跑迁移。\n3. 逐表核对行数。\n4. 打开只读模式。\n5. 执行迁移。\n6. 把应用指向新数据库。\n7. 观察一小时错误率。\n8. 在状态频道公告。\n9. 旧库保留一周。\n10. 删除临时凭证。\n11. 写复盘。\n12. 感谢值班工程师。\n13. 关闭工单。\n14. 归档手册。",
    answer: "缺两样：第 6 步失败时的退路，以及决定是否启用它的人。周一之前都写下来。",
    more: "两样我现在就可以起草。",
    again: "退路具体是什么样？",
    reply: "第一个小时内保证写入可以重放到旧库。错误率超过约定值时，把应用指回旧库再重放。",
    follow: ["写出回滚步骤", "应该由谁决定？"],
    me: "小安",
    model: "模型已换为 Sonnet",
    summary: "正在规划周一的数据库迁移。已定：需要回滚路径，以及一位决定人。",
    reasons: ["内容不对", "太长", "没按要求做", "不安全"],
    retry: [{ id: "opus", label: "Opus", hint: "较慢" }, { id: "haiku", label: "Haiku", hint: "较快" }],
    idle: "点任意操作。不会发送任何请求。",
    states: { "rate-limit": "限流", reconnecting: "重连中", offline: "离线", unavailable: "不可用", refused: "拒答", stopped: "中断", failed: "失败" },
    notices: { "rate-limit": "已达使用上限", reconnecting: "正在重新连接…", offline: "当前离线", unavailable: "该模型暂不可用", refused: "模型拒绝回答", stopped: "回复中途停止", failed: "回复失败" },
    details: { "rate-limit": "每 5 小时 50 条消息。", unavailable: "Opus 目前没有响应。", stopped: "连接已关闭。", failed: "服务商返回了错误。" },
    noticeLabels: { retry: "重试", useAnother: "换个模型", continue: "继续", wait: (time: string) => `${time} 后可重试` },
    actionLabels: { group: "消息操作", copy: "复制", copied: "已复制", copyFailed: "复制失败", copyText: "复制为纯文本", retry: "重试", retryWith: "换模型重试", branch: "从这里分支", up: "回答得好", down: "回答得不好", reasonTitle: "哪里不好？", comment: "补充说明（可选）", send: "发送", readAloud: "朗读", stopReading: "停止朗读", share: "分享", more: "更多" },
    markerLabels: { compacted: "上下文已压缩", checkpoint: "检查点", unread: "新消息", summary: "摘要", restore: "还原" },
    fold: { showMore: "展开", showLess: "收起" },
    say: (what: string) => `Host：${what}`,
    placeholder: "输入消息",
  },
  "zh-TW": {
    ask: "這是我們的上線清單。請看過一遍，告訴我還缺什麼。\n\n1. 週一凍結資料結構。\n2. 在正式環境副本上跑遷移。\n3. 逐表核對筆數。\n4. 開啟唯讀模式。\n5. 執行遷移。\n6. 把應用指向新資料庫。\n7. 觀察一小時錯誤率。\n8. 在狀態頻道公告。\n9. 舊庫保留一週。\n10. 刪除臨時憑證。\n11. 寫事後檢討。\n12. 感謝值班工程師。\n13. 關閉工單。\n14. 封存手冊。",
    answer: "缺兩樣：第 6 步失敗時的退路，以及決定是否啟用它的人。週一之前都寫下來。",
    more: "兩樣我現在就可以草擬。",
    again: "退路具體是什麼樣子？",
    reply: "第一個小時內讓寫入可以重放到舊庫。錯誤率超過約定值時，把應用指回舊庫再重放。",
    follow: ["寫出回復步驟", "應該由誰決定？"],
    me: "小安",
    model: "模型已換成 Sonnet",
    summary: "正在規劃週一的資料庫遷移。已定：需要退回路徑，以及一位決定人。",
    reasons: ["內容不對", "太長", "沒照要求做", "不安全"],
    retry: [{ id: "opus", label: "Opus", hint: "較慢" }, { id: "haiku", label: "Haiku", hint: "較快" }],
    idle: "按任一操作。不會送出任何請求。",
    states: { "rate-limit": "限流", reconnecting: "重新連線", offline: "離線", unavailable: "無法使用", refused: "拒答", stopped: "中斷", failed: "失敗" },
    notices: { "rate-limit": "已達使用上限", reconnecting: "正在重新連線…", offline: "目前離線", unavailable: "這個模型暫時無法使用", refused: "模型拒絕回答", stopped: "回覆中途停止", failed: "回覆失敗" },
    details: { "rate-limit": "每 5 小時 50 則訊息。", unavailable: "Opus 目前沒有回應。", stopped: "連線已關閉。", failed: "服務商回傳錯誤。" },
    noticeLabels: { retry: "重試", useAnother: "換個模型", continue: "繼續", wait: (time: string) => `${time} 後可重試` },
    actionLabels: { group: "訊息操作", copy: "複製", copied: "已複製", copyFailed: "複製失敗", copyText: "複製為純文字", retry: "重試", retryWith: "換模型重試", branch: "從這裡分支", up: "回答得好", down: "回答得不好", reasonTitle: "哪裡不好？", comment: "補充說明（選填）", send: "送出", readAloud: "朗讀", stopReading: "停止朗讀", share: "分享", more: "更多" },
    markerLabels: { compacted: "脈絡已壓縮", checkpoint: "檢查點", unread: "新訊息", summary: "摘要", restore: "還原" },
    fold: { showMore: "展開", showLess: "收合" },
    say: (what: string) => `Host：${what}`,
    placeholder: "輸入訊息",
  },
};

export function ChatRowsDemo({ lang = "en" }: { lang?: DemoLang }) {
  const w = WORDS[lang];
  const [event, setEvent] = useState(w.idle);
  const [draft, setDraft] = useState("");
  const [mode, setMode] = useState<"write" | "read">("write");
  const [speaking, setSpeaking] = useState(false);
  const [rating, setRating] = useState<MessageRating | null>(null);
  const [day] = useState(() => new Date(Date.now() - 86_400_000));
  const say = (what: string) => setEvent(w.say(what));
  const reading = mode === "read";
  const bar = (text: string) => ({
    copy: { markdown: text, text },
    onRetry: reading ? undefined : (model?: string) => say(`retry ${model ?? ""}`),
    retryModels: w.retry,
    onBranch: reading ? undefined : () => say("branch"),
    onShare: () => say("share"),
    labels: w.actionLabels,
  });
  const at = (hour: number, minute: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute);
  const messages: AgentChatEntry[] = [
    { id: "day", role: "marker", kind: "date", date: day },
    { id: "u1", role: "user", content: w.ask, name: w.me, timestamp: at(14, 5), actionBar: { copy: w.ask, labels: w.actionLabels } },
    { id: "a1", role: "assistant", content: w.answer, name: "Assistant", timestamp: at(14, 5), actionBar: bar(w.answer) },
    { id: "a1b", role: "assistant", content: w.more, name: "Assistant", actionBar: bar(w.more) },
    { id: "model", role: "marker", kind: "model", label: w.model },
    { id: "cut", role: "marker", kind: "compacted", summary: w.summary, labels: w.markerLabels },
    { id: "point", role: "marker", kind: "checkpoint", onRestore: reading ? undefined : () => say("restore"), labels: w.markerLabels },
    { id: "new", role: "marker", kind: "unread", labels: w.markerLabels },
    { id: "u2", role: "user", content: w.again, timestamp: at(14, 9) },
    {
      id: "a2", role: "assistant", content: w.reply, name: "Assistant", timestamp: at(14, 9),
      actionBar: {
        ...bar(w.reply),
        rating,
        onRate: (next, detail) => { setRating(next); say(`rate ${next ?? "none"} ${detail?.reason ?? ""} ${detail?.comment ?? ""}`); },
        reasons: w.reasons,
        speaking,
        onReadAloud: () => { setSpeaking(!speaking); say(speaking ? "stop reading" : "read aloud"); },
        more: [{ id: "delete", label: lang === "en" ? "Delete" : lang === "zh-CN" ? "删除" : "刪除", danger: true, icon: <Trash2 aria-hidden />, onSelect: () => say("delete") }],
      },
      followUps: reading ? undefined : w.follow,
      onFollowUp: (text) => say(text),
    },
  ];
  return (
    <div className="w-full space-y-3">
      <Segmented
        aria-label="mode"
        value={mode}
        onChange={(next) => setMode(next as "write" | "read")}
        options={lang === "en" ? [{ value: "write", label: "Live" }, { value: "read", label: "Shared, read only" }] : lang === "zh-CN" ? [{ value: "write", label: "进行中" }, { value: "read", label: "分享页（只读）" }] : [{ value: "write", label: "進行中" }, { value: "read", label: "分享頁（唯讀）" }]}
      />
      <div className="flex h-[560px] flex-col overflow-hidden rounded-2xl border border-border bg-background">
        <AgentChat
          locale={lang}
          groupSpeakers
          messages={messages}
          foldLabels={w.fold}
          composer={reading ? undefined : { value: draft, onChange: setDraft, onSend: () => { say(draft); setDraft(""); }, placeholder: w.placeholder }}
        />
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">{event}</p>
    </div>
  );
}

export function ReplyNoticeDemo({ lang = "en" }: { lang?: DemoLang }) {
  const w = WORDS[lang];
  const [reason, setReason] = useState<ReplyNoticeReason>("rate-limit");
  const [retryAt, setRetryAt] = useState(() => Date.now() + 90_000);
  const [event, setEvent] = useState(w.idle);
  const say = (what: string) => setEvent(w.say(what));
  const props = {
    reason,
    title: (w.notices as Partial<Record<ReplyNoticeReason, string>>)[reason],
    detail: (w.details as Partial<Record<ReplyNoticeReason, string>>)[reason],
    labels: w.noticeLabels,
    retryAt: reason === "rate-limit" ? retryAt : undefined,
    onRetry: ["rate-limit", "offline", "failed"].includes(reason) ? () => say("retry") : undefined,
    onUseAnother: ["rate-limit", "unavailable", "refused"].includes(reason) ? () => say("use another") : undefined,
    onContinue: reason === "stopped" ? () => say("continue") : undefined,
  };
  return (
    <div className="w-full max-w-xl space-y-4">
      <div className="max-w-full overflow-x-auto">
        <Segmented
          aria-label="reason"
          value={reason}
          onChange={(next) => { setReason(next as ReplyNoticeReason); setRetryAt(Date.now() + 90_000); }}
          options={Object.entries(w.states).map(([value, label]) => ({ value, label }))}
        />
      </div>
      <ReplyNotice {...props} />
      <ReplyNotice {...props} placement="dock" />
      <p className="text-xs text-muted-foreground" aria-live="polite">{event}</p>
    </div>
  );
}

export function MessageActionsDemo({ lang = "en" }: { lang?: DemoLang }) {
  const w = WORDS[lang];
  const [event, setEvent] = useState(w.idle);
  const say = (what: string) => setEvent(w.say(what));
  return (
    <div className="w-full max-w-md space-y-3">
      <p className="text-sm leading-7">{w.answer}</p>
      <MessageActions
        copy={w.answer}
        onRetry={(model) => say(`retry ${model ?? ""}`)}
        retryModels={w.retry}
        onBranch={() => say("branch")}
        onRate={(next, detail) => say(`rate ${next ?? "none"} ${detail?.reason ?? ""}`)}
        reasons={w.reasons}
        onReadAloud={() => say("read aloud")}
        onShare={() => say("share")}
        labels={w.actionLabels}
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">{event}</p>
    </div>
  );
}

export function ChatMarkerDemo({ lang = "en" }: { lang?: DemoLang }) {
  const w = WORDS[lang];
  const [day] = useState(() => new Date(Date.now() - 86_400_000));
  return (
    <div className="w-full max-w-xl">
      <ChatMarker kind="date" date={day} locale={lang} />
      <ChatMarker kind="model" label={w.model} />
      <ChatMarker kind="compacted" summary={w.summary} labels={w.markerLabels} />
      <ChatMarker kind="checkpoint" onRestore={() => {}} labels={w.markerLabels} />
      <ChatMarker kind="unread" labels={w.markerLabels} />
    </div>
  );
}
