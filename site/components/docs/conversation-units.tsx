"use client";

import { useState } from "react";
import { Button } from "yunui";
import { StreamingText, ContextCards, ChatSources, SourceFavicon, type StreamingTextProps } from "yunui/chat";
import { SelectionActions, DiffTable, JsonView, AgentReply, AgentCompare, AgentChat, type SelectionActionsState, type DiffTableState, type AgentChatMessage } from "yunui/ai";
import { TokenConfidence, ShortcutSheet } from "yunui/patterns";
import { CodeBlock } from "yunui/content";

const sources = [{ id: "guide", name: "Release guide", domain: "YunUI docs", href: "/docs/chat" }, { id: "api", name: "Public API", domain: "YunUI docs", href: "/docs/ai/agent-timeline" }];
const content = [{ id: "body", text: "The conversation components now use the public YunUI API. " }, { id: "citation", text: "", sourceId: "guide" }, { id: "end", text: " Review the proposed changes before applying them." }];
const chunks = [{ id: "guide", title: "Conversation integration", body: "The host supplies messages, retrieval context and execution state. YunUI provides the reusable interaction surfaces.", source: "Release guide.md", badge: "MD", href: "/docs/chat" }];
const rows = [{ id: "replace", primary: "Replace duplicate controls", category: "Chat", secondary: "Conversation view", change: "remove" as const }, { id: "reuse", primary: "Use public components", category: "Library", secondary: "Public imports", change: "add" as const }];

export function StreamingTextDemo() {
  const [state, setState] = useState<NonNullable<StreamingTextProps["state"]>>("complete");
  const [event, setEvent] = useState("No request sent.");
  return <div className="w-full space-y-3" data-testid="streaming-text-demo"><StreamingText content={content} sources={sources} state={state} visibleCount={state === "streaming" ? 1 : undefined} followUps={["Show the integration guide", "Review the API changes"]} onAction={action => setEvent(`Host action requested: ${action}`)} onFollowUp={text => setEvent(`Host follow-up requested: ${text}`)} /><label className="flex items-center gap-2 text-xs">Host answer state<select aria-label="Host answer state" value={state} onChange={e => setState(e.target.value as typeof state)} className="rounded-md border border-border bg-background p-1">{["complete", "streaming", "empty", "error", "cancelled"].map(value => <option key={value}>{value}</option>)}</select></label><p role="status" className="text-xs text-muted-foreground">{event}</p></div>;
}

export function ContextCardsDemo() {
  const [selected, setSelected] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [event, setEvent] = useState("Context is supplied by the host.");
  return <div className="w-full space-y-3" data-testid="context-cards-demo"><ContextCards chunks={empty ? [] : chunks.map(chunk => ({ ...chunk, selected }))} onSelectionChange={(_, next) => setSelected(next)} onSourceOpen={chunk => setEvent(`Host opened ${chunk.source}`)} /><Button variant="ghost" size="sm" onClick={() => setEmpty(value => !value)}>{empty ? "Restore context" : "Show empty context"}</Button><p role="status" className="text-xs text-muted-foreground">{event}</p></div>;
}

export function SelectionActionsDemo() {
  const [state, setState] = useState<SelectionActionsState>("idle");
  const [emptyResult, setEmptyResult] = useState(false);
  const [event, setEvent] = useState("The original passage remains until the host accepts a result.");
  return <div className="w-full space-y-3" data-testid="selection-actions-demo"><SelectionActions lead="Integration note: " selectedText="Use the library controls directly rather than rebuilding each control." resultText={emptyResult ? "" : "Import and compose YunUI's public components."} state={state} onAction={(action, instruction) => setEvent(`Host request: ${action}${instruction ? ` — ${instruction}` : ""}`)} onAccept={result => setEvent(`Host accepted: ${result}`)} onDismiss={() => { setState("idle"); setEvent("Host dismissed the edit; original text retained."); }} /><label className="flex items-center gap-2 text-xs">Host edit state<select aria-label="Host edit state" value={state} onChange={e => { setEmptyResult(false); setState(e.target.value as SelectionActionsState); }} className="rounded-md border border-border bg-background p-1">{["idle", "busy", "result", "error", "cancelled"].map(value => <option key={value}>{value}</option>)}</select></label><Button variant="ghost" size="sm" onClick={() => { setEmptyResult(true); setState("result"); }}>Preview deletion</Button><p role="status" className="text-xs text-muted-foreground">{event}</p></div>;
}

export function DiffTableDemo() {
  const [selected, setSelected] = useState<readonly string[]>(["replace", "reuse"]);
  const [state, setState] = useState<DiffTableState>("idle");
  const [event, setEvent] = useState("No changes have been applied.");
  return <div className="w-full space-y-3" data-testid="diff-table-demo"><DiffTable rows={rows} selectedIds={selected} onSelectionChange={setSelected} state={state} onApply={ids => setEvent(`Host apply requested: ${ids.join(", ")}; waiting for a real result.`)} onReject={ids => setEvent(`Host rejection requested: ${ids.join(", ")}`)} /><label className="flex items-center gap-2 text-xs">Host apply state<select aria-label="Host apply state" value={state} onChange={e => setState(e.target.value as DiffTableState)} className="rounded-md border border-border bg-background p-1">{["idle", "busy", "applied", "error", "cancelled", "disabled"].map(value => <option key={value}>{value}</option>)}</select></label><p role="status" className="text-xs text-muted-foreground">{event}</p></div>;
}

/** Real public units inside the answer; diagnostics stay outside the message. */
export function ConversationUnitsDemo({ onHostEvent }: { onHostEvent?: (message: string) => void }) {
  const [included, setIncluded] = useState(false);
  const [selected, setSelected] = useState<readonly string[]>(["replace", "reuse"]);
  const [editState, setEditState] = useState<SelectionActionsState>("idle");
  const [applyState, setApplyState] = useState<DiffTableState>("idle");

  return (
    <div className="space-y-5" data-testid="conversation-units-demo">
      <StreamingText
        content={content}
        sources={sources}
        followUps={["Show the integration guide", "Review the API changes"]}
        onAction={action => onHostEvent?.(`Host answer action requested: ${action}.`)}
        onFollowUp={text => onHostEvent?.(`Host follow-up requested: ${text}.`)}
      />
      <ContextCards
        chunks={chunks.map(chunk => ({ ...chunk, selected: included }))}
        onSelectionChange={(_, next) => setIncluded(next)}
        onSourceOpen={chunk => onHostEvent?.(`Host source-open request: ${chunk.source}.`)}
      />
      <SelectionActions
        lead="Integration note: "
        selectedText="Use the library controls directly rather than rebuilding each control."
        state={editState}
        onAction={(action, instruction) => {
          setEditState("busy");
          onHostEvent?.(`Host edit requested: ${action}${instruction ? ` — ${instruction}` : ""}. No generated result was supplied.`);
        }}
        onDismiss={() => setEditState("idle")}
      />
      <DiffTable
        rows={rows}
        selectedIds={selected}
        onSelectionChange={setSelected}
        state={applyState}
        onApply={ids => {
          setApplyState("busy");
          onHostEvent?.(`Host apply requested: ${ids.join(", ")}. No changes have been persisted.`);
        }}
        onReject={ids => {
          setApplyState("cancelled");
          onHostEvent?.(`Host rejected proposed changes: ${ids.join(", ")}.`);
        }}
      />
    </div>
  );
}

const sourceList = [
  { id: "guide", name: "Release guide", domain: "docs.example", href: "/docs/chat" },
  { id: "api", name: "Public API reference", domain: "api.example", href: "/docs/ai/agent-timeline" },
  { id: "notes", name: "Implementation notes", domain: "notes.example", href: "/docs/chat/streaming-text" },
];

/** ChatSources beside StreamingText, its nearest sibling: the same disclosure for token answers and for Markdown answers. */
export function ChatSourcesDemo() {
  const [event, setEvent] = useState("The host owns the answer actions.");
  return (
    <div className="w-full space-y-6" data-testid="chat-sources-demo">
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">StreamingText (token answer, sources built in)</p>
        <StreamingText content={[{ id: "a", text: "The route renders in every locale." }]} sources={sourceList} onAction={(action) => setEvent(`Host action requested: ${action}`)} />
      </div>
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">ChatSources (any answer body, host actions on the same row)</p>
        <p className="text-[13px] leading-relaxed">The route renders in every locale.</p>
        <ChatSources
          sources={sourceList}
          leading={<>
            <Button variant="ghost" size="sm" onClick={() => setEvent("Host action requested: copy")}>Copy</Button>
            <Button variant="ghost" size="sm" onClick={() => setEvent("Host action requested: retry")}>Retry</Button>
          </>}
        />
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <SourceFavicon /> <span>SourceFavicon without an icon URL: a neutral globe tile</span>
      </div>
      <p role="status" className="text-xs text-muted-foreground">{event}</p>
    </div>
  );
}

const jsonSample = '{"city":"Taipei","forecast":[{"day":"Mon","high":28,"rain":false},{"day":"Tue","high":24,"rain":true}],"source":null}';
const confLabels = { title: "Token confidence", summary: "5 tokens · mean 88%", legend: { high: "High", medium: "Medium", low: "Low", veryLow: "Very low" }, describe: (t: { token: string; logprob: number }) => `${t.token.trim()} ${Math.round(Math.exp(t.logprob) * 100)}%`, note: "Shows how sure the model was, not whether the answer is right." };
const confTokens = [{ token: "It", logprob: -0.02 }, { token: " is", logprob: -0.1 }, { token: " sunny", logprob: -0.9, alternatives: [{ token: " cloudy", logprob: -1.2 }] }, { token: " today", logprob: -0.05 }, { token: ".", logprob: -0.01 }];

/** JsonView beside CodeBlock, AgentReply's confidence view beside TokenConfidence, and AgentCompare. */
export function AgentReplyExtrasDemo() {
  return (
    <div className="w-full space-y-8" data-testid="agent-reply-extras-demo">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-1"><p className="text-xs text-muted-foreground">CodeBlock (json)</p><CodeBlock language="json">{JSON.stringify(JSON.parse(jsonSample), null, 2)}</CodeBlock></div>
        <div className="min-w-0 space-y-1"><p className="text-xs text-muted-foreground">JsonView (structured answer)</p><JsonView value={jsonSample} /></div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-1"><p className="text-xs text-muted-foreground">TokenConfidence (pattern)</p><TokenConfidence tokens={confTokens} labels={confLabels} /></div>
        <div className="min-w-0 space-y-1"><p className="text-xs text-muted-foreground">AgentReply with confidence</p><AgentReply content="It is sunny today." confidence={{ tokens: confTokens, labels: confLabels }} /></div>
      </div>
      <AgentCompare
        columns={[
          { id: "a", tag: "A", title: "Model A", meta: <span className="text-xs tabular-nums text-muted-foreground">T=0.7</span>, reply: { content: "The route renders in every locale.", reasoning: { content: "Check each locale in turn.", doneLabel: "Thought for 2 s" } } },
          { id: "b", tag: "B", title: "Model B", meta: <span className="text-xs tabular-nums text-muted-foreground">T=0.7</span>, reply: { content: "All three locales render." } },
          { id: "c", tag: "C", title: "Model C", placeholder: "Queued" },
        ]}
      />
    </div>
  );
}

type Turn = { id: string; prompts: { text: string; replies: string[]; reply: number }[]; prompt: number };

const edits = ["Summarise the release notes.", "Summarise the release notes in one line."];
const answers = (text: string) => [`Here is a summary for “${text}”.`, `A second take on “${text}”, regenerated.`];

/** Edit and resend, reply versions, pasted and dropped files: the host keeps the versions, the components draw them. */
export function MessageEditDemo() {
  const [turn, setTurn] = useState<Turn>({ id: "t", prompt: 0, prompts: [{ text: edits[0], replies: answers(edits[0]).slice(0, 1), reply: 0 }] });
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [event, setEvent] = useState("Edit the prompt, regenerate, or drop a file on the composer. Nothing is sent.");
  const current = turn.prompts[turn.prompt];
  const messages: AgentChatMessage[] = [
    {
      id: "u",
      role: "user",
      content: current.text,
      edit: { onSubmit: (text) => { setTurn((t) => ({ ...t, prompt: t.prompts.length, prompts: [...t.prompts, { text, replies: answers(text).slice(0, 1), reply: 0 }] })); setEvent("Host resent the edited prompt as version " + (turn.prompts.length + 1) + "."); } },
      versions: { index: turn.prompt, count: turn.prompts.length, onChange: (i) => setTurn((t) => ({ ...t, prompt: i })) },
    },
    {
      id: "a",
      role: "assistant",
      name: "Assistant",
      content: current.replies[current.reply],
      actions: <Button variant="ghost" size="sm" onClick={() => { setTurn((t) => ({ ...t, prompts: t.prompts.map((p, i) => i === t.prompt ? { ...p, replies: p.replies.length < 2 ? answers(p.text).slice(0, p.replies.length + 1) : p.replies, reply: Math.min(p.replies.length, 1) } : p) })); setEvent("Host regenerated: the earlier reply stays as a version."); }}>Regenerate</Button>,
      versions: { index: current.reply, count: current.replies.length, onChange: (i) => setTurn((t) => ({ ...t, prompts: t.prompts.map((p, j) => j === t.prompt ? { ...p, reply: i } : p) })) },
    },
  ];
  return (
    <div className="w-full space-y-3" data-testid="message-edit-demo">
      <div className="flex h-[440px] flex-col overflow-hidden rounded-2xl border border-border bg-background">
        <AgentChat
          messages={messages}
          editingId={editing}
          onEditingChange={setEditing}
          composer={{
            value: draft,
            onChange: setDraft,
            onSend: () => { setEvent(`Host would send “${draft}” with ${files.length} file(s).`); setDraft(""); setFiles([]); },
            placeholder: "Paste or drop a file; press Up Arrow to edit the last message",
            onFiles: (picked) => setFiles((f) => [...f, ...picked.map((file) => file.name)]),
            onEditLast: () => setEditing("u"),
            attachments: files.map((name) => <span key={name} className="inline-flex h-6.5 items-center rounded-md bg-muted px-1.5 text-xs text-muted-foreground">{name}</span>),
            labels: { drop: "Drop files to attach" },
          }}
        />
      </div>
      <p role="status" className="text-xs text-muted-foreground">{event}</p>
    </div>
  );
}

/** ShortcutSheet opened by a button (a host usually binds "?"). */
export function ShortcutSheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full" data-testid="shortcut-sheet-demo">
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>Show shortcuts</Button>
      <ShortcutSheet
        open={open}
        onOpenChange={setOpen}
        title="Keyboard shortcuts"
        description="Active when the focus is outside a text box."
        closeLabel="Close"
        groups={[
          { title: "General", items: [{ label: "Command palette", keys: ["⌘", "K"] }, { label: "Show this sheet", keys: ["?"] }, { label: "Close a dialog", keys: ["Esc"] }] },
          { title: "Chat", items: [{ label: "Send", keys: ["Enter"] }, { label: "New line", keys: ["Shift", "Enter"] }, { label: "Edit the last message", keys: ["↑"] }] },
        ]}
      />
    </div>
  );
}
