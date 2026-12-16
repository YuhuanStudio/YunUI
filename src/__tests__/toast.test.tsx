import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  toaster: vi.fn(() => null),
}));

vi.mock("sonner", () => ({
  Toaster: mocks.toaster,
  toast: {
    message: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    loading: vi.fn(),
    dismiss: vi.fn(),
    promise: vi.fn(),
  },
}));

import { toast as sonner } from "sonner";
import { Toaster, toast } from "../primitives/toast";

describe("Toaster", () => {
  beforeEach(() => {
    mocks.toaster.mockClear();
  });

  it("keeps notification history from rendering empty collapsed card backs", () => {
    render(<Toaster />);

    expect(mocks.toaster).toHaveBeenCalledWith(
      expect.objectContaining({
        expand: true,
        position: "bottom-right",
        visibleToasts: 1,
      }),
      undefined,
    );
  });

  it("supports shell-safe offsets without losing YunUI toast styling", () => {
    render(
      <Toaster
        offset={{ bottom: 176, right: 16 }}
        mobileOffset={{ bottom: 152, right: 12 }}
        toastOptions={{ classNames: { toast: "custom-toast" } }}
      />,
    );

    expect(mocks.toaster).toHaveBeenCalledWith(
      expect.objectContaining({
        offset: { bottom: 176, right: 16 },
        mobileOffset: { bottom: 152, right: 12 },
        toastOptions: expect.objectContaining({
          classNames: expect.objectContaining({
            toast: "custom-toast",
            title: "text-sm font-medium",
          }),
        }),
      }),
      undefined,
    );
  });

  it("undo: a message with an Undo action that runs the callback", () => {
    const undo = vi.fn();
    toast.undo("Forgot it", undo);
    const [msg, opts] = vi.mocked(sonner.message).mock.calls[0] as unknown as [string, { duration: number; action: { label: string; onClick: () => void } }];
    expect(msg).toBe("Forgot it");
    expect(opts.action.label).toBe("Undo");
    expect(opts.duration).toBe(6000);
    opts.action.onClick();
    expect(undo).toHaveBeenCalledOnce();
  });
});

describe("toast action slot", () => {
  it("passes an action button, duration and id through to the toast", () => {
    const undo = vi.fn();
    toast.info("對話已清除", undefined, {
      action: { label: "復原", onClick: undo },
      duration: 8000,
      id: "clear",
    });
    const call = vi.mocked(sonner.info).mock.calls.at(-1)!;
    const options = call[1] as { action: { label: string; onClick: () => void }; duration: number; id: string };
    expect(call[0]).toBe("對話已清除");
    expect(options.action.label).toBe("復原");
    expect(options.duration).toBe(8000);
    expect(options.id).toBe("clear");
    options.action.onClick();
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it("adds no action keys when none is given", () => {
    toast.success("done");
    const options = vi.mocked(sonner.success).mock.calls.at(-1)![1] as Record<string, unknown>;
    expect(options).not.toHaveProperty("action");
    expect(options).not.toHaveProperty("duration");
  });
});
