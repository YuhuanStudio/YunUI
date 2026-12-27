"use client";

import * as React from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../primitives/hover-card";
import { rowHeadingClass } from "../primitives/parts";
import { RailContext } from "./rail-context";
import { cn } from "./cn";

export function NavFlyoutCard({ title, trigger, children }: { title: React.ReactNode; trigger: React.ReactElement; children: React.ReactNode }) {
    const [open, setOpen] = React.useState(false);
    return (
        <HoverCard open={open} onOpenChange={setOpen} openDelay={120}>
            <HoverCardTrigger asChild>{trigger}</HoverCardTrigger>
            <HoverCardContent side="right" align="start" sideOffset={8} className="flex w-52 min-w-0 flex-col gap-0.5 p-1" onClick={(event: React.MouseEvent) => { if ((event.target as Element).closest("a")) setOpen(false); }}>
                <div className={cn(rowHeadingClass, "pt-1")}>{title}</div>
                {/* beside the rail the rows are whole again */}
                <RailContext.Provider value={false}>{children}</RailContext.Provider>
            </HoverCardContent>
        </HoverCard>
    );
}
