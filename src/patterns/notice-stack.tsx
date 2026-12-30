"use client";

// States that are still so (the connection is gone, a download runs, a key is wanted), stacked. Unlike a toast,
// nothing leaves by itself: a notice goes when the host stops passing it.
import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../lib/cn";
import { IconAction, TextAction } from "../primitives/parts";
import { Progress } from "../primitives/progress";

export type NoticeTone = "neutral" | "info" | "success" | "warning" | "error";

export interface Notice {
    /** The same state keeps the same id. */
    id: string;
    /** The dot before the title; `error` is also read out at once, and stands on top. @defaultValue "neutral" */
    tone?: NoticeTone;
    /** What is so. Read out once, when the notice arrives or its tone changes. */
    title: string;
    /** A second, quiet line. */
    detail?: React.ReactNode;
    /** Percent done, 0 to 100. Its changes are not read out. */
    progress?: number;
    /** What can be done about it: a small button or link. */
    action?: React.ReactNode;
    /** Shows a dismiss button. The host then stops passing the notice. */
    onDismiss?: () => void;
}

export interface NoticeStackLabels {
    /** Name of the group. */
    region?: string;
    dismiss?: string;
    /** On the button that opens the stack. */
    more?: (count: number) => string;
    /** On the button that closes it again. */
    less?: string;
}

export interface NoticeStackProps {
    notices: Notice[];
    /** All of them in sight, when the host holds it. */
    open?: boolean;
    /** @defaultValue false */
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    labels?: NoticeStackLabels;
    className?: string;
}

const DOT: Record<NoticeTone, string> = { neutral: "bg-(--text-tertiary)", info: "bg-(--info)", success: "bg-(--success)", warning: "bg-(--warning)", error: "bg-(--error)" };
const rank = (tone?: NoticeTone) => (tone === "error" ? 2 : tone === "warning" ? 1 : 0);
/** How long a notice takes to leave. */
const LEAVE = 160;

export function NoticeStack({ notices, open: asked, defaultOpen = false, onOpenChange, labels, className }: NoticeStackProps) {
    const [own, setOwn] = React.useState(defaultOpen);
    const many = notices.length > 1;
    const open = many && (asked ?? own);
    const setOpen = (next: boolean) => {
        setOwn(next);
        onOpenChange?.(next);
    };
    const root = React.useRef<HTMLDivElement>(null);
    const toggle = React.useRef<HTMLButtonElement>(null);

    // a notice that has ended stays for the length of its leaving
    const [seen, setSeen] = React.useState(notices);
    const [leaving, setLeaving] = React.useState<Notice[]>([]);
    const [first] = React.useState(() => new Set(notices.map((notice) => notice.id)));
    if (seen !== notices) {
        const here = new Set(notices.map((notice) => notice.id));
        const gone = seen.filter((notice) => !here.has(notice.id));
        setSeen(notices);
        if (gone.length || leaving.some((notice) => here.has(notice.id))) setLeaving([...leaving.filter((notice) => !here.has(notice.id)), ...gone]);
    }
    React.useEffect(() => {
        if (!leaving.length) return;
        const timer = setTimeout(() => {
            // the focus was on what has gone: keep it in the stack
            const lost = root.current?.querySelector("[data-leaving]")?.contains(document.activeElement);
            setLeaving([]);
            if (lost) root.current?.focus({ preventScroll: true });
        }, LEAVE);
        return () => clearTimeout(timer);
    }, [leaving]);

    // Said once for each notice and each change of its tone, never for a tick of its progress.
    const [said, setSaid] = React.useState({ status: "", alert: "" });
    const told = React.useRef(new Map<string, { tone?: NoticeTone; title: string }>());
    React.useEffect(() => {
        const fresh = notices.filter((notice) => told.current.get(notice.id)?.tone !== (notice.tone ?? "neutral"));
        const gone = [...told.current].filter(([id]) => !notices.some((notice) => notice.id === id));
        gone.forEach(([id]) => told.current.delete(id));
        fresh.forEach((notice) => told.current.set(notice.id, { tone: notice.tone ?? "neutral", title: notice.title }));
        if (!fresh.length && !gone.length) return;
        const next = (error: boolean, was: string) => {
            const words = fresh.filter((notice) => (notice.tone === "error") === error).map((notice) => notice.title).join(". ");
            // a region that still holds the words of something that ended would say them again
            return words || (gone.some(([, each]) => each.title === was) ? "" : was);
        };
        setSaid((was) => ({ status: next(false, was.status), alert: next(true, was.alert) }));
    }, [notices]);

    const all = [...notices, ...leaving.filter((old) => !notices.some((notice) => notice.id === old.id))];
    // the worst on top, and among equals the newest (the last given)
    const order = all.map((notice, at) => ({ notice, at })).sort((a, b) => rank(b.notice.tone) - rank(a.notice.tone) || b.at - a.at).map((each) => each.notice);
    const shown = open ? order : order.slice(0, 1);
    const under = open ? 0 : Math.max(0, notices.length - 1);

    return (
        <div
            ref={root}
            role="group"
            aria-label={labels?.region ?? "Notices"}
            tabIndex={-1}
            data-yunui="notice-stack"
            data-open={open || undefined}
            onKeyDown={(event) => {
                if (event.key !== "Escape" || !open || event.defaultPrevented) return;
                event.preventDefault();
                setOpen(false);
                // the button is drawn again in the closed stack
                requestAnimationFrame(() => toggle.current?.focus());
            }}
            className={cn("@container mx-auto flex w-full max-w-md flex-col outline-none", !order.length && "hidden", className)}
        >
            <span role="status" className="sr-only">{said.status}</span>
            <span role="alert" className="sr-only">{said.alert}</span>
            {open && (
                <TextAction size="md" aria-expanded className="mb-1 self-center border border-border bg-popover shadow-raised" ref={toggle} onClick={() => setOpen(false)}>
                    {labels?.less ?? "Show less"}
                </TextAction>
            )}
            {/* the edges of those behind, two at most, peeking over the top one */}
            {under > 1 && <div aria-hidden className="mx-6 -mb-2.5 h-4 rounded-2xl border border-border bg-popover" />}
            {under > 0 && <div aria-hidden onClick={() => setOpen(true)} className="relative mx-3 -mb-2.5 h-4 rounded-2xl border border-border bg-popover" />}
            <ul className={cn("relative m-0 flex list-none flex-col gap-1.5 p-0", open && "max-h-[50dvh] overflow-y-auto overscroll-contain")}>
                {shown.map((notice) => {
                    const gone = !notices.some((each) => each.id === notice.id);
                    const tone = notice.tone ?? "neutral";
                    return (
                        <li
                            key={notice.id}
                            data-tone={tone}
                            data-leaving={gone || undefined}
                            inert={gone || undefined}
                            className={cn(
                                "flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-2xl border border-border bg-popover py-2 pe-2 ps-3.5 text-foreground shadow-raised",
                                gone ? "motion-exit" : !first.has(notice.id) && "motion-enter",
                            )}
                        >
                            <div className="flex min-w-0 flex-[1_1_12rem] items-start gap-2">
                                <span aria-hidden className={cn("mt-[0.4375rem] size-1.5 shrink-0 rounded-full", DOT[tone])} />
                                <div className="min-w-0 flex-1">
                                    <p className="m-0 break-words text-ui font-medium">{notice.title}</p>
                                    {notice.detail != null && <p className="m-0 break-words text-2xs text-muted-foreground">{notice.detail}</p>}
                                    {notice.progress !== undefined && <Progress value={notice.progress} label={notice.title} className="mt-1.5" />}
                                </div>
                            </div>
                            <div className="ms-auto flex shrink-0 items-center gap-1 empty:hidden">
                                {notice.action}
                                {!open && under > 0 && (
                                    <TextAction size="md" aria-expanded={false} ref={toggle} onClick={() => setOpen(true)}>
                                        {labels?.more?.(under) ?? `${under} more`}
                                    </TextAction>
                                )}
                                {notice.onDismiss && (
                                    <IconAction size="md" label={labels?.dismiss ?? "Dismiss"} onClick={notice.onDismiss}>
                                        <X />
                                    </IconAction>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
