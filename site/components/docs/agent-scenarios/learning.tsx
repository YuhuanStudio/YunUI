import { MistakeCard, QuizCard, type AgentReplyPart, type QuizResultItem } from "yunui/ai";
import { THINK_MS, type Scenario } from "./types";

const en = {
  tab: "Learning",
  greeting: "What would you like to learn?",
  intro: "An answer with its sources, then three questions.",
  prompt: "Why are there two high tides a day? Then quiz me.",
  think: "Two bulges, so the far side of the Earth matters as much as the near side.",
  thought: (s: string) => `Thought for ${s} s`,
  thinking: "Thinking",
  search: "Search", query: "why two high tides", found: "2 pages found",
  answer: "The Moon pulls hardest on the side of the Earth facing it and least on the far side. That stretches the ocean **both ways** [1](#yunui-cite-source-0). Most coasts pass through both bulges each day, about **12 hours 25 minutes** apart [2](#yunui-cite-source-1).",
  sources: [{ name: "Tidal force", domain: "example.org" }, { name: "Tide timing", domain: "example.com" }],
  activity: "Writing",
  quiz: {
    title: "Tides",
    q1: "About how far apart are two high tides?", q1c: ["6 hours", "12 hours 25 minutes", "24 hours"], q1e: "The Moon moves along its orbit while the Earth turns, which adds about 25 minutes.",
    q2: "When do spring tides happen?", q2c: ["At new moon", "At first quarter", "At full moon"], q2a: "At new moon and at full moon", q2e: "The Sun and the Moon line up at both, so their effects add.",
    q3: "Spring tides only happen in spring.", q3e: "The name has nothing to do with the season. They come about twice a month.",
  },
  quizLabels: { questions: (n: number) => `${n} questions`, submit: "Submit", retry: "Try again", score: (r: number, t: number) => `${r} / ${t} correct`, correct: "Correct", wrong: "Incorrect", answerIs: "Answer", trueLabel: "True", falseLabel: "False", unanswered: (n: number) => `${n} unanswered`, multiHint: "Select all that apply" },
  mistakes: { lead: "Worth another look:", meta: "Missed once", given: "Your answer", answer: "Answer", noAnswer: "(no answer)", resolve: "I know this now" },
  nudge: { label: "Quiz finished", text: "You missed one about spring tides. Read that part again?", action: "Show the source", dismiss: "Dismiss", reply: "Reply" },
};

const zhTW: typeof en = {
  tab: "學習",
  greeting: "想學什麼？",
  intro: "先給附來源的回答，再出三題。",
  prompt: "為什麼一天有兩次滿潮？講完考考我。",
  think: "有兩個隆起，所以背向月球的那一面和正面一樣重要。",
  thought: (s) => `思考了 ${s} 秒`,
  thinking: "思考中",
  search: "搜尋", query: "為什麼一天兩次滿潮", found: "找到 2 個頁面",
  answer: "月球對地球近側的引力最強，對遠側最弱，海水因此往**兩邊**拉長 [1](#yunui-cite-source-0)。多數海岸每天會經過這兩個隆起，大約相隔 **12 小時 25 分** [2](#yunui-cite-source-1)。",
  sources: [{ name: "潮汐力", domain: "example.org" }, { name: "潮汐時間", domain: "example.com" }],
  activity: "撰寫中",
  quiz: {
    title: "潮汐",
    q1: "兩次滿潮大約相隔多久？", q1c: ["6 小時", "12 小時 25 分", "24 小時"], q1e: "地球自轉的同時，月球也沿軌道前進，所以多出約 25 分鐘。",
    q2: "大潮發生在什麼時候？", q2c: ["新月", "上弦月", "滿月"], q2a: "新月和滿月", q2e: "這兩個時候太陽和月球排成一線，效果相加。",
    q3: "大潮只在春天出現。", q3e: "名稱和季節無關，大約每個月出現兩次。",
  },
  quizLabels: { questions: (n) => `${n} 題`, submit: "交卷", retry: "再試一次", score: (r, t) => `答對 ${r} / ${t}`, correct: "答對", wrong: "答錯", answerIs: "答案", trueLabel: "對", falseLabel: "錯", unanswered: (n) => `還有 ${n} 題沒答`, multiHint: "可複選" },
  mistakes: { lead: "這幾題可以再看一次：", meta: "錯過 1 次", given: "你的答案", answer: "答案", noAnswer: "（未作答）", resolve: "我會了" },
  nudge: { label: "測驗完成", text: "大潮那題答錯了，要再看一次出處嗎？", action: "看出處", dismiss: "關閉", reply: "回覆" },
};

const zhCN: typeof en = {
  tab: "学习",
  greeting: "想学什么？",
  intro: "先给附来源的回答，再出三题。",
  prompt: "为什么一天有两次满潮？讲完考考我。",
  think: "有两个隆起，所以背向月球的那一面和正面一样重要。",
  thought: (s) => `思考了 ${s} 秒`,
  thinking: "思考中",
  search: "搜索", query: "为什么一天两次满潮", found: "找到 2 个页面",
  answer: "月球对地球近侧的引力最强，对远侧最弱，海水因此往**两边**拉长 [1](#yunui-cite-source-0)。多数海岸每天会经过这两个隆起，大约相隔 **12 小时 25 分** [2](#yunui-cite-source-1)。",
  sources: [{ name: "潮汐力", domain: "example.org" }, { name: "潮汐时间", domain: "example.com" }],
  activity: "撰写中",
  quiz: {
    title: "潮汐",
    q1: "两次满潮大约相隔多久？", q1c: ["6 小时", "12 小时 25 分", "24 小时"], q1e: "地球自转的同时，月球也沿轨道前进，所以多出约 25 分钟。",
    q2: "大潮发生在什么时候？", q2c: ["新月", "上弦月", "满月"], q2a: "新月和满月", q2e: "这两个时候太阳和月球排成一线，效果相加。",
    q3: "大潮只在春天出现。", q3e: "名称和季节无关，大约每个月出现两次。",
  },
  quizLabels: { questions: (n) => `${n} 题`, submit: "交卷", retry: "再试一次", score: (r, t) => `答对 ${r} / ${t}`, correct: "答对", wrong: "答错", answerIs: "答案", trueLabel: "对", falseLabel: "错", unanswered: (n) => `还有 ${n} 题没答`, multiHint: "可多选" },
  mistakes: { lead: "这几题可以再看一次：", meta: "错过 1 次", given: "你的答案", answer: "答案", noAnswer: "（未作答）", resolve: "我会了" },
  nudge: { label: "测验完成", text: "大潮那题答错了，要再看一次出处吗？", action: "看出处", dismiss: "关闭", reply: "回复" },
};

export const learning: Scenario<typeof en> = {
  id: "learning",
  copy: { en, "zh-TW": zhTW, "zh-CN": zhCN },
  // load, think, search, answer, quiz
  beats: [600, "think", 1000, 1600],
  reply({ copy: c, step, state, effort, toolsLabels, status, live, set }) {
    const parts: AgentReplyPart[] = [];
    if (step >= 1 && effort > 0) parts.push({ id: "reasoning", type: "reasoning", content: c.think, streaming: live(1), doneLabel: live(1) ? undefined : c.thought((THINK_MS[effort] / 1000).toFixed(1)), labels: { title: c.thinking } });
    if (step >= 2) parts.push({ id: "search", type: "tools", labels: toolsLabels, entries: [{ kind: "tool", id: "search", verb: c.search, summary: c.query, icon: "search", status: status(2), output: step > 2 ? c.found : undefined }] });
    if (step >= 3) parts.push({ id: "answer", type: "text", content: c.answer, streaming: live(3) });
    if (step >= 4) {
      const q = c.quiz;
      const answers = state.quiz ?? {};
      const grade = () => {
        const multi = Array.isArray(answers.q2) ? [...answers.q2].sort().join() : "";
        const results: QuizResultItem[] = [
          { id: "q1", correct: answers.q1 === 1, answer: 1, explanation: q.q1e },
          { id: "q2", correct: multi === "0,2", answer: [0, 2], explanation: q.q2e },
          { id: "q3", correct: answers.q3 === false, answer: false, explanation: q.q3e },
        ];
        set({ results });
      };
      const given: Record<string, string> = {
        q1: typeof answers.q1 === "number" ? q.q1c[answers.q1] : "",
        q2: Array.isArray(answers.q2) ? answers.q2.map((i) => q.q2c[i]).join(", ") : "",
        q3: typeof answers.q3 === "boolean" ? (answers.q3 ? c.quizLabels.trueLabel : c.quizLabels.falseLabel) : "",
      };
      const right: Record<string, [string, string]> = { q1: [q.q1, q.q1c[1]], q2: [q.q2, q.q2a], q3: [q.q3, c.quizLabels.falseLabel] };
      const missed = (state.results ?? []).filter((r) => !r.correct && !state.learned?.includes(r.id));
      parts.push({
        id: "quiz", type: "node",
        node: (
          <div className="space-y-3">
            <QuizCard
              title={q.title}
              questions={[{ id: "q1", type: "single", prompt: q.q1, choices: q.q1c }, { id: "q2", type: "multi", prompt: q.q2, choices: q.q2c }, { id: "q3", type: "truefalse", prompt: q.q3 }]}
              answers={answers}
              onAnswersChange={(quiz) => set({ quiz })}
              results={state.results}
              onSubmit={grade}
              onRetry={() => set({ quiz: {}, results: null, learned: [] })}
              labels={c.quizLabels}
            />
            {missed.length > 0 && (
              <div className="divide-y divide-hairline">
                <p className="pb-1 text-sm">{c.mistakes.lead}</p>
                {missed.map((r) => (
                  <MistakeCard key={r.id} prompt={right[r.id][0]} given={given[r.id]} answer={right[r.id][1]} explanation={r.explanation} meta={c.mistakes.meta} onResolve={() => set({ learned: [...(state.learned ?? []), r.id] })} labels={c.mistakes} />
                ))}
              </div>
            )}
          </div>
        ),
      });
    }
    return { parts, activity: { label: c.activity, phase: "responding" }, sources: step >= 3 ? c.sources.map((source, i) => ({ id: `source-${i}`, ...source })) : undefined };
  },
};
