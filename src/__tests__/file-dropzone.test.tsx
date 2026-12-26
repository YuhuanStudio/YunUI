import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { FileDropzone } from "../primitives/file-dropzone";
import type { UploadItem } from "../primitives/file-list";
import { formatBytes } from "../lib/format";

const file = (name: string, type: string, size = 10) => new File([new Uint8Array(size)], name, { type });
const drop = (files: File[]) => fireEvent.drop(screen.getAllByRole("button")[0], { dataTransfer: { files } });

describe("formatBytes", () => {
    it("counts in thousands, in the locale's words", () => {
        expect([formatBytes(0), formatBytes(999), formatBytes(1536), formatBytes(25_000_000)]).toEqual(["0 bytes", "999 bytes", "1.5 kB", "25 MB"]);
    });
});

describe("FileDropzone limits", () => {
    it("turns away the wrong kind, the too large and the too many, each with its reason", () => {
        const onFiles = vi.fn(), onReject = vi.fn();
        render(<FileDropzone multiple accept="image/*,.pdf" maxSize={1000} maxFiles={2} onFiles={onFiles} onReject={onReject} />);
        drop([file("a.png", "image/png"), file("b.zip", "application/zip"), file("c.pdf", "", 2000), file("d.pdf", ""), file("e.png", "image/png")]);
        expect(onFiles.mock.calls[0][0].map((f: File) => f.name)).toEqual(["a.png", "d.pdf"]);
        expect(onReject.mock.calls[0][0].map((r: { code: string }) => r.code)).toEqual(["type", "size", "count"]);
        const said = screen.getByRole("status");
        expect(said).toHaveTextContent("b.zip: This kind of file is not accepted");
        expect(said).toHaveTextContent("c.pdf: Larger than 1 kB");
        expect(said).toHaveTextContent("e.png: No more than 2 files");
        fireEvent.click(screen.getByRole("button", { name: "Dismiss b.zip" }));
        expect(said).not.toHaveTextContent("b.zip");
        drop([file("f.png", "image/png")]);
        expect(said).toBeEmptyDOMElement();
    });

    it("takes pasted files, but not from a text field", () => {
        const onFiles = vi.fn();
        render(<><input aria-label="x" /><FileDropzone paste onFiles={onFiles} /></>);
        const clipboardData = { files: [file("shot.png", "image/png")] };
        fireEvent.paste(screen.getByRole("textbox"), { clipboardData });
        expect(onFiles).not.toHaveBeenCalled();
        fireEvent.paste(document.body, { clipboardData });
        expect(onFiles).toHaveBeenCalledOnce();
    });

    it("lists the host's files with progress, retry and remove", async () => {
        const onRetry = vi.fn();
        function Host() {
            const [items, setItems] = useState<UploadItem[]>([
                { id: "1", name: "a.csv", size: 2000, progress: 40 },
                { id: "2", name: "b.csv", status: "error", error: "The server refused it." },
            ]);
            return (
                <>
                    <button type="button" onClick={() => setItems(([a, b]) => [{ ...a, progress: 100 }, b])}>finish</button>
                    <FileDropzone onFiles={() => {}} items={items} onRetry={onRetry} onRemove={(id) => setItems((all) => all.filter((i) => i.id !== id))} />
                </>
            );
        }
        const { container } = render(<Host />);
        expect(screen.getByRole("progressbar", { name: "Uploading a.csv" })).toHaveAttribute("aria-valuenow", "40");
        expect(container).toHaveTextContent("2 kB");
        expect(container).toHaveTextContent("The server refused it.");
        fireEvent.click(screen.getByRole("button", { name: "Retry b.csv" }));
        expect(onRetry).toHaveBeenCalledWith("2");
        await act(async () => fireEvent.click(screen.getByText("finish")));
        expect(screen.queryByRole("progressbar")).toBeNull();
        expect(container).toHaveTextContent("Uploaded");
        fireEvent.click(screen.getByRole("button", { name: "Remove a.csv" }));
        expect(container).not.toHaveTextContent("a.csv");
    });
});
