import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { englishUseT } from "../adapters/default-messages";
import { DeleteConfirmModal } from "../primitives/modal";

describe("default English", () => {
    it("has a word for every key a component reads, so no key is ever shown", () => {
        const missing: string[] = [];
        // Vite expands this call where it stands; the package carries no types for it.
        // @ts-expect-error import.meta.glob
        const sources: Record<string, string> = import.meta.glob("../**/*.tsx", { query: "?raw", import: "default", eager: true });
        for (const [file, text] of Object.entries(sources)) {
            if (/__tests__|_deferred|adapters|\.test\./.test(file)) continue;
            const spaces = [...text.matchAll(/useT\(["']([\w.]+)["']\)/g)].map((m) => m[1]);
            if (!spaces.length) continue;
            // t("key") and t("key", {…}); a string as second argument is a fallback of its own.
            for (const [, key] of text.matchAll(/\bt\(["'](\w+)["'](?!\s*,\s*["'`])/g)) {
                if (spaces.every((space) => englishUseT(space)(key) === key)) missing.push(`${file}: ${key}`);
            }
        }
        expect(missing).toEqual([]);
    });
    it("fills in values and keeps one function per namespace", () => {
        expect(englishUseT("components.confirmModal")("deleteMessage", { item: "Draft" })).toContain("Draft");
        expect(englishUseT("common.select")).toBe(englishUseT("common.select"));
        expect(englishUseT("host")("some.key")).toBe("some.key");
    });
    it("shows words in a confirmation without a provider", () => {
        render(<DeleteConfirmModal isOpen onClose={() => {}} onConfirm={() => {}} itemName="Draft" />);
        expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
        expect(screen.queryByText("deleteQuestion")).toBeNull();
    });
});
