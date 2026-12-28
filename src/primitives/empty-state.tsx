"use client";

import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { StateMessage } from "./state-message";

interface EmptyStateProps {
    /** Icon shown in a tile above the title. */
    icon?: ReactNode;
    /** Heading text. In the `inline` size this is the message itself. */
    title: ReactNode;
    /** Supporting text below the title. */
    description?: ReactNode;
    /** Action slot (e.g. a primary button) below the text. */
    action?: ReactNode;
    /**
     * `default` stands in for a section of a page; `compact` fits a small card, left aligned; `inline` is one
     * quiet message for a pane. @defaultValue "default"
     */
    size?: "default" | "compact" | "inline";
    className?: string;
}

/** `StateMessage` for "nothing here". */
export function EmptyState({ icon, title, description, action, size = "default", className }: EmptyStateProps) {
    const compact = size === "compact";
    return (
        <StateMessage
            as={size === "inline" ? "p" : "h3"}
            size={size === "default" ? "section" : "panel"}
            icon={icon}
            title={title}
            description={description}
            action={action}
            className={cn(compact && "mx-0 max-w-none items-start justify-start gap-2 p-0 text-left", size === "inline" && "[--state-width:28rem]", className)}
        />
    );
}
