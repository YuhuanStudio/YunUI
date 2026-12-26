"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { useYunUI } from "../adapters/context";
import { withEnglish } from "../adapters/default-messages";
import { cn } from "../lib/cn";

interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Size: `xs` (12px, beside small text), `sm` (16px), `md` (24px, default), or `lg` (32px). */
    size?: "xs" | "sm" | "md" | "lg";
    /** What is being waited for, read by assistive technology. @defaultValue "Loading…", or the host's `common.status` `loading` */
    label?: string;
}

const spinnerSizes = {
    xs: "w-3 h-3",
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
};

/** The turning mark alone, for a control that already says it is busy. Not exported from the package. */
export function SpinnerGlyph({ className, size }: { className?: string; size?: number }) {
    return <Loader2 aria-hidden="true" size={size} className={cn("animate-spin motion-reduce:animate-none", className)} />;
}

/** Animated loading spinner with an accessible "Loading…" label. */
export function Spinner({ size = "md", label, className, ...props }: SpinnerProps) {
    const t = withEnglish(useYunUI().useT("common.status"), "common.status");
    return (
        <div role="status" className={cn("inline-flex", className)} {...props}>
            <SpinnerGlyph className={cn("text-muted-foreground", spinnerSizes[size])} />
            <span className="sr-only">{label ?? t("loading")}</span>
        </div>
    );
}
