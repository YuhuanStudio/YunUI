import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AccountMenu } from "../ai/account-menu";
import { ModelUsageRow } from "../ai/model-usage-row";
import { formatTokensShort } from "../lib/format";
import { Banner } from "../patterns/banner";
import { Alert, Badge, Tag } from "../primitives";
import { SegmentedBar } from "../primitives/segmented-bar";
import { toast, Toaster } from "../primitives/toast";

describe("Badge sizes and removal (Tag)", () => {
    it("md is Tag: 24px, cuts its text and names it, and removes", async () => {
        const remove = vi.fn();
        const { container } = render(<><Badge size="md" onRemove={remove} removeLabel="Drop">alpha</Badge><Tag>beta</Tag><Badge>gamma</Badge></>);
        const [md, tag, sm] = Array.from(container.children) as HTMLElement[];
        expect(md!.className).toContain("h-6");
        expect(tag!.className).toContain("h-6");
        expect(sm!.className).toContain("h-5");
        expect(screen.getByTitle("beta").className).toContain("truncate");
        expect(screen.queryByTitle("gamma")).toBeNull();
        await userEvent.click(screen.getByRole("button", { name: "Drop" }));
        expect(remove).toHaveBeenCalledOnce();
    });
});

describe("Alert actions, meta and dismiss (Banner)", () => {
    it("draws them, and dismisses", async () => {
        const dismiss = vi.fn();
        render(<Alert title="Heads up" meta="2 h ago" actions={<button type="button">Act</button>} onDismiss={dismiss} dismissLabel="Hide">Body</Alert>);
        expect(screen.getByRole("status")).toHaveTextContent("Heads up");
        expect(screen.getByText("2 h ago")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Act" })).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Hide" }));
        expect(dismiss).toHaveBeenCalledOnce();
    });

    it("a Banner has no role unless given, whatever its tone", () => {
        const { rerender } = render(<Banner tone="critical" title="Down" />);
        expect(screen.queryByRole("alert")).toBeNull();
        expect(screen.queryByRole("status")).toBeNull();
        rerender(<Banner tone="critical" title="Down" role="status" dismissible />);
        expect(screen.getByRole("status").className).toContain("surface-error"); // the faint tint an error keeps
        expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    });
});

describe("SegmentedBar as a progressbar", () => {
    it("announces the filled share, capped at all of it", () => {
        render(<SegmentedBar progressbar label="Fill" valueText="12 of 10" total={10} segments={[{ value: 12 }]} />);
        const bar = screen.getByRole("progressbar", { name: "Fill" });
        expect(bar).toHaveAttribute("aria-valuenow", "100");
        expect(bar).toHaveAttribute("aria-valuetext", "12 of 10");
    });
});

describe("token counts on usage surfaces", () => {
    it("are short", () => {
        expect([1200, 26_400, 1_200_000, 950, 999_999].map(formatTokensShort)).toEqual(["1.2K", "26.4K", "1.2M", "950", "1M"]);
        render(<ModelUsageRow name="m" tokens={1_200_000} />);
        expect(screen.getByText("1.2M tokens")).toBeInTheDocument();
    });
});

describe("AccountMenu without a picture", () => {
    it.each([
        [{ name: "Ada King Lovelace" }, "AL"],
        [{ email: "grace@example.test" }, "G"],
        [{ name: "王小明" }, "王"],
    ])("%o shows %s", (user, initials) => {
        render(<AccountMenu user={user} signInHref="#" />);
        expect(screen.getByRole("button")).toHaveTextContent(initials);
    });
});

describe("toast.loading", () => {
    it("draws its mark", async () => {
        render(<Toaster />);
        toast.loading("Saving");
        const title = await screen.findByText("Saving");
        expect(title.closest("li")!.querySelector("[data-icon] svg")).not.toBeNull();
    });
});
