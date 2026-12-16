import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TokenConfidence, confidenceBand, probability, summarizeConfidence } from "../patterns";

const lp = (p: number) => Math.log(p);

describe("token confidence", () => {
    it("bands by probability: 90% high, 50% medium, 20% low, below very low", () => {
        expect(confidenceBand(lp(0.95))).toBe("high");
        expect(confidenceBand(lp(0.9))).toBe("high");
        expect(confidenceBand(lp(0.6))).toBe("medium");
        expect(confidenceBand(lp(0.3))).toBe("low");
        expect(confidenceBand(lp(0.05))).toBe("veryLow");
        expect(confidenceBand(Number.NaN)).toBe("veryLow");
    });

    it("clamps probability to 0..1", () => {
        expect(probability(0)).toBe(1);
        expect(probability(5)).toBe(1);
        expect(probability(-Infinity)).toBe(0);
    });

    it("summarises mean, tokens under 50% and the least certain ones", () => {
        const tokens = [
            { token: "a", logprob: lp(0.99) },
            { token: "b", logprob: lp(0.4) },
            { token: "c", logprob: lp(0.1) },
            { token: "d", logprob: lp(0.9) },
        ];
        const s = summarizeConfidence(tokens);
        expect(s.count).toBe(4);
        expect(s.below50).toBe(2);
        expect(s.lowest).toEqual([2, 1, 3]);
        expect(s.meanProbability).toBeCloseTo((0.99 + 0.4 + 0.1 + 0.9) / 4, 6);
        expect(summarizeConfidence([]).meanProbability).toBeNull();
    });

    it("renders every token with its band and a description tooltip", () => {
        render(
            <TokenConfidence
                tokens={[
                    { token: "你好", logprob: lp(0.95) },
                    { token: "世界", logprob: lp(0.1), alternatives: [{ token: "朋友", logprob: lp(0.6) }] },
                ]}
                labels={{
                    title: "Confidence",
                    summary: "1 low",
                    legend: { high: "≥90%", medium: "50–90%", low: "20–50%", veryLow: "<20%" },
                    describe: (t, p) => `${t.token} ${Math.round(p * 100)}%${t.alternatives ? " / " + t.alternatives[0].token : ""}`,
                    note: "Not a correctness score",
                }}
            />,
        );
        const low = screen.getByText("世界");
        expect(low).toHaveAttribute("data-band", "veryLow");
        expect(low).toHaveAttribute("title", "世界 10% / 朋友");
        expect(screen.getByText("你好")).toHaveAttribute("data-band", "high");
        expect(screen.getByText("Not a correctness score")).toBeTruthy();
    });
});
