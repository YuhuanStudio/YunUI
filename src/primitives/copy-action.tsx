"use client";

import { forwardRef, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { TextAction, type ActionProps } from "./parts";

/** The copy button: the glyph and the words change once the text is on the clipboard. Not exported from the package. */
export const CopyAction = forwardRef<HTMLButtonElement, Omit<ActionProps, "size" | "children"> & { size?: "sm" | "md"; copied: boolean; children: ReactNode }>(
    ({ copied, children, ...props }, ref) => (
        <TextAction ref={ref} {...props}>
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            {children}
        </TextAction>
    ),
);
CopyAction.displayName = "CopyAction";
