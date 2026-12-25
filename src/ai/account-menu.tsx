"use client";

import { useEffect, useId, useMemo, useRef, useState, type ElementType, type ReactNode } from "react";
import { CircleUserRound, LogOut } from "lucide-react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";
import { useDismissOnOutside } from "../lib/hooks";
import { FloatingPanel } from "../lib/floating-panel";
import { panelClass } from "../primitives/parts";

export interface AccountMenuUser {
    /** Display name. Falls back to `fallbackName` when absent. */
    name?: string | null;
    /** Shown under the name in the menu header. */
    email?: string | null;
    /** Avatar image URL; a glyph is shown when absent. */
    avatarUrl?: string | null;
}

export interface AccountMenuItem {
    key: string;
    label: ReactNode;
    icon?: ElementType;
    /** Navigate on select. */
    href?: string;
    /** Or run something on select (takes precedence over `href`). */
    onSelect?: () => void;
}

export interface AccountMenuProps {
    /**
     * The signed-in user, `null` when signed out, or `undefined` while the
     * answer is still unknown.
     *
     * The three-state shape is the point: a session cookie is usually
     * `httpOnly`, so the page cannot read it and only the server can answer.
     * While it is `undefined` this renders a fixed-size placeholder rather than
     * guessing — showing "sign in" first and swapping to an avatar makes every
     * page load look like it signed the reader out.
     */
    user: AccountMenuUser | null | undefined;
    /** Menu entries above the sign-out row. */
    items?: AccountMenuItem[];
    /** Where the signed-out button links. */
    signInHref: string;
    /** Called when the sign-out row is chosen. Omit to hide the row. */
    onSignOut?: () => void;
    /** Every string this renders — localize them yourself. */
    labels?: {
        signIn?: string;
        signOut?: string;
        /** Accessible name for the trigger, e.g. "{name} menu". */
        menu?: string;
        /** Shown when the user has no name. */
        fallbackName?: string;
    };
    className?: string;
}

/**
 * The navbar account control: a sign-in glyph when signed out, the reader's
 * avatar when signed in, and a menu with their identity, your links and a
 * sign-out row.
 *
 * Extracted from YunNEWS, which handles the signed-in swap better than the
 * other apps — hence upstreaming it so they all get it. Purely presentational:
 * the host fetches the session, supplies every label and owns each action.
 */
export function AccountMenu({
    user,
    items = [],
    signInHref,
    onSignOut,
    labels,
    className,
}: AccountMenuProps) {
    const { Link } = useYunUI();
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const insideRefs = useMemo(() => [menuRef], []);
    const menuId = `${useId()}-account-menu`;

    const signInLabel = labels?.signIn ?? "Sign in";
    const signOutLabel = labels?.signOut ?? "Sign out";
    const fallbackName = labels?.fallbackName ?? "Account";

    useDismissOnOutside(open, () => setOpen(false), ref, { escape: false, extraRefs: insideRefs });

    const identityKey = user == null
        ? String(user)
        : JSON.stringify([user.name ?? "", user.email ?? "", user.avatarUrl ?? ""]);
    useEffect(() => setOpen(false), [identityKey]);

    useEffect(() => {
        if (!open) return;
        const focusableItems = () => Array.from(
            menuRef.current?.querySelectorAll<HTMLElement>("[role='menuitem']:not([aria-disabled='true'])") ?? [],
        );
        const focusFirstItem = () => focusableItems()[0]?.focus();
        const frame = requestAnimationFrame(focusFirstItem);
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                setOpen(false);
                triggerRef.current?.focus();
                return;
            }
            if (event.key === "Tab") {
                // The panel is portalled: from the trigger, Tab goes on to what follows it.
                triggerRef.current?.focus();
                setOpen(false);
                return;
            }
            const items = focusableItems();
            if (!items.length) return;
            const currentIndex = items.indexOf(document.activeElement as HTMLElement);
            let nextIndex: number | undefined;
            if (event.key === "ArrowDown") nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
            else if (event.key === "ArrowUp") nextIndex = currentIndex < 0 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
            else if (event.key === "Home") nextIndex = 0;
            else if (event.key === "End") nextIndex = items.length - 1;
            if (nextIndex !== undefined) {
                event.preventDefault();
                event.stopPropagation();
                items[nextIndex]?.focus();
            }
        };
        // On window, capturing: a dialog around the menu listens on the document, and would close first.
        window.addEventListener("keydown", onKeyDown, true);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("keydown", onKeyDown, true);
        };
    }, [open]);

    // Not answered yet — hold the space so the navbar does not shift when it is.
    if (user === undefined) {
        return <span aria-hidden className={cn("block h-9 w-9", className)} />;
    }

    if (user === null) {
        return (
            <Link
                href={signInHref}
                aria-label={signInLabel}
                className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-ring",
                    className,
                )}
            >
                <CircleUserRound className="h-4 w-4" />
            </Link>
        );
    }

    const name = user.name || fallbackName;
    const rowClass = "dropdown-item w-full text-left";
    const choose = () => {
        triggerRef.current?.focus();
        setOpen(false);
    };

    return (
        <div ref={ref} className={cn("relative", className)}>
            <button
                ref={triggerRef}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="menu"
                aria-controls={open ? menuId : undefined}
                aria-expanded={open}
                aria-label={labels?.menu ?? name}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full transition-colors hover:bg-hover focus-ring"
            >
                {user.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.avatarUrl} alt="" width={28} height={28} className="h-7 w-7 rounded-full" />
                ) : (
                    <CircleUserRound className="h-4 w-4 text-muted-foreground" />
                )}
            </button>

            {open && (
                <FloatingPanel
                    id={menuId}
                    ref={menuRef}
                    anchorRef={ref}
                    align="end"
                    role="menu"
                    className={cn(panelClass, "w-56 overflow-y-auto p-1 motion-pop")}
                >
                    <div role="presentation" className="mb-1 min-w-0 border-b border-hairline pb-2 pl-(--row-x) pr-(--row-x) pt-1.5">
                        <p className="m-0 truncate text-ui font-medium" title={name}>{name}</p>
                        {user.email && <p className="m-0 truncate text-xs text-muted-foreground" title={user.email}>{user.email}</p>}
                    </div>

                    {items.map((item) => {
                        const Icon = item.icon;
                        const body = (
                            <>
                                {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
                                <span className="min-w-0 truncate">{item.label}</span>
                            </>
                        );
                        return item.onSelect ? (
                            <button
                                key={item.key}
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    // Focus first: a dialog opened by the action then gives it back to the trigger.
                                    choose();
                                    item.onSelect?.();
                                }}
                                className={rowClass}
                            >
                                {body}
                            </button>
                        ) : (
                            <Link key={item.key} href={item.href ?? "#"} role="menuitem" onClick={choose} className={rowClass}>
                                {body}
                            </Link>
                        );
                    })}

                    {onSignOut && (
                        <>
                            {items.length > 0 && <div role="separator" className="my-1 border-t border-hairline" />}
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    choose();
                                    onSignOut();
                                }}
                                className={rowClass}
                            >
                                <LogOut className="size-3.5 shrink-0" aria-hidden />
                                <span className="min-w-0 truncate">{signOutLabel}</span>
                            </button>
                        </>
                    )}
                </FloatingPanel>
            )}
        </div>
    );
}
