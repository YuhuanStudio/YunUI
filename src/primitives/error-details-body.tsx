"use client";

import type { ReactNode } from "react";
import { CopyButton } from "./copy-button";
import type { ErrorDetailsLabels } from "./error-details";

/** What `ErrorDetails` shows once opened, fetched then. */
export function ErrorDetailsBody({ details, labels }: { details: ReactNode; labels?: ErrorDetailsLabels }) {
    const raw = typeof details === "string";
    return (
        <div className="mt-1 flex min-w-0 text-start items-start gap-1 rounded-xl bg-muted-soft px-2 py-1.5">
            {raw ? (
                // machine text reads left to right in every language; it takes the focus so the keyboard can scroll it
                <pre dir="ltr" tabIndex={0} aria-label={labels?.details ?? "Details"} className="m-0 max-h-40 min-w-0 flex-1 select-text overflow-auto whitespace-pre-wrap break-words rounded-md py-0.5 font-mono text-2xs leading-4 text-soft focus-ring-inset">{details}</pre>
            ) : (
                <div className="max-h-40 min-w-0 flex-1 overflow-auto text-xs text-soft">{details}</div>
            )}
            {raw && <CopyButton iconOnly value={details} labels={labels} />}
        </div>
    );
}
