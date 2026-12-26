import * as React from 'react';
import { ButtonHTMLAttributes, ReactNode, HTMLAttributes } from 'react';

interface FieldLabels {
    /** Beside the label of an `optional` field. @defaultValue "Optional" */
    optional?: string;
    /** The count shown under the control. @defaultValue "12/200", or "12" without a limit */
    count?: (length: number, max: number | undefined) => string;
    /** Spoken as the limit comes near. @defaultValue "8 characters left" / "3 characters too many" */
    left?: (left: number) => string;
}
interface FieldControlProps {
    id: string;
    "aria-describedby": string | undefined;
    "aria-invalid": true | undefined;
    "aria-required": true | undefined;
}
interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
    label: React.ReactNode;
    /** A line under the control. An `error` takes its place. */
    hint?: React.ReactNode;
    /** The one message of a field that is wrong; the control turns invalid and draws no message of its own. */
    error?: React.ReactNode;
    /** An asterisk, and `aria-required` on the control. */
    required?: boolean;
    /** The word "Optional" beside the label: for a form where most fields are required. */
    optional?: boolean;
    /**
     * Count the characters of the text control inside; its `maxLength` is the limit. It shows while the field has the
     * focus and from four fifths of the limit on; `"always"` keeps it in sight.
     */
    count?: boolean | "always";
    /** A limit that does not stop the typing: the count turns red past it. */
    maxLength?: number;
    /** `stacked`: label over control. `row`: control at the far end (a Switch). `check`: control first (a Checkbox). @defaultValue "stacked" */
    layout?: "stacked" | "row" | "check";
    /** At the far end of the label's line: a link, a small action. */
    action?: React.ReactNode;
    /** The control's id, when the host needs to know it. */
    id?: string;
    labels?: FieldLabels;
    /** One control, or a function that spreads the attributes on a control of the host's own. */
    children: React.ReactNode | ((control: FieldControlProps) => React.ReactNode);
}
/**
 * A label, a required or optional mark, a hint, an error and a character count, tied to one control by ids. Works with
 * Input, Textarea, NumberInput, PasswordInput, SelectTrigger, CustomSelect, Picker, Combobox, DatePicker, Switch,
 * Checkbox and RadioGroup; they find the field by themselves.
 */
declare const Field: React.ForwardRefExoticComponent<FieldProps & React.RefAttributes<HTMLDivElement>>;

type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

declare const ICON_ACTION: {
    readonly sm: "size-6 rounded-full [&_svg]:size-3.5";
    readonly md: "size-7 rounded-full [&_svg]:size-3.5";
    readonly lg: "size-9 rounded-full [&_svg]:size-4";
};
declare const TONE: {
    readonly default: "text-muted-foreground hover:bg-hover hover:text-foreground";
    readonly danger: "text-muted-foreground hover:bg-error-soft hover:text-error";
    readonly onDark: "bg-white/10 text-white hover:bg-white/20 hover:text-white";
};
interface ActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    size?: keyof typeof ICON_ACTION;
    tone?: keyof typeof TONE;
}

interface CopyButtonLabels {
    copy?: string;
    copied?: string;
    failed?: string;
}
interface CopyButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "children"> {
    /** What to copy, or a function that writes the clipboard itself. */
    value?: string | (() => void | Promise<void>);
    /** Set when the host keeps the copied state and copies in `onClick`; `value` is then not used. */
    copied?: boolean;
    /** After a copy of `value`: whether the text is on the clipboard. */
    onCopied?: (copied: boolean) => void;
    /** The glyph alone, named by its label. */
    iconOnly?: boolean;
    size?: "sm" | "md";
    tone?: ActionProps["tone"];
    labels?: CopyButtonLabels;
    /** Own words in place of "Copy" and "Copied". */
    children?: ReactNode;
}
/** The copy button: the glyph and the words change once the text is on the clipboard. */
declare const CopyButton: React.ForwardRefExoticComponent<CopyButtonProps & React.RefAttributes<HTMLButtonElement>>;

interface IconTileProps extends HTMLAttributes<HTMLSpanElement> {
    /** Any icon: a `BRAND_ICONS` mark, a lucide glyph, an `<img>`, an initial. */
    children?: ReactNode;
    /** Tile edge in px, or a step: `md` (36 px, a section header) or `sm` (28 px, a table or list row). @defaultValue 36 */
    size?: number | "sm" | "md";
    /** `rounded` is a soft square, `circle` a round tile. @defaultValue "rounded" */
    shape?: "rounded" | "circle";
    /** Draw a hairline border around the tile. @defaultValue false */
    bordered?: boolean;
    /** Accessible name; omit when the tile sits next to a visible label. */
    label?: string;
}
/**
 * YunUI's icon tile: a quiet square (or circle) that holds one glyph, brand mark or initial,
 * sized so the icon sits at about half the tile. The leading slot of a section header, a table
 * entity cell or a list row. Pass `label` when the glyph alone carries meaning.
 */
declare function IconTile({ children, size, shape, bordered, className, label, style, ...rest }: IconTileProps): React.JSX.Element;

interface PagerLabels {
    previous: string;
    next: string;
    /** The count beside the arrows, and each page's name. */
    position: (page: number, count: number) => string;
    pause: string;
    play: string;
    /** What the whole thing is, to a screen reader. */
    carousel: string;
    /** What one page is, to a screen reader. */
    slide: string;
}
interface PagerProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "onChange"> {
    /** One page each. */
    children: ReactNode;
    /** The words at the start of the header. */
    title?: ReactNode;
    /** The pager's name to a screen reader; needed when `title` is not a string. */
    ariaLabel?: string;
    /** The page shown, from 0. Leave it out and the pager keeps its own. */
    page?: number;
    defaultPage?: number;
    onPageChange?: (page: number) => void;
    /** Next from the last page goes to the first. Always so while it rotates. */
    loop?: boolean;
    /**
     * Turns the page by itself every so many milliseconds. Off unless given. It waits while the pointer or the focus
     * is on the pager, while the pager is out of sight and under reduced motion, and there is a button to stop it.
     */
    autoPlay?: number;
    labels?: Partial<PagerLabels>;
}
/**
 * One page at a time with previous and next: swipe or scroll sideways, arrow keys, Home and End. The pages sit in a
 * scroll-snapping strip, so a swipe is the browser's own and draws nothing until another page has arrived. A page is
 * built when it is first next to the one shown, and kept.
 */
declare function Pager({ children, title, ariaLabel, page, defaultPage, onPageChange, loop, autoPlay, labels, className, onKeyDown, ...props }: PagerProps): React.JSX.Element;

export { type CopyButtonLabels as C, type FieldProps as F, IconTile as I, type PagerProps as P, type WeekStart as W, type PagerLabels as a, type IconTileProps as b, CopyButton as c, type CopyButtonProps as d, Field as e, type FieldControlProps as f, type FieldLabels as g, Pager as h };
