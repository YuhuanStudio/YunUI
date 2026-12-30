"use client";

/** Mentions inside the text: made from the @ menu, held by the host, drawn again in the sent message. */
import { useState } from "react";
import { FileText, Globe, Image, Video } from "lucide-react";
import { ChatComposer, ChatMessage, type ChatComposerMenuItem, type ChatMention } from "yunui/chat";

const sources: ChatComposerMenuItem[] = [
  { id: "web", label: "Web search", icon: <Globe />, keywords: ["internet", "網頁", "搜尋"] },
  { id: "notes", label: "Project notes", icon: <FileText />, group: "files" },
  { id: "image", label: "Image gen", icon: <Image />, group: "tools", keywords: ["draw", "picture", "圖"] },
  { id: "video", label: "Video", icon: <Video />, group: "tools", disabledReason: "Needs the Pro plan" },
];
const groups = [{ id: "files", label: "Files" }, { id: "tools", label: "Tools" }];

export function ChatMentionsDemo() {
  const [value, setValue] = useState("Ask  about the harbour, then draw it.");
  const [mentions, setMentions] = useState<ChatMention[]>([{ id: "web", label: "Web search", icon: <Globe />, at: 4 }]);
  const [sent, setSent] = useState<{ text: string; mentions: ChatMention[] }>();
  return (
    <div className="flex min-h-80 w-full max-w-xl flex-col justify-end gap-3 text-left">
      {sent ? <ChatMessage role="user" mentions={sent.mentions}>{sent.text}</ChatMessage> : null}
      <ChatComposer
        value={value}
        onChange={setValue}
        mentions={mentions}
        onMentionsChange={setMentions}
        sourceItems={sources}
        sourceGroups={groups}
        minRows={1}
        onSend={() => { setSent({ text: value, mentions }); setValue(""); setMentions([]); }}
      />
    </div>
  );
}
