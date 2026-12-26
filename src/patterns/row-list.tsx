"use client";

import { createContext, useContext, type ReactNode } from "react";
import { cn } from "../lib/cn";

/** Set by `RowList`: the box around a row is already drawn. */
const InRowList = createContext(false);

/** For a row component: `true` means no border, corner or background of its own. */
export const useInRowList = () => useContext(InRowList);

/** A row's own box, when no `RowList` draws one. Not exported from the package. */
export const rowBoxClass = "rounded-2xl border border-border bg-card";

/** A row inside a `RowList`: its fill is a 12px shape set in from the list, so the corners follow. */
export const listedRowClass = "rounded-xl";

export interface RowListProps {
    /** Rows: `LinkRow`, `ConnectedAccountRow`, or anything that reads `useInRowList`. */
    children?: ReactNode;
    /** Names the group for assistive tech. */
    "aria-label"?: string;
    className?: string;
}

/** Several rows on one surface. No lines: each row is a fill of its own, 4px in from the card. */
export function RowList({ children, className, "aria-label": label }: RowListProps) {
    return (
        <InRowList.Provider value>
            <div
                data-yunui="row-list"
                role={label ? "group" : undefined}
                aria-label={label}
                className={cn(rowBoxClass, "flex flex-col p-1", className)}
            >
                {children}
            </div>
        </InRowList.Provider>
    );
}
