"use client";

import { isValidElement, memo, useRef, type ReactNode } from "react";

// A row of a long list redraws only when its own data changes, for hosts that rebuild the whole array on every
// update. The data is copied when the row is drawn and compared with the copy, so a host that changes an object
// in place is still seen. Elements and functions count as data only by identity: a new one redraws the row.
// Not exported from the package.

const plain = (value: object) => Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null;

/** Deeper than any row's data goes. Below it things are told apart by identity, so data that contains itself ends. */
const DEPTH = 12;

function copyData(value: unknown, depth = 0): unknown {
    if (depth > DEPTH) return value;
    if (Array.isArray(value)) return value.map((item) => copyData(item, depth + 1));
    if (typeof value !== "object" || value === null || isValidElement(value) || !plain(value)) return value;
    return Object.fromEntries(Object.entries(value).map(([key, field]) => [key, copyData(field, depth + 1)]));
}

export function sameData(kept: unknown, now: unknown, depth = 0): boolean {
    if (depth > DEPTH) return Object.is(kept, now);
    if (Array.isArray(kept)) return Array.isArray(now) && kept.length === now.length && kept.every((item, i) => sameData(item, now[i], depth + 1));
    if (typeof kept !== "object" || kept === null || isValidElement(kept) || !plain(kept)) return Object.is(kept, now);
    if (typeof now !== "object" || now === null) return false;
    const keys = Object.keys(kept);
    return keys.length === Object.keys(now).length && keys.every((key) => sameData((kept as Record<string, unknown>)[key], (now as Record<string, unknown>)[key], depth + 1));
}

/**
 * Whether two things would draw the same: data as above, and elements by their type and props, all the way down.
 * A function is the same only by identity, so anything that can act differently counts as changed; with `looks`, two
 * functions are the same: the answer is then whether a reader would see a difference.
 */
export function sameNode(a: unknown, b: unknown, depth = 0, looks = false): boolean {
    if (Object.is(a, b) || (looks && typeof a === "function" && typeof b === "function")) return true;
    if (depth > DEPTH * 2) return false;
    if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameNode(item, b[i], depth + 1, looks));
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
    if (isValidElement(a)) return isValidElement(b) && a.type === b.type && a.key === b.key && sameNode({ ...(a.props as object) }, { ...(b.props as object) }, depth + 1, looks);
    if (!plain(a) || !plain(b)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((key) => key in b && sameNode((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], depth + 1, looks));
}

/** The element of the last render while it would draw the same: React then leaves everything under it alone. */
export function useSteady<T>(node: T): T {
    const last = useRef(node);
    if (!sameNode(last.current, node)) last.current = node;
    return last.current;
}

const Kept = memo(function Kept({ render }: { version: number; render: () => ReactNode }) {
    return render();
}, (before, after) => before.version === after.version);

/** `data` is everything `render` draws from. While it stays the same, `render` is not called again. */
export function Unchanged({ data, render }: { data: unknown; render: () => ReactNode }) {
    const seen = useRef<{ data: unknown; version: number } | null>(null);
    if (!seen.current || !sameData(seen.current.data, data)) seen.current = { data: copyData(data), version: (seen.current?.version ?? 0) + 1 };
    return <Kept version={seen.current.version} render={render} />;
}
