"use client";

import * as React from "react";

/** The language a chat writes its days and times in, read from the page once for the whole thread. */
export const ChatLocaleContext = React.createContext<string | undefined>(undefined);

const formats = new Map<string, Intl.DateTimeFormat>();
/** Formats once per language and shape: a long thread asks for the same one hundreds of times. */
export function formatAt(locale: string, name: string, options: Intl.DateTimeFormatOptions, at: Date) {
  const key = `${locale} ${name}`;
  let made = formats.get(key);
  if (!made) formats.set(key, (made = new Intl.DateTimeFormat(locale, options)));
  return made.format(at);
}

/** "14:05", with the day and time in full on hover. */
export function ChatTime({ at }: { at: number }) {
  const locale = React.useContext(ChatLocaleContext) ?? "en";
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) return null;
  return (
    <time dateTime={date.toISOString()} title={formatAt(locale, "full", { dateStyle: "medium", timeStyle: "short" }, date)} className="tabular-nums" suppressHydrationWarning>
      {formatAt(locale, "time", { hour: "numeric", minute: "2-digit" }, date)}
    </time>
  );
}
