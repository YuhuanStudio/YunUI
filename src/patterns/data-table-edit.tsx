"use client";

// The field of an editable DataTable cell, fetched when a cell is first pointed at or focused. Not exported from the
// package.

import { useEffect, useId, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { cn } from "../lib/cn";
import { fieldClass, panelClass } from "../primitives/parts";

export interface EditFieldProps {
    /** What the field opens with. */
    value: string;
    type: "text" | "number";
    name: string;
    /** A column that reads from the end: the field grows towards the start, never past the row. */
    end: boolean;
    /** Said when a commit is refused without words of its own. */
    failed: string;
    validate?: (next: string) => string | null;
    onCommit: (next: string) => void | Promise<void>;
    /** `refocus` when the focus was in the field, so it goes back to the cell. */
    onDone: (refocus: boolean) => void;
}

export function EditField({ value, type, name, end, failed, validate, onCommit, onDone }: EditFieldProps) {
    const input = useRef<HTMLInputElement>(null);
    const [from] = useState(value);
    const [draft, setDraft] = useState(value);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const done = useRef(false);
    const waiting = useRef(false);
    const errorId = useId();

    useEffect(() => {
        input.current?.focus();
        input.current?.select();
    }, []);

    const close = () => {
        if (done.current) return;
        done.current = true;
        onDone(document.activeElement === input.current);
    };
    const refuse = (reason: unknown) => {
        waiting.current = false;
        setBusy(false);
        setError((reason instanceof Error && reason.message) || failed);
    };
    const commit = () => {
        if (done.current || waiting.current) return;
        // a number field gives "" for what it cannot read, which is not the reader asking to clear it
        if (input.current?.validity.badInput) return setError(failed);
        const next = input.current!.value;
        if (next === from) return close();
        const wrong = validate?.(next);
        if (wrong) return setError(wrong);
        setError(null);
        try {
            const result = onCommit(next);
            if (!result) return close();
            waiting.current = true;
            setBusy(true);
            result.then(close, refuse);
        } catch (reason) {
            refuse(reason);
        }
    };

    return (
        // a layer of its own while it is open: Escape gives up the field and not the dialog it may be in
        <Popover.Root open>
            <Popover.Anchor asChild>
                <input
                    ref={input}
                    type={type}
                    step={type === "number" ? "any" : undefined}
                    value={draft}
                    readOnly={busy}
                    aria-label={name}
                    aria-busy={busy || undefined}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className={cn(
                        fieldClass({ size: "sm", invalid: !!error }),
                        "yunui-dt-field absolute top-1/2 w-[calc(100%+0.75rem)] min-w-20 -translate-y-1/2 px-2 text-ui [text-align:inherit] max-md:text-base pointer-coarse:h-11",
                        end ? "-end-1.5" : "-start-1.5",
                        // no spinner: it would take the room of the number
                        "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none",
                        busy && "opacity-60",
                    )}
                    onChange={(event) => { setDraft(event.target.value); setError(null); }}
                    onBlur={commit}
                    onKeyDown={(event) => {
                        if (event.nativeEvent.isComposing) return;
                        if (event.key === "Enter") {
                            event.preventDefault();
                            commit();
                        } else if (event.key === "Escape") {
                            event.preventDefault();
                            event.stopPropagation();
                            close();
                        }
                    }}
                />
            </Popover.Anchor>
            <Popover.Portal>
                <Popover.Content
                    side="bottom"
                    align="start"
                    sideOffset={4}
                    collisionPadding={8}
                    role="presentation"
                    className={cn(panelClass, "z-[120] max-w-64 px-2.5 py-1 text-xs text-error", !error && "sr-only")}
                    onOpenAutoFocus={(event) => event.preventDefault()}
                    onCloseAutoFocus={(event) => event.preventDefault()}
                    onEscapeKeyDown={(event) => { event.preventDefault(); close(); }}
                    onInteractOutside={(event) => event.preventDefault()}
                >
                    <span id={errorId} role="alert">{error}</span>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
}
