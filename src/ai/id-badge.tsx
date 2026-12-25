"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyToClipboard } from "../lib/clipboard";
import { useYunUI } from "../adapters/context";

/** Click-to-copy mono ID badge (faithful port of Yunxin's IDBadge).
 *  Defaults to subtitle scale (`sm`: 11px, muted, tighter); pass `size="default"`
 *  for the larger 12px variant. */
export function IDBadge({
    text,
    truncate = true,
    size = "sm",
}: {
    text: string;
    truncate?: boolean;
    size?: "default" | "sm";
}) {
    const [copied, setCopied] = useState(false);
    const t = useYunUI().useT("common.badge");
    const sm = size === "sm";

    const handleCopy = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!(await copyToClipboard(text))) return;
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            style={{ ["--id-fade" as string]: "linear-gradient(to left, transparent 1.25rem, #000 2.25rem)" }}
            className={`group/badge hit-area relative inline-flex items-center rounded-full bg-hover hover:bg-selected cursor-pointer transition-colors duration-(--dur-fast) focus-ring ${truncate ? "max-w-full min-w-0" : ""}`}
            title={t("clickToCopy", { text })}
            aria-label={t("clickToCopy", { text })}
        >
            <span className={`font-mono block ${sm ? "px-1.5 py-0 text-2xs leading-5 text-muted-foreground" : "px-2 py-0.5 text-xs text-soft"} ${truncate ? "truncate max-w-full min-w-0" : "whitespace-nowrap"} ${copied ? "[mask-image:var(--id-fade)]" : ""} group-hover/badge:[mask-image:var(--id-fade)] group-focus-visible/badge:[mask-image:var(--id-fade)]`}>{text}</span>
            <span aria-hidden className={`${copied ? "opacity-100" : "opacity-0"} group-hover/badge:opacity-100 group-focus-visible/badge:opacity-100 absolute right-0 inset-y-0 flex w-6 items-center justify-center transition-opacity duration-(--dur-fast)`}>
                {copied ? <Check size={12} /> : <Copy size={12} />}
            </span>
        </button>
    );
}
