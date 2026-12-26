"use client";

import * as React from "react";
import { TextQuote } from "lucide-react";
import { cn } from "../lib/cn";

/** What the list lends to what is drawn inside it. */
export const ChatListContext = React.createContext<{ scrollToMessage: (id: string) => boolean } | null>(null);

export interface ChatQuoteProps {
  /** The passage, as it was selected. Two lines of it are shown. */
  text: string;
  /** The message it came from: inside a `ChatMessageList` the quote then leads back to it. */
  messageId?: string;
  /** Read before the passage. @defaultValue "Quote" */
  label?: string;
  /** Name of the button that leads back. @defaultValue "Go to the quoted message" */
  openLabel?: string;
  className?: string;
}

/** A quoted passage standing on the message that answers it. */
export function ChatQuote({ text, messageId, label = "Quote", openLabel = "Go to the quoted message", className }: ChatQuoteProps) {
  const list = React.useContext(ChatListContext);
  const body = (
    <>
      <TextQuote aria-hidden className="mt-0.5 size-3.5 shrink-0" />
      <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]" title={text}>
        <span className="sr-only">{label}: </span>
        {text}
      </span>
    </>
  );
  const shape = cn("mb-2 flex w-full min-w-0 items-start gap-1.5 text-left text-xs leading-5 text-muted-foreground", className);
  return messageId && list ? (
    <button type="button" data-yunui="chat-quote" title={openLabel} onClick={() => list.scrollToMessage(messageId)} className={cn(shape, "rounded-md hover:text-foreground focus-ring")}>
      {body}
    </button>
  ) : (
    <div data-yunui="chat-quote" className={shape}>{body}</div>
  );
}
