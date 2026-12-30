import { isValidElement, type ReactNode } from "react";
import { Download } from "lucide-react";
import { IconAction, iconActionClass } from "../primitives/parts";
import { cn } from "./cn";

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

export function MediaActions({ actions, size, tone, className }: { actions: readonly MediaAction[]; size: "md" | "lg"; tone?: "onDark"; className?: string }) {
    return actions.map((action) => action.href !== undefined ? (
        <a key={action.key} href={action.href} aria-label={action.label} title={action.label} className={iconActionClass(size, tone, cn("hit-area pointer-coarse:after:h-11!", className))}>
            <span aria-hidden className="contents">{action.icon}</span>
        </a>
    ) : (
        <IconAction key={action.key} label={action.label} size={size} tone={tone} onClick={action.onSelect} className={className}>
            <span aria-hidden className="contents">{action.icon}</span>
        </IconAction>
    ));
}

/** `1:05`, as both players write a position. */
export const mediaTime = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
};

/** The file itself, as a link that saves it. */
export function MediaDownload({ href, name, label, className }: { href: string; name: string; label: string; className: string }) {
  return (
    <a href={href} download={name} aria-label={label} title={label} className={className}>
      <Download size={14} aria-hidden />
    </a>
  );
}
