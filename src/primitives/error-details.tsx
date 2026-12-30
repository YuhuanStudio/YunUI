"use client";

import { useState, type ComponentProps, type ComponentType, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Chevron } from "./parts";
import type { ErrorDetailsBody } from "./error-details-body";

export interface ErrorDetailsLabels {
    /** @defaultValue "Details" */
    details?: string;
    /** @defaultValue "Copy" */
    copy?: string;
    /** @defaultValue "Copied" */
    copied?: string;
    /** @defaultValue "Copy failed" */
    failed?: string;
}

/**
 * The raw error under a sentence about it, shut until asked for. The browser's own `details`: the server draws it shut
 * and it needs nothing to open. Not exported from the package; `Alert` and `StateMessage` take it as `details`.
 */
export function ErrorDetails({ details, labels, className }: { details: ReactNode; labels?: ErrorDetailsLabels; className?: string }) {
    const [Body, setBody] = useState<ComponentType<ComponentProps<typeof ErrorDetailsBody>>>();
    if (!details && details !== 0) return null;
    const word = labels?.details ?? "Details";
    return (
        <details className={cn("group w-full min-w-0", className)} onToggle={() => {
            // rarely wanted, and `StateMessage` is in every table and chart: the rest is fetched on the first opening
            void import("./error-details-body").then((m) => setBody(() => m.ErrorDetailsBody), () => {});
        }}>
            <summary className="yunui-details focus-ring-inset">
                {word}
                <Chevron className="group-open:rotate-180" />
            </summary>
            {Body && <Body details={details} labels={labels} />}
        </details>
    );
}
