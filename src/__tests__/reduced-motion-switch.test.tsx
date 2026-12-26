import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { YunUIProvider } from "../adapters/context";
import { prefersReducedMotion } from "../lib/motion-env";
import { AnimatedNumber } from "../primitives/animated-number";

describe("the app's own less-motion setting", () => {
    it("stills script-made movement while it is on, and leaves the system's setting otherwise", () => {
        const view = render(<YunUIProvider reducedMotion><AnimatedNumber value={1200} immediate={undefined} /></YunUIProvider>);
        expect(prefersReducedMotion()).toBe(true);
        expect(screen.getByText("1,200")).toBeInTheDocument();
        view.rerender(<YunUIProvider><AnimatedNumber value={1200} /></YunUIProvider>);
        expect(prefersReducedMotion()).toBe(false);
    });

    it("lasts until the last provider that asks for it is gone", () => {
        const a = render(<YunUIProvider reducedMotion>a</YunUIProvider>);
        const b = render(<YunUIProvider reducedMotion>b</YunUIProvider>);
        act(() => a.unmount());
        expect(prefersReducedMotion()).toBe(true);
        act(() => b.unmount());
        expect(prefersReducedMotion()).toBe(false);
    });
});
