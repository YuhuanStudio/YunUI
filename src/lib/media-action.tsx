import { isValidElement, type ReactNode } from "react";
import { IconAction, iconActionClass } from "../primitives/parts";

/** One button of the host's own beside a picture or a sound: it does something (`onSelect`) or leads somewhere (`href`). */
export type MediaAction = {
    key: string;
    /** Its name and tooltip. */
    label: string;
    icon: ReactNode;
} & ({ onSelect: () => void; href?: never } | { href: string; onSelect?: never });

/** A list of actions, told apart from a list of nodes. */
export const isMediaActions = (value: unknown): value is readonly MediaAction[] =>
    Array.isArray(value) && value.every((one) => !!one && typeof one === "object" && !isValidElement(one) && "label" in one && "icon" in one);

export function MediaActions({ actions, size, tone }: { actions: readonly MediaAction[]; size: "md" | "lg"; tone?: "onDark" }) {
    return actions.map((action) => action.href !== undefined ? (
        <a key={action.key} href={action.href} aria-label={action.label} title={action.label} className={iconActionClass(size, tone, "hit-area pointer-coarse:after:h-11!")}>
            <span aria-hidden className="contents">{action.icon}</span>
        </a>
    ) : (
        <IconAction key={action.key} label={action.label} size={size} tone={tone} onClick={action.onSelect}>
            <span aria-hidden className="contents">{action.icon}</span>
        </IconAction>
    ));
}
