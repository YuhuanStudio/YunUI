"use client";

import { useMemo, type ReactNode } from "react";
import { cn } from "../lib/cn";

// =====================================================
// TOKEN CONFIDENCE
// A reply laid out token by token, each shaded by the probability the model gave the token it
// picked (from the OpenAI `logprobs` field). It shows how sure the model was at each step, not
// whether the answer is right: a confident wrong answer and a hesitant right one both exist, and
// the component never turns the numbers into a quality score. Probability bands, not a gradient,
// so the shading stays legible and tells a reader where to look.
// =====================================================

export interface TokenAlternative {
    token: string;
    logprob: number;
}

export interface TokenProb {
    token: string;
    logprob: number;
    /** The runner-up candidates the engine reported for this position, best first. */
    alternatives?: readonly TokenAlternative[];
}

export type ConfidenceBand = "high" | "medium" | "low" | "veryLow";

/** Probability of a log-probability, clamped to 0..1. */
export const probability = (logprob: number): number => (Number.isFinite(logprob) ? Math.min(1, Math.max(0, Math.exp(logprob))) : 0);

/** High from 90%, medium from 50%, low from 20%, below that very low. */
export function confidenceBand(logprob: number): ConfidenceBand {
    const p = probability(logprob);
    return p >= 0.9 ? "high" : p >= 0.5 ? "medium" : p >= 0.2 ? "low" : "veryLow";
}

export interface ConfidenceSummary {
    count: number;
    /** Arithmetic mean of the chosen tokens' probabilities, 0..1; null for an empty reply. */
    meanProbability: number | null;
    /** Tokens the model picked with under 50% probability. */
    below50: number;
    /** The least certain tokens (indexes into the input), least certain first. */
    lowest: number[];
}

export function summarizeConfidence(tokens: readonly TokenProb[], lowestCount = 3): ConfidenceSummary {
    if (tokens.length === 0) return { count: 0, meanProbability: null, below50: 0, lowest: [] };
    let sum = 0;
    let below = 0;
    for (const t of tokens) {
        const p = probability(t.logprob);
        sum += p;
        if (p < 0.5) below += 1;
    }
    const lowest = tokens
        .map((t, i) => [i, t.logprob] as const)
        .sort((a, b) => a[1] - b[1])
        .slice(0, lowestCount)
        .map(([i]) => i);
    return { count: tokens.length, meanProbability: sum / tokens.length, below50: below, lowest };
}

const BAND_STYLE: Record<ConfidenceBand, string | undefined> = {
    high: undefined,
    medium: "underline decoration-(--border-strong) decoration-dotted underline-offset-4",
    low: "bg-[color-mix(in_srgb,var(--warning)_20%,transparent)]",
    veryLow: "bg-[color-mix(in_srgb,var(--error)_26%,transparent)]",
};

export interface TokenConfidenceLabels {
    /** Section title. */
    title: ReactNode;
    /** Summary line, built by the host from the numbers (so the host owns plurals and units). */
    summary: ReactNode;
    /** Legend entry per band. */
    legend: Record<ConfidenceBand, ReactNode>;
    /** Tooltip / screen-reader text for one token. */
    describe: (token: TokenProb, probabilityValue: number) => string;
    /** The caveat that confidence is not correctness. */
    note?: ReactNode;
}

export interface TokenConfidenceProps {
    tokens: readonly TokenProb[];
    labels: TokenConfidenceLabels;
    /** Cap on rendered tokens; the rest are summarised only. Default 4000. */
    maxTokens?: number;
    className?: string;
}

/** The legend's sample. The medium band is an underline on text, which an empty box cannot show. */
const SWATCH: Record<ConfidenceBand, string> = {
    high: "border border-border",
    medium: "border-b-2 border-dotted border-edge", // design-ok: a sample of the underline itself
    low: cn("border border-border", BAND_STYLE.low),
    veryLow: cn("border border-border", BAND_STYLE.veryLow),
};

export function TokenConfidence({ tokens, labels, maxTokens = 4000, className }: TokenConfidenceProps) {
    const { describe } = labels;
    // Thousands of spans: redrawn when the reply or its wording changes, not with every parent render.
    const paragraph = useMemo(
        () =>
            tokens.slice(0, maxTokens).map((t, i) => {
                const band = confidenceBand(t.logprob);
                return (
                    <span key={i} data-band={band} title={describe(t, probability(t.logprob))} className={cn("rounded-sm", BAND_STYLE[band])}>
                        {t.token}
                    </span>
                );
            }),
        [tokens, maxTokens, describe],
    );
    return (
        <section data-yunui="token-confidence" className={cn("rounded-2xl border border-border bg-card p-4", className)}>
            <header className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="m-0 text-sm font-semibold">{labels.title}</h3>
                <p className="m-0 text-2xs tabular-nums text-muted-foreground">{labels.summary}</p>
            </header>
            <p className="m-0 whitespace-pre-wrap break-words text-ui leading-7" data-testid="token-confidence-text">
                {paragraph}
            </p>
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-2xs text-muted-foreground">
                {(["high", "medium", "low", "veryLow"] as const).map((band) => (
                    <li key={band} className="inline-flex items-center gap-1.5">
                        <span aria-hidden className={cn("inline-block size-3 rounded-sm", SWATCH[band])} />
                        {labels.legend[band]}
                    </li>
                ))}
            </ul>
            {labels.note != null && <p className="m-0 mt-1 text-2xs text-muted-foreground">{labels.note}</p>}
        </section>
    );
}
