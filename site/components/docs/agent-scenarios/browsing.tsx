import type { AgentReplyPart } from "yunui/ai";
import type { Scenario } from "./types";

const en = {
  tab: "Browsing",
  greeting: "What should I do on the web?",
  intro: "The agent works a page step by step, shows what it sees and asks when it cannot decide.",
  prompt: "Book a meeting room for Thursday afternoon.",
  start: "I'll open the room booking page.",
  open: "Open", look: "Capture", click: "Click", fill: "Type",
  page: "Room booking", thursday: "Thursday", form: "Booking form", title: "Team review",
  shot: "What the page shows",
  shotMeta: "Screenshot · two free slots",
  shotAlt: "A booking page with two free slots on Thursday",
  question: "Two rooms are free. Which one should I take?",
  large: "Large room, 14:00", largeD: "Seats 12, has a screen",
  small: "Small room, 15:30", smallD: "Seats 4",
  submit: "Book it", dismiss: "Cancel the booking", progress: (a: number, b: number) => `Question ${a} of ${b}`,
  filled: "Booking confirmed",
  filledMeta: "Screenshot · after submitting",
  done: (room: string) => `Booked: **${room}** on Thursday. It is in your calendar.`,
  dismissed: "I left the page without booking anything.",
  activity: "Browsing",
};

const zhTW: typeof en = {
  tab: "瀏覽",
  greeting: "要我在網頁上做什麼？",
  intro: "助理一步步操作頁面、讓你看到畫面，拿不定主意時會問你。",
  prompt: "幫我訂週四下午的會議室。",
  start: "我先打開會議室預約頁面。",
  open: "開啟", look: "截圖", click: "點擊", fill: "輸入",
  page: "會議室預約", thursday: "週四", form: "預約表單", title: "團隊檢討",
  shot: "頁面上看到的內容",
  shotMeta: "螢幕截圖 · 兩個空檔",
  shotAlt: "預約頁面，週四有兩個空檔",
  question: "有兩間空的，要訂哪一間？",
  large: "大會議室，14:00", largeD: "可坐 12 人，有螢幕",
  small: "小會議室，15:30", smallD: "可坐 4 人",
  submit: "預約", dismiss: "取消預約", progress: (a, b) => `第 ${a} 題，共 ${b} 題`,
  filled: "預約完成",
  filledMeta: "螢幕截圖 · 送出之後",
  done: (room) => `訂好了：週四 **${room}**，已加進你的行事曆。`,
  dismissed: "我離開了頁面，沒有預約任何東西。",
  activity: "瀏覽中",
};

const zhCN: typeof en = {
  tab: "浏览",
  greeting: "要我在网页上做什么？",
  intro: "助手一步步操作页面、让你看到画面，拿不定主意时会问你。",
  prompt: "帮我订周四下午的会议室。",
  start: "我先打开会议室预订页面。",
  open: "打开", look: "截图", click: "点击", fill: "输入",
  page: "会议室预订", thursday: "周四", form: "预订表单", title: "团队复盘",
  shot: "页面上看到的内容",
  shotMeta: "屏幕截图 · 两个空档",
  shotAlt: "预订页面，周四有两个空档",
  question: "有两间空着，要订哪一间？",
  large: "大会议室，14:00", largeD: "可坐 12 人，有屏幕",
  small: "小会议室，15:30", smallD: "可坐 4 人",
  submit: "预订", dismiss: "取消预订", progress: (a, b) => `第 ${a} 题，共 ${b} 题`,
  filled: "预订完成",
  filledMeta: "屏幕截图 · 提交之后",
  done: (room) => `订好了：周四 **${room}**，已加进你的日历。`,
  dismissed: "我离开了页面，没有预订任何东西。",
  activity: "浏览中",
};

/** A screenshot drawn as blocks: no real site or brand. */
function Shot({ label, marked }: { label: string; marked: number }) {
  return (
    <div role="img" aria-label={label} className="space-y-2 rounded-xl bg-muted p-2">
      <div className="h-2 w-1/3 rounded-sm bg-selected" />
      <div className="grid grid-cols-4 gap-1">
        {Array.from({ length: 8 }, (_, i) => <span key={i} className={i === marked || i === marked + 3 ? "h-5 rounded-sm bg-foreground" : "h-5 rounded-sm bg-background"} />)}
      </div>
    </div>
  );
}

export const browsing: Scenario<typeof en> = {
  id: "browsing",
  copy: { en, "zh-TW": zhTW, "zh-CN": zhCN },
  // load, say, open, look, question, act, confirm, last words
  beats: [600, 900, 1100, 900, "wait", 1400, 900, 900],
  reply({ copy: c, step, state, stopped, toolsLabels, status, live, set, go }) {
    const parts: AgentReplyPart[] = [];
    if (step >= 1) parts.push({ id: "start", type: "text", content: c.start, streaming: live(1) });
    if (step >= 2) {
      parts.push({
        id: "look", type: "tools", labels: toolsLabels,
        entries: [
          { kind: "tool", id: "open", verb: c.open, summary: c.page, icon: "globe", status: status(2) },
          // A step can carry its own picture, inside its row.
          ...(step >= 3 ? [{ kind: "tool" as const, id: "shot", verb: c.look, summary: c.thursday, icon: "image" as const, status: status(3), outputContent: <Shot label={c.shotAlt} marked={1} /> }] : []),
        ],
      });
    }
    if (step >= 3) parts.push({ id: "page", type: "artifact", kind: "image", title: c.shot, meta: c.shotMeta, preview: <Shot label={c.shotAlt} marked={1} /> });
    const answer = state.choice?.room?.optionIds[0];
    if (step === 4 && !stopped && !state.dismissed) {
      parts.push({
        id: "ask", type: "question",
        questions: [{ id: "room", title: c.question, type: "single", options: [{ id: "large", label: c.large, detail: c.largeD }, { id: "small", label: c.small, detail: c.smallD }] }],
        activeQuestionId: "room",
        answers: state.choice ?? {},
        onAnswersChange: (choice) => set({ choice }),
        onSubmit: () => go(),
        onDismiss: () => go({ dismissed: true }, 7),
        labels: { submit: c.submit, dismiss: c.dismiss, progress: c.progress },
      });
    }
    if (step >= 5 && !state.dismissed) {
      parts.push({
        id: "act", type: "tools", labels: toolsLabels,
        entries: [
          { kind: "tool", id: "click", verb: c.click, summary: answer === "small" ? c.small : c.large, icon: "tool", status: status(5) },
          { kind: "tool", id: "type", verb: c.fill, summary: `${c.form}: ${c.title}`, icon: "write", status: status(5) },
        ],
      });
    }
    if (step >= 6 && !state.dismissed) parts.push({ id: "after", type: "artifact", kind: "image", title: c.filled, meta: c.filledMeta, preview: <Shot label={c.filled} marked={answer === "small" ? 2 : 1} /> });
    if (step >= 7) parts.push({ id: "done", type: "text", content: state.dismissed ? c.dismissed : c.done(answer === "small" ? c.small : c.large), streaming: live(7) });
    return { parts, activity: { label: c.activity } };
  },
};
