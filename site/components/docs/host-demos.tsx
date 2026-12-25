"use client";

/** Operable examples for the controls a host app needs: follow-ups, host answers, keys, wrapping, captions. */
import { useState } from "react";
import { AgentPlan, AgentReply, AgentTimeline, ApprovalQuestion, type ApprovalQuestionAnswers, type ApprovalQuestionData } from "yunui/ai";
import { ChatComposer, MessageEditor } from "yunui/chat";
import { CodeBlock as ContentCodeBlock, ImageLightbox } from "yunui/content";
import { CodeBlock } from "yunui/patterns";
import { Button, Switch } from "yunui";

const column = "flex w-full max-w-lg flex-col gap-3 text-left";
const said = "text-xs text-muted-foreground";

export function AgentTimelineHostDemo() {
  const [answer, setAnswer] = useState<string>();
  return (
    <div className={column}>
      <AgentTimeline
        onApprove={() => setAnswer("allow")}
        onReject={() => setAnswer("deny")}
        onAnswer={(_, id) => setAnswer(id)}
        blocks={[
          { kind: "tool", id: "edit", verb: "Edit", summary: "date-range.ts", status: "done", duration: "1.2s", defaultOpen: true, files: [{ id: "range", file: "date-range.ts", additions: 2, deletions: 1, lines: [{ id: "1", text: "const end = range.to;", tone: "context" }, { id: "2", text: "- return days.slice(0, -1);", tone: "del" }, { id: "3", text: "+ // the last day counts", tone: "add" }, { id: "4", text: "+ return days;", tone: "add" }] }] },
          { kind: "tool", id: "lint", verb: "Lint", status: "warning", duration: "3.4s", output: "2 rules reported problems." },
          { kind: "tool", id: "deploy", verb: "Deploy", summary: "staging", status: "waiting" },
          { kind: "approval", id: "push", title: "Push the branch and open a pull request", allowLabel: "Allow", denyLabel: "Deny", keyHints: true, answers: [{ id: "draft", label: "Open as draft", attributes: { "data-track": "draft" } }] },
        ]}
      />
      <p role="status" className={said}>{answer ? `The host received: ${answer}` : "No answer yet."}</p>
    </div>
  );
}

export function AgentReplyToolsDemo() {
  const [open, setOpen] = useState(true);
  const [rows, setRows] = useState<string>("none");
  return (
    <div className={column}>
      <AgentReply parts={[{ id: "work", type: "tools", open, onOpenChange: setOpen, onToggleRow: (id, next) => setRows(`${id} ${next ? "opened" : "closed"}`), renderContent: (text) => <p className="m-0"><em>{text}</em></p>, entries: [{ kind: "reasoning", id: "plan", label: "Planned the change", content: "Read the picker, then the test." }, { kind: "tool", id: "read", verb: "Read", summary: "date-range.ts", status: "done" }] }]} />
      <p role="status" className={said}>The host holds it {open ? "open" : "closed"}. Last row: {rows}.</p>
    </div>
  );
}

export function ChatComposerHostDemo() {
  const [value, setValue] = useState("And add a test for it");
  const [loading, setLoading] = useState(true);
  const [queued, setQueued] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [model, setModel] = useState("fast");
  const [all, setAll] = useState(0);
  return (
    <div className={column}>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <label className="flex items-center gap-2"><Switch checked={loading} onCheckedChange={setLoading} label="A reply is running" />A reply is running</label>
        <Button size="sm" variant="secondary" onClick={() => setDragging((on) => !on)}>{dragging ? "Drag left the page" : "Drag over the page"}</Button>
      </div>
      <ChatComposer
        value={value}
        onChange={setValue}
        onSend={() => { setQueued((list) => [...list, value.trim()]); setValue(""); }}
        onStop={() => setLoading(false)}
        loading={loading}
        sendWhileLoading
        dragging={dragging}
        onDraggingChange={setDragging}
        onFiles={() => setDragging(false)}
        minRows={1}
        modelItems={[{ id: "fast", label: "Fast model" }, { id: "deep", label: "Reasoning model" }]}
        selectedModelId={model}
        onModelChange={setModel}
        modelFooter={<button type="button" className="dropdown-item min-h-8 w-full text-left focus-ring-inset" onClick={() => setAll((n) => n + 1)}>All models…</button>}
      />
      <p role="status" className={said}>{queued.length ? `Sent: ${queued.join(" / ")}` : "Enter sends a follow-up while the reply runs."}{all ? ` · All models asked for ${all}×` : ""}</p>
    </div>
  );
}

const QUESTIONS: ApprovalQuestionData[] = [
  { id: "scope", title: "What should the report cover?", type: "single", options: [{ id: "week", label: "This week" }, { id: "month", label: "This month" }], other: { id: "other", label: "Another range" } },
  { id: "who", title: "Who reads it?", type: "multiple", required: false, options: [{ id: "team", label: "The team" }, { id: "leads", label: "Team leads" }] },
];

export function ApprovalKeysDemo() {
  const [active, setActive] = useState("scope");
  const [answers, setAnswers] = useState<ApprovalQuestionAnswers>({});
  return <ApprovalQuestion keyHints questions={QUESTIONS} activeQuestionId={active} onActiveQuestionChange={setActive} answers={answers} onAnswersChange={setAnswers} onSubmit={() => setAnswers({})} footer="Press a number to choose." />;
}

export function AgentPlanWrapDemo() {
  return (
    <div className={column}>
      <AgentPlan status="running" items={[
        { id: "a", label: "Read every page of the product documentation, the archived versions of earlier releases included", status: "done", wrap: true },
        { id: "b", label: "Group what has changed by the part of the product it belongs to, and note what has no page at all", note: "Three pages are missing so far", status: "active", wrap: true },
        { id: "c", label: "Without wrap, a long step is cut off at the end of its line and keeps to one line", status: "pending" },
      ]} />
    </div>
  );
}

const LONG = 'const message = "A long line: it wraps here instead of scrolling sideways, on a phone as on a desktop, numbered or not.";\nexport default message;';

export function CodeWrapDemo() {
  const [wrap, setWrap] = useState(true);
  const [copies, setCopies] = useState(0);
  return (
    <div className="w-full max-w-lg text-left">
      <label className="flex items-center gap-2 text-xs text-muted-foreground"><Switch checked={wrap} onCheckedChange={setWrap} label="Wrap long lines" />Wrap long lines</label>
      <ContentCodeBlock language="ts" showLineNumbers wrap={wrap} onCopy={() => setCopies((n) => n + 1)}>{LONG}</ContentCodeBlock>
      <CodeBlock language="ts" code={LONG} wrap={wrap} onCopy={() => setCopies((n) => n + 1)} />
      <p role="status" className={said}>Copied {copies} {copies === 1 ? "time" : "times"}.</p>
    </div>
  );
}

export function MessageSubmitDemo() {
  const [text, setText] = useState("Summarise the release notes");
  const [editing, setEditing] = useState(true);
  return (
    <div className={column}>
      {editing
        ? <MessageEditor value={text} submitOnEnter hint="Enter sends · Shift+Enter for a new line" onSubmit={(next) => { setText(next); setEditing(false); }} onCancel={() => setEditing(false)} />
        : <><p className="m-0 text-sm">{text}</p><Button size="sm" variant="secondary" className="self-start" onClick={() => setEditing(true)}>Edit again</Button></>}
    </div>
  );
}

const PICTURE = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600"><rect width="960" height="600" fill="#20262e"/><path d="M0 600 330 250 520 440 660 330 960 600Z" fill="#46505c"/><circle cx="760" cy="150" r="60" fill="#c9ced6"/></svg>');

export function LightboxCaptionDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>Open with a caption</Button>
      <ImageLightbox isOpen={open} onClose={() => setOpen(false)} src={PICTURE} alt="Hills at night" caption={<>Hills at night, drawn for this page. <a className="underline" href="#image-lightbox">About the picture</a></>} />
    </>
  );
}
