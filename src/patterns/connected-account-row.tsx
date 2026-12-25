"use client";

import { isValidElement, type ReactNode } from "react";
import { SpinnerGlyph } from "../primitives/spinner";
import { cn } from "../lib/cn";
import { IconTile } from "../primitives/icon-tile";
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
    /** Provider glyph, shown in YunUI's rounded-square tile when there's no avatar image. */
    icon?: ReactNode;
    /** Small provider badge overlaid bottom-right. Left out when it would only repeat `icon`. */
    badge?: ReactNode;
    /** Avatar image URL; falls back to `icon` in a ring. */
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
    className,
}: ConnectedAccountRowProps) {
    const listed = useInRowList();
    // The same glyph over itself says nothing: a provider mark belongs on a picture or on a different glyph.
    const repeats = !avatarUrl && isValidElement(badge) && isValidElement(icon) && badge.type === icon.type;
    return (
        <div className={cn(!listed && rowBoxClass, "flex min-h-11 items-center gap-2 p-3", className)}>
            <div className="relative shrink-0">
                {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarUrl} alt="" className="size-8 rounded-full object-cover ring-1 ring-border" />
                ) : (
                    <IconTile size={32} className="text-foreground">{icon}</IconTile>
                )}
                {badge != null && !repeats && (
                    <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full border border-border bg-popover [&>svg]:size-2.5">
                        {badge}
                    </span>
                )}
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                    <span title={typeof name === "string" ? name : undefined} className="min-w-0 max-w-full shrink-0 truncate text-ui font-medium capitalize text-foreground">{name}</span>
                    {subname != null && <span className="min-w-0 truncate text-2xs text-muted-foreground">· {subname}</span>}
                </div>
                {detail != null && <div className="line-clamp-2 break-words text-2xs text-muted-foreground">{detail}</div>}
                {time != null && <div className="text-2xs tabular-nums text-muted-foreground">{time}</div>}
            </div>
            {onUnlink && (
                <TextAction size="md" tone="danger" aria-label={unlinkText ? unlinkLabel : undefined} onClick={onUnlink} disabled={unlinking} aria-busy={unlinking || undefined} className="-mr-1">
                    {unlinking && <SpinnerGlyph />}
                    {unlinkText ?? unlinkLabel ?? "Disconnect"}
                </TextAction>
            )}
        </div>
    );
}
