// One conversation as a file. Fetched when it is first exported. Not exported from the package.
import { downloadText, fileName } from "../lib/download";
import type { ConversationExport, ConversationExportMessage } from "./conversation-list";
import { mentionInner, type ChatMention } from "./mention-inner";

export interface ExportWords {
  you: string;
  assistant: string;
  sources: string;
}

const string = (value: unknown) => (typeof value === "string" ? value : undefined);

function time(value: unknown) {
  if (value instanceof Date || typeof value === "number") {
    const at = new Date(value);
    return Number.isNaN(at.getTime()) ? undefined : at.toISOString();
  }
  return string(value);
}

/** What was said: the text of a message, or of its parts in order, with what was made named by its title. */
function wordsOf(message: ConversationExportMessage) {
  const { mentions } = message as { mentions?: readonly ChatMention[] };
  if (!message.parts) return mentions ? mentionInner(string(message.content) ?? "", mentions).text : string(message.content) ?? "";
  return (message.parts as readonly { type?: string; content?: unknown; title?: unknown }[])
    .map((part) => (part.type === "text" ? string(part.content) : part.type === "artifact" && string(part.title) ? `[${part.title as string}]` : undefined))
    .filter(Boolean)
    .join("\n\n");
}

/** Plain data only: a host's elements and handlers are no part of what was said. */
function plainRow(messages: readonly ConversationExportMessage[]) {
  return messages
    .filter((message) => message.role !== "marker")
    .map((message) => {
      const sources = (message.sources as readonly { name?: unknown; title?: unknown; href?: unknown; url?: unknown }[] | undefined)
        ?.map((source) => ({ name: string(source.name) ?? string(source.title), url: string(source.href) ?? string(source.url) }))
        .filter((source) => source.name || source.url);
      return {
        id: string(message.id),
        role: message.role,
        name: string(message.name),
        content: wordsOf(message),
        timestamp: time(message.timestamp),
        sources: sources?.length ? sources : undefined,
      };
    });
}

export function conversationText(format: "markdown" | "json", title: string, data: ConversationExport, words: ExportWords) {
  const messages = plainRow(data.messages);
  if (format === "json") return `${JSON.stringify({ title, messages }, null, 2)}\n`;
  const blocks = messages.map((message) => {
    const who = message.name ?? (message.role === "user" ? words.you : message.role === "assistant" ? words.assistant : message.role);
    const sources = message.sources?.map((source) => (source.url ? `- [${source.name ?? source.url}](${source.url})` : `- ${source.name}`)).join("\n");
    return [`## ${who}`, message.content, sources && `${words.sources}:\n\n${sources}`].filter(Boolean).join("\n\n");
  });
  return `${[`# ${title}`, ...blocks].join("\n\n")}\n`;
}

export function saveConversation(format: "markdown" | "json", title: string, data: ConversationExport, words: ExportWords) {
  const name = data.title ?? title;
  downloadText(conversationText(format, name, data, words), fileName(name, format === "json" ? "json" : "md", "conversation"), format === "json" ? "application/json" : "text/markdown");
}
