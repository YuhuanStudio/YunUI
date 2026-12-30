"use client";

// The "More" menu of a Toolbar with too little room. Fetched when a bar first needs it.
import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import type { ToolbarFitElement } from "../lib/toolbar-fit";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { ToolbarItem } from "./toolbar-item";
import { ToolbarPriority } from "../lib/toolbar-priority";

export function ToolbarMoreMenu({ bar, label, side }: { bar: React.RefObject<HTMLDivElement | null>; label: string; side: "top" | "bottom" }) {
    const [left, setLeft] = React.useState<ToolbarFitElement[]>([]);
    return (
        // the button that holds the others never gives way itself
        <ToolbarPriority.Provider value={undefined}>
            <DropdownMenu
                modal={false}
                onOpenChange={(open) => {
                    // read as it opens: what has left the bar, in the order of the bar
                    if (open) setLeft(Array.from(bar.current?.querySelectorAll<ToolbarFitElement>("[data-toolbar-fit][data-fit=more]") ?? []));
                }}
            >
                <DropdownMenuTrigger asChild>
                    <ToolbarItem label={label} icon={<MoreHorizontal />} tooltipSide={side}>{null}</ToolbarItem>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" side={side}>
                    {left.map((button, at) => {
                        const item = button.yunuiToolbarItem;
                        if (!item) return null;
                        return (
                            // the button is still there, out of sight: pressing it is pressing what the host wrote
                            <DropdownMenuItem key={at} disabled={item.disabled} className={item.pressed ? "active" : undefined} onSelect={() => button.click()}>
                                {item.icon ? <span aria-hidden="true" className="row-glyph flex shrink-0 [&_svg]:size-3.5">{item.icon as React.ReactNode}</span> : null}
                                {item.label}
                            </DropdownMenuItem>
                        );
                    })}
                </DropdownMenuContent>
            </DropdownMenu>
        </ToolbarPriority.Provider>
    );
}
