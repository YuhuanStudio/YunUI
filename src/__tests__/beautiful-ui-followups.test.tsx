import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { AgentAvatar } from "../ai/agent-avatar";
import { AgentPlan } from "../ai/agent-plan";
import { AutomationSentence } from "../ai/automation-sentence";
import { ConnectRequest, type ConnectRequestItem } from "../ai/connect-request";
import { CredentialSetup } from "../ai/credential-setup";

describe("ConnectRequest", () => {
    const items: ConnectRequestItem[] = [
        { id: "a", title: "Read your designs", service: "Figma" },
        { id: "b", title: "Check payouts", service: "Stripe" },
    ];

    it("asks with the service's name, brings a waiting one forward and folds", () => {
        const onConnect = vi.fn();
        render(<ConnectRequest requests={items} onConnect={onConnect} onDismiss={() => {}} />);
        fireEvent.click(screen.getByRole("button", { name: /Show: Check payouts/ }));
        fireEvent.click(screen.getByRole("button", { name: "Connect Stripe" }));
        expect(onConnect).toHaveBeenCalledWith("b");
        fireEvent.keyDown(screen.getByRole("button", { name: "Not now" }), { key: "Escape" });
        fireEvent.click(screen.getByRole("button", { name: "2 suggestions" }));
        expect(screen.getByRole("button", { name: "Connect Stripe" })).toHaveFocus();
    });

    it("says where a connection stands", () => {
        const view = render(<ConnectRequest requests={[{ ...items[0], state: "connecting" }]} onConnect={() => {}} />);
        expect(screen.getByRole("status")).toHaveTextContent("Connecting Figma…");
        view.rerender(<ConnectRequest requests={[{ ...items[0], state: "failed", error: "Access was refused" }]} onConnect={() => {}} />);
        expect(screen.getByRole("alert")).toHaveTextContent("Access was refused");
        expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
        view.rerender(<ConnectRequest requests={[{ ...items[0], state: "connected" }]} />);
        expect(screen.getByText("Figma connected")).toBeInTheDocument();
    });
});

describe("AgentAvatar", () => {
    it("draws the same mark for the same seed, and is decoration unless named", () => {
        const face = (seed: string) => {
            const view = render(<AgentAvatar seed={seed} />);
            const style = view.container.querySelector("[data-cells]")!.innerHTML;
            expect(view.container.firstChild).toHaveAttribute("aria-hidden", "true");
            view.unmount();
            return style;
        };
        expect(face("ops")).toBe(face("ops"));
        expect(face("ops")).not.toBe(face("books"));
        render(<AgentAvatar seed="ops" label="Ops, waiting" state="waiting" />);
        const named = screen.getByRole("img", { name: "Ops, waiting" });
        expect(named.querySelector("[data-dot]")).not.toBeNull();
    });
});

describe("AutomationSentence", () => {
    it("reads as one sentence and reports what is typed", () => {
        const onChange = vi.fn();
        function Host() {
            const [time, setTime] = useState("09:00");
            const [word, setWord] = useState("invoice");
            return (
                <AutomationSentence
                    parts={["At ", { id: "time", kind: "time", label: "Time", value: time }, ", find ", { id: "word", kind: "text", label: "Keyword", value: word }, "."]}
                    onChange={(id, value) => { onChange(id, value); (id === "time" ? setTime : setWord)(value); }}
                    onEnabledChange={() => {}}
                />
            );
        }
        render(<Host />);
        expect(screen.getByRole("group", { name: "At 09:00, find invoice." })).toBeInTheDocument();
        // a typed value is words edited where they stand
        const keyword = screen.getByRole("textbox", { name: "Keyword" });
        keyword.textContent = "receipt";
        fireEvent.input(keyword);
        expect(onChange).toHaveBeenCalledWith("word", "receipt");
        expect(screen.getByRole("switch", { name: "Run this automation" })).toBeInTheDocument();
    });

    it("names each picker by its part", () => {
        render(<AutomationSentence parts={["Run ", { id: "how", label: "Schedule", value: "d", options: [{ value: "d", label: "daily" }] }]} onChange={() => {}} />);
        expect(screen.getByRole("button", { name: "Schedule: daily" })).toBeInTheDocument();
    });
});

describe("CredentialSetup", () => {
    const fields = [
        { id: "token", label: "Token", env: "APP_TOKEN" },
        { id: "secret", label: "Secret", env: "APP_SECRET" },
    ];

    it("asks for what is missing, fills from a pasted .env block and hands the values over once", () => {
        const onConnect = vi.fn();
        const view = render(<CredentialSetup title="Connect" fields={fields} onConnect={onConnect} />);
        fireEvent.click(screen.getByRole("button", { name: "Connect" }));
        expect(onConnect).not.toHaveBeenCalled();
        expect(screen.getByLabelText("Token")).toHaveFocus();
        fireEvent.paste(screen.getByLabelText("Token"), { clipboardData: { getData: () => 'APP_TOKEN="abc"\nexport APP_SECRET=xyz' } });
        fireEvent.click(screen.getByRole("button", { name: "Connect" }));
        expect(onConnect).toHaveBeenCalledWith({ token: "abc", secret: "xyz" });

        view.rerender(<CredentialSetup title="Connect" fields={fields} status="connected" />);
        expect(screen.queryByLabelText("Token")).toBeNull();
        view.rerender(<CredentialSetup title="Connect" fields={fields} status="idle" />);
        expect(screen.getByLabelText("Token")).toHaveValue("");
    });

    it("gives the reason a connection failed", () => {
        render(<CredentialSetup title="Connect" fields={fields} status="failed" reason="The token has expired" />);
        expect(screen.getByRole("alert")).toHaveTextContent("The token has expired");
    });
});

describe("AgentPlan run", () => {
    const items = [
        { id: "a", label: "Read", status: "done" as const, result: "12 files" },
        { id: "b", label: "Write", status: "active" as const },
    ];

    it("says the count once, with Stop, while it runs, then one line that can be opened", () => {
        const onStop = vi.fn();
        const view = render(<AgentPlan items={items} status="running" elapsedMs={4000} onStop={onStop} />);
        expect(screen.queryByText("Step 2 of 2")).toBeNull();
        expect(screen.getByRole("button", { name: /Plan 1 of 2/ })).toBeInTheDocument();
        expect(screen.getByText("12 files")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Stop" }));
        expect(onStop).toHaveBeenCalled();
        view.rerender(<AgentPlan items={items.map((item) => ({ ...item, status: "done" as const }))} status="done" elapsedMs={10_000} onStop={onStop} />);
        const line = screen.getByRole("button", { name: /Finished in 0:10 · 2 steps/ });
        expect(line).toHaveAttribute("aria-expanded", "false");
        expect(screen.queryByRole("button", { name: "Stop" })).toBeNull();
        fireEvent.click(line);
        expect(line).toHaveAttribute("aria-expanded", "true");
    });

    it("keeps a finished plain list open, as before", () => {
        const view = render(<AgentPlan items={[{ id: "a", label: "Read", status: "done" }]} />);
        expect(within(view.container).getByRole("button")).toHaveAttribute("aria-expanded", "true");
        expect(view.container.querySelector("[data-yunui=agent-plan-foot]")).toBeNull();
    });
});
