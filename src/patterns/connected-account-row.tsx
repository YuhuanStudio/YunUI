"use client";

import { isValidElement, type ReactNode } from "react";
import { SpinnerGlyph } from "../primitives/spinner";
import { cn } from "../lib/cn";
import { TextAction } from "../primitives/parts";
import { rowBoxClass, useInRowList } from "./row-list";

// =====================================================
// CONNECTED ACCOUNT ROW
// A row in a "connected accounts / integrations" list: a provider avatar (image
// or a glyph in a ring) with a small provider badge overlay, the account name +
// an optional sub-name, a detail line (username / email), a connected-time
// footer, and a disconnect button. Presentation only — the host owns the unlink.
// =====================================================

export interface ConnectedAccountRowProps {
    /** Provider glyph or brand mark, standing bare when there's no avatar image. */
    icon?: ReactNode;
    /** Small provider badge overlaid bottom-right. Left out when it would only repeat `icon`. */
    badge?: ReactNode;
    /** Avatar image URL; falls back to `icon`. */
    avatarUrl?: string;
    name: ReactNode;
    /** A faint "· extra" after the name. */
    subname?: ReactNode;
    /** Detail line — e.g. @username or an email. */
    detail?: ReactNode;
    /** Host-formatted connected time, on the third line. */
    time?: ReactNode;
    onUnlink?: () => void;
    unlinking?: boolean;
    /** Name of the button. Also its words when `unlinkText` is left out. @defaultValue "Disconnect" */
    unlinkLabel?: string;
    /** The words on the button, when `unlinkLabel` says more ("Disconnect GitHub"). */
    unlinkText?: string;
    /** Where the host puts its own control: a "Connect" button, a switch. Beside the disconnect button when both are given. */
    action?: ReactNode;
    className?: string;
}

export function ConnectedAccountRow({
    icon,
    badge,
    avatarUrl,
    name,
    subname,
    detail,
    time,
    onUnlink,
    unlinking,
    unlinkLabel,
    unlinkText,
    action,
    className,
}: ConnectedAccountRowProps) {
    const listed = useInRowList();
    // The same glyph over itself says nothing: a provider mark belongs on a picture or on a different glyph.
    const repeats = !avatarUrl && isValidElement(badge) && isValidElement(icon) && badge.type === icon.type;
    // Under 22rem the button stands level with the name, and the address and time get the whole width under both;
    // under 15rem there is no room beside a name and it goes to the third line. Decided by the row's own width, in CSS, so nothing moves after load.
    const stacks = detail != null || time != null;
    const whole = [detail, time].filter((x) => typeof x === "string").join(" · ") || undefined;
    return (
        <div className={cn(!listed && rowBoxClass, "@container grid min-h-11 w-full grid-cols-[auto_minmax(0,1fr)_auto] content-center items-center gap-x-2 p-3", className)}>
            <div className="relative col-start-1 row-span-3 row-start-1 shrink-0">
                {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarUrl} alt="" className="size-8 rounded-full object-cover ring-1 ring-border" />
                ) : (
                    <span className="flex size-8 items-center justify-center text-muted-foreground [&>svg]:size-5">{icon}</span>
                )}
                {badge != null && !repeats && (
                    <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full border border-border bg-popover [&>svg]:size-2.5">
                        {badge}
                    </span>
                )}
            </div>
            <div className={cn("col-start-2 row-start-1 flex min-w-0 items-center gap-1.5", stacks && "@max-[15rem]:col-end-4")}>
                <span title={typeof name === "string" ? name : undefined} className="min-w-0 max-w-full shrink-0 truncate text-ui font-medium capitalize text-foreground">{name}</span>
                {subname != null && <span className="min-w-0 truncate text-xs text-muted-foreground">· {subname}</span>}
            </div>
            {detail != null && (
                // one line when narrow: an address is cut with an ellipsis, never broken
                <div title={whole} className="col-start-2 row-start-2 min-w-0 line-clamp-2 break-words text-xs text-muted-foreground @max-[22rem]:col-end-4 @max-[22rem]:block @max-[22rem]:truncate">{detail}</div>
            )}
            {time != null && (
                <div title={typeof time === "string" ? time : undefined} className="col-start-2 row-start-3 min-w-0 truncate text-xs tabular-nums text-muted-foreground @max-[22rem]:col-end-4">{time}</div>
            )}
            {(onUnlink || action != null) && (
                <div className={cn("col-start-3 row-span-3 row-start-1 flex items-center gap-2 justify-self-end", onUnlink && "-mr-1", stacks && "@max-[22rem]:row-span-1 @max-[22rem]:-my-1 @max-[15rem]:row-start-3")}>
                    {action}
                    {onUnlink && (
                        <TextAction size="md" tone="danger" aria-label={unlinkText ? unlinkLabel : undefined} onClick={onUnlink} disabled={unlinking} aria-busy={unlinking || undefined}>
                            {unlinking && <SpinnerGlyph />}
                            {unlinkText ?? unlinkLabel ?? "Disconnect"}
                        </TextAction>
                    )}
                </div>
            )}
        </div>
    );
}
