"use client";

// The menus of DataTable, fetched the first time one is opened. Not exported from the package.

import type { ReactNode } from "react";
import {
    DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal,
    DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger,
} from "../primitives/dropdown-menu";

export interface MenuColumn {
    id: string;
    name: string;
    hideable: boolean;
    pinnable: boolean;
    sortable: boolean;
}

export interface ColumnMenuProps {
    columns: MenuColumn[];
    hidden: string[];
    pinned: string[];
    sort: { column: string; direction: "asc" | "desc" } | null;
    /** Cards have no headings, so sorting is offered here on a narrow screen. */
    cards: boolean;
    onHidden: (ids: string[]) => void;
    onPinned: (ids: string[]) => void;
    onSort: (column: string) => void;
    onReset: () => void;
    text: { shownColumns: string; pinnedColumns: string; sortBy: string; resetColumns: string };
}

const keep = (event: Event) => event.preventDefault();
const toggled = (ids: string[], id: string, on: boolean) => (on ? [...ids, id] : ids.filter((each) => each !== id));

export function ColumnMenu({ columns, hidden, pinned, sort, cards, onHidden, onPinned, onSort, onReset, text }: ColumnMenuProps) {
    const shown = columns.filter((c) => !hidden.includes(c.id));
    const sortable = shown.filter((c) => c.sortable);
    return (
        <DropdownMenuContent align="end" className="max-h-(--radix-dropdown-menu-content-available-height) min-w-48 overflow-y-auto">
            <DropdownMenuLabel>{text.shownColumns}</DropdownMenuLabel>
            {columns.map((column) => (
                <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={!hidden.includes(column.id)}
                    disabled={!column.hideable || (shown.length === 1 && shown[0].id === column.id)}
                    onSelect={keep}
                    onCheckedChange={(on) => onHidden(toggled(hidden, column.id, !on))}
                >
                    {column.name}
                </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuSub>
                <DropdownMenuSubTrigger className="dropdown-item px-(--row-x) text-ui">{text.pinnedColumns}</DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                    <DropdownMenuSubContent className="min-w-44">
                        {shown.filter((c) => c.pinnable).map((column) => (
                            <DropdownMenuCheckboxItem key={column.id} checked={pinned.includes(column.id)} onSelect={keep} onCheckedChange={(on) => onPinned(toggled(pinned, column.id, on))}>
                                {column.name}
                            </DropdownMenuCheckboxItem>
                        ))}
                    </DropdownMenuSubContent>
                </DropdownMenuPortal>
            </DropdownMenuSub>
            {cards && sortable.length > 0 && (
                <div className="min-[769px]:hidden">
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>{text.sortBy}</DropdownMenuLabel>
                    {sortable.map((column) => (
                        <DropdownMenuCheckboxItem key={column.id} checked={sort?.column === column.id} onSelect={keep} onCheckedChange={() => onSort(column.id)}>
                            {column.name}
                            {sort?.column === column.id && <span aria-hidden className="ml-auto pl-4 text-muted-foreground">{sort.direction === "asc" ? "↑" : "↓"}</span>}
                        </DropdownMenuCheckboxItem>
                    ))}
                </div>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onReset}>{text.resetColumns}</DropdownMenuItem>
        </DropdownMenuContent>
    );
}

export interface MoreMenuProps {
    actions: { id: string; label: string; icon?: ReactNode; disabled?: boolean; destructive?: boolean; run: () => void }[];
}

/** The actions of the selection bar that did not fit on it. */
export function MoreMenu({ actions }: MoreMenuProps) {
    return (
        <DropdownMenuContent align="end" className="min-w-40">
            {actions.map((action) => (
                <DropdownMenuItem key={action.id} disabled={action.disabled} onSelect={action.run} className={action.destructive ? "text-error" : undefined}>
                    {action.icon}
                    {action.label}
                </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
    );
}

export function RowMenu({ name, render }: { name: string; render: () => ReactNode }) {
    return (
        <DropdownMenuContent align="end" aria-label={name}>
            {render()}
        </DropdownMenuContent>
    );
}
