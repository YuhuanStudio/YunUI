"use client";

import { useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../lib/cn";
import { useFieldControl } from "../lib/field-context";
import { CopyButton, type CopyButtonLabels } from "./copy-button";
import { MiddleCut } from "./middle-cut";
import { IconAction } from "./parts";

export interface CopyFieldLabels extends CopyButtonLabels {
    show?: string;
    hide?: string;
    /** Under a `showOnce` field. */
    warning?: string;
}

export interface CopyFieldProps {
    value: string;
    /** Accessible name. Inside a `Field`, the field's label names it. */
    label?: string;
    /** Drawn as dots until revealed. Copying copies the value either way. */
    secret?: boolean;
    /** The value cannot be read again: says so under the field. */
    showOnce?: boolean;
    size?: "sm" | "md";
    /** Monospaced, for keys and ids. @defaultValue true */
    mono?: boolean;
    /** Characters kept at the end when the middle is cut. @defaultValue 6 */
    tail?: number;
    onCopied?: (copied: boolean) => void;
    labels?: CopyFieldLabels;
    /** More actions after the copy button. */
    children?: ReactNode;
    className?: string;
}

const MASK = "•".repeat(16);

/** A value on one line, cut in the middle when it does not fit, with a copy button. */
export function CopyField({ value, label, secret = false, showOnce = false, size = "md", mono = true, tail = 6, onCopied, labels, children, className }: CopyFieldProps) {
    // Which value was revealed, so that a new one starts as dots again.
    const [revealed, setRevealed] = useState<string | null>(null);
    const open = secret && revealed === value;
    const masked = secret && !open;
    const { field, id, describedBy } = useFieldControl({});
    const warningId = `${id}-warning`;

    return (
        <div data-yunui="copy-field" className={className}>
            <div
                id={id}
                role="group"
                aria-label={label}
                aria-labelledby={label ? undefined : field?.labelId}
                aria-describedby={[describedBy, showOnce ? warningId : undefined].filter(Boolean).join(" ") || undefined}
                className={cn(
                    "flex w-full items-center gap-0.5 border border-border bg-card pr-1",
                    size === "md" ? "min-h-9 pl-3.5 text-sm" : "min-h-7 pl-3 text-xs",
                    // a revealed secret is shown whole, on as many lines as it takes
                    open ? "rounded-2xl" : "rounded-full",
                )}
            >
                <span dir="ltr" className={cn("flex min-w-0 flex-1 items-center py-1", mono && "font-mono", size === "md" && mono && "text-ui")}>
                    {masked ? (
                        <span aria-hidden className="select-none overflow-hidden whitespace-nowrap text-muted-foreground">{MASK}</span>
                    ) : open ? (
                        <span className="min-w-0 select-all break-all">{value}</span>
                    ) : (
                        <MiddleCut text={value} tail={tail} className="flex-1 select-all" />
                    )}
                </span>
                {secret && (
                    <IconAction
                        label={open ? labels?.hide ?? "Hide" : labels?.show ?? "Show"}
                        aria-pressed={open}
                        size={size}
                        onClick={() => setRevealed(open ? null : value)}
                    >
                        {open ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                    </IconAction>
                )}
                <CopyButton
                    iconOnly
                    size={size}
                    value={value}
                    labels={labels}
                    onCopied={(done) => {
                        // no clipboard: show it, so that it can be selected by hand
                        if (!done && secret) setRevealed(value);
                        onCopied?.(done);
                    }}
                />
                {children}
            </div>
            {showOnce && (
                <p id={warningId} className="m-0 mt-1.5 flex items-start gap-1.5 px-1 text-xs text-foreground">
                    <span aria-hidden className="mt-[5px] size-1.5 shrink-0 rounded-full bg-(--warning)" />
                    {labels?.warning ?? "Copy it now. It will not be shown again."}
                </p>
            )}
        </div>
    );
}
