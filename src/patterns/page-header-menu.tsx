"use client";

import { useId } from "react";
import { useYunUI } from "../adapters/context";
import { cn } from "../lib/cn";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../primitives/dropdown-menu";
import { IconAction } from "../primitives/parts";
import { Ellipsis } from "lucide-react";
import type { PageHeaderAction } from "./page-header";

/** The actions a narrow `PageHeader` has no room for. Fetched late, not exported from the package. */
export function PageHeaderMenu({ actions, label }: { actions: PageHeaderAction[]; label: string }) {
    const { Link } = useYunUI();
    const id = useId();
    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <IconAction label={label} size="lg" className="pointer-coarse:size-11">
                    <Ellipsis aria-hidden />
                </IconAction>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-w-72">
                {actions.map(({ key, label, icon, href, onSelect, danger, disabled, reason }) => {
                    const off = disabled || !!reason;
                    const words = (
                        <>
                            {icon != null && <span aria-hidden="true" className="flex [&>svg]:size-3.5">{icon}</span>}
                            <span className="flex min-w-0 flex-col">
                                <span className={cn(off && "opacity-50")}>{label}</span>
                                {reason ? <span id={`${id}${key}`} className="whitespace-normal text-2xs font-normal text-muted-foreground">{reason}</span> : null}
                            </span>
                        </>
                    );
                    // an item with a reason can still be reached with the arrows, so that it can be heard
                    const held = reason ? { "aria-disabled": true, "aria-describedby": `${id}${key}`, "data-lines": 2 } : { disabled };
                    const shared = { ...held, className: cn("gap-2", danger && "text-error"), onSelect: (event: Event) => (off ? event.preventDefault() : onSelect?.()) };
                    return href && !off ? (
                        <DropdownMenuItem key={key} {...shared} asChild>
                            <Link href={href}>{words}</Link>
                        </DropdownMenuItem>
                    ) : (
                        <DropdownMenuItem key={key} {...shared}>{words}</DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
