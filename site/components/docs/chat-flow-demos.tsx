"use client";

/** Live examples for the flow around the messages: turn anchor, queue, long paste, quoting and the history list. */
import { useEffect, useRef, useState } from "react";
import { History, SquarePen } from "lucide-react";
import { Button, Popover, PopoverAnchor, PopoverContent, Sheet } from "yunui";
import { AgentChat, type AgentChatMessage } from "yunui/ai";
import { ConversationList, type Conversation } from "yunui/conversations";

const LINE = "The harbour survey covers the breakwater, the two slipways and the dredged channel, and each is checked against last year's soundings.";
const paragraphs = (count: number) => Array.from({ length: count }, (_, i) => `${i + 1}. ${LINE}`).join("\n\n");
const turns = (from: number, count: number): AgentChatMessage[] =>
  Array.from({ length: count }, (_, i) => from + i).flatMap((n) => [
    { id: `q${n}`, role: "user" as const, content: `Question ${n}: what should we check next?` },
    { id: `a${n}`, role: "assistant" as const, name: "Assistant", content: paragraphs(1 + (Math.abs(n) % 3)) },
  ]);

/** The demo plays the host: it holds the messages, the queue and the files, and writes the replies. */
export function ChatFlowDemo() {
  const [messages, setMessages] = useState(() => turns(1, 4));
  const [value, setValue] = useState("");
  const [queue, setQueue] = useState<{ id: string; text: string }[]>([]);
  const [pastes, setPastes] = useState<{ id: string; name: string; meta: string; text: string }[]>([]);
  const [quote, setQuote] = useState<{ text: string; messageId?: string }>();
  const [older, setOlder] = useState(false);
  const [model, setModel] = useState("swift");
  const [models, setModels] = useState(false);
  const modelButton = useRef<HTMLButtonElement>(null);
  const first = useRef(1);
  const next = useRef(0);
  const [reply, setReply] = useState<{ id: string; left: number }>();

  const send = (text: string, about?: { text: string; messageId?: string }) => {
    const n = ++next.current;
    setMessages((all) => [...all, { id: `u${n}`, role: "user", content: text, quote: about }, { id: `r${n}`, role: "assistant", name: "Assistant", content: "", streaming: true }]);
    setReply({ id: `r${n}`, left: 14 });
  };
  const finish = () => {
    setMessages((all) => all.map((m) => (m.streaming ? { ...m, streaming: false } : m)));
    setReply(undefined);
  };
  useEffect(() => {
    if (!reply) return;
    const timer = setTimeout(() => {
      if (reply.left === 0) {
        finish();
        const [head, ...rest] = queue;
        if (head) { setQueue(rest); send(head.text); }
        return;
      }
      setMessages((all) => all.map((m) => (m.id === reply.id ? { ...m, content: `${m.content}${LINE} ` + (reply.left % 3 === 0 ? "\n\n" : "") } : m)));
      setReply({ ...reply, left: reply.left - 1 });
    }, 350);
    return () => clearTimeout(timer);
  }, [reply, queue]);

  return (
    <div data-demo="chat-flow" className="relative flex h-[36rem] w-full flex-col overflow-hidden">
      <AgentChat
        messages={messages}
        list={{
          turnAnchor: "top",
          turnNavigation: true,
          loadingOlder: older,
          onReachTop: () => {
            if (older || first.current <= -15) return;
            setOlder(true);
            setTimeout(() => {
              first.current -= 4;
              const from = first.current;
              setMessages((all) => [...turns(from, 4), ...all]);
              setOlder(false);
            }, 600);
          },
          onQuote: setQuote,
        }}
        composer={{
          value,
          onChange: setValue,
          placeholder: "Ask about the survey, or paste a long report",
          minRows: 1,
          loading: Boolean(reply),
          sendWhileLoading: true,
          onStop: finish,
          onSend: () => {
            const text = [value, ...pastes.map((p) => `(${p.name}, ${p.meta})`)].filter(Boolean).join("\n");
            if (reply) setQueue((all) => [...all, { id: `w${++next.current}`, text }]);
            else send(text, quote);
            setValue("");
            setQuote(undefined);
            setPastes([]);
          },
          queue: {
            items: queue,
            onEdit: (id, text) => setQueue((all) => all.map((x) => (x.id === id ? { ...x, text } : x))),
            onRemove: (id) => setQueue((all) => all.filter((x) => x.id !== id)),
            onSendNow: (id) => {
              const item = queue.find((x) => x.id === id);
              if (!item) return;
              setQueue((all) => all.filter((x) => x.id !== id));
              finish();
              send(item.text);
            },
            onReorder: (ids) => setQueue((all) => ids.map((id) => all.find((x) => x.id === id)!)),
          },
          longPaste: {
            over: 600,
            items: pastes,
            onPaste: (text) => setPastes((all) => [...all, { id: `p${++next.current}`, name: "Pasted text", meta: `${text.length.toLocaleString("en-US")} characters`, text }]),
            onRemove: (id) => setPastes((all) => all.filter((x) => x.id !== id)),
          },
          quote: quote && { text: quote.text, onRemove: () => setQuote(undefined) },
          modelItems: [{ id: "swift", label: "Swift" }, { id: "deep", label: "Deep" }],
          selectedModelId: model,
          onModelChange: setModel,
          modelAnchorRef: modelButton,
          modelFooter: <button type="button" className="dropdown-item w-full" onClick={() => setModels(true)}>All models…</button>,
        }}
      />
      <Popover open={models} onOpenChange={setModels}>
        <PopoverAnchor virtualRef={modelButton as React.RefObject<HTMLButtonElement>} />
        <PopoverContent side="top" align="end" aria-label="All models" className="w-56 text-ui">The host&apos;s own panel, standing on the model button.</PopoverContent>
      </Popover>
    </div>
  );
}

const NOW = new Date("2026-03-20T12:00:00Z");
const day = (ago: number) => new Date(NOW.getTime() - ago * 86_400_000).toISOString();
const TOPICS = ["Harbour survey", "Invoice wording", "Sleep and study", "Parser rewrite", "Trip to Tainan", "Lab report", "Release notes"];
const HISTORY: Conversation[] = [
  { id: "c0", title: "Breakwater inspection plan", updatedAt: day(0), pinned: true },
  { id: "c1", title: "Weekly summary", updatedAt: day(3), pinned: true },
  { id: "c2", title: "Dredging quote comparison", updatedAt: day(0), running: true },
  { id: "c3", title: "Reply to the council", updatedAt: day(0), unread: true, text: "The tide tables say the low water falls at six, so the slipway work starts early." },
  ...Array.from({ length: 60 }, (_, i): Conversation => ({ id: `h${i}`, title: `${TOPICS[i % TOPICS.length]} ${i + 1}`, updatedAt: day(1 + i * 1.7), text: LINE })),
  { id: "old", title: "Old budget draft", updatedAt: day(200), archived: true },
];

function useHistory() {
  const [items, setItems] = useState(HISTORY);
  const [active, setActive] = useState("c2");
  const gone = useRef(new Map<string, Conversation>());
  const patch = (id: string, change: Partial<Conversation>) => setItems((all) => all.map((c) => (c.id === id ? { ...c, ...change } : c)));
  return {
    items,
    activeId: active,
    now: NOW,
    searchable: true,
    onSelect: (id: string) => { setActive(id); patch(id, { unread: false }); },
    onRename: (id: string, title: string) => patch(id, { title }),
    onPin: (id: string, pinned: boolean) => patch(id, { pinned }),
    onArchive: (id: string, archived: boolean) => patch(id, { archived }),
    onDelete: (id: string) => { const item = items.find((c) => c.id === id); if (item) gone.current.set(id, item); setItems((all) => all.filter((c) => c.id !== id)); },
    onRestore: (id: string) => { const item = gone.current.get(id); if (item) setItems((all) => [...all, item]); },
    // what was said is the host's: here, two lines made from the title
    exportConversation: (id: string) => ({ messages: [{ role: "user", content: items.find((c) => c.id === id)?.title ?? "" }, { role: "assistant", content: "Here is what I found." }] }),
  };
}

export function ConversationListDemo() {
  const history = useHistory();
  const [open, setOpen] = useState(false);
  const header = <Button size="sm" variant="secondary" className="w-full shrink-0"><SquarePen aria-hidden size={14} />New chat</Button>;
  return (
    <div data-demo="conversation-list" className="flex w-full flex-col items-center gap-3">
      <div className="hidden h-[30rem] w-72 rounded-2xl border border-border bg-card p-2 sm:block">
        <ConversationList {...history} header={header} />
      </div>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}><History aria-hidden size={14} />Open in a sheet</Button>
      <Sheet open={open} onClose={() => setOpen(false)} title="History">
        <div className="h-[70dvh]"><ConversationList {...history} onSelect={(id) => { history.onSelect(id); setOpen(false); }} /></div>
      </Sheet>
    </div>
  );
}
