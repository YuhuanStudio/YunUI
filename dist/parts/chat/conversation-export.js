"use client";
import { downloadText, fileName } from '../../chunk-3MZKRVED.js';
import { mentionInner } from '../../chunk-P4IFR3WJ.js';

// src/chat/conversation-export.ts
var string = (value) => typeof value === "string" ? value : void 0;
function time(value) {
  if (value instanceof Date || typeof value === "number") {
    const at = new Date(value);
    return Number.isNaN(at.getTime()) ? void 0 : at.toISOString();
  }
  return string(value);
}
function wordsOf(message) {
  const { mentions } = message;
  if (!message.parts) return mentions ? mentionInner(string(message.content) ?? "", mentions).text : string(message.content) ?? "";
  return message.parts.map((part) => part.type === "text" ? string(part.content) : part.type === "artifact" && string(part.title) ? `[${part.title}]` : void 0).filter(Boolean).join("\n\n");
}
function plainRow(messages) {
  return messages.filter((message) => message.role !== "marker").map((message) => {
    const sources = message.sources?.map((source) => ({ name: string(source.name) ?? string(source.title), url: string(source.href) ?? string(source.url) })).filter((source) => source.name || source.url);
    return {
      id: string(message.id),
      role: message.role,
      name: string(message.name),
      content: wordsOf(message),
      timestamp: time(message.timestamp),
      sources: sources?.length ? sources : void 0
    };
  });
}
function conversationText(format, title, data, words) {
  const messages = plainRow(data.messages);
  if (format === "json") return `${JSON.stringify({ title, messages }, null, 2)}
`;
  const blocks = messages.map((message) => {
    const who = message.name ?? (message.role === "user" ? words.you : message.role === "assistant" ? words.assistant : message.role);
    const sources = message.sources?.map((source) => source.url ? `- [${source.name ?? source.url}](${source.url})` : `- ${source.name}`).join("\n");
    return [`## ${who}`, message.content, sources && `${words.sources}:

${sources}`].filter(Boolean).join("\n\n");
  });
  return `${[`# ${title}`, ...blocks].join("\n\n")}
`;
}
function saveConversation(format, title, data, words) {
  const name = data.title ?? title;
  downloadText(conversationText(format, name, data, words), fileName(name, format === "json" ? "json" : "md", "conversation"), format === "json" ? "application/json" : "text/markdown");
}

export { conversationText, saveConversation };
//# sourceMappingURL=conversation-export.js.map
//# sourceMappingURL=conversation-export.js.map