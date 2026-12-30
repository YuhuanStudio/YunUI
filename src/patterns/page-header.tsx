"use client";

import { isValidElement, type ReactNode } from "react";
import { Ellipsis } from "lucide-react";
import { useYunUI } from "../adapters/context";
import { fetched } from "../chat/fetched";
import { cn } from "../lib/cn";
import { Button } from "../primitives/button";
import { IconAction } from "../primitives/parts";

/** One action of a `PageHeader` whose `actions` is a list. */
export interface PageHeaderAction {
    key: string;
    label: string;
    /** Glyph before the label. */
    icon?: ReactNode;
    onSelect?: () => void;
    /** Makes the action a link, through the adapter's `Link`. */
    href?: string;
    /** Filled, and still shown when the header is narrow. */
    primary?: boolean;
    /** It deletes or cannot be undone. */
    danger?: boolean;
    disabled?: boolean;
    /** Why it cannot be used. A reason alone turns the action off, and is said with it. */
    reason?: ReactNode;
}

interface PageHeaderProps {
    /** The page's name: words, or a node (a name with a badge, a rename field). */
    title: ReactNode;
    /** A mark before the title: an icon, a brand mark or an avatar, up to 28px. */
    mark?: ReactNode;
    description?: string;
    /**
     * A node, placed as it is; or a list of actions, which the header lays out by its own width: all of them as
     * buttons when wide, the `primary` ones and a "More" menu of the rest when narrow.
     */
    actions?: ReactNode | PageHeaderAction[];
    /** Name of the menu button of a narrow header. @defaultValue "More" */
    moreLabel?: string;
    className?: string;
}

// a list of elements is a node, as it always was
const isList = (actions: PageHeaderProps["actions"]): actions is PageHeaderAction[] =>
    Array.isArray(actions) && actions.length > 0 && actions.every((a) => !!a && typeof a === "object" && !isValidElement(a) && "label" in a);

const Menu = fetched(
    () => import("./page-header-menu").then((m) => m.PageHeaderMenu),
    ({ label }: { actions: PageHeaderAction[]; label: string }) => <MoreButton label={label} />,
);

function MoreButton({ label }: { label: string }) {
    return (
        <IconAction label={label} size="lg" className="pointer-coarse:size-11">
            <Ellipsis aria-hidden />
        </IconAction>
    );
}

function ActionButton({ action }: { action: PageHeaderAction }) {
    const { Link } = useYunUI();
    const { label, icon, href, onSelect, primary, danger, reason } = action;
    const off = action.disabled || !!reason;
    const look = {
        variant: primary ? (danger ? ("destructive" as const) : ("primary" as const)) : ("ghost" as const),
        className: !primary && danger ? "text-error" : undefined,
        disabled: off,
        disabledReason: reason,
        onClick: onSelect,
    };
    const words = (
        <>
            {icon != null && <span aria-hidden="true" className="flex [&>svg]:size-4">{icon}</span>}
            {label}
        </>
    );
    return href && !off ? (
        <Button {...look} asChild>
            <Link href={href}>{words}</Link>
        </Button>
    ) : (
        <Button type="button" {...look}>{words}</Button>
    );
}

export function PageHeader({ title, mark, description, actions, moreLabel = "More", className }: PageHeaderProps) {
    // bare, level with the title's line
    const marked = mark != null && <span data-yunui="page-mark" className="flex h-[1.8125rem] shrink-0 items-center text-muted-foreground [&>img]:size-7 [&>svg]:size-5">{mark}</span>;
    if (isList(actions)) {
        const rest = actions.filter((a) => !a.primary);
        // By the header's own width, in CSS: the first paint is already right, on the server too.
        return (
            <div className={cn("@container w-full min-w-0", className)}>
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start">
                    {marked && <div className="me-3">{marked}</div>}
                    <h1 className="heading-lg col-start-2 row-start-1 m-0 min-w-0 break-words">{title}</h1>
                    <div data-yunui="page-actions" className="col-start-3 row-start-1 ms-3 flex items-center justify-end gap-2">
                        {actions.map((action) => (
                            <span key={action.key} className={action.primary ? "contents" : "hidden @xl:contents"}>
                                <ActionButton action={action} />
                            </span>
                        ))}
                        {rest.length > 0 && (
                            <span className="flex @xl:hidden">
                                <Menu actions={rest} label={moreLabel} />
                            </span>
                        )}
                    </div>
                    {description && <p className="text-body col-start-2 col-end-4 m-0 mt-1 @xl:col-end-3">{description}</p>}
                </div>
            </div>
        );
    }
    // Stack title above actions on mobile; side by side from sm, the action level with the title's line
    // whether or not a description follows it.
    return (
        <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4", className)}>
            <div className="flex min-w-0 gap-3">
                {marked}
                <div className="min-w-0">
                    <h1 className="heading-lg m-0 break-words">{title}</h1>
                    {description && <p className="text-body m-0 mt-1">{description}</p>}
                </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2 sm:shrink-0">{actions}</div>}
        </div>
    );
}
