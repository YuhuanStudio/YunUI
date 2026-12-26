"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useYunUI } from "../adapters/context";
import { ConfirmShell } from "./modal/ConfirmModal";
import type { ModalLayer } from "./modal/Modal";
import type { ConfirmModalVariant } from "./modal/types";
import { FieldError } from "./parts";

// =====================================================
// CONFIRM
// `await confirm(...)` in place of the browser's own. One `<ConfirmHost />` draws the dialog, as `<Toaster />` draws
// toasts; calls made while one is open wait their turn.
// =====================================================

export interface ConfirmOptions {
    /** @defaultValue "Are you sure?" */
    title?: string;
    message?: ReactNode;
    /** @defaultValue "warning" */
    variant?: ConfirmModalVariant;
    confirmText?: string;
    cancelText?: string;
    /**
     * Work done on Confirm while the dialog shows it is busy. The dialog closes when it resolves; when it rejects the
     * dialog stays, says why, and Confirm tries again.
     */
    action?: () => unknown;
    /** What to say when `action` rejects. @defaultValue the error's message */
    errorText?: (error: unknown) => ReactNode;
}

interface Request {
    id: number;
    options: ConfirmOptions;
    resolve: (confirmed: boolean) => void;
}

let queue: readonly Request[] = [];
/** Mounted hosts; only the first draws, so two of them never show one question twice. */
const hosts: Array<() => void> = [];
let nextId = 0;

const emit = () => hosts.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
    hosts.push(listener);
    return () => {
        hosts.splice(hosts.indexOf(listener), 1);
        // nobody is left to ask: everything waiting is a "no"
        if (!hosts.length) {
            const dropped = queue;
            queue = [];
            dropped.forEach((request) => request.resolve(false));
        }
    };
};
const head = () => queue[0];
const nothing = () => undefined;

function answer(request: Request, confirmed: boolean) {
    if (!queue.includes(request)) return;
    queue = queue.filter((each) => each !== request);
    request.resolve(confirmed);
    emit();
}

/**
 * Asks, and resolves `true` on Confirm and `false` on Cancel, Escape or the backdrop. A string is the question itself,
 * so `confirm("Delete it?")` reads as the browser's did. Needs a mounted `<ConfirmHost />`; without one the browser's
 * own dialog is used.
 */
export function confirm(question: string | ConfirmOptions): Promise<boolean> {
    const options: ConfirmOptions = typeof question === "string" ? { message: question } : question;
    if (!hosts.length) {
        if (typeof window === "undefined") return Promise.resolve(false);
        console.warn("confirm(): no <ConfirmHost /> is mounted; the browser's own dialog is used.");
        const text = typeof options.message === "string" ? options.message : options.title ?? "";
        if (!window.confirm(text)) return Promise.resolve(false);
        return Promise.resolve(options.action?.()).then(() => true);
    }
    return new Promise((resolve) => {
        queue = [...queue, { id: ++nextId, options, resolve }];
        emit();
    });
}

// The question is often asked from inside a dialog. Without a place on that dialog's stack, its focus trap takes the
// focus back and a press on an answer closes it. Keys, presses and focus stay the window's own business.
const stay = (event: Event) => event.preventDefault();
const layer: ModalLayer = {
    window: (content, focus) => (
        <Dialog.Root open>
            <Dialog.Content asChild onOpenAutoFocus={(event) => { stay(event); focus(); }} onEscapeKeyDown={stay} onInteractOutside={stay}>
                {content}
            </Dialog.Content>
        </Dialog.Root>
    ),
    title: (heading) => <Dialog.Title asChild>{heading}</Dialog.Title>,
    description: (body) => <Dialog.Description asChild>{body}</Dialog.Description>,
};

function Asked({ request }: { request: Request }) {
    const t = useYunUI().useT("components.confirmModal");
    // a host whose messages predate a key gets English, never the key
    const word = (key: string, english: string) => {
        const said = t(key);
        return said.endsWith(key) ? english : said;
    };
    const { title, message, variant, confirmText, cancelText, action, errorText } = request.options;
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState<{ error: unknown }>();
    const live = useRef(true);
    useEffect(() => {
        live.current = true;
        return () => {
            live.current = false;
        };
    }, []);

    const run = async () => {
        if (!action) return answer(request, true);
        setBusy(true);
        setFailed(undefined);
        try {
            await action();
            answer(request, true);
        } catch (error) {
            if (!live.current) return;
            setFailed({ error });
            setBusy(false);
        }
    };

    const why = failed && (errorText?.(failed.error) ?? ((failed.error instanceof Error && failed.error.message) || word("failed", "Something went wrong. Try again.")));

    return (
        <ConfirmShell
            layer={layer}
            isOpen
            title={title ?? word("confirmTitle", "Are you sure?")}
            message={
                <>
                    {message}
                    {/* there from the start, so that the reason is announced when it arrives */}
                    <div role="alert">{why && <FieldError>{why}</FieldError>}</div>
                </>
            }
            variant={variant}
            confirmText={confirmText}
            cancelText={cancelText}
            isLoading={busy}
            onConfirm={() => void run()}
            onClose={() => answer(request, false)}
        />
    );
}

/** Mount once, near the root, beside `<Toaster />`. */
export function ConfirmHost() {
    // one subscription for the life of the host: a new one each render would read as the last host leaving
    const [self] = useState(() => {
        const host = {
            listener: undefined as (() => void) | undefined,
            subscribe: (listener: () => void) => subscribe((host.listener = listener)),
        };
        return host;
    });
    const request = useSyncExternalStore(self.subscribe, head, nothing);
    if (!request || (self.listener && hosts[0] !== self.listener)) return null;
    return <Asked key={request.id} request={request} />;
}
