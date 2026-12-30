"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { AlertCircle, Check, Copy } from "lucide-react";
import { cn } from "../lib/cn";
import { useCopy, type CopyState } from "../lib/use-copy";
import { IconAction, TextAction, type ActionProps } from "./parts";

export interface CopyButtonLabels {
    copy?: string;
    copied?: string;
    failed?: string;
}

export interface CopyButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "children"> {
    /** What to copy, or a function that writes the clipboard itself. */
    value?: string | (() => void | Promise<void>);
    /** Set when the host keeps the copied state and copies in `onClick`; `value` is then not used. */
    copied?: boolean;
    /** After a copy of `value`: whether the text is on the clipboard. */
    onCopied?: (copied: boolean) => void;
    /** The glyph alone, named by its label. */
    iconOnly?: boolean;
    size?: "sm" | "md";
    tone?: ActionProps["tone"];
    labels?: CopyButtonLabels;
    /** Own words in place of "Copy" and "Copied". */
    children?: ReactNode;
}

const GLYPH: Record<CopyState, typeof Copy> = { idle: Copy, copied: Check, failed: AlertCircle };

/** The copy button: the glyph and the words change once the text is on the clipboard. */
export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(
    ({ value, copied, onCopied, onClick, iconOnly = false, size = "sm", tone, labels, children, className, ...props }, ref) => {
        const own = useCopy(2000, { revertFailed: true });
        const controlled = copied !== undefined;
        const state: CopyState = controlled ? (copied ? "copied" : "idle") : own.state;
        const words = { copy: labels?.copy ?? "Copy", copied: labels?.copied ?? "Copied", failed: labels?.failed ?? "Copy failed" };
        const word = words[state === "idle" ? "copy" : state];
        const Glyph = GLYPH[state];
        const press: CopyButtonProps["onClick"] = (event) => {
            onClick?.(event);
            if (!controlled && value !== undefined && !event.defaultPrevented) void own.copy(value).then((done) => onCopied?.(done));
        };
        const colour = state === "failed" ? "text-error hover:text-error" : undefined;
        return (
            <>
                {iconOnly ? (
                    <IconAction ref={ref} label={word} size={size} tone={tone} className={cn(colour, className)} onClick={press} {...props}>
                        <Glyph aria-hidden />
                    </IconAction>
                ) : (
                    <TextAction ref={ref} size={size} tone={tone} className={cn(colour, className)} onClick={press} {...props}>
                        <Glyph aria-hidden />
                        {children ?? (
                            // "Copy" and "Copied" share a cell, so the button never moves its neighbours. Room for the words of a
                            // failure would stand empty for nearly everybody: those widen the button when they come.
                            <span className="grid justify-items-start">
                                {(["idle", "copied", ...(state === "failed" ? (["failed"] as const) : [])] as const).map((each) => (
                                    <span key={each} aria-hidden={each !== state || undefined} className={cn("col-start-1 row-start-1", each !== state && "invisible")}>{words[each === "idle" ? "copy" : each]}</span>
                                ))}
                            </span>
                        )}
                    </TextAction>
                )}
                {!controlled && <span role="status" className="sr-only">{state === "idle" ? "" : words[state]}</span>}
            </>
        );
    },
);
CopyButton.displayName = "CopyButton";
