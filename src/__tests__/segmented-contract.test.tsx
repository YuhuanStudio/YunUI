// The one-value tray as it behaved on Radix Tabs, written before it got its own light parts.
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Segmented } from "../primitives/segmented";

const options = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta", desc: "the b" }, { value: "c", label: "Gamma" }];
/** Ids, the roving tab stops and Radix's own marker are how the old parts kept their books, not what they are. */
const strip = (html: string) => html.replace(/ (id|tabindex|data-radix-collection-item|aria-controls|style)="[^"]*"/g, "");
const tab = (name: string) => screen.getByRole("tab", { name });
function Host({ start = "a", told = () => {}, ...rest }: { start?: string; told?: (v: string) => void; fillOnPhone?: boolean; disabled?: boolean }) {
  const [value, setValue] = useState(start);
  return <><button>before</button><Segmented aria-label="Mode" options={options} value={value} onChange={(v) => { told(v); setValue(v); }} {...rest} /><button>after</button></>;
}

describe("Segmented, one value", () => {
  it("renders the same markup on the server", () => {
    expect(strip(renderToString(<Segmented aria-label="Mode" options={options} value="b" onChange={() => {}} />))).toMatchInlineSnapshot(`"<div dir="ltr" data-orientation="horizontal" class="w-fit max-w-full"><div role="tablist" aria-orientation="horizontal" class="inline-flex items-center [justify-content:safe_center] overscroll-x-contain [scrollbar-width:none] [&amp;::-webkit-scrollbar]:hidden relative rounded-2xl bg-(--tray-track,var(--bg-elevated)) p-0.5 h-auto max-w-full flex-wrap justify-start gap-0.5 overflow-visible" aria-label="Mode" data-yunui="segmented" data-orientation="horizontal"><span aria-hidden="true" data-yunui="tabs-indicator" class="pointer-events-none absolute left-0 top-0 h-(--pill-h) w-(--pill-w) translate-x-(--pill-x) translate-y-(--pill-y) rounded-full bg-(--tray-selected,var(--bg-card)) opacity-(--pill-o,0) ring-1 ring-(--tray-selected-ring,var(--border-subtle)) data-[ready=true]:transition-[translate,width,height] data-[ready=true]:duration-(--dur-slow) data-[ready=true]:ease-(--ease-standard) motion-reduce:transition-none!"></span><button type="button" role="tab" aria-selected="false" data-state="inactive" class="transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) focus-ring-inset disabled:pointer-events-none disabled:opacity-50 data-[state=inactive]:hover:text-foreground yunui-tab-trigger relative z-10 inline-flex h-6 items-center justify-center gap-1.5 rounded-full px-2.5 py-0 text-xs font-medium whitespace-nowrap max-sm:h-8 data-[state=active]:bg-transparent data-[state=active]:text-[color:var(--brand-ink,var(--text-primary))] data-[state=active]:shadow-none data-[state=inactive]:text-soft" data-orientation="horizontal">Alpha</button><button type="button" role="tab" aria-selected="true" data-state="active" class="transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) focus-ring-inset disabled:pointer-events-none disabled:opacity-50 data-[state=inactive]:hover:text-foreground yunui-tab-trigger relative z-10 inline-flex h-6 items-center justify-center gap-1.5 rounded-full px-2.5 py-0 text-xs font-medium whitespace-nowrap max-sm:h-8 data-[state=active]:bg-transparent data-[state=active]:text-[color:var(--brand-ink,var(--text-primary))] data-[state=active]:shadow-none data-[state=inactive]:text-soft" title="the b" data-orientation="horizontal">Beta</button><button type="button" role="tab" aria-selected="false" data-state="inactive" class="transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) focus-ring-inset disabled:pointer-events-none disabled:opacity-50 data-[state=inactive]:hover:text-foreground yunui-tab-trigger relative z-10 inline-flex h-6 items-center justify-center gap-1.5 rounded-full px-2.5 py-0 text-xs font-medium whitespace-nowrap max-sm:h-8 data-[state=active]:bg-transparent data-[state=active]:text-[color:var(--brand-ink,var(--text-primary))] data-[state=active]:shadow-none data-[state=inactive]:text-soft" data-orientation="horizontal">Gamma</button></div></div>"`);
    expect(strip(renderToString(<Segmented options={options} value="x" onChange={() => {}} disabled fillOnPhone className="k" />))).toMatchInlineSnapshot(`"<div dir="ltr" data-orientation="horizontal" class="w-fit max-w-full max-sm:w-full k"><div role="tablist" aria-orientation="horizontal" class="inline-flex items-center [justify-content:safe_center] overscroll-x-contain [scrollbar-width:none] [&amp;::-webkit-scrollbar]:hidden relative rounded-2xl bg-(--tray-track,var(--bg-elevated)) p-0.5 h-auto max-w-full flex-wrap justify-start gap-0.5 overflow-visible max-sm:w-full" data-yunui="segmented" data-orientation="horizontal"><span aria-hidden="true" data-yunui="tabs-indicator" class="pointer-events-none absolute left-0 top-0 h-(--pill-h) w-(--pill-w) translate-x-(--pill-x) translate-y-(--pill-y) rounded-full bg-(--tray-selected,var(--bg-card)) opacity-(--pill-o,0) ring-1 ring-(--tray-selected-ring,var(--border-subtle)) data-[ready=true]:transition-[translate,width,height] data-[ready=true]:duration-(--dur-slow) data-[ready=true]:ease-(--ease-standard) motion-reduce:transition-none!"></span><button type="button" role="tab" aria-selected="false" data-state="inactive" data-disabled="" disabled="" class="transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) focus-ring-inset disabled:pointer-events-none disabled:opacity-50 data-[state=inactive]:hover:text-foreground yunui-tab-trigger relative z-10 inline-flex h-6 items-center justify-center gap-1.5 rounded-full px-2.5 py-0 text-xs font-medium whitespace-nowrap max-sm:h-8 max-sm:flex-1 data-[state=active]:bg-transparent data-[state=active]:text-[color:var(--brand-ink,var(--text-primary))] data-[state=active]:shadow-none data-[state=inactive]:text-soft" data-orientation="horizontal">Alpha</button><button type="button" role="tab" aria-selected="false" data-state="inactive" data-disabled="" disabled="" class="transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) focus-ring-inset disabled:pointer-events-none disabled:opacity-50 data-[state=inactive]:hover:text-foreground yunui-tab-trigger relative z-10 inline-flex h-6 items-center justify-center gap-1.5 rounded-full px-2.5 py-0 text-xs font-medium whitespace-nowrap max-sm:h-8 max-sm:flex-1 data-[state=active]:bg-transparent data-[state=active]:text-[color:var(--brand-ink,var(--text-primary))] data-[state=active]:shadow-none data-[state=inactive]:text-soft" title="the b" data-orientation="horizontal">Beta</button><button type="button" role="tab" aria-selected="false" data-state="inactive" data-disabled="" disabled="" class="transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) focus-ring-inset disabled:pointer-events-none disabled:opacity-50 data-[state=inactive]:hover:text-foreground yunui-tab-trigger relative z-10 inline-flex h-6 items-center justify-center gap-1.5 rounded-full px-2.5 py-0 text-xs font-medium whitespace-nowrap max-sm:h-8 max-sm:flex-1 data-[state=active]:bg-transparent data-[state=active]:text-[color:var(--brand-ink,var(--text-primary))] data-[state=active]:shadow-none data-[state=inactive]:text-soft" data-orientation="horizontal">Gamma</button></div></div>"`);
  });

  it("is one tab stop on the chosen segment, and the arrows choose as they go, round the ends", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    render(<Host start="b" told={told} />);
    screen.getByText("before").focus();
    await user.tab();
    await waitFor(() => expect(document.activeElement).toBe(tab("Beta")));
    for (const [key, to] of [["{ArrowRight}", "Gamma"], ["{ArrowRight}", "Alpha"], ["{ArrowLeft}", "Gamma"], ["{Home}", "Alpha"], ["{End}", "Gamma"], ["{PageUp}", "Alpha"], ["{PageDown}", "Gamma"]] as const) {
      await user.keyboard(key);
      await waitFor(() => expect(document.activeElement).toBe(tab(to)));
      expect(tab(to)).toHaveAttribute("aria-selected", "true");
    }
    await user.keyboard("{ArrowUp}{ArrowDown}{Control>}{ArrowLeft}{/Control}");
    await act(() => new Promise((done) => setTimeout(done, 5)));
    expect(document.activeElement).toBe(tab("Gamma"));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByText("after"));
    await user.tab({ shift: true });
    await waitFor(() => expect(document.activeElement).toBe(tab("Gamma")));
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByText("before"));
  });

  it("chooses on a primary press, Enter and Space, not on another button, and never when off", async () => {
    const told = vi.fn();
    const user = userEvent.setup();
    const { unmount } = render(<Host told={told} />);
    fireEvent.mouseDown(tab("Beta"), { button: 2 });
    fireEvent.mouseDown(tab("Beta"), { button: 0, ctrlKey: true });
    expect(told).not.toHaveBeenCalled();
    fireEvent.mouseDown(tab("Beta"), { button: 0 });
    expect(told.mock.calls).toEqual([["b"]]);
    await user.click(tab("Gamma"));
    expect(told.mock.calls).toEqual([["b"], ["c"]]);
    unmount();
    told.mockClear();
    render(<Host told={told} disabled />);
    await user.click(tab("Beta"));
    screen.getByText("before").focus();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByText("after"));
    expect(told).not.toHaveBeenCalled();
  });

  it("enters a tray with nothing chosen on its first segment, and Enter chooses there", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    render(<Segmented options={options} value="x" onChange={told} />);
    await user.tab();
    await waitFor(() => expect(document.activeElement).toBe(tab("Alpha")));
    expect(told).toHaveBeenLastCalledWith("a");
    told.mockClear();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(told.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
});
