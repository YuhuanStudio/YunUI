"use client";

import { type ReactNode } from "react";
import { cn } from "../lib/cn";

interface PageHeaderProps {
    title: string;
    description?: string;
    actions?: ReactNode;
    className?: string;
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
    // Stack title above actions on mobile; side by side from sm, the action level with the title's line
    // whether or not a description follows it.
    return (
        <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4", className)}>
            <div className="min-w-0">
                <h1 className="heading-lg m-0 break-words">{title}</h1>
                {description && <p className="text-body m-0 mt-1">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2 sm:shrink-0">{actions}</div>}
        </div>
    );
}
