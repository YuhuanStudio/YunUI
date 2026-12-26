"use client";

import { useEffect, useId, useState, type ClipboardEvent, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, KeyRound } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { Badge } from "../primitives/badge";
import { Button } from "../primitives/button";
import { FieldError } from "../primitives/parts";
import { PasswordInput } from "../primitives/password-input";
import { Input } from "../primitives/input";
import { Label } from "../primitives/label";
import { TextShimmer } from "../primitives/text-shimmer";

export type CredentialSetupStatus = "idle" | "connecting" | "connected" | "failed";

export interface CredentialField {
    /** Key of the value handed to `onConnect`. */
    id: string;
    label: string;
    /** Where to find it. */
    hint?: ReactNode;
    /** A page where it is found. */
    href?: string;
    linkLabel?: string;
    placeholder?: string;
    /** The host's complaint about this value. */
    error?: string;
    optional?: boolean;
    /** `false` for a value that is not secret (an id, a region, an address): a plain field that shows what was typed. @defaultValue true */
    secret?: boolean;
    /** The variable's name in a pasted `.env` block ("SERVICE_API_KEY"); `id` also matches. */
    env?: string;
    /** Recognises this secret by its shape, so one pasted into the wrong field moves here. */
    matches?: (value: string) => boolean;
    /** What the host shows once connected ("••••3f9a"). The component keeps no value. */
    masked?: string;
}

export interface CredentialSetupLabels {
    connect?: string;
    connecting?: string;
    connected?: string;
    failed?: string;
    replace?: string;
    required?: string;
    optional?: string;
    getKey?: string;
    show?: (field: string) => string;
    hide?: (field: string) => string;
    moved?: (field: string) => string;
}

const LABELS: Required<CredentialSetupLabels> = {
    connect: "Connect",
    connecting: "Connecting…",
    connected: "Connected",
    failed: "Couldn’t connect. Check the values and try again.",
    replace: "Replace keys",
    required: "Paste a value to continue.",
    optional: "Optional",
    getKey: "Get it",
    show: (field) => `Show ${field}`,
    hide: (field) => `Hide ${field}`,
    moved: (field) => `That looked like ${field}, so it was put there.`,
};

export interface CredentialSetupProps {
    title: ReactNode;
    description?: ReactNode;
    /** The service's mark. */
    icon?: ReactNode;
    fields: readonly CredentialField[];
    /** @defaultValue "idle" */
    status?: CredentialSetupStatus;
    /** Why it failed. */
    reason?: ReactNode;
    /** Gets the trimmed values once. Keep them out of logs and state you persist. */
    onConnect?: (values: Record<string, string>) => void;
    /** Shows "Replace keys" once connected; the host then sets `status` back to "idle". */
    onReplace?: () => void;
    labels?: CredentialSetupLabels;
    className?: string;
}

/**
 * Connect a service with named secrets. The values live only in the fields, and are dropped once connected.
 * Adapts Beautiful UI's `CredentialSetup.tsx` (commit d89776f, MIT).
 */
export function CredentialSetup({ title, description, icon, fields, status = "idle", reason, onConnect, onReplace, labels, className }: CredentialSetupProps) {
    const L = mergeLabels(LABELS, labels);
    const uid = useId();
    const [values, setValues] = useState<Record<string, string>>({});
    const [missing, setMissing] = useState<string[]>([]);
    const [moved, setMoved] = useState<string>();
    const connecting = status === "connecting";
    const connected = status === "connected";

    useEffect(() => {
        if (connected) setValues({});
    }, [connected]);

    const write = (next: Record<string, string>) => {
        setValues((current) => ({ ...current, ...next }));
        setMissing((current) => current.filter((id) => !next[id]));
    };

    const paste = (field: CredentialField, event: ClipboardEvent<HTMLInputElement>) => {
        if (connecting) return;
        const text = event.clipboardData.getData("text");
        const found: Record<string, string> = {};
        for (const line of text.split(/\r?\n/)) {
            const match = /^\s*(?:export\s+)?([\w.-]+)\s*=\s*(.*?)\s*$/.exec(line);
            const target = match && fields.find((item) => item.env === match[1] || item.id === match[1]);
            if (target) found[target.id] = match[2].replace(/^(["'])(.*)\1$/, "$2");
        }
        if (Object.keys(found).length) {
            event.preventDefault();
            setMoved(undefined);
            write(found);
            return;
        }
        const value = text.trim();
        const other = field.matches?.(value) ? undefined : fields.find((item) => item.id !== field.id && item.matches?.(value));
        if (!other) return setMoved(undefined);
        event.preventDefault();
        setMoved(other.id);
        write({ [other.id]: value });
        document.getElementById(`${uid}-${other.id}`)?.focus();
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (connecting || !onConnect) return;
        const trimmed = Object.fromEntries(fields.map((field) => [field.id, (values[field.id] ?? "").trim()]));
        const empty = fields.filter((field) => !field.optional && !trimmed[field.id]).map((field) => field.id);
        setMissing(empty);
        setMoved(undefined);
        if (empty.length) document.getElementById(`${uid}-${empty[0]}`)?.focus();
        else onConnect(trimmed);
    };

    return (
        <section data-yunui="credential-setup" data-status={status} aria-labelledby={`${uid}-title`} className={cn("w-full min-w-0 max-w-md rounded-2xl border border-border bg-card p-4", className)}>
            <div className="flex min-w-0 items-start gap-2">
                <span className="flex h-5 w-4 shrink-0 items-center justify-center text-muted-foreground [&_img]:size-4 [&_svg]:size-4">{icon ?? <KeyRound aria-hidden />}</span>
                <div className="min-w-0 flex-1">
                    <h3 id={`${uid}-title`} className="m-0 break-words text-sm font-semibold text-foreground">{title}</h3>
                    {description != null ? <p className="m-0 mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
                </div>
                <span role="status" className="shrink-0">{connected ? <Badge variant="success">{L.connected}</Badge> : null}</span>
            </div>

            {connected ? (
                <>
                    <dl className="m-0 mt-3 flex flex-col gap-2 text-ui">
                        {fields.map((field) => (
                            <div key={field.id} className="flex min-w-0 items-baseline justify-between gap-3">
                                <dt className="min-w-0 break-words text-soft">{field.label}</dt>
                                <dd className="m-0 min-w-0 truncate font-mono text-xs text-muted-foreground">{field.masked ?? "••••••••"}</dd>
                            </div>
                        ))}
                    </dl>
                    {onReplace ? <Button type="button" size="sm" variant="secondary" onClick={onReplace} className="mt-3">{L.replace}</Button> : null}
                </>
            ) : (
                <form noValidate onSubmit={submit} className="mt-3 flex flex-col gap-3">
                    {fields.map((field) => {
                        const id = `${uid}-${field.id}`;
                        const error = field.error ?? (missing.includes(field.id) ? L.required : undefined);
                        const note = moved === field.id;
                        const shared = {
                            id,
                            value: values[field.id] ?? "",
                            placeholder: field.placeholder,
                            error,
                            readOnly: connecting,
                            required: !field.optional,
                            autoComplete: "off",
                            spellCheck: false,
                            autoCapitalize: "off",
                            "aria-describedby": field.hint != null || note ? `${id}-hint` : undefined,
                            onPaste: (event: ClipboardEvent<HTMLInputElement>) => paste(field, event),
                            onChange: (event: { target: { value: string } }) => { setMoved(undefined); write({ [field.id]: event.target.value }); },
                        };
                        return (
                            <div key={field.id} className="min-w-0">
                                <div className="mb-1.5 flex min-w-0 items-baseline justify-between gap-2 text-xs">
                                    <Label htmlFor={id} className="mb-0 min-w-0 break-words">
                                        {field.label}
                                        {field.optional ? <span className="font-normal"> · {L.optional}</span> : null}
                                    </Label>
                                    {field.href ? (
                                        <a href={field.href} target="_blank" rel="noreferrer" className="hit-area relative inline-flex shrink-0 items-center gap-0.5 rounded-md text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-ring">
                                            {field.linkLabel ?? L.getKey}
                                            <ArrowUpRight aria-hidden className="size-3" />
                                        </a>
                                    ) : null}
                                </div>
                                {field.secret === false
                                    ? <Input {...shared} />
                                    : <PasswordInput {...shared} labels={{ show: L.show(field.label), hide: L.hide(field.label) }} />}
                                {field.hint != null || note ? (
                                    <p id={`${id}-hint`} aria-live="polite" className="m-0 mt-1 break-words text-xs text-muted-foreground">{note ? L.moved(field.label) : field.hint}</p>
                                ) : null}
                            </div>
                        );
                    })}
                    {status === "failed" ? <div role="alert"><FieldError>{reason ?? L.failed}</FieldError></div> : null}
                    <div className="flex min-h-7 flex-wrap items-center justify-end gap-2">
                        {connecting ? <span role="status" className="mr-auto text-ui font-medium"><TextShimmer text={L.connecting} /></span> : null}
                        <Button type="submit" size="sm" variant="primary" disabled={connecting || !onConnect}>{L.connect}</Button>
                    </div>
                </form>
            )}
        </section>
    );
}
