import * as React$1 from 'react';
import { ReactNode, ButtonHTMLAttributes, HTMLAttributes, TimeHTMLAttributes, TextareaHTMLAttributes, ReactElement, RefObject, ComponentProps } from 'react';
import { ClassValue } from 'clsx';
import { E as ErrorDetailsLabels, S as StateMessageProps, W as WeekStart, C as CopyButtonLabels } from './pager-CapV9upz.js';
export { c as CopyButton, d as CopyButtonProps, e as Field, f as FieldControlProps, g as FieldLabels, F as FieldProps, I as IconTile, b as IconTileProps, h as Pager, a as PagerLabels, P as PagerProps, i as StateMessage } from './pager-CapV9upz.js';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as SelectPrimitive from '@radix-ui/react-select';
import * as SliderPrimitive from '@radix-ui/react-slider';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
export { b as Picker, P as PickerChange, c as PickerFilter, d as PickerLabels, e as PickerMultipleProps, a as PickerOption, f as PickerProps, g as PickerSingleProps } from './picker-gJdnXXgJ.js';
import { LucideIcon } from 'lucide-react';
import { YunUIPalette } from './theme.js';
export { YUNUI_PALETTES, YUNUI_THEME_PRESETS, YunUIAccentSource, YunUIColorScheme, YunUISolid, YunUISurface, YunUITheme, YunUIThemePreset, YunUIThemePresetName, applyTheme, holdTransitions, readTheme, useYunUITheme } from './theme.js';
import { S as SegmentTone } from './segmented-bar-NNk39y8w.js';
export { B as BarMark, a as BarSegment, b as SegmentedBar, c as SegmentedBarProps } from './segmented-bar-NNk39y8w.js';
import { c as SparklineTone } from './sparkline-BhWXaztC.js';
export { M as MetricChartGroup, a as MetricChartGroupProps, d as Sparkline, e as SparklineProps, u as useMetricGroup } from './sparkline-BhWXaztC.js';
import * as Primitive from '@radix-ui/react-collapsible';
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
export { b as formatBytes, c as formatDuration } from './format-CDF6wlMN.js';
import { ToasterProps } from 'sonner';
import { a as ReorderMove, R as ReorderLabels } from './use-reorder-bCD8_3mE.js';
export { b as ReorderHandleProps, c as ReorderItemProps, U as UseReorder, d as UseReorderOptions, u as useReorder } from './use-reorder-bCD8_3mE.js';
export { C as CalloutBlock, a as CalloutBlockProps, b as CalloutType, p as parseCalloutType } from './callout-block-CNi_lZgU.js';

/**
 * Modal Size Classes
 *
 * Consistent across all modal implementations
 */
declare const SIZE_CLASSES: {
    readonly sm: "max-w-sm";
    readonly md: "max-w-md";
    readonly lg: "max-w-lg";
    readonly xl: "max-w-xl";
    readonly "2xl": "max-w-2xl";
    readonly "3xl": "max-w-3xl";
    readonly "4xl": "max-w-4xl";
    readonly "5xl": "max-w-5xl";
    readonly "6xl": "max-w-6xl";
    readonly full: "max-w-[95vw]";
};
type ModalSize = keyof typeof SIZE_CLASSES;

/**
 * Modal System Types
 *
 * Unified type definitions for all modal components
 */

/**
 * Base Modal Props
 *
 * Common props shared by all modal types
 */
interface BaseModalProps {
    /** Whether the modal is open */
    isOpen: boolean;
    /** Callback when modal should close */
    onClose: () => void;
    /** Modal title (required for accessibility) */
    title: string;
    /** Optional subtitle displayed below title */
    subtitle?: string;
    /** Modal size */
    size?: ModalSize;
    /** Additional CSS classes */
    className?: string;
}
/**
 * Standard Modal Props
 *
 * For general-purpose modals with content and optional footer
 */
interface ModalProps extends BaseModalProps {
    /** Modal content */
    children: ReactNode;
    /** Optional footer content */
    footer?: ReactNode;
    /** Whether to show the close button */
    showCloseButton?: boolean;
    /** Whether modal is in closing animation state */
    isClosing?: boolean;
    /** Callback to set closing state */
    setIsClosing?: (closing: boolean) => void;
    /** Whether to show unsaved changes badge */
    showUnsavedBadge?: boolean;
    /** Custom max-height override */
    maxHeight?: string;
    /** Called when backdrop is clicked (defaults to onClose) */
    onBackdropClick?: () => void;
}
/**
 * Confirm Modal Variant
 */
type ConfirmModalVariant = "danger" | "warning" | "info" | "success";
/**
 * Confirm Modal Props
 *
 * For confirmation dialogs with confirm/cancel actions
 */
interface ConfirmModalProps extends BaseModalProps {
    /** Main message content */
    message: ReactNode;
    /** Variant affects icon and button colors */
    variant?: ConfirmModalVariant;
    /** Text for confirm button */
    confirmText?: string;
    /** Text for cancel button */
    cancelText?: string;
    /** Whether action is in progress */
    isLoading?: boolean;
    /** Called when user confirms */
    onConfirm: () => void;
    /** Custom icon (overrides variant default) */
    icon?: ReactNode;
}
/**
 * Delete Confirm Modal Props
 */
interface DeleteConfirmModalProps extends Omit<ConfirmModalProps, "variant" | "title" | "confirmText" | "message"> {
    /** Name of item to delete */
    itemName: string;
}
/**
 * Regenerate Confirm Modal Props
 */
interface RegenerateConfirmModalProps extends Omit<ConfirmModalProps, "variant" | "title" | "confirmText" | "message"> {
    /** Name of item to regenerate */
    itemName: string;
}

declare function Modal(props: ModalProps): React$1.JSX.Element;

declare function ConfirmModal(props: ConfirmModalProps): React$1.JSX.Element;
/**
 * Quick confirm dialog for delete actions
 */
declare function DeleteConfirmModal({ itemName, ...props }: DeleteConfirmModalProps): React$1.JSX.Element;
/**
 * Quick confirm dialog for regenerate actions
 */
declare function RegenerateConfirmModal({ itemName, ...props }: RegenerateConfirmModalProps): React$1.JSX.Element;

interface SheetProps {
    /** Whether the sheet is open (controlled). */
    open: boolean;
    /** Called when the sheet should close (backdrop click, escape, close button). */
    onClose: () => void;
    children: React.ReactNode;
    /** Optional header title. */
    title?: string;
    /** Accessible name for the close button. The library ships no copy of its
     *  own; the English default only keeps it usable untranslated. */
    closeLabel?: string;
    /** Hide on large screens (`lg`+) — for mobile-only drawers (e.g. a sidebar
     *  that's permanent on desktop). @defaultValue false (shows on all sizes). */
    mobileOnly?: boolean;
    /** Optional secondary line under the title (12px, muted). */
    description?: string;
    /** Sticky footer actions, pinned under the scrolling body. */
    footer?: React.ReactNode;
    /** Extra classes for the panel, merged last (so they win over the defaults). The
     *  default is a `24rem` card from `sm` up, so a wider drawer overrides at that
     *  breakpoint: `className="sm:w-[min(480px,calc(100vw-1.5rem))] sm:max-w-none"`. */
    className?: string;
}
/** Floating card panel. On phones (< `sm`) it is a content-height bottom card with
 *  a grabber that closes on swipe-down; from `sm` up it is an inset side card on the
 *  right. Header = title (14/600) + optional description + close; `footer` is sticky;
 *  the body fades at its bottom edge. Enter 280 ms expo ease-out, exit 200 ms ease-in (motion tokens); opacity only under
 *  reduced motion. Set `mobileOnly` to hide it on `lg`+. */
declare function Sheet({ open, onClose, children, title, description, footer, closeLabel, mobileOnly, className }: SheetProps): React$1.ReactPortal | null;

interface CheckboxProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "checked" | "onChange" | "type" | "role" | "disabled" | "id" | "className"> {
    /** Whether the box is checked. `"indeterminate"` shows a dash — for a
     *  select-all that's only partially selected. Defaults to `false`. */
    checked?: boolean | "indeterminate";
    /** Called with the next checked state when toggled (indeterminate → checked).
     *  Optional — omit for a read-only/display checkbox (it won't toggle). */
    onCheckedChange?: (checked: boolean) => void;
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    className?: string;
    /**
     * Element id.
     *
     * This renders a `<button role="checkbox">`. A button is a labelable
     * element, so a wrapping `<label>` or a `<label htmlFor={id}>` names it and
     * toggles it. Without a visible label, pass `aria-label`.
     */
    id?: string;
}
/** Controlled checkbox rendered as an accessible toggle button. Supports an
 *  `indeterminate` state (dash) for partial select-all. */
declare const Checkbox: React$1.ForwardRefExoticComponent<CheckboxProps & React$1.RefAttributes<HTMLButtonElement>>;

/**
 * Merge class names with Tailwind-aware conflict resolution.
 * `cn("px-4", "px-8")` → `"px-8"`.
 */
declare function cn(...inputs: ClassValue[]): string;

interface ButtonProps extends React$1.ButtonHTMLAttributes<HTMLButtonElement> {
    /**
     * Visual style. Options: `primary`, `secondary`, `ghost`, `link`, `accent`, `outline`, `amber`, `red`/`destructive`, `destructive-solid`.
     * @defaultValue "default"
     */
    variant?: /** @deprecated alias of `primary` */ "default" | "primary" | "secondary" | "ghost" | /** Text action: no fill, no padding, underline on hover. */ "link" | "accent" | /** Solid fill from the runtime-themeable brand token (data-brand). */ "brand" | "outline" | "amber" | /** @deprecated alias of `destructive` */ "red" | "destructive" | /** Solid red with a white label: for the one act that ends something (hang up, delete for good). */ "destructive-solid";
    /** Size: `xs` (11px text, compact line box), `sm`, `md` (default), `lg`, `icon` (square 36×36) or `icon-lg` (44×44, for a finger). */
    size?: "xs" | "sm" | "md" | "lg" | "icon" | "icon-lg";
    /** Show a spinner before the children and disable the button while busy. */
    loading?: boolean;
    /**
     * Why the button is off. With it the button is `aria-disabled` instead of `disabled`: it stays in the Tab order,
     * does nothing when pressed, and says why on hover, on focus, on a tap and to a screen reader. Leave it out (or
     * `undefined`) for a button that works.
     */
    disabledReason?: React$1.ReactNode;
    /** Render the single child element with the button styling instead of a <button> (e.g. wrap a <Link>). */
    asChild?: boolean;
}
/** Primary action button with style variants, sizes, a loading spinner, and `asChild` slotting. */
declare const Button: React$1.ForwardRefExoticComponent<ButtonProps & React$1.RefAttributes<HTMLButtonElement>>;

interface InputProps extends Omit<React$1.InputHTMLAttributes<HTMLInputElement>, "prefix"> {
    /** Leading icon rendered inside the field on the left. */
    icon?: React$1.ReactNode;
    /** Error message shown below the field; also switches the border to a red error style. */
    error?: string;
    /** Fixed text before what is typed, such as `https://` or `$`. Read with the field. */
    prefix?: React$1.ReactNode;
    /** What the number is in, such as `USD` or `ms`, at the end of the field. Read with the field. */
    unit?: React$1.ReactNode;
    /** Anything at the very end: words, a mark or an `IconButton`. */
    suffix?: React$1.ReactNode;
    /** A button that empties the field while it holds something. `onChange` hears of it as of any typing. */
    clearable?: boolean;
    /** Name of that button. @defaultValue "Clear" */
    clearLabel?: string;
}
/** Single-line text input, with room beside the text for an icon, a prefix, a unit, actions and an error message. */
declare const Input: React$1.ForwardRefExoticComponent<InputProps & React$1.RefAttributes<HTMLInputElement>>;

interface TextareaProps extends React$1.TextareaHTMLAttributes<HTMLTextAreaElement> {
    /** Error message shown below the field; also switches the border to a red error style. */
    error?: string;
    /** As tall as its text: from `rows` (2 by default) up to `maxRows`, scrolling beyond. */
    autoGrow?: boolean;
    /** With `autoGrow`. @defaultValue 10 */
    maxRows?: number;
}
/** Multi-line text input with an inline error message. */
declare const Textarea: React$1.ForwardRefExoticComponent<TextareaProps & React$1.RefAttributes<HTMLTextAreaElement>>;

interface PasswordInputProps extends Omit<InputProps, "icon" | "type" | "prefix" | "unit" | "suffix" | "clearable" | "clearLabel"> {
    /** Accessible labels for the reveal toggle (English defaults). */
    labels?: {
        show?: string;
        hide?: string;
    };
}
/** Password field with a show/hide reveal toggle; same styling + error API as Input. */
declare const PasswordInput: React$1.ForwardRefExoticComponent<PasswordInputProps & React$1.RefAttributes<HTMLInputElement>>;

/** What `onChange` hands over: a number, or with `allowEmpty` also `undefined`. */
type Reported<E extends boolean> = [E] extends [true] ? number | undefined : number;
interface NumberInputProps<E extends boolean = false> extends Omit<React$1.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "defaultValue" | "type" | "size"> {
    /** Current value (controlled). */
    value?: number;
    /** Starting value of a field the host does not control; the field then keeps its own. */
    defaultValue?: number;
    /** Called with the next clamped value; with `allowEmpty`, with `undefined` when the text is deleted. */
    onChange?: (value: Reported<E>) => void;
    /**
     * The field can be empty, as for a setting where empty means automatic. Stepping from empty starts at `min`, or 0.
     * @defaultValue false
     */
    allowEmpty?: E;
    min?: number;
    max?: number;
    /** Increment/decrement step. Shift with an arrow or a drag takes ten of them. @defaultValue 1 */
    step?: number;
    /** Error message shown below the field; also switches the border to a red error style. */
    error?: string;
    /** After the number: "px", "%", "ms". Read with the field. */
    unit?: string;
    /** `sm` is 28 px tall (inspectors, toolbars); `md` 36 px like Input. @defaultValue "md" */
    size?: "sm" | "md";
    /** Drag sideways to change the value: a grip at the start of the field, or `scrubLabel` itself. */
    scrub?: boolean;
    /** A short name inside the field ("W", "Radius") that is dragged sideways; implies `scrub`. */
    scrubLabel?: React$1.ReactNode;
    /** The − and + buttons. @defaultValue true, and false with `scrub` */
    steppers?: boolean;
    /** Accessible labels for the steppers (English defaults). */
    labels?: {
        increment?: string;
        decrement?: string;
    };
}
/**
 * Numeric field with −/+ steppers, min/max clamping, and the Input error API. With `scrub` it is dragged sideways like
 * a field of a design tool (after Beautiful UI's `FineTuneCard`, commit d89776f, MIT).
 */
declare const NumberInput: {
    <E extends boolean = false>(props: NumberInputProps<E> & React$1.RefAttributes<HTMLInputElement>): React$1.ReactNode;
    displayName?: string;
};

/** What a `Field` gives the one control inside it. */
interface FieldContextValue {
    id: string;
    labelId: string | undefined;
    describedBy: string | undefined;
    invalid: boolean;
    /** The field draws the message, so the control draws none of its own. */
    messaged: boolean;
    required: boolean;
    /** Set while the field counts characters. */
    report: ((length: number, max: number | undefined) => void) | undefined;
    /** The control came with an `id` of its own: the label follows it. */
    adopt: (id: string) => void;
}
interface FieldControlOptions {
    id?: string;
    "aria-describedby"?: string;
    /** For a text control, so the field can count it. */
    value?: unknown;
    defaultValue?: unknown;
    maxLength?: number;
}
/**
 * For a control: the id and the descriptions it takes from the `Field` around it. `field` is null outside one, and then
 * `id` and `describedBy` are the control's own. A host's own control can use it too.
 */
declare function useFieldControl({ id, "aria-describedby": describedBy, value, defaultValue, maxLength }?: FieldControlOptions): {
    field: FieldContextValue | null;
    id: string;
    describedBy: string | undefined;
};

/** Inline keyboard-key / shortcut display, e.g. `<Kbd>⌘</Kbd><Kbd>K</Kbd>`. */
declare function Kbd({ className, ...props }: React$1.HTMLAttributes<HTMLElement>): React$1.JSX.Element;

interface SkipLinkProps extends React$1.AnchorHTMLAttributes<HTMLAnchorElement> {
    /** The part of the page to go to, by its id: `#main-content`. */
    href: `#${string}`;
    /**
     * What the link says.
     * @defaultValue `useT("common.skipLink")`, else "Skip to main content"
     */
    children?: React$1.ReactNode;
}
/**
 * The first thing Tab reaches on a page: out of sight until it has the focus, then above everything. It moves the
 * focus to its target, also one that cannot take the focus by itself, and leaves the address alone, so that a
 * router that reads the hash is not disturbed. Put it before the header.
 */
declare const SkipLink: React$1.ForwardRefExoticComponent<SkipLinkProps & React$1.RefAttributes<HTMLAnchorElement>>;

interface SearchInputProps extends Omit<React$1.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type" | "size"> {
    /** Current query (controlled). */
    value?: string;
    /** Called with the new query string — also called with `""` when cleared. */
    onChange?: (value: string) => void;
    /** Show a clear (×) button while there's a value. @defaultValue true */
    clearable?: boolean;
    /** Accessible label for the clear button (English default). */
    clearLabel?: string;
    /** Field size — `sm` for toolbars/dropdowns, `md` standalone. @defaultValue "md" */
    size?: "sm" | "md";
}
/**
 * Canonical search field: a leading magnifier with the right padding so typed
 * text never sits under the icon, plus an optional clear (×) button. `onChange`
 * receives the string directly (ergonomic for filtering), and the clear button
 * fires `onChange("")`. Use this instead of hand-rolling `<input> + absolute icon`.
 */
declare const SearchInput: React$1.ForwardRefExoticComponent<SearchInputProps & React$1.RefAttributes<HTMLInputElement>>;

interface CardProps extends React$1.HTMLAttributes<HTMLDivElement> {
    /** Add a hover lift (border + shadow transition). */
    hover?: boolean;
}
/** Surface container rendering the canonical `.card` style. */
declare const Card: React$1.ForwardRefExoticComponent<CardProps & React$1.RefAttributes<HTMLDivElement>>;
/** Header region of a Card — title + description live here. */
declare const CardHeader: React$1.ForwardRefExoticComponent<React$1.HTMLAttributes<HTMLDivElement> & React$1.RefAttributes<HTMLDivElement>>;
/** Card title (renders an <h3>). */
declare const CardTitle: React$1.ForwardRefExoticComponent<React$1.HTMLAttributes<HTMLHeadingElement> & React$1.RefAttributes<HTMLHeadingElement>>;
/** Muted supporting text under the title. */
declare const CardDescription: React$1.ForwardRefExoticComponent<React$1.HTMLAttributes<HTMLParagraphElement> & React$1.RefAttributes<HTMLParagraphElement>>;
/** Main content region of a Card. */
declare const CardContent: React$1.ForwardRefExoticComponent<React$1.HTMLAttributes<HTMLDivElement> & React$1.RefAttributes<HTMLDivElement>>;
/** Footer region of a Card (actions, meta). */
declare const CardFooter: React$1.ForwardRefExoticComponent<React$1.HTMLAttributes<HTMLDivElement> & React$1.RefAttributes<HTMLDivElement>>;

interface BadgeProps extends React$1.HTMLAttributes<HTMLSpanElement> {
    /**
     * Semantic colors: `default` (neutral), `success`, `warning`, `error`, `info`.
     * Plus structural variants for shadcn-style call sites: `secondary`,
     * `outline`, and `destructive` (alias of `error`).
     */
    variant?: "default" | "success" | "warning" | "error" | "info" | "secondary" | "outline" | "destructive";
    /** Glyph before the text, drawn at 12px. */
    icon?: React$1.ReactNode;
    /** `sm` (default) is 20px; `md` is 24px, gives way in a narrow row and cuts its text. */
    size?: "sm" | "md";
    /** Show a remove (×) button and call this when it is pressed. */
    onRemove?: () => void;
    /** Accessible name of the remove button. @defaultValue "Remove" */
    removeLabel?: string;
}
/**
 * A few words beside something else. `default` and `outline` are a label in a quiet capsule; the status variants are a
 * coloured dot (or the `icon` in its place) and words in ordinary ink, so a column of them reads as words first.
 */
declare function BadgeImpl({ className, variant, icon, size, onRemove, removeLabel, children, ...props }: BadgeProps): React$1.JSX.Element;
/** A few words beside something else; see the variants. */
declare const Badge: React$1.MemoExoticComponent<typeof BadgeImpl>;

interface SeparatorProps extends React$1.HTMLAttributes<HTMLDivElement> {
    orientation?: "horizontal" | "vertical";
    /** Purely decorative — no semantic role announced to assistive tech. */
    decorative?: boolean;
}
/** A thin divider line. Horizontal by default; set `orientation="vertical"` inside a flex row. */
declare function Separator({ className, orientation, decorative, ...props }: SeparatorProps): React$1.JSX.Element;

interface AlertProps extends Omit<React$1.HTMLAttributes<HTMLDivElement>, "title"> {
    variant?: "info" | "success" | "warning" | "error" | "accent" | "neutral";
    /** Optional bold title above the body. */
    title?: React$1.ReactNode;
    /** Leading icon. Defaults to a variant-appropriate icon; pass `null` to hide. */
    icon?: React$1.ReactNode;
    /** Small print at the end (a timestamp). */
    meta?: React$1.ReactNode;
    /** Links or buttons at the end; their own line on a phone. */
    actions?: React$1.ReactNode;
    /** Shows a dismiss (✕) button that calls this. */
    onDismiss?: () => void;
    /** Name of the dismiss button. @defaultValue "Dismiss" */
    dismissLabel?: string;
    /** The body follows the title on the same line, in muted ink (under it on a phone). */
    titleInline?: boolean;
    /**
     * The word for the kind, heard by screen readers before the message (colour does not say it).
     * Left out, it comes from the host's `useT("common.status")`: `info`, `success`, `warning`, `error`, `accent`, `neutral`.
     */
    kindLabel?: string;
    /** The raw error, under the message behind "Details". A string is set in mono, selectable, with a copy button. */
    details?: string | React$1.ReactNode;
    /** Words of the details and their copy button. */
    detailsLabels?: ErrorDetailsLabels;
}
/** A message of the app: info / success / warning / error, on a quiet ground with a coloured glyph. */
declare function Alert({ className, variant, title, icon, meta, actions, onDismiss, dismissLabel, titleInline, kindLabel, details, detailsLabels, children, ...props }: AlertProps): React$1.JSX.Element;

interface TagProps extends React$1.HTMLAttributes<HTMLSpanElement> {
    /** Show a remove (×) button and call this when it's pressed. */
    onRemove?: () => void;
    /** Accessible label for the remove button (English default). */
    removeLabel?: string;
}
/** A small label, optionally removable: `Badge` at `size="md"`. Use `Badge` for non-interactive status text. */
declare function Tag(props: TagProps): React$1.JSX.Element;

interface ChipProps extends React$1.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Pressed (selected) state of a filter chip. Rendered as `aria-pressed`. @defaultValue false */
    pressed?: boolean;
    /** Render the single child element with the chip styling instead of a <button> (e.g. wrap a trigger). */
    asChild?: boolean;
}
/**
 * Interactive pill for filters and toggles. Unlike `Badge` (a static status label) it is a
 * button with a pressed state; it reuses Badge's `text-xs` size and colour tokens.
 */
declare const Chip: React$1.ForwardRefExoticComponent<ChipProps & React$1.RefAttributes<HTMLButtonElement>>;
interface StatusIndicatorProps extends React$1.HTMLAttributes<HTMLSpanElement> {
    status?: "online" | "offline" | "busy" | "away" | "neutral" | "info";
    /** Add a pulsing halo to signal "live". */
    pulse?: boolean;
    /**
     * A form that says the state without its colour: a full `dot`, an empty `ring`, two bars for `paused` (it can
     * wait) or a `dash` (cancelled, nothing). All take the same 8px box. Without it, the small 6px dot.
     */
    shape?: "dot" | "ring" | "paused" | "dash";
    /** What the mark means: its tooltip and accessible name. A mark without one is decoration. */
    label?: string;
}
/** A small colored status mark with optional words beside it (e.g. provider online/offline). */
declare function StatusIndicator({ status, pulse, shape, label, className, children, ...props }: StatusIndicatorProps): React$1.JSX.Element;

type InlineStatusKind = "pending" | "processing" | "completed" | "failed";
interface InlineStatusProps {
    /** Job phase: drives the icon and color; only `processing` spins. */
    status: InlineStatusKind;
    /** The label for this status (host-supplied; no bundled copy). */
    label?: React$1.ReactNode;
    /** When in-progress and > 0, the percent replaces the label. */
    progress?: number;
    /** Icon size in px. */
    size?: number;
    className?: string;
}
/** An async job in one line: a coloured mark, then a label or percent in ordinary ink, as `Badge`.
 *  For a presence dot use `StatusIndicator`; for an approval pill, `StatusBadge`. */
declare function InlineStatus({ status, label, progress, size, className }: InlineStatusProps): React$1.JSX.Element;

/** Inline `<code>` styling for code spans in prose or chat. Use `Kbd` for keys. */
declare function InlineCode({ className, ...props }: React$1.HTMLAttributes<HTMLElement>): React$1.JSX.Element;

interface Step {
    /** The milestone's label. */
    title: React$1.ReactNode;
    /** Optional second line under the title. */
    description?: React$1.ReactNode;
    /** It may be passed over: its line is broken until it is done. */
    optional?: boolean;
    /** It failed, in a few words: they stand where the description did. */
    error?: React$1.ReactNode;
    /** Finished, although it lies ahead (the reader went back). Steps before `current` are done already. */
    done?: boolean;
    /** How far the current step is, 0 to 1. @defaultValue 0.5 */
    progress?: number;
}
interface StepsLabels {
    done?: string;
    failed?: string;
    optional?: string;
    position?: (step: number, total: number) => string;
    /** A step that failed, named where only one line has room. @defaultValue "Payment: Card declined" */
    failure?: (step: React$1.ReactNode, error: React$1.ReactNode) => React$1.ReactNode;
}
interface StepsProps extends Omit<React$1.HTMLAttributes<HTMLOListElement>, "children"> {
    /** The milestones, in order, from first to last. */
    steps: Step[];
    /** Zero-based index of the active step; earlier steps render as completed. */
    current?: number;
    /** `horizontal` puts them side by side; where the names have no room, one line under them says which. @defaultValue "vertical" */
    orientation?: "vertical" | "horizontal";
    /** Steps can be pressed: those done, failed or behind the current one. */
    onStepChange?: (index: number) => void;
    /** Only in order. `false`: any step can be pressed. @defaultValue true */
    linear?: boolean;
    labels?: StepsLabels;
}
/**
 * Progress through stages. Each step is a length of the short line: full when it is done, part full while it is the one,
 * empty ahead, broken where it may be passed over, red where it failed. Down the side, or lying across.
 */
declare function Steps({ steps, current, orientation, onStepChange, linear, labels, className, ...props }: StepsProps): React$1.JSX.Element;

/**
 * Radix Dialog root — controls open state for a modal dialog. Compose with Dialog* parts.
 *
 * The accessible default for dialogs (focus trap, escape, scroll lock, full ARIA).
 * For the prop-driven styled modal use `Modal`; for confirmations use
 * `ConfirmModal`/`DeleteConfirmModal`/`RegenerateConfirmModal` — see Modal's doc
 * for the full "which dialog do I use" guidance.
 */
declare const Dialog: React$1.FC<DialogPrimitive.DialogProps>;
/** Element that opens the dialog when activated. */
declare const DialogTrigger: React$1.ForwardRefExoticComponent<DialogPrimitive.DialogTriggerProps & React$1.RefAttributes<HTMLButtonElement>>;
/** Portals dialog content into the document body. */
declare const DialogPortal: React$1.FC<DialogPrimitive.DialogPortalProps>;
/** Element that closes the dialog when activated. */
declare const DialogClose: React$1.ForwardRefExoticComponent<DialogPrimitive.DialogCloseProps & React$1.RefAttributes<HTMLButtonElement>>;
/** Dimmed backdrop behind the dialog content. */
declare const DialogOverlay: React$1.ForwardRefExoticComponent<Omit<DialogPrimitive.DialogOverlayProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;
/** Centered, animated dialog panel (includes the overlay and a built-in close button). */
declare const DialogContent: React$1.ForwardRefExoticComponent<Omit<DialogPrimitive.DialogContentProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & {
    /** Accessible name for the built-in close button. The library ships no
     *  copy of its own; the English default only keeps it usable untranslated. */
    closeLabel?: string;
} & React$1.RefAttributes<HTMLDivElement>>;
/** Header layout block for the dialog title/description. */
declare function DialogHeader({ className, ...props }: React$1.HTMLAttributes<HTMLDivElement>): React$1.JSX.Element;
/** Accessible dialog title (labels the dialog for screen readers). */
declare const DialogTitle: React$1.ForwardRefExoticComponent<Omit<DialogPrimitive.DialogTitleProps & React$1.RefAttributes<HTMLHeadingElement>, "ref"> & React$1.RefAttributes<HTMLHeadingElement>>;
/** Accessible dialog description (supplementary text under the title). */
declare const DialogDescription: React$1.ForwardRefExoticComponent<Omit<DialogPrimitive.DialogDescriptionProps & React$1.RefAttributes<HTMLParagraphElement>, "ref"> & React$1.RefAttributes<HTMLParagraphElement>>;
/** Footer layout block (right-aligned action buttons) for the dialog. */
declare function DialogFooter({ className, ...props }: React$1.HTMLAttributes<HTMLDivElement>): React$1.JSX.Element;

/**
 * Radix Select root — a styled native-feeling single-select. Compose with Select* parts.
 *
 * Choosing a select (so you never have to guess):
 * - `Select` (this, Radix): the accessible default for a fixed, smallish list of
 *   options authored as JSX (`<SelectItem>`). Best a11y/keyboard support.
 * - `CustomSelect`: data-driven (`options` array) with optional search/icons —
 *   reach for it when options come from data or you need a searchable list.
 * - `Combobox`: data-driven select with a filterable text input (type-ahead),
 *   for longer lists where the user types to narrow.
 * - `SegmentedSelect`: a small inline segmented control (2-5 visible choices),
 *   not a dropdown.
 *
 * A shut select nobody has touched is its button, the chosen words and, in a form, the browser's own select
 * (select-rest.tsx), where its parts are written out: a `SelectTrigger` and a `SelectContent` of `SelectItem`s,
 * groups, labels and separators. With anything else in there, or `position="item-aligned"`, Radix is there from the start.
 */
declare function Select(props: React$1.ComponentProps<typeof SelectPrimitive.Root>): React$1.JSX.Element;
/** Renders the selected value (or placeholder) inside the trigger. */
declare const SelectValue: React$1.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectValueProps & React$1.RefAttributes<HTMLSpanElement>, "ref"> & React$1.RefAttributes<HTMLSpanElement>>;
/** Groups related SelectItems together. */
declare const SelectGroup: React$1.ForwardRefExoticComponent<SelectPrimitive.SelectGroupProps & React$1.RefAttributes<HTMLDivElement>>;
/** Button that opens the select dropdown and shows the current value. */
declare const SelectTrigger: React$1.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectTriggerProps & React$1.RefAttributes<HTMLButtonElement>, "ref"> & {
    /** `md` (default) is the 36 px trigger; `sm` is a 28 px compact trigger for dense toolbars. */
    size?: "md" | "sm";
} & React$1.RefAttributes<HTMLButtonElement>> & {
    yunuiSelect: string;
};
/** Portalled, animated dropdown panel holding the SelectItems. */
declare const SelectContent: React$1.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectContentProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>> & {
    yunuiSelect: string;
};
/** A selectable option in the dropdown. The line at its left marks the chosen one. */
declare const SelectItem: React$1.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectItemProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>> & {
    yunuiSelect: string;
};
/** Non-selectable heading for a group of options. */
declare const SelectLabel: React$1.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectLabelProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>> & {
    yunuiSelect: string;
};
/** Divider between option groups. */
declare const SelectSeparator: React$1.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectSeparatorProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>> & {
    yunuiSelect: string;
};
/**
 * Auto-scroll affordance shown at the top of a long, scrollable list.
 * @deprecated `SelectContent` scrolls by itself. It puts its children inside the scrolling viewport,
 * where this button does not work: it has no place to go. Do not use it.
 */
declare const SelectScrollUpButton: React$1.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectScrollUpButtonProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;
/**
 * Auto-scroll affordance shown at the bottom of a long, scrollable list.
 * @deprecated `SelectContent` scrolls by itself. It puts its children inside the scrolling viewport,
 * where this button does not work: it has no place to go. Do not use it.
 */
declare const SelectScrollDownButton: React$1.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectScrollDownButtonProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;

/** Range slider with a track, filled range, and draggable thumb. */
declare const Slider: React$1.ForwardRefExoticComponent<Omit<SliderPrimitive.SliderProps & React$1.RefAttributes<HTMLSpanElement>, "ref"> & {
    /**
     * Accessible name for the thumb. It has `role="slider"`, and a
     * slider with no name is announced as an unlabelled one — the value
     * without any idea what it sets.
     */
    label?: string;
    /**
     * `sm` is a thin track with a 12px thumb, for tight surfaces (a media
     * scrubber in a card, a widget). The thumb keeps a 28px touch target.
     */
    size?: "default" | "sm";
} & React$1.RefAttributes<HTMLSpanElement>>;

/**
 * Horizontal progress bar; `value` is the percent complete (0–100). Set
 * `indeterminate` when the amount of work is unknown (waiting on a queue,
 * loading a model): the bar slides, the root drops `aria-valuenow` and gains
 * `aria-busy`. Under `prefers-reduced-motion` the slide stops and a static
 * half-strength bar is shown instead.
 */
declare const Progress: React$1.ForwardRefExoticComponent<Omit<ProgressPrimitive.ProgressProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & {
    /** Percent complete, 0–100. Ignored while `indeterminate`. */
    value?: number;
    /** Unknown duration: animated sliding bar, no percentage announced. */
    indeterminate?: boolean;
    /**
     * Accessible name, e.g. "Upload progress". Radix gives the root
     * `role="progressbar"`, and a progressbar with no name is announced as
     * an unlabelled one — the percentage without any idea what it measures.
     */
    label?: string;
    /** Colour of the filled part, replacing the default ink (`bg-primary` for a proportion in the brand colour). */
    indicatorClassName?: string;
} & React$1.RefAttributes<HTMLDivElement>>;

/** Manages the active tab. Compose with TabsList/TabsTrigger/TabsContent. */
declare const Tabs: React$1.ForwardRefExoticComponent<Omit<TabsPrimitive.TabsProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;
/** Horizontal container holding the TabsTriggers. */
declare const TabsList: React$1.ForwardRefExoticComponent<Omit<TabsPrimitive.TabsListProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & {
    /**
     * Draw a raised indicator behind the active trigger that slides to the next one (0.15 s
     * ease-out, none on first paint, instant under reduced motion). The active trigger then
     * needs no fill of its own. Reads `--tray-selected` / `--tray-selected-ring` when defined.
     */
    indicator?: boolean;
} & React$1.RefAttributes<HTMLDivElement>>;
/** Clickable tab that activates its matching TabsContent. */
declare const TabsTrigger: React$1.ForwardRefExoticComponent<Omit<TabsPrimitive.TabsTriggerProps & React$1.RefAttributes<HTMLButtonElement>, "ref"> & {
    /**
     * Makes the tab closable: a cross on it, Delete or Backspace while it is focused, and the middle button of the
     * mouse. The host removes the tab; if it was the chosen one, its neighbour is chosen after `onClose`. Return
     * `false`, or a promise of `false`, to keep it ("save first?"): then nothing changes. Not with `asChild`.
     */
    onClose?: () => void | boolean | Promise<boolean | void>;
    /** Name of the button that closes the chosen tab for screen readers. @defaultValue "Close {tab}" */
    closeLabel?: string;
} & React$1.RefAttributes<HTMLButtonElement>>;
/** Panel shown when its matching TabsTrigger is active. */
declare const TabsContent: React$1.ForwardRefExoticComponent<Omit<TabsPrimitive.TabsContentProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;

/** Circular avatar container. Compose with AvatarImage + AvatarFallback. */
declare const Avatar: React$1.ForwardRefExoticComponent<Omit<AvatarPrimitive.AvatarProps & React$1.RefAttributes<HTMLSpanElement>, "ref"> & React$1.RefAttributes<HTMLSpanElement>>;
/** The avatar's image; falls back to AvatarFallback if it fails to load. */
declare const AvatarImage: React$1.ForwardRefExoticComponent<Omit<AvatarPrimitive.AvatarImageProps & React$1.RefAttributes<HTMLImageElement>, "ref"> & React$1.RefAttributes<HTMLImageElement>>;
/** Placeholder (e.g. initials) shown when the avatar image is missing or loading. */
declare const AvatarFallback: React$1.ForwardRefExoticComponent<Omit<AvatarPrimitive.AvatarFallbackProps & React$1.RefAttributes<HTMLSpanElement>, "ref"> & React$1.RefAttributes<HTMLSpanElement>>;

interface AvatarGroupProps extends React$1.HTMLAttributes<HTMLDivElement> {
    /** Cap how many avatars render; the remainder collapse into a "+N" chip. */
    max?: number;
}
/** Overlapping row of `Avatar`s with an optional "+N" overflow chip. */
declare function AvatarGroup({ className, max, children, ...props }: AvatarGroupProps): React$1.JSX.Element;

type RootProps$1 = React$1.ComponentProps<typeof TooltipPrimitive.Root>;
/** Wraps tooltips to share open/close timing; place once near the app root. */
declare function TooltipProvider(props: React$1.ComponentProps<typeof TooltipPrimitive.Provider>): React$1.JSX.Element;
/** Pairs a trigger with its content. Without a `TooltipProvider` above it brings its own, where Radix would throw. */
declare function Tooltip(props: RootProps$1): React$1.JSX.Element;
/** Element that shows the tooltip on hover/focus. */
declare const TooltipTrigger: React$1.ForwardRefExoticComponent<Omit<TooltipPrimitive.TooltipTriggerProps & React$1.RefAttributes<HTMLButtonElement>, "ref"> & React$1.RefAttributes<HTMLButtonElement>>;
/** The floating tooltip bubble. */
declare const TooltipContent: React$1.ForwardRefExoticComponent<Omit<TooltipPrimitive.TooltipContentProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;

/** Calm shimmering placeholder block (one low-contrast sweep, linear 1.6 s) for loading states; size it via `className`. */
declare function Skeleton({ className, ...props }: React$1.HTMLAttributes<HTMLDivElement>): React$1.JSX.Element;

interface SpinnerProps extends React$1.HTMLAttributes<HTMLDivElement> {
    /** Size: `xs` (12px, beside small text), `sm` (16px), `md` (24px, default), or `lg` (32px). */
    size?: "xs" | "sm" | "md" | "lg";
    /** What is being waited for, read by assistive technology. @defaultValue "Loading…", or the host's `common.status` `loading` */
    label?: string;
}
/** Animated loading spinner with an accessible "Loading…" label. */
declare function Spinner({ size, label, className, ...props }: SpinnerProps): React$1.JSX.Element;

interface PageLoaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    /** Primary loading message shown under the spinner. */
    title?: string;
    /** Secondary, lighter message under the title. */
    subtitle?: string;
}
/** `StateMessage` for a whole screen that is loading. */
declare function PageLoader({ title, subtitle, ...props }: PageLoaderProps): React$1.JSX.Element;

interface EmptyStateProps extends Pick<StateMessageProps, "details" | "detailsLabels"> {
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
     * quiet message for a pane; `line` is one line of small words at the start edge, with no icon unless given.
     * @defaultValue "default"
     */
    size?: "default" | "compact" | "inline" | "line";
    className?: string;
}
/** `StateMessage` for "nothing here". */
declare function EmptyState({ icon, title, description, action, size, className, details, detailsLabels }: EmptyStateProps): React$1.JSX.Element;

declare const fadeIn: {
    initial: {
        opacity: number;
        y: number;
    };
    animate: {
        opacity: number;
        y: number;
    };
    exit: {
        opacity: number;
        y: number;
    };
    transition: {
        duration: number;
    };
};
declare const staggerContainer: {
    animate: {
        transition: {
            staggerChildren: number;
        };
    };
};
declare const staggerItem: {
    initial: {
        opacity: number;
        y: number;
    };
    animate: {
        opacity: number;
        y: number;
    };
};

interface IconButtonProps extends React$1.ButtonHTMLAttributes<HTMLButtonElement> {
    /** The icon to render inside the button. */
    icon: React$1.ReactNode;
    /** Accessible label, also shown as the hover tooltip. */
    label: string;
    /**
     * Toggle state for buttons that open a panel or switch something on. Sets
     * `aria-pressed` and holds the hover surface so the active tool reads at a glance.
     */
    pressed?: boolean;
    /**
     * `md` (default) is 36 px. `lg` is 44 px, the size a finger needs. `sm` is 28 px, for toolbars, cards and docs navigation. `xs` is an 11 px glyph
     * box with a 24 px hit area (`hit-area`), for inline close buttons.
     * @defaultValue "md"
     */
    size?: "xs" | "sm" | "md" | "lg";
    /**
     * `onDark` for a button on a photograph or a dark scrim, such as an `ImageLightbox` action. `destructive-solid` is a
     * red ground with a white sign, for the one act that ends something, as `Button`'s variant of that name.
     * @defaultValue "default"
     */
    tone?: "default" | "onDark" | "destructive-solid";
    /** Show the hover/focus tooltip with `label`. Pass `false` when the label is enough. @defaultValue true */
    tooltip?: boolean;
    /** A dot at the top corner for `true`, or a count ("9+" past nine). `false` and `0` show nothing. */
    badge?: boolean | number;
    /** What the badge means, to a screen reader. @defaultValue "New", or "3 new" for a count */
    badgeLabel?: string;
    /** Why the button is off. As on `Button`: `aria-disabled`, still focusable, and it says why. */
    disabledReason?: React$1.ReactNode;
}
/** Icon-only button with a built-in tooltip (uses `label` for both a11y and the tooltip text). */
declare const IconButton: React$1.ForwardRefExoticComponent<IconButtonProps & React$1.RefAttributes<HTMLButtonElement>>;

/**
 * An unstyled button for controls the app draws itself (a record you tap to play, a day dot, a
 * drag handle, a cell in a grid): keyboard and focus behaviour of a real <button>, a visible
 * focus ring, `type="button"` by default, and no look of its own. Reach for Button or IconButton
 * first; this is for when neither shape fits.
 */
declare const Pressable: React$1.ForwardRefExoticComponent<React$1.ButtonHTMLAttributes<HTMLButtonElement> & React$1.RefAttributes<HTMLButtonElement>>;

interface LabelProps extends React$1.LabelHTMLAttributes<HTMLLabelElement> {
    /**
     * `xs` (default) is the 12px label; `sm` is 13px, for denser forms
     * where the label sits directly above a full-height input and 12px reads as
     * an afterthought.
     * @defaultValue "xs"
     */
    size?: "xs" | "sm";
}
/** Muted form-field label. */
declare function Label({ className, size, ...props }: LabelProps): React$1.JSX.Element;

type RootProps = React$1.ComponentProps<typeof DropdownMenuPrimitive.Root>;
/** The root of a contextual actions menu. Compose with DropdownMenu* parts. A shut menu costs no more than its trigger. */
declare function DropdownMenu({ children, open: openProp, defaultOpen, onOpenChange, modal, dir }: RootProps): React$1.JSX.Element;
/** Element that opens the dropdown menu. */
declare const DropdownMenuTrigger: React$1.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuTriggerProps & React$1.RefAttributes<HTMLButtonElement>, "ref"> & React$1.RefAttributes<HTMLButtonElement>>;
/** Groups related menu items. */
declare const DropdownMenuGroup: React$1.ForwardRefExoticComponent<DropdownMenuPrimitive.DropdownMenuGroupProps & React$1.RefAttributes<HTMLDivElement>>;
/** Portals menu content into the document body. */
declare function DropdownMenuPortal(props: React$1.ComponentProps<typeof DropdownMenuPrimitive.Portal>): React$1.JSX.Element | null;
/** Wraps a nested submenu (use with DropdownMenuSubTrigger/SubContent). */
declare function DropdownMenuSub({ open: openProp, defaultOpen, onOpenChange, ...props }: React$1.ComponentProps<typeof DropdownMenuPrimitive.Sub>): React$1.JSX.Element;
/** Groups DropdownMenuRadioItems into a single-choice set. */
declare const DropdownMenuRadioGroup: React$1.ForwardRefExoticComponent<DropdownMenuPrimitive.DropdownMenuRadioGroupProps & React$1.RefAttributes<HTMLDivElement>>;
/** Item that opens a nested submenu. `inset` adds left padding to line up with rows that have an icon. */
declare const DropdownMenuSubTrigger: React$1.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuSubTriggerProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & {
    inset?: boolean;
} & React$1.RefAttributes<HTMLDivElement>>;
/** The panel for a nested submenu. Where there is no room beside its menu it takes the menu's place. */
declare const DropdownMenuSubContent: React$1.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuSubContentProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & {
    /** Name of the row that goes back, when the submenu stands in its menu's place. @defaultValue "Back" */
    backLabel?: string;
} & React$1.RefAttributes<HTMLDivElement>>;
/** Animated dropdown menu panel holding the items, portalled unless `portal` is false. */
declare const DropdownMenuContent: React$1.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuContentProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & {
    /**
     * `false` draws the panel where it is written instead of on `<body>`: for a menu inside a fullscreen element
     * or a shadow root. A modal menu then blocks the page the Radix way, without the shield on `<body>`.
     * @defaultValue true
     */
    portal?: boolean;
} & React$1.RefAttributes<HTMLDivElement>>;
/** A clickable menu action. `inset` adds left padding to line up with rows that have an icon. */
declare const DropdownMenuItem: React$1.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuItemProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & {
    /** Indent to align with checkbox/radio items. */
    inset?: boolean;
} & React$1.RefAttributes<HTMLDivElement>>;
/** A toggleable menu item marked by the line at its left when `checked`. */
declare const DropdownMenuCheckboxItem: React$1.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuCheckboxItemProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;
/** A single-choice menu item; use inside a DropdownMenuRadioGroup. */
declare const DropdownMenuRadioItem: React$1.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuRadioItemProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;
/** Non-interactive section heading inside the menu. `inset` indents it to line up with rows that have an icon. */
declare const DropdownMenuLabel: React$1.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuLabelProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & {
    /** Indent to align with checkbox/radio items. */
    inset?: boolean;
} & React$1.RefAttributes<HTMLDivElement>>;
/** A line between groups of menu items; before a `DropdownMenuLabel`, which brings its own, only the space. */
declare const DropdownMenuSeparator: React$1.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuSeparatorProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;
/** Right-aligned keyboard-shortcut hint shown inside a menu item. */
declare const DropdownMenuShortcut: {
    ({ className, ...props }: React$1.HTMLAttributes<HTMLSpanElement>): React$1.JSX.Element;
    displayName: string;
};
interface DropdownMenuSearchProps extends Omit<React$1.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange"> {
    /** The text (controlled). The host filters its items by it. */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** @defaultValue "Search…" and "Clear search" */
    labels?: {
        search?: string;
        clear?: string;
    };
}
/**
 * The search row of a searchable menu, first in a `DropdownMenuContent` or `DropdownMenuSubContent`. It takes the
 * focus when the menu opens (`autoFocus={false}` to leave it), ArrowDown and ArrowUp go to the items and Enter takes
 * the first one. The items are the host's: filter them by the text.
 */
declare function DropdownMenuSearch({ value, defaultValue, onValueChange, labels, className, autoFocus, onKeyDown, ...props }: DropdownMenuSearchProps): React$1.JSX.Element;

interface ContextMenuProps {
    /**
     * The rows of the menu: the same `DropdownMenuItem`, `DropdownMenuSub`, checkbox and radio parts a `DropdownMenu`
     * takes. As a function it is asked for what was pressed, so one `ContextMenu` serves a whole list; `null` leaves the
     * browser's own menu there.
     */
    menu: React$1.ReactNode | ((target: HTMLElement) => React$1.ReactNode);
    /** The one element that is pressed. It takes the handlers and the ref; no wrapper is added. Left out with `at`. */
    children?: React$1.ReactElement;
    disabled?: boolean;
    /**
     * With `at`: whether the menu is there, for a host that decides itself when it comes. `onOpenChange(false)` is asked
     * for by Escape, a choice or a press elsewhere.
     */
    open?: boolean;
    /** Where it comes, in px of the window (`event.clientX` and `clientY`). */
    at?: {
        x: number;
        y: number;
    };
    onOpenChange?: (open: boolean) => void;
    /** Classes of the panel, for its width. */
    className?: string;
    /**
     * What else goes on the panel: `data-*`, `style`, handlers, and what `DropdownMenuContent` takes. Prevent
     * `onCloseAutoFocus` to say yourself where the focus goes when the menu has gone.
     */
    contentProps?: Omit<React$1.ComponentPropsWithoutRef<typeof DropdownMenuContent>, "children" | "forceMount"> & {
        [data: `data-${string}`]: string | number | boolean | undefined;
    };
    /** @defaultValue "Context menu" */
    labels?: {
        menu?: string;
    };
}
/**
 * A menu that comes where something is pressed: with the other button, by holding a finger on it, or with Shift+F10 or
 * the Menu key while it has the focus. It is a `DropdownMenu` at a point, so the items are written once and serve a
 * row's "more" button too. The row it was opened on keeps the line at its left until the menu has gone.
 *
 * A host with presses of its own gives `open`, `at` and `onOpenChange` and no children:
 * `<ContextMenu open={!!point} at={point} onOpenChange={() => setPoint(undefined)} menu={…} />`.
 */
declare const ContextMenu: React$1.ForwardRefExoticComponent<ContextMenuProps & Omit<React$1.HTMLAttributes<HTMLElement>, "children"> & React$1.RefAttributes<HTMLElement>>;

interface HoverCardProps {
    children?: React$1.ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** @defaultValue 350 */
    openDelay?: number;
    /** Long enough to carry the pointer across. @defaultValue 150 */
    closeDelay?: number;
}
/**
 * A preview of a person, a model, a thing: it comes while a pointer rests on its trigger or the keyboard is on it, and
 * stays while either is inside. It takes no focus. A press (or a tap) keeps it and moves in; Escape puts it away.
 */
declare function HoverCard({ children, open: given, defaultOpen, onOpenChange, openDelay, closeDelay }: HoverCardProps): React$1.JSX.Element;
/** What the card previews: with `asChild`, a link, a name, an avatar. */
declare const HoverCardTrigger: React$1.ForwardRefExoticComponent<Omit<Omit<PopoverPrimitive.PopoverTriggerProps & React$1.RefAttributes<HTMLButtonElement>, "ref"> & React$1.RefAttributes<HTMLButtonElement>, "ref"> & React$1.RefAttributes<HTMLButtonElement>>;
/** The panel: `PopoverContent`, staying while the pointer or the focus is in it. */
declare const HoverCardContent: React$1.ForwardRefExoticComponent<Omit<Omit<PopoverPrimitive.PopoverContentProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & {
    container?: Element | DocumentFragment | null;
} & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;

interface TreeNode {
    /**
     * Buttons for this row (a "⋯" menu, a delete), at its end after `meta`. They come with the pointer or the keyboard,
     * stay while their menu is open, and are always there on touch. A press on one neither chooses, opens nor drags the
     * row. Room for them is kept, so nothing moves; Tab reaches those of the row that has the focus.
     */
    actions?: React$1.ReactNode;
    id: string;
    /** The name: shown, searched by typing, and changed in place. */
    label: string;
    /** 14px, before the name. */
    icon?: React$1.ReactNode;
    /** Its contents. Left out on a leaf, and on a folder that is not loaded yet (`hasChildren`). */
    children?: TreeNode[];
    /** A folder whose contents have not come: `onLoadChildren` is asked when it is opened. */
    hasChildren?: boolean;
    /** Quiet words at the far end: a count, a size. */
    meta?: React$1.ReactNode;
    /** Cannot be chosen, renamed or moved. It can still be opened. */
    disabled?: boolean;
}
interface TreeMove {
    /** The rows that were moved, in the order they stood. */
    ids: string[];
    /** The folder they go into; null is the top. */
    parentId: string | null;
    /** Their place among its children, counted without them. */
    index: number;
}

interface TreeLabels {
    empty?: string;
    /** Said at the end of an open folder with nothing in it. */
    emptyFolder?: string;
    loading?: string;
    failed?: string;
    rename?: (name: string) => string;
    move?: (name: string) => string;
    /** At the end of a shut folder that holds more than one chosen row. */
    holds?: (count: number) => string;
    /** Spoken after a move. */
    moved?: (name: string, folder: string | null, position: number) => string;
    menu?: string;
}
interface TreeProps extends Omit<React$1.HTMLAttributes<HTMLDivElement>, "children" | "onSelect"> {
    nodes: TreeNode[];
    /** Open folders. */
    expanded?: string[];
    defaultExpanded?: string[];
    onExpandedChange?: (ids: string[]) => void;
    selected?: string[];
    defaultSelected?: string[];
    onSelectedChange?: (ids: string[]) => void;
    /** `multiple` adds Ctrl or Command and Shift with a press, Space, and Shift with the arrows. @defaultValue "single" */
    selectionMode?: "single" | "multiple" | "none";
    /** Enter, or a plain press: open the thing. */
    onActivate?: (node: TreeNode) => void;
    /** Asked once when a folder with `hasChildren` and no `children` opens; give the new `nodes` back. A promise that rejects is shown, and opening it again asks again. */
    onLoadChildren?: (node: TreeNode) => void | Promise<unknown>;
    /** Names can be changed: F2 or a double press on the name. */
    onRename?: (id: string, name: string) => void;
    /** The row whose name is being changed, so a menu can start it. */
    renaming?: string | null;
    onRenamingChange?: (id: string | null) => void;
    /** Rows can be dragged (on touch by their grip) and moved with Alt and the arrows. `moveTreeNodes` applies it. */
    onMove?: (move: TreeMove) => void;
    canMove?: (move: TreeMove) => boolean;
    /** `DropdownMenu` rows for a right press, a held finger or Shift+F10. `ids` is every chosen row when the pressed one is among them. */
    menu?: (node: TreeNode, ids: string[]) => React$1.ReactNode;
    /** The tree scrolls inside this height; without it the page scrolls it. From 100 rows only those near sight are drawn. */
    maxHeight?: number | string;
    labels?: TreeLabels;
}
/** `nodes` with a move applied: for hosts that keep the tree in state. */
declare function moveTreeNodes(nodes: TreeNode[], { ids, parentId, index }: TreeMove): TreeNode[];
/**
 * Files, folders, categories: the WAI-ARIA tree. The host holds the nodes; open and chosen rows may be its too.
 *
 * A faint branch a level says how deep, and the short line lives on it: a chosen row lights the piece of its parent's
 * branch beside it, chosen neighbours as one length; a shut folder that holds the choice keeps a stub; a folder being
 * loaded breathes its piece; and while rows are dragged, the branch they would hang from turns to ink.
 */
declare const Tree: React$1.ForwardRefExoticComponent<TreeProps & React$1.RefAttributes<HTMLDivElement>>;

interface ComboboxOption {
    /** The value reported to `onChange` when selected. */
    value: string;
    /** Display text for the option. */
    label: string;
    /** Optional secondary text for the option. */
    description?: string;
    /**
     * Optional resolved icon URL for the option. The host app resolves this
     * (e.g. from a provider id) before passing options in — YunUI stays
     * domain-agnostic.
     */
    iconUrl?: string | null;
}
interface ComboboxProps {
    /** The selectable options. */
    options: ComboboxOption[];
    /** Currently selected value (controlled). */
    value: string;
    /** Called with the chosen (or newly created) value. */
    onChange: (value: string) => void;
    /** Placeholder for the input (falls back to i18n default). */
    placeholder?: string;
    /** Accessible names for the clear / toggle affordances. The library ships no
     *  copy of its own; the English defaults only keep it usable untranslated. */
    labels?: {
        clear?: string;
        toggle?: string;
    };
    className?: string;
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    /** Show a clear (×) action for the current value. @defaultValue true */
    clearable?: boolean;
    /** Allow entering a value not in `options` (creatable). @defaultValue true */
    allowCustom?: boolean;
    /** Label template for the "create new" row; `{value}` is replaced with the typed text. */
    creatableText?: string;
    /** When set, the "create new" row only appears for inputs passing this test. */
    creatableFilter?: (input: string) => boolean;
    /** Glyph shown on the "create new" row (default `+`). */
    creatableIcon?: ReactNode;
}
/** Searchable, optionally creatable combobox — type to filter, Enter to pick or create.
 *  The field itself is typed in; `Picker` is the control for everything else, and draws these rows. */
declare function Combobox({ options, value, onChange, placeholder, labels, className, disabled, clearable, allowCustom, creatableText, creatableFilter, creatableIcon, }: ComboboxProps): React$1.JSX.Element;

/**
 * A vertically stacked set of collapsible sections.
 *
 * Set `type="single"` for one-at-a-time panels (optionally `collapsible` so the
 * open one can be closed) or `type="multiple"` to allow several open at once.
 * Arrow keys, Home and End move between the headers.
 */
declare const Accordion: React$1.ForwardRefExoticComponent<(Omit<AccordionPrimitive.AccordionSingleProps & React$1.RefAttributes<HTMLDivElement>, "ref"> | Omit<AccordionPrimitive.AccordionMultipleProps & React$1.RefAttributes<HTMLDivElement>, "ref">) & React$1.RefAttributes<HTMLDivElement>>;
/** A single collapsible section. Give each a unique `value`. */
declare const AccordionItem: React$1.ForwardRefExoticComponent<Omit<AccordionPrimitive.AccordionItemProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;
/** Clickable header that toggles its section; shows a chevron that rotates when open. */
declare const AccordionTrigger: React$1.ForwardRefExoticComponent<Omit<AccordionPrimitive.AccordionTriggerProps & React$1.RefAttributes<HTMLButtonElement>, "ref"> & React$1.RefAttributes<HTMLButtonElement>>;
/**
 * Collapsible panel body. Animates its height open/closed with a keyframe on the
 * `grid-template-rows` `0fr` → `1fr` track (`.yunui-rows-motion`). It has to be a keyframe, not a
 * transition: the closed content is unmounted as soon as no animation is running.
 */
declare const AccordionContent: React$1.ForwardRefExoticComponent<Omit<Omit<AccordionPrimitive.AccordionContentProps & React$1.RefAttributes<HTMLDivElement>, "ref">, "asChild" | "forceMount"> & {
    /** Closed content stays in the page (server-rendered, found by crawlers), inert. */
    keepMounted?: boolean;
} & React$1.RefAttributes<HTMLDivElement>>;

/**
 * A single-choice set of {@link RadioGroupItem}s.
 *
 * Controlled via `value`/`onValueChange` (or uncontrolled via `defaultValue`).
 * Arrow keys move and select within the group; the whole group is one tab stop.
 */
declare const RadioGroup: React$1.ForwardRefExoticComponent<Omit<RadioGroupPrimitive.RadioGroupProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;
/**
 * A single radio option. Pair with a `<label htmlFor>` via `id`.
 * Renders a ring outline that fills with the primary accent and a center dot
 * when selected — matching YunUI's Checkbox/Switch visual language.
 */
declare const RadioGroupItem: React$1.ForwardRefExoticComponent<Omit<RadioGroupPrimitive.RadioGroupItemProps & React$1.RefAttributes<HTMLButtonElement>, "ref"> & React$1.RefAttributes<HTMLButtonElement>>;

/**
 * Supported spacing-scale values (Tailwind's default scale: 1 unit = 0.25rem).
 * A fixed set so the literal classes below are always present for the compiler.
 */
type SpacingScale = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12;
declare const directionMap: {
    readonly row: "flex-row";
    readonly col: "flex-col";
    readonly "row-reverse": "flex-row-reverse";
    readonly "col-reverse": "flex-col-reverse";
};
type FlexDirection = keyof typeof directionMap;
declare const alignMap: {
    readonly start: "items-start";
    readonly center: "items-center";
    readonly end: "items-end";
    readonly stretch: "items-stretch";
    readonly baseline: "items-baseline";
};
type Align = keyof typeof alignMap;
declare const justifyMap: {
    readonly start: "justify-start";
    readonly center: "justify-center";
    readonly end: "justify-end";
    readonly between: "justify-between";
    readonly around: "justify-around";
    readonly evenly: "justify-evenly";
};
type Justify = keyof typeof justifyMap;
/** Supported fixed column/row counts (1–12), mapped to literal grid classes. */
type GridCount = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
interface FlexProps extends React$1.HTMLAttributes<HTMLElement> {
    /** Main axis direction. @defaultValue "row" */
    direction?: FlexDirection;
    /** Cross-axis alignment (`align-items`). */
    align?: Align;
    /** Main-axis distribution (`justify-content`). */
    justify?: Justify;
    /** Gap between children, on the spacing scale. */
    gap?: SpacingScale;
    /** Allow children to wrap onto multiple lines. */
    wrap?: boolean;
    /** Padding on all sides, on the spacing scale. */
    padding?: SpacingScale;
    /** Horizontal padding (`px`), on the spacing scale. */
    px?: SpacingScale;
    /** Vertical padding (`py`), on the spacing scale. */
    py?: SpacingScale;
    /** Element/tag to render as. @defaultValue "div" */
    as?: React$1.ElementType;
}
/**
 * Flexbox layout primitive. Maps `direction`/`align`/`justify`/`gap`/`wrap`/
 * padding props to literal Tailwind classes via static maps. Purely
 * presentational — extra props are spread onto the rendered element.
 */
declare const Flex: React$1.ForwardRefExoticComponent<FlexProps & React$1.RefAttributes<HTMLElement>>;
interface GridProps extends React$1.HTMLAttributes<HTMLElement> {
    /** Number of equal columns (1–12). */
    columns?: GridCount;
    /** Number of explicit rows (1–12). */
    rows?: GridCount;
    /** Gap between cells, on the spacing scale. */
    gap?: SpacingScale;
    /** Cross-axis alignment of items within their cells (`align-items`). */
    align?: Align;
    /** Padding on all sides, on the spacing scale. */
    padding?: SpacingScale;
    /** Stack into fewer columns on small screens (mobile-first ramp) instead of
     *  a literal `grid-cols-N` at every width. @defaultValue true */
    responsive?: boolean;
    /** Element/tag to render as. @defaultValue "div" */
    as?: React$1.ElementType;
}
/**
 * CSS-grid layout primitive. Maps `columns`/`rows`/`gap`/`align`/`padding`
 * to literal Tailwind classes via static maps. Purely presentational.
 */
declare const Grid: React$1.ForwardRefExoticComponent<GridProps & React$1.RefAttributes<HTMLElement>>;
/** Thin wrapper around {@link Flex} fixed to `direction="col"`. */
declare const Column: React$1.ForwardRefExoticComponent<Omit<FlexProps, "direction"> & React$1.RefAttributes<HTMLElement>>;
/** Thin wrapper around {@link Flex} fixed to `direction="row"`. */
declare const Row: React$1.ForwardRefExoticComponent<Omit<FlexProps, "direction"> & React$1.RefAttributes<HTMLElement>>;
/**
 * Vertical {@link Flex} (`direction="col"`) with a sensible default `gap`.
 * Alias of {@link Column} optimised for stacking content; override `gap` freely.
 */
declare const Stack: React$1.ForwardRefExoticComponent<Omit<FlexProps, "direction"> & React$1.RefAttributes<HTMLElement>>;

/**
 * Table root — wraps a `<table>` in an overflow container so wide tables scroll
 * horizontally instead of breaking the layout. `className` is applied to the
 * inner `<table>`; pass `containerClassName` to style the scroll wrapper.
 */
declare const Table: React$1.ForwardRefExoticComponent<React$1.TableHTMLAttributes<HTMLTableElement> & {
    /** Class applied to the outer scroll/overflow wrapper. */
    containerClassName?: string;
    /**
     * Accessible name for the scroll region, used only when the table is
     * actually overflowing and therefore focusable (e.g. "Transactions,
     * scrollable"). The library ships no copy, so without it the region is
     * focusable but unnamed.
     */
    scrollLabel?: string;
    /**
     * Stack each row into a labelled card below the `md` breakpoint, so dense
     * many-column tables stay readable on narrow screens instead of forcing a
     * horizontal scroll. Pair with `<TableCell label="…">` to label each value.
     */
    responsive?: boolean;
    /** A hairline between rows, for dense figures that would run together. It starts and ends at the text. */
    lines?: boolean;
} & React$1.RefAttributes<HTMLTableElement>>;
/** Table header group (`<thead>`); contains the column-header row(s). */
declare const TableHeader: React$1.ForwardRefExoticComponent<React$1.HTMLAttributes<HTMLTableSectionElement> & React$1.RefAttributes<HTMLTableSectionElement>>;
/** Table body group (`<tbody>`). */
declare const TableBody: React$1.ForwardRefExoticComponent<React$1.HTMLAttributes<HTMLTableSectionElement> & React$1.RefAttributes<HTMLTableSectionElement>>;
/** Table footer group (`<tfoot>`): a summary row, told by its weight and the room above it. */
declare const TableFooter: React$1.ForwardRefExoticComponent<React$1.HTMLAttributes<HTMLTableSectionElement> & React$1.RefAttributes<HTMLTableSectionElement>>;
/** Table row (`<tr>`). One that can be pressed has a hover fill, which its cells paint so that it has corners. */
declare const TableRow: React$1.ForwardRefExoticComponent<React$1.HTMLAttributes<HTMLTableRowElement> & {
    /**
     * Fill the row under the pointer. Pass `true` where something else makes the row pressable, `false` to
     * keep a pressable one still.
     * @defaultValue true with `onClick`, `onDoubleClick`, `onContextMenu` or `tabIndex`
     */
    interactive?: boolean;
} & React$1.RefAttributes<HTMLTableRowElement>>;
/**
 * Column header cell (`<th>`): muted, small.
 *
 * Pass `onSort` to make it a sort control — the content renders as a button with an
 * asc/desc/unsorted chevron and the `<th>` gets `aria-sort`; `sortDirection` is the column's
 * current state (`"asc"`/`"desc"`, or `false`/omitted when it isn't the active sort column).
 * `align` also aligns the sort control (use `"right"` for numeric columns).
 */
declare const TableHead: React$1.ForwardRefExoticComponent<React$1.ThHTMLAttributes<HTMLTableCellElement> & {
    onSort?: () => void;
    sortDirection?: "asc" | "desc" | false;
    align?: "left" | "right" | "center";
    /** `true` sets capitals with tracking. @defaultValue false */
    uppercase?: boolean;
    /** Drawn after the heading and outside its sort button, for a second control such as a resize handle. */
    trailing?: React$1.ReactNode;
} & React$1.RefAttributes<HTMLTableCellElement>>;
/** Standard data cell (`<td>`). */
/** Standard data cell (`<td>`). */
declare const TableCell: React$1.MemoExoticComponent<({ className, label, ...props }: React$1.TdHTMLAttributes<HTMLTableCellElement> & {
    /** Column label shown beside the value when the parent `<Table responsive>`
     *  stacks rows into cards on narrow screens. */
    label?: string;
    ref?: React$1.Ref<HTMLTableCellElement>;
}) => React$1.JSX.Element>;
/** Caption (`<caption>`) rendered below the table; muted helper text. */
declare const TableCaption: React$1.ForwardRefExoticComponent<React$1.HTMLAttributes<HTMLTableCaptionElement> & React$1.RefAttributes<HTMLTableCaptionElement>>;

/** Breadcrumb root: a `<nav>` landmark labelling the trail for screen readers. */
declare const Breadcrumb: React$1.ForwardRefExoticComponent<Omit<React$1.DetailedHTMLProps<React$1.HTMLAttributes<HTMLElement>, HTMLElement>, "ref"> & {
    /** Accessible name for the navigation landmark. @defaultValue "Breadcrumb" */
    "aria-label"?: string;
} & React$1.RefAttributes<HTMLElement>>;
/** Ordered list (`<ol>`) holding the breadcrumb items. */
declare const BreadcrumbList: React$1.ForwardRefExoticComponent<Omit<React$1.DetailedHTMLProps<React$1.OlHTMLAttributes<HTMLOListElement>, HTMLOListElement>, "ref"> & React$1.RefAttributes<HTMLOListElement>>;
/** A single breadcrumb item (`<li>`); wrap a link, page, or separator. */
declare const BreadcrumbItem: React$1.ForwardRefExoticComponent<Omit<React$1.DetailedHTMLProps<React$1.LiHTMLAttributes<HTMLLIElement>, HTMLLIElement>, "ref"> & React$1.RefAttributes<HTMLLIElement>>;
/**
 * A navigable breadcrumb link. Routes through the host app's `Link` adapter
 * (`useYunUI().Link`) so it integrates with the consumer's router; falls back
 * to a plain `<a>` when no provider is present.
 */
declare function BreadcrumbLink({ className, href, ...props }: {
    /** Destination URL. */
    href: string;
    children?: React$1.ReactNode;
    className?: string;
} & Omit<React$1.AnchorHTMLAttributes<HTMLAnchorElement>, "href">): React$1.JSX.Element;
declare namespace BreadcrumbLink {
    var displayName: string;
}
/**
 * The current page in the trail. Non-interactive and marked
 * `aria-current="page"` for assistive tech.
 */
declare const BreadcrumbPage: React$1.ForwardRefExoticComponent<Omit<React$1.DetailedHTMLProps<React$1.HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>, "ref"> & React$1.RefAttributes<HTMLSpanElement>>;
/**
 * Visual separator between items (a chevron by default). Hidden from the
 * accessibility tree since it carries no information for screen readers.
 */
declare const BreadcrumbSeparator: {
    ({ children, className, ...props }: React$1.ComponentPropsWithoutRef<"li">): React$1.JSX.Element;
    displayName: string;
};
/**
 * Ellipsis placeholder for collapsed middle items in a long trail.
 */
declare const BreadcrumbEllipsis: {
    ({ className, label, ...props }: React$1.ComponentPropsWithoutRef<"span"> & {
        /** What a screen reader hears for the collapsed items. @defaultValue "More" */
        label?: string;
    }): React$1.JSX.Element;
    displayName: string;
};

interface PaginationProps extends Omit<React$1.HTMLAttributes<HTMLElement>, "onChange"> {
    /** The active page (1-based). */
    page: number;
    /** Total number of pages. Leave it out when it is unknown: the control is then previous, "Page n" and next. */
    totalPages?: number;
    /** Unknown total: whether there is a previous page. Defaults to `page > 1`. */
    hasPrevious?: boolean;
    /** Unknown total: whether there is a next page. */
    hasNext?: boolean;
    /** Show the previous and next words beside the arrows, from `sm` up. @defaultValue false */
    showLabels?: boolean;
    /** Called with the requested page when a control is activated. */
    onPageChange: (page: number) => void;
    /**
     * How many page buttons to show on each side of the current page before
     * collapsing into an ellipsis.
     * @defaultValue 1
     */
    siblingCount?: number;
    /** Accessible name for the wrapping nav landmark. @defaultValue "Pagination" */
    ariaLabel?: string;
    /** @deprecated Use labels.previous. Retained for 0.2.17 compatibility. */
    previousLabel?: string;
    /** @deprecated Use labels.next. Retained for 0.2.17 compatibility. */
    nextLabel?: string;
    /** Every string the control announces. Matches `BlogPagination.labels`. */
    labels?: {
        /** Previous-page button. @defaultValue "Go to previous page" */
        previous?: string;
        /** Next-page button. @defaultValue "Go to next page" */
        next?: string;
        /**
         * Names a numbered page button. The number alone is not a usable name
         * — this used to be a hardcoded `Go to page N`, in English, with no way
         * for the host to translate it.
         * @defaultValue (n) => `Go to page ${n}`
         */
        page?: (page: number) => string;
        /** Unknown total: the text between the arrows. @defaultValue (n) => `Page ${n}` */
        current?: (page: number) => React$1.ReactNode;
    };
}
/**
 * Controlled pagination control. Renders previous/next arrows plus numbered
 * page buttons with ellipsis truncation. The current page is filled like any
 * other selected row and exposes `aria-current="page"`; prev/next are disabled
 * at the bounds.
 */
declare const Pagination: React$1.ForwardRefExoticComponent<PaginationProps & React$1.RefAttributes<HTMLElement>>;

/** A day as `YYYY-MM-DD` (local calendar date, no time zone). */
type CalendarDay = string;
interface CalendarLabels {
    /** Previous month / week button. @defaultValue "Previous month" (week view: "Previous week") */
    previous?: string;
    /** Next month / week button. @defaultValue "Next month" (week view: "Next week") */
    next?: string;
    /** Jump back to today. @defaultValue "Today" */
    today?: string;
    /** Accessible name for the grid. @defaultValue "Calendar" */
    grid?: string;
    /** Names a day button, e.g. `(day, marks) => "December 9, 2 events"`. @defaultValue the ISO date */
    day?: (day: CalendarDay, markCount: number) => string;
    /** After the name of the first day of a `range`. @defaultValue "start of range" */
    rangeStart?: string;
    /** After the name of its last day. @defaultValue "end of range" */
    rangeEnd?: string;
}
interface CalendarProps {
    /** Any day inside the month (or week) to show. */
    month: CalendarDay;
    /** Called with a day inside the month / week the user moved to. */
    onMonthChange: (month: CalendarDay) => void;
    /** Days chosen from one to another; either end may still be missing. `selected` is not needed with it. */
    range?: {
        start?: CalendarDay | "";
        end?: CalendarDay | "";
    } | null;
    /** The day under the pointer or the focus, for a preview of a range; null when the pointer leaves. */
    onDayHover?: (day: CalendarDay | null) => void;
    /** Months side by side, from `month` on. In `week` view there is one. @defaultValue 1 */
    months?: 1 | 2;
    /** The selected day. */
    selected?: CalendarDay | null;
    /** Called when a day is picked (click, Enter / Space). */
    onSelect?: (day: CalendarDay) => void;
    /** "Today" for highlighting and the today button. @defaultValue the local date */
    today?: CalendarDay;
    /** Days with something on them: up to three dot colours each (CSS colours). */
    marks?: Readonly<Record<CalendarDay, readonly string[]>>;
    /** First column, 0 is Sunday. @defaultValue the locale's, or 1 (Monday) where Intl does not say */
    weekStartsOn?: WeekStart;
    /** For the month heading, weekday initials and first column. @defaultValue the page's `lang` */
    locale?: string;
    /** `month` (default) draws the whole month; `week` one row around `month`. */
    view?: "month" | "week";
    /** Weekday headings, Sunday first. @defaultValue the locale's initials */
    weekdays?: readonly string[];
    /** Month heading. @defaultValue the month and year as the locale writes them */
    formatMonth?: (year: number, month: number) => string;
    /** Hide the heading row (month name and arrows), e.g. when the host draws its own. */
    hideHeader?: boolean;
    /** `md` (default) has 32 px days; `sm` 28 px with smaller type, for cards and widgets. */
    size?: "sm" | "md";
    /** Days that can't be picked (shown faded, skipped by Enter / click), e.g. before a minimum. */
    disabled?: (day: CalendarDay) => boolean;
    /** Every string the control announces. */
    labels?: CalendarLabels;
    className?: string;
}
/**
 * A month (or week) of days you can move through and pick from, with up to three
 * coloured marks per day. Keyboard: arrows move a day / week, PageUp / PageDown a
 * month (a week in week view), Home / End the start / end of the week, Enter or
 * Space picks. One Tab stop (roving tabindex).
 */
declare const Calendar: React$1.ForwardRefExoticComponent<CalendarProps & React$1.RefAttributes<HTMLDivElement>>;
/** Helpers hosts often need with the calendar (local dates as `YYYY-MM-DD`). */
declare const calendarDay: {
    keyOf: (d: Date) => CalendarDay;
    parse: (k: CalendarDay) => Date;
    addDays: (k: CalendarDay, n: number) => string;
    addMonths: (k: CalendarDay, n: number) => string;
};

interface DatePickerLabels extends CalendarLabels {
    /** Clears the value (shown when `clearable`). @defaultValue "Clear" */
    clear?: string;
    /** Shuts a picker that has a time. @defaultValue "Done" */
    done?: string;
    /** @defaultValue "Time" */
    time?: string;
    /** Before the two times of a range. @defaultValue "Start" */
    start?: string;
    /** @defaultValue "End" */
    end?: string;
    /** The names of the two time fields. @defaultValue "Start time" / "End time" */
    startTime?: string;
    endTime?: string;
    /** The name of the list of presets. @defaultValue "Quick ranges" */
    presets?: string;
}
/** A range as two values in the picker's own format; both empty when there is none. */
interface DateRange {
    start: CalendarDay | "";
    end: CalendarDay | "";
}
/** A range the host offers by name ("Last 7 days"). The host works out the days. */
interface DateRangePreset {
    label: string;
    value: DateRange;
}
interface SharedProps {
    /** Shown when there's no value. */
    placeholder?: string;
    /** Earliest day, or day and time, that can be picked (local). */
    min?: CalendarDay;
    /** Latest day, or day and time, that can be picked (local). */
    max?: CalendarDay;
    /** How a picked value reads in the field. @defaultValue the locale's short date (and time) */
    formatValue?: (value: string) => string;
    /** Weekday headings, Sunday first (passed to Calendar). */
    weekdays?: readonly string[];
    /** Month heading (passed to Calendar). */
    formatMonth?: (year: number, month: number) => string;
    /** First column, 0 is Sunday. @defaultValue the locale's, or 1 (Monday) where Intl does not say */
    weekStartsOn?: WeekStart;
    /** For the field, the month heading, the calendar and the clock. @defaultValue the page's `lang` */
    locale?: string;
    /** A time of day with the day: the value is `YYYY-MM-DDTHH:mm`. */
    withTime?: boolean;
    /** Minutes the time moves in and is rounded to. @defaultValue 1 */
    minuteStep?: number;
    /** 12 or 24 hour clock. @defaultValue the locale's */
    hourCycle?: 12 | 24;
    /** A small ✕ in the field empties it. */
    clearable?: boolean;
    /** `sm` is 28 px tall (cards, widgets, toolbars); `md` 36 px like Input. @defaultValue "md" */
    size?: "sm" | "md";
    disabled?: boolean;
    id?: string;
    "aria-label"?: string;
    "aria-describedby"?: string;
    labels?: DatePickerLabels;
    className?: string;
}
interface DatePickerProps extends SharedProps {
    mode?: "single";
    /** The picked day (`YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with `withTime`), or empty. */
    value: CalendarDay | "" | null | undefined;
    /** Called with the picked value, or `""` when cleared. */
    onChange: (value: CalendarDay | "") => void;
}
interface DateRangePickerProps extends SharedProps {
    /** A start and an end. Two months where there is room, one on a phone. */
    mode: "range";
    value: DateRange | null | undefined;
    /** Called once both ends are picked, and with two empty strings when cleared. */
    onChange: (value: DateRange) => void;
    presets?: readonly DateRangePreset[];
}
/**
 * Pick a day, a day and a time, or a range from a calendar in a popover; keyboard: the calendar's own (arrows,
 * PageUp/Down, Enter), Escape closes.
 */
declare const DatePicker: React$1.ForwardRefExoticComponent<(DatePickerProps | DateRangePickerProps) & React$1.RefAttributes<HTMLButtonElement>>;

interface CopyFieldLabels extends CopyButtonLabels {
    show?: string;
    hide?: string;
    /** Under a `showOnce` field. */
    warning?: string;
}
interface CopyFieldProps {
    value: string;
    /** Accessible name. Inside a `Field`, the field's label names it. */
    label?: string;
    /** Drawn as dots until revealed. Copying copies the value either way. */
    secret?: boolean;
    /** The value cannot be read again: says so under the field. */
    showOnce?: boolean;
    size?: "sm" | "md";
    /** Monospaced, for keys and ids. @defaultValue true */
    mono?: boolean;
    /** Characters kept at the end when the middle is cut. @defaultValue 6 */
    tail?: number;
    onCopied?: (copied: boolean) => void;
    labels?: CopyFieldLabels;
    /** More actions after the copy button. */
    children?: ReactNode;
    className?: string;
}
/** A value on one line, cut in the middle when it does not fit, with a copy button. */
declare function CopyField({ value, label, secret, showOnce, size, mono, tail, onCopied, labels, children, className }: CopyFieldProps): React$1.JSX.Element;

type CopyState = "idle" | "copied" | "failed";
/**
 * "Copied" for a moment after a copy. `copy` takes the text, or a function that writes it (a host's own
 * clipboard); a later press or `reset` drops the answer of an earlier one that is still on its way.
 */
declare function useCopy(ms?: number, { revertFailed }?: {
    revertFailed?: boolean;
}): {
    state: CopyState;
    copy: (what: string | (() => void | Promise<void>)) => Promise<boolean>;
    reset: () => void;
};

/**
 * Copy text to the clipboard and report whether it actually succeeded.
 *
 * The native `navigator.clipboard` API is only available in secure contexts
 * (HTTPS / localhost). On plain-HTTP origins — common when an admin opens the
 * dashboard over a LAN IP — it is `undefined` and `writeText` throws. Callers
 * that fired a "Copied!" toast unconditionally would lie to the user. This
 * helper falls back to the legacy `execCommand("copy")` path and returns a
 * boolean so the caller can show an accurate toast.
 */
declare function copyToClipboard(text: string): Promise<boolean>;

interface ConfirmOptions {
    /** @defaultValue "Are you sure?" */
    title?: string;
    message?: ReactNode;
    /** @defaultValue "warning" */
    variant?: ConfirmModalVariant;
    confirmText?: string;
    cancelText?: string;
    /**
     * Work done on Confirm while the dialog shows it is busy. The dialog closes when it resolves; when it rejects the
     * dialog stays, says why, and Confirm tries again.
     */
    action?: () => unknown;
    /** What to say when `action` rejects. @defaultValue the error's message */
    errorText?: (error: unknown) => ReactNode;
}
/**
 * Asks, and resolves `true` on Confirm and `false` on Cancel, Escape or the backdrop. A string is the question itself,
 * so `confirm("Delete it?")` reads as the browser's did. Needs a mounted `<ConfirmHost />`; without one the browser's
 * own dialog is used.
 */
declare function confirm(question: string | ConfirmOptions): Promise<boolean>;
/** Mount once, near the root, beside `<Toaster />`. */
declare function ConfirmHost(): React$1.JSX.Element | null;

interface RelativeTimeProps extends Omit<TimeHTMLAttributes<HTMLTimeElement>, "children" | "dateTime"> {
    date: string | number | Date;
    /** @defaultValue the page's `lang`, else the browser's language */
    locale?: string;
    /** How short Intl words it: "3 minutes ago", "3 min. ago", "3m ago". @defaultValue "long" */
    format?: Intl.RelativeTimeFormatStyle;
}
/**
 * "3 minutes ago", kept current, with the full date as its tooltip. The words are Intl's, in the page's language. The
 * server draws the date itself, since it cannot know how long the page will take to arrive.
 */
declare function RelativeTime({ date, locale, format, title, ...props }: RelativeTimeProps): React$1.JSX.Element | null;

/**
 * Centralized date formatting utilities.
 *
 * The `locale` defaults to a FIXED value ("en-US") rather than the runtime
 * default so server and client render identically — otherwise SSR hydration
 * mismatches occur when the Node server's locale differs from the browser's.
 * Pass an explicit locale (e.g. the user's) for localized output.
 */
type DateInput = string | number | Date;
/** "Jan 5, 2026" */
declare function formatDate(input: DateInput, locale?: string): string;
/** "Jan 5, 2026, 3:45 PM" */
declare function formatDateTime(input: DateInput, locale?: string): string;
/** "Jan 5" */
declare function formatShortDate(input: DateInput, locale?: string): string;
/** "January 5, 2026" */
declare function formatLongDate(input: DateInput, locale?: string): string;
/** How far off a date is, in the words Intl has for the locale: "3 min. ago", "yesterday", "in 2 weeks". */
declare function formatRelativeTime(input: DateInput, { locale, now, style }?: {
    locale?: string;
    now?: number;
    style?: Intl.RelativeTimeFormatStyle;
}): string;

type JsonErrorCode = "value" | "name" | "colon" | "comma" | "string" | "escape" | "number" | "end" | "depth";
type JsonPath = readonly (string | number)[];

interface JsonIssue {
    message: string;
    /** Where it is, e.g. `["limits", 0, "rate"]`: its line is shown. */
    path?: JsonPath;
}
interface JsonState {
    /** The text parses and `validate` found nothing. An empty field is valid. */
    valid: boolean;
    /** The parsed value; `undefined` while the text does not parse or is empty. */
    value: unknown;
    issues: (JsonIssue & {
        line: number;
    })[];
}
interface JsonInputLabels {
    format?: string;
    line?: (line: number) => string;
    /** Why the text does not parse. */
    syntax?: (code: JsonErrorCode) => string;
}
interface JsonInputProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange" | "value" | "defaultValue"> {
    value?: string;
    defaultValue?: string;
    /** The text, and what it says. */
    onChange?: (text: string, state: JsonState) => void;
    /** The host's own rules (a schema), run on a text that parses. */
    validate?: (value: unknown) => readonly JsonIssue[] | string | null | undefined;
    /** Rows shown, growing up to `maxRows`. @defaultValue 6 */
    rows?: number;
    /** @defaultValue 16 */
    maxRows?: number;
    labels?: JsonInputLabels;
}
/**
 * A `Textarea` for JSON: says the line where it goes wrong, lays it out, and shows what the host's `validate` finds.
 * An invalid text also stops a form from being sent.
 */
declare const JsonInput: React$1.ForwardRefExoticComponent<JsonInputProps & React$1.RefAttributes<HTMLTextAreaElement>>;

interface SelectOption {
    /** The value reported to `onChange` when selected. */
    value: string;
    /** Display text for the option. */
    label: string;
    /** Optional leading icon shown next to the label. */
    icon?: React.ReactNode;
    /** Optional secondary line shown under the label. */
    description?: string;
}
interface CustomSelectProps {
    /** The selectable options. */
    options: SelectOption[];
    /** Currently selected value (controlled). */
    value: string;
    /** Called with the chosen option's value. */
    onChange: (value: string) => void;
    /** Placeholder shown when nothing is selected (falls back to i18n default). */
    placeholder?: string;
    /** Show an in-dropdown search box that filters options by label/value. */
    searchable?: boolean;
    className?: string;
    /** `md` 36px, `sm` 28px, as on `Picker`. @defaultValue "md" */
    size?: "sm" | "md";
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    /**
     * Server-backed search. When provided, the component switches to remote mode:
     * it stops filtering `options` locally (the host owns filtering) and instead
     * calls `onSearch` — debounced by `searchDebounceMs` — with the current query
     * so the host can fetch matching options. A search box is shown even without
     * `searchable`. Pair with `loading` to surface the in-flight fetch.
     */
    onSearch?: (query: string) => void;
    /** Debounce (ms) before `onSearch` fires. @defaultValue 250 */
    searchDebounceMs?: number;
    /** In remote mode, show a loading indicator while results are being fetched. */
    loading?: boolean;
    /**
     * Infinite scroll. Called when the options list is scrolled near its end and
     * `hasMore` is true (and no fetch is in flight). The host appends the next
     * page to `options`. Independent of `onSearch` — use either or both.
     */
    onLoadMore?: () => void;
    /** Whether more options can be loaded; gates `onLoadMore` and the footer spinner. */
    hasMore?: boolean;
}
/** `Picker` for one value, as wide as its field and labelled through the adapter. New code can use `Picker` directly. */
declare function CustomSelect({ options, placeholder, searchable, ...rest }: CustomSelectProps): React$1.JSX.Element;

interface SegmentedItem<T = string> {
    /** Reported to `onChange`. */
    value: T;
    label: string;
    /** Native tooltip. */
    desc?: string;
    icon?: LucideIcon;
}
interface SegmentedBaseProps<T> {
    options: SegmentedItem<T>[];
    disabled?: boolean;
    /** Accessible name of the group. */
    "aria-label"?: string;
    className?: string;
}
interface SegmentedSingleProps<T = string> extends SegmentedBaseProps<T> {
    multiple?: false;
    value: T;
    /** `T` comes from the options and the value, so a state setter can be passed as it is. */
    onChange: (value: NoInfer<T>) => void;
    /** Break a long row into balanced lines (three and three, never five and one). */
    wrap?: boolean;
    /** Give the segments of a line equal widths, flush on both edges. Implies `wrap`. */
    fill?: boolean;
    /** On a phone the tray spans its row and the segments share it. */
    fillOnPhone?: boolean;
}
interface SegmentedMultipleProps<T = string> extends SegmentedBaseProps<T> {
    /** Any number can be on: separate chips instead of one tray. */
    multiple: true;
    value: T[];
    onChange: (value: NoInfer<T>[]) => void;
}
type SegmentedProps<T = string> = SegmentedSingleProps<T> | SegmentedMultipleProps<T>;
/**
 * A few choices that stay in sight. One of them on is a tray with a sliding highlight; `multiple` makes them
 * separate chips. For more than about five choices use `Picker`; for page sections use `NavTabs`.
 */
declare function Segmented<T = string>(props: SegmentedMultipleProps<T>): ReactElement;
declare function Segmented<T = string>(props: SegmentedSingleProps<T>): ReactElement;

type SegmentedOption<T = string> = SegmentedItem<T>;
interface SegmentedSelectProps<T = string> {
    /** The selectable segments. */
    options: SegmentedOption<T>[];
    /** Currently selected value (controlled). */
    value: T;
    /** Called with the chosen segment's value. */
    onChange: (value: T) => void;
    className?: string;
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    /** Break the row into balanced lines instead of letting the last one run short. */
    wrap?: boolean;
    /** Equal widths on a line, flush on both edges. Implies `wrap`. */
    fill?: boolean;
    /** Accessible name of the group. */
    "aria-label"?: string;
}
/** `Segmented` for one value of any type. */
declare function SegmentedSelect<T = string>(props: SegmentedSelectProps<T>): React$1.JSX.Element;
interface SegmentedMultiSelectProps<T = string> {
    options: SegmentedOption<T>[];
    /** The values currently on (controlled). */
    value: T[];
    onChange: (value: T[]) => void;
    /** Accessible name for the group, e.g. "Repeat on". */
    label?: string;
    className?: string;
    disabled?: boolean;
}
/** `Segmented` with `multiple`. */
declare function SegmentedMultiSelect<T = string>({ label, ...props }: SegmentedMultiSelectProps<T>): React$1.JSX.Element;

interface ToolbarProps extends React$1.HTMLAttributes<HTMLDivElement> {
    /** Accessible name for the group of controls (required: a toolbar is a landmark-like group). */
    label: string;
    /**
     * `floating` (default) is the Navbar surface — popover surface,
     * border, full-round pill — for controls that sit over media or a
     * canvas. `inline` drops the surface for toolbars inside a card or header.
     */
    variant?: "floating" | "inline";
    /**
     * `capsules` gives each child a surface of its own, all of one height, for a bar that floats over scrolling
     * content; the space between them lets presses through. `variant` then has no say. Wrap several controls in a
     * fragment or an element to keep them on one capsule.
     * @defaultValue "bar"
     */
    surface?: "bar" | "capsules";
    /** Layout direction. Arrow keys follow it. */
    orientation?: "horizontal" | "vertical";
    /** Name of the menu that holds the items with a `priority` that found no room. @defaultValue "More" */
    moreLabel?: string;
}
/**
 * A row (or column) of related controls — usually `IconButton`s — with the
 * WAI-ARIA toolbar pattern: one Tab stop, arrow keys move between controls,
 * Home/End jump to the ends.
 */
declare const Toolbar: React$1.ForwardRefExoticComponent<ToolbarProps & React$1.RefAttributes<HTMLDivElement>>;

interface ToolbarItemProps extends React$1.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Leading icon, drawn at 16px. */
    icon?: React$1.ReactNode;
    /** Accessible name; shown as text when `showLabel`, otherwise as a tooltip. */
    label: string;
    /** Render the label as text next to the icon (a segment) instead of icon-only. */
    showLabel?: boolean;
    /** Toggle / current state — the held hover surface, plus `aria-pressed`. */
    pressed?: boolean;
    /**
     * The one primary action of a toolbar (Start, Sign up): a solid foreground
     * pill, the same treatment as the Navbar's call to action.
     */
    emphasis?: boolean;
    /** Tooltip side for icon-only items. */
    tooltipSide?: "top" | "bottom" | "left" | "right";
    /**
     * The words may be cut with "…" when the toolbar has no room; icon and state stay, and the whole text is the title.
     */
    truncate?: boolean;
    /**
     * Lets the item give way when the toolbar has no room, lowest number first: it drops to its icon (if it has one and
     * shows words), then moves into a "More" menu at the end. Items without it never leave the bar.
     */
    priority?: number;
}
/**
 * The control that lives inside a `Toolbar`: a 28px full-round item (36 for fingers) — icon-only
 * with a tooltip, or icon + label as a segment. Every item in a bar shares the
 * same height, radius and states, so mixed bars (tools, modes, a primary
 * action) read as one object.
 */
declare const ToolbarItem: React$1.ForwardRefExoticComponent<ToolbarItemProps & React$1.RefAttributes<HTMLButtonElement>>;

interface ChoiceCardProps extends Omit<React$1.ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
    /** Whether this option is the current choice (sets `aria-pressed`). */
    selected?: boolean;
    /** Preview shown edge-to-edge at the top — an image, a swatch, a sample. */
    media?: React$1.ReactNode;
    /** Option name. */
    title: React$1.ReactNode;
    /** Optional secondary line (credit, note, size…). */
    description?: React$1.ReactNode;
    /**
     * A link or button of its own ("Download it") at the foot of the card. It stands outside the choosing button, so it
     * does not choose the card, and comes right after it in the Tab order. With this prop given (also as `null` or
     * `false`) the card is a wrapper round the button: `className` styles the wrapper, every other prop and the ref the
     * button. Keep the prop given while the action comes and goes, so the button is not made again.
     */
    action?: React$1.ReactNode;
    /**
     * Why it cannot be chosen. The card is greyed and shows this under the description, stays in the Tab order
     * (`aria-disabled`), reads it out, and a press does nothing. The `action` still works.
     */
    disabledReason?: React$1.ReactNode;
}
/**
 * A selectable card for visual choices — a background, a theme, a font — where
 * the option is best judged by its preview. It is a real button: Space/Enter
 * select it, and the selected card takes the full-strength foreground outline
 * (the same language as SegmentedSelect and `.btn-primary`).
 */
declare const ChoiceCard: React$1.ForwardRefExoticComponent<ChoiceCardProps & React$1.RefAttributes<HTMLButtonElement>>;

interface PaletteSwatchesProps {
    /** The selected palette. */
    value: YunUIPalette | null | undefined;
    /** Called with the palette the reader picked. */
    onChange: (palette: YunUIPalette) => void;
    /** Which palettes to offer (defaults to all 24). */
    palettes?: readonly YunUIPalette[];
    /** Accessible name for the group, e.g. "Accent color". */
    label: string;
    /** Per-swatch names for assistive tech; defaults to the palette id. */
    names?: Partial<Record<YunUIPalette, string>>;
    /** Swatch diameter. */
    size?: "sm" | "md";
    className?: string;
}
/**
 * A row of round color swatches for picking one of YunUI's runtime palettes —
 * the same control the showcase uses for live theming. A radio group: arrow keys
 * move and select, the chosen swatch takes the foreground ring.
 */
declare function PaletteSwatches({ value, onChange, palettes, label, names, size, className }: PaletteSwatchesProps): React$1.JSX.Element;

type SegmentedTrayOption<T extends string = string> = SegmentedItem<T>;
interface SegmentedTrayProps<T extends string = string> {
    options: SegmentedTrayOption<T>[];
    /** Currently selected value (controlled). */
    value: T;
    onChange: (value: T) => void;
    /** Accessible name of the group. */
    "aria-label"?: string;
    /** On a phone the tray spans its row and the segments share it equally. @defaultValue false */
    fillOnPhone?: boolean;
    className?: string;
}
/** `Segmented` for one value. */
declare function SegmentedTray<T extends string = string>(props: SegmentedTrayProps<T>): React$1.JSX.Element;

interface HugWidthProps {
    children: ReactNode;
    /** How long the content must stay narrower before the box gives room back (ms). @defaultValue 6000 */
    holdMs?: number;
    /** Where the content sits inside room the box holds: a number is "right", so its digits stay put. */
    align?: "right";
    className?: string;
}
/**
 * A box that hugs its content and keeps its width steady while the content changes. It is as wide as
 * the widest content of the last `holdMs`: it grows at once when a digit or a word needs room and gives
 * the room back only after the content stayed narrower for the whole hold, so a settled reading has no
 * dead space and a flickering one does not resize per sample. The width is never animated. Use it for
 * one number (see `LiveNumber`, `HeldText`); around a whole sentence it would hold the whole sentence's
 * room. Nested inside another `HugWidth` it is a plain box (two observers would resize each other).
 */
declare function HugWidth({ children, holdMs, align, className }: HugWidthProps): React$1.JSX.Element;

interface HeldTextProps {
    /** Text with numbers in it ("11.2 / 59.6 GB", "last 254 tok/s · 5s"). */
    text: string;
    /** Hold time of each number's width (ms). @defaultValue 8000 */
    holdMs?: number;
}
/**
 * Text with numbers in it for a place where the box shows (a status pill). Each number holds its own
 * width (`HugWidth`: grows at once, gives the room back after `holdMs` of being narrower), so a count
 * that crosses a digit boundary moves the text by one digit instead of resizing the whole pill, and no
 * room is held beyond one digit. Words around the numbers take their natural width. When the text takes
 * another shape (another phase, another sentence) the numbers start over, so a new state hugs at once.
 */
declare function HeldText({ text, holdMs }: HeldTextProps): React$1.JSX.Element;

interface LiveNumberProps {
    /** The reading; `null` is a reading that went away. */
    value: number | null;
    /** Fraction digits when `format` is not given. @defaultValue 0 */
    digits?: number;
    /** Another request, another phase: when this changes the new value is drawn at once. */
    jumpKey?: string | number | null;
    /** Draw a value as text. Defaults to `toLocaleString(locale)` with `digits` fraction digits. */
    format?: (value: number) => string;
    /** Locale for the default format. */
    locale?: string;
    /** Text for a reading that went away. @defaultValue "—" */
    emptyText?: string;
    /** Minimum time between two drawn values (ms). @defaultValue 240 (about 4 Hz) */
    intervalMs?: number;
    className?: string;
}
/**
 * A live reading drawn with tabular digits so its width does not move (a new digit count moves it by one
 * digit only: it holds its own width, see `HugWidth`), at a pace a person can read: a new sample is drawn
 * at once if the last draw is at least `intervalMs` old, else the newest sample is drawn when that
 * interval ends. It never counts through values that were not reported (no per-frame glide) and never
 * invents a sample. Writes go straight to the DOM, no React render. On `jumpKey` change, under reduced
 * motion, and for a reading that goes away, the new value is shown at once.
 */
declare function LiveNumber({ value, digits, jumpKey, format, locale, emptyText, intervalMs, className }: LiveNumberProps): React$1.JSX.Element;

interface StableHeightProps {
    /** The active tab key: a change starts a hold. */
    watch: string;
    /** Classes for the box itself (its place in the parent layout, e.g. min-w-0). */
    className?: string;
    /** Classes for the element that holds the panels (spacing between them, e.g. space-y-6). */
    panelsClassName?: string;
    children: ReactNode;
}
declare function StableHeight({ watch, className, panelsClassName, children, }: StableHeightProps): React$1.JSX.Element;

interface PresenceProps {
    show: boolean;
    /** How long the exit lasts before the content unmounts (ms); match `--dur-instant`. @defaultValue 120 */
    exitMs?: number;
    /**
     * Data (not the user) decides when this comes and goes: animate only while the screen is calm
     * (`BurstGovernor`); a block that flips with every update is drawn and dropped in place.
     */
    adaptive?: boolean;
    className?: string;
    children: ReactNode;
}
/**
 * Keeps `children` mounted for the exit animation: it enters with YunUI's `motion-enter` (data-state
 * "open") and, when `show` turns false, leaves with `motion-exit` (data-state "closing") before it
 * unmounts. The last content shown stays while closing, since the data behind it may already be gone.
 * Under reduced motion it mounts and unmounts at once.
 */
declare function Presence({ show, exitMs, adaptive, className, children }: PresenceProps): React$1.JSX.Element | null;

interface SkeletonSwapProps {
    /** False while loading: the skeleton shows. */
    ready: boolean;
    skeleton: ReactNode;
    children: ReactNode;
    className?: string;
}
/**
 * Skeleton to content without a pop and without a layout shift. While `ready` is false the skeleton
 * shows. When it turns true the content takes the same grid cell and arrives with `motion-enter` while
 * the skeleton leaves with `motion-exit` under it; the cell is as tall as the taller of the two, so
 * nothing around it moves. Content that is ready on first paint renders alone with no entrance, and
 * later updates never replay anything.
 */
declare function SkeletonSwap({ ready, skeleton, children, className }: SkeletonSwapProps): React$1.JSX.Element;

interface LiveBarFixedSegment {
    /** Share of the whole, 0..1. */
    fraction: number;
    tone?: SegmentTone;
    /** Shown in the tooltip. */
    label?: string;
}
interface LiveBarProps {
    /** Segments drawn as given, before the live one (a cache hit before the computed part). */
    fixed?: LiveBarFixedSegment[];
    /** The moving segment's share of the whole, 0..1; it eases toward each new value and never passes it. */
    live: number;
    tone?: SegmentTone;
    /** A new key (another request) lowers the bar at once. */
    resetKey?: string | number | null;
    /** Accessible name. */
    label: string;
    /** What the moving segment is ("computed so far"); shown in the tooltip. */
    liveLabel?: string;
    /** Spoken value ("2,500 of 4,000 tokens"). */
    valueText?: string;
    /** Bar thickness in px (same as `SegmentedBar`). @defaultValue 8 */
    height?: number;
    /**
     * Under the bar, a swatch, name and value for each named part: the fixed segments that have a `label`, then the
     * moving one (`liveLabel`, or else `label`). `className` then goes to the box around both.
     */
    legend?: boolean;
    /** How the legend writes a share (0..1). @defaultValue whole percent, "42%" */
    formatValue?: (fraction: number) => string;
    className?: string;
}
/**
 * A `SegmentedBar` for something in progress: fixed segments are drawn as given, the last segment follows
 * `live`, easing toward each real sample (never extrapolating, never past it) on one shared animation
 * frame. Motion is by `transform` only, so frames cost no layout and no React render; under reduced
 * motion each sample is drawn as it is. It is a `progressbar`, with the track, radius and tone tokens of
 * `SegmentedBar`.
 */
declare function LiveBar({ fixed, live, tone, resetKey, label, liveLabel, valueText, height, legend, formatValue, className }: LiveBarProps): React$1.JSX.Element;

interface TimedPoint {
    /** Epoch milliseconds. */
    t: number;
    v: number;
}
interface SparkGeometry {
    /** Line up to the second-newest point; x is in viewBox units RELATIVE TO THE NEWEST POINT (<= 0). */
    line: string;
    /** Same line closed down to the baseline, for the area fill. */
    area: string;
    /** The newest segment (previous point to newest), drawn apart so it can fade in. */
    tail: string;
    /** viewBox units per millisecond: the time axis scale. */
    pxPerMs: number;
    /** The upper bound the values were scaled against. */
    max: number;
}
/**
 * Geometry for a time-true sparkline. The x axis is wall-clock time: a point's distance from the
 * newest point is its age difference times `pxPerMs`, so the whole line can slide left smoothly by a
 * transform while real time passes, and a new sample just extends it on the right. Points older than
 * `windowMs` before the newest one are dropped. Values are scaled to `max` (defaults to the largest
 * value, floor 1) with 0 at the bottom; y grows downwards like SVG.
 */
declare function sparkGeometry(points: readonly TimedPoint[], windowMs: number, width: number, height: number, max?: number): SparkGeometry | null;
/** How far to slide the line left, in viewBox units, `ageMs` after its newest sample arrived. */
declare const slide: (ageMs: number, pxPerMs: number) => number;

interface LiveSparklineProps {
    /** Samples with their wall-clock time (epoch ms), oldest first. Fewer than 2 draws nothing. */
    points: readonly TimedPoint[];
    /** The time window drawn (ms). @defaultValue 60000 */
    windowMs?: number;
    width?: number;
    height?: number;
    tone?: SparklineTone;
    /** Fill the area under the line with a vertical gradient. */
    area?: boolean;
    /** Upper bound of the value axis; defaults to the largest value. */
    max?: number;
    /** Accessible name. */
    label: string;
    className?: string;
}
/**
 * A `Sparkline` whose time axis is wall-clock: between samples the whole line slides left by a transform
 * (one shared animation frame, no React render per frame) and a new sample extends it on the right, with
 * no per-sample animation. The line is rebuilt only when a sample arrives. Under reduced motion it does
 * not slide. Tones, stroke and area wash follow `Sparkline`.
 */
declare function LiveSparkline({ points, windowMs, width, height, tone, area, max, label, className }: LiveSparklineProps): React$1.JSX.Element | null;

/**
 * One requestAnimationFrame loop for every live number, bar and chart. Subscribers run once per
 * frame with the frame time; the loop sleeps when nobody is subscribed. Nothing here touches React:
 * subscribers write to the DOM (text, transform, CSS variables) themselves, so a frame costs no
 * re-render. The clock is injectable, so tests drive time by hand.
 */
interface Clock {
    now(): number;
    request(cb: (t: number) => void): number;
    cancel(id: number): void;
}
type Frame = (now: number) => void;
declare class Ticker {
    private subs;
    private id;
    readonly clock: Clock;
    constructor(clock?: Clock);
    get size(): number;
    get running(): boolean;
    subscribe(fn: Frame): () => void;
    private frame;
}
declare const ticker: Ticker;
/** prefers-reduced-motion: reduce. Read on every use, so a change in system settings applies live. */
declare const reducedMotion: () => boolean;

/**
 * The rate rule for animations that data changes would start (a row arriving, a row ending, a block
 * appearing, a list making room). A monitoring screen under a burst cannot play one motion per
 * update: the eye reads it as constant twitching. So every such animation asks first, and the
 * answer is yes only while the screen is calm: at most `max` were asked for within the last
 * `windowMs`. Every ask counts, granted or not, so a storm that keeps coming stays refused until
 * it has been quiet for `windowMs`; then the next arrival animates again (a row after a quiet
 * spell, a state change on a calm screen). A refused animation is not delayed or replayed: the
 * change is simply drawn in place. Time is passed in, so tests drive it.
 */
declare class BurstGovernor {
    private asks;
    readonly windowMs: number;
    readonly max: number;
    constructor(windowMs?: number, max?: number);
    /** May an animation start now? */
    permit(now: number): boolean;
}
/** Data-driven animations ask here: calm screen and motion allowed. */
declare const mayAnimate: () => boolean;

/**
 * The width rule for a live reading that has to hug its content yet not follow every tick.
 *
 * The box is as wide as its widest content over the last `holdMs`: it grows the moment the content
 * needs more room (a new digit, a longer phase word) and shrinks only after the content has been
 * narrower for the whole hold (6 s by default), and then only down to the widest it was during that hold. A value
 * that flickers around a digit boundary (99 / 100, 9.9 / 10.1) therefore settles on the wider width
 * instead of resizing with every sample; a value that really changed for good gives its room back
 * after `holdMs`, so a settled pill carries no dead space. A shrink that is undone soon after (the
 * content needed the room again within the hold) doubles the hold, up to 8x, so a reading that keeps
 * returning to its wide form stops giving the room away; a shrink that is not undone for a long
 * while restores the base hold. Time is passed in, so tests drive it.
 */
declare class WidthRatchet {
    private current;
    private below;
    private since;
    private peak;
    private hold;
    private shrunkAt;
    readonly holdMs: number;
    readonly tol: number;
    /** Room smaller than this is not given back: sub-pixel and font-load noise, not a digit. */
    readonly shrinkTol: number;
    constructor(holdMs?: number, tol?: number, shrinkTol?: number);
    get width(): number | null;
    /** Feed the content's natural width; returns the width the box should have now. */
    observe(natural: number, now: number): number;
    /** Apply a pending shrink whose hold has run out; returns the width to use. */
    settle(now: number): number;
    /** Milliseconds until a pending shrink is due, or null when nothing is waiting. */
    dueIn(now: number): number | null;
}

/** The fastest a number meant to be READ changes on screen: about 4 Hz. Charts and bars run faster. */
declare const READOUT_MS = 240;
/**
 * Pace for a text readout. A sample is drawn at once when the last draw is at least `minMs` old,
 * otherwise the newest sample waits for the end of the interval (older ones are dropped, never
 * drawn late). `now` is passed in so tests drive it.
 */
declare class Readout<T> {
    private last;
    private pending;
    readonly minMs: number;
    constructor(minMs?: number);
    /** A new sample: the value to draw now, or null when it has to wait (see `dueIn`). */
    offer(value: T, now: number): T | null;
    /** Draw immediately and restart the interval (another request, another phase). */
    jump(value: T, now: number): T;
    /** The waiting sample, once its interval is over. */
    flush(now: number): T | null;
    /** Milliseconds until the waiting sample may be drawn, or null when none is waiting. */
    dueIn(now: number): number | null;
}

/**
 * A progress fraction that glides to each real sample and never past it.
 *
 * The bar is a fact (how much of the prompt the engine has processed), so it is drawn at most
 * at the latest sample: no extrapolation from a rate. Between two real samples it eases toward
 * the newer one (`settle` seconds time constant); a sample below the drawn value lowers it at
 * once, because showing more than the engine reported would be wrong.
 */
declare class BarModel {
    private sample;
    private sampleAt;
    private drawn;
    private lastFrame;
    private readonly settle;
    /** `settle`: the time constant (s) with which the drawn value closes on the latest sample. */
    constructor(value: number, now: number, settle?: number);
    /** A new real sample at `now` (ms). */
    push(value: number, now: number): void;
    /** Another request or phase: show `value` at once. */
    reset(value: number, now: number): void;
    /** The fraction to draw at frame time `now`: the latest sample, eased toward, never past. */
    frame(now: number): number;
    get settled(): boolean;
}

interface UnitValueProps extends HTMLAttributes<HTMLSpanElement> {
    /** The figure, already formatted by the host ("3.3", "1,204"). */
    value: ReactNode;
    /** The unit after it ("GB", "tok/s"); omitted when empty. */
    unit?: ReactNode;
}
/**
 * A figure with its unit: tabular digits, then the unit smaller and muted after one space, so a
 * column of "3.3 GB" / "512 MB" lines up on the number. Formatting (rounding, which unit) is the
 * host's; this only draws it.
 */
declare function UnitValue({ value, unit, className, ...rest }: UnitValueProps): React$1.JSX.Element;

interface NavTab {
    /** Unique key; matched against `activeKey` to mark the active tab. */
    key: string;
    /** Tab label content. */
    label: ReactNode;
    /** When set, the tab renders as a route Link instead of a button. */
    href?: string;
    /** With `onClose`, `false` keeps this tab: no close button. @defaultValue true */
    closable?: boolean;
}
interface NavTabsProps {
    /** The tabs to render. */
    tabs: NavTab[];
    /** Key of the currently active tab. */
    activeKey: string;
    /** Called for button-mode (in-page) tabs. Ignored when tabs use `href`. */
    onChange?: (key: string) => void;
    className?: string;
    /** Accessible label for the tab `<nav>`. */
    ariaLabel?: string;
    /**
     * Makes the tabs closable: a button on each, Delete or Backspace on a focused one, and the middle button of the
     * mouse. The host removes the tab. `next` is the neighbour to show if the closed tab was the active one; in button
     * mode `onChange(next)` is called for that, after `onClose`. Return `false`, or a promise of `false`, to keep the
     * tab ("save first?"): then nothing changes.
     */
    onClose?: (key: string, next: string | undefined) => void | boolean | Promise<boolean | void>;
    /** Name of a close button. @defaultValue "Close {tab}" */
    closeLabel?: (tab: string) => string;
}
/**
 * The canonical horizontal tab bar. Each tab owns its indicator (the `.nav-tab`
 * `::after`), which slides in + fades + grows exactly like the sidebar's
 * per-item active bar, just rotated to the bottom edge and sitting inside the
 * tab's floating hover box. Hovering raises that soft rounded box (懸浮框).
 *
 * `NavTabs` is a controlled nav bar (active key + onChange) — use it for page/
 * section navigation. For tab panels that show/hide content, use `Tabs` (Radix,
 * with `TabsList`/`TabsTrigger`/`TabsContent`).
 */
declare function NavTabs({ tabs, activeKey, onChange, className, ariaLabel, onClose, closeLabel }: NavTabsProps): React$1.JSX.Element;

interface NavItemProps {
    /** The row's text. */
    label: ReactNode;
    /** Optional leading icon. */
    icon?: ReactNode;
    /** When set, the item renders as a route Link instead of a button. */
    href?: string;
    /** On a press, with `href` too (to shut a drawer, to note the place): the link is followed after it. */
    onClick?: () => void;
    /** Marks the current item (`.nav-item.active`; `aria-current="page"` in link mode). */
    active?: boolean;
    /**
     * For a disclosure row (a folder). Sets `aria-expanded` on the control.
     * Omit it for a plain navigation row.
     */
    expanded?: boolean;
    /** Trailing slot, e.g. a chevron that turns with `expanded`. Pushed to the right edge. With `items` it stands before the row's own arrow (a count). */
    chevron?: ReactNode;
    /**
     * Nesting level of a row in a tree (0 = top level, the default). Each level adds one
     * `--nav-indent` step of left padding through the `.nav-item` token.
     */
    depth?: number;
    /** Something in this row is still going: the line at the left breathes, and the row is `aria-busy`. */
    running?: boolean;
    /** Said to a screen reader while `running`. @defaultValue "Running" */
    runningLabel?: string;
    /**
     * A button or a menu for this row (more, delete). It sits beside the row's own button, never inside it,
     * comes with the pointer or the keyboard, stays while its menu is open, and is always there on touch.
     * Several buttons (a fragment) stand side by side; the row makes room for as many as there are, up to four.
     */
    action?: ReactNode;
    /**
     * Rows inside this one. It then folds (`open`), with a chevron at its end; shut, a row that is `active` stays in
     * sight. In a rail they open beside it. With `href` the row itself is the link (it opens the folder on its way) and
     * the arrow at its end is a button of its own.
     */
    items?: (NavItemProps & {
        key?: string;
    })[];
    /** Under the rows of `items`, and folded with them: "Show all", an empty line. */
    itemsFooter?: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Said of a shut row that shows only its active rows. @defaultValue "2 more hidden" */
    hiddenLabel?: (count: number) => string;
    /** Names the arrow of a folder that is a link. @defaultValue "Show what is inside" */
    foldLabel?: string;
    /** A native tooltip. */
    title?: string;
    className?: string;
    /** On the row's own button or link. */
    [data: `data-${string}`]: string | number | boolean | undefined;
}
/**
 * A sidebar navigation row built on the `.nav-item` class. It is a button (in-page action or
 * disclosure toggle, with `expanded`) or a Link (when `href` is set), with the same hover, focus
 * and active indicator as the sidebar. `NavTabs` is the horizontal counterpart.
 */
declare function NavItem(props: NavItemProps): React$1.JSX.Element;

interface ListItemProps extends React$1.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Render the single child element with the row styling instead of a <button> (e.g. a routing link). */
    asChild?: boolean;
    /** The chosen row: the line at its left, and `aria-current`. */
    selected?: boolean;
}
/**
 * A full-width, left-aligned selectable row on the `.dropdown-item` style, for result lists
 * (search hits, pick lists). Put it inside an `<li>`; rows that can be pressed have no lines between them.
 */
declare const ListItem: React$1.ForwardRefExoticComponent<ListItemProps & React$1.RefAttributes<HTMLButtonElement>>;

interface EmptyValueProps extends Omit<HTMLAttributes<HTMLSpanElement>, "title"> {
    /** The short reason shown in place of the number ("No cold prefill yet"). Never a bare dash. */
    label: ReactNode;
    /** Longer explanation, available as the tooltip and to assistive tech. Defaults to `label` when it is a string. */
    why?: string;
}
/**
 * A value that has nothing to show yet, and says why. Use it in a stat, table cell or readout instead of "-":
 * `label` is the reason in a few words, `why` the full sentence (tooltip + accessible description). Muted,
 * normal weight, so it never reads as data.
 */
declare function EmptyValue({ label, why, className, ...rest }: EmptyValueProps): React$1.JSX.Element;

/** The primary button with a trailing arrow and a sheen that crosses it on hover; renders a Link when `href` is set. */
declare function ShinyButton({ children, className, href, onClick, size, }: {
    children: ReactNode;
    className?: string;
    /** When set, renders as a routing Link to this destination instead of a button. */
    href?: string;
    onClick?: () => void;
    /** `lg` (44px) for a hero. @defaultValue "md" */
    size?: "md" | "lg";
}): React$1.JSX.Element;

interface HoldButtonProps extends Omit<React$1.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
    /** Called once the button has been held for `duration` ms without letting go. */
    onHold: () => void;
    /** How long it must be held, in ms. @defaultValue 3000 */
    duration?: number;
    /** Visual style, as Button. @defaultValue "secondary" */
    variant?: "secondary" | "ghost" | "outline" | "destructive";
    /** Size, as Button. @defaultValue "md" */
    size?: "sm" | "md" | "lg";
}
/**
 * A button for a step that should not happen by a slip — giving up, ending early, wiping: it acts only after
 * being held (pointer, or Space / Enter) for `duration`, and fills from the left while held; letting go early
 * cancels. The fill is the only sign of how long to hold, so it also fills steadily under reduced motion.
 */
declare const HoldButton: React$1.ForwardRefExoticComponent<HoldButtonProps & React$1.RefAttributes<HTMLButtonElement>>;

interface StepSliderStep<T extends string = string> {
    value: T;
    /** Its name, shown at the top right while it is chosen and announced to assistive technology. */
    label: string;
}
interface StepSliderProps<T extends string = string> {
    /** What is being set ("Effort", "Quality"): shown at the top left, and the control's accessible name. */
    label: string;
    /** The steps from least to most, at least two. The first is the resting state: an empty track. */
    steps: readonly StepSliderStep<T>[];
    value: T;
    /** Called when a step is chosen: on letting go, on a press, on a key. While dragging only the slider previews it. */
    onValueChange: (value: T) => void;
    disabled?: boolean;
    className?: string;
}
/**
 * A few named steps along one scale — effort, quality, detail — chosen by sliding. The setting's name and the chosen
 * step on top; below, a track that fills with the foreground ink (the brand under `data-accent-source="brand"`) and a field of small squares, livelier the higher it goes,
 * and is empty at the first step. The knob follows the pointer, is drawn to the stops, stretches with speed, gives at
 * the ends and springs into place; choosing a step sends a wave through the squares, and the last step keeps glowing.
 * Drag, press a stop, or use the arrow keys, Home and End. Under reduced motion it moves without any of this. For steps
 * with no order between them use `SegmentedSelect`; for a number, `Slider`.
 */
declare function StepSlider<T extends string = string>({ label, steps, value, onValueChange, disabled, className }: StepSliderProps<T>): React$1.JSX.Element;

interface TextShimmerProps extends Omit<React$1.HTMLAttributes<HTMLSpanElement>, "children"> {
    /** The single accessible label and visible text. */
    text: string;
    /** Pause the sweep while preserving the same layout and text treatment. */
    active?: boolean;
}
/**
 * A restrained text sweep for transient work states such as “Thinking…” or
 * “Checking results”. The label is exposed exactly once to assistive
 * technology; duplicated paint layers stay presentational.
 */
declare const TextShimmer: React$1.ForwardRefExoticComponent<TextShimmerProps & React$1.RefAttributes<HTMLSpanElement>>;

/** Infinitely scrolling row (or column) that repeats its children; supports reverse direction and pause-on-hover. */
declare function Marquee({ className, reverse, pauseOnHover, children, vertical, repeat, ...props }: {
    className?: string;
    /** Scroll in the opposite direction. */
    reverse?: boolean;
    /** Pause the animation while hovered. */
    pauseOnHover?: boolean;
    children?: React.ReactNode;
    /** Scroll vertically instead of horizontally. */
    vertical?: boolean;
    /** How many times to repeat the children to fill the loop. @defaultValue 4 */
    repeat?: number;
    [key: string]: unknown;
}): React$1.JSX.Element;

/** Responsive bento-style grid container for BentoCard children. */
declare const BentoGrid: ({ className, children, }: {
    className?: string;
    children?: ReactNode;
}) => React$1.JSX.Element;
/** A card tile for use inside a BentoGrid, with a header slot, icon, title, and description. */
declare const BentoCard: ({ className, title, description, header, icon, }: {
    className?: string;
    /** Card title. */
    title?: string | ReactNode;
    /** Card body text. */
    description?: string | ReactNode;
    /** Top media/visual slot above the icon and text. */
    header?: ReactNode;
    /** Icon shown above the title. */
    icon?: ReactNode;
}) => React$1.JSX.Element;

type CollapsibleProps = Primitive.CollapsibleProps;
type CollapsibleContentProps = Primitive.CollapsibleContentProps;
type CollapsibleTriggerProps = Primitive.CollapsibleTriggerProps & {
    /** `line` is the quiet form: small words and a chevron that turns. With `asChild` it gives the look and no chevron. */
    variant?: 'line';
};
declare const Collapsible: React$1.ForwardRefExoticComponent<Primitive.CollapsibleProps & React$1.RefAttributes<HTMLDivElement>>;
declare const CollapsibleTrigger: React$1.ForwardRefExoticComponent<Primitive.CollapsibleTriggerProps & {
    /** `line` is the quiet form: small words and a chevron that turns. With `asChild` it gives the look and no chevron. */
    variant?: "line";
} & React$1.RefAttributes<HTMLButtonElement>>;
declare const CollapsibleContent: React$1.ForwardRefExoticComponent<Primitive.CollapsibleContentProps & React$1.RefAttributes<HTMLDivElement>>;

declare function Popover({ children, open: openProp, defaultOpen, onOpenChange, modal }: React$1.ComponentProps<typeof PopoverPrimitive.Root>): React$1.JSX.Element;
declare const PopoverTrigger: React$1.ForwardRefExoticComponent<Omit<PopoverPrimitive.PopoverTriggerProps & React$1.RefAttributes<HTMLButtonElement>, "ref"> & React$1.RefAttributes<HTMLButtonElement>>;
declare const PopoverContent: React$1.ForwardRefExoticComponent<Omit<PopoverPrimitive.PopoverContentProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & {
    /** Where the panel is drawn instead of `<body>`: a shadow root, a fullscreen element. */
    container?: Element | DocumentFragment | null;
} & React$1.RefAttributes<HTMLDivElement>>;
declare const PopoverClose: React$1.ForwardRefExoticComponent<Omit<PopoverPrimitive.PopoverCloseProps & React$1.RefAttributes<HTMLButtonElement>, "ref"> & React$1.RefAttributes<HTMLButtonElement>>;
declare const PopoverAnchor: React$1.ForwardRefExoticComponent<Omit<PopoverPrimitive.PopoverAnchorProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;

interface ThemeToggleProps {
    /** @deprecated No effect: both are the same round 36px ghost button. */
    variant?: "icon" | "pill";
    /** Dropdown alignment: `left` or `right` (default). */
    align?: "left" | "right";
    /** Additional className */
    className?: string;
}
/** Theme switcher dropdown (light / dark / true-black / system) backed by next-themes. */
declare function ThemeToggle({ align, className }: ThemeToggleProps): React$1.JSX.Element;

/**
 * Styled, cross-browser custom scrollbar around any overflowing content.
 * Wraps Radix ScrollArea; renders a vertical `ScrollBar` by default.
 */
declare const ScrollArea: React$1.ForwardRefExoticComponent<Omit<ScrollAreaPrimitive.ScrollAreaProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;
/** The draggable scrollbar thumb + track. Use `orientation="horizontal"` for an x-axis bar. */
declare const ScrollBar: React$1.ForwardRefExoticComponent<Omit<ScrollAreaPrimitive.ScrollAreaScrollbarProps & React$1.RefAttributes<HTMLDivElement>, "ref"> & React$1.RefAttributes<HTMLDivElement>>;

interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "onClick" | "disabled" | "id" | "className" | "type"> {
    /** Whether the switch is on (controlled). */
    checked: boolean;
    /** Called with the next checked state when toggled. */
    onCheckedChange: (checked: boolean) => void;
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    /** Size: `sm` (default) or `md`. */
    size?: "sm" | "md";
    /** Checked-state color: `default`, `success`, `warning`, or `danger`. */
    variant?: "default" | "success" | "warning" | "danger";
    className?: string;
    /**
     * Accessible name. A `role="switch"` with no name is announced as an
     * unlabelled control, and this one has no text of its own — so either pass
     * this or pair the switch with a `<Label htmlFor>` via `id`.
     */
    label?: string;
    /** Element id (e.g. to pair with a `<label htmlFor>`). */
    id?: string;
}
/** Controlled on/off toggle rendered as an accessible switch button. */
declare const Switch: React$1.ForwardRefExoticComponent<SwitchProps & React$1.RefAttributes<HTMLButtonElement>>;

interface AnimatedNumberProps {
    value: number;
    suffix?: string;
    /** Written before the number ("$"). */
    prefix?: string;
    /** Decimal places; trailing zeros are stripped (100.00 → 100) unless `fixed`. */
    decimals?: number;
    /** Keep all the decimal places, as money is written (72.40). @defaultValue false */
    fixed?: boolean;
    /** Group thousands (48,213). Pass `false` for a year or an id. @defaultValue true */
    group?: boolean;
    /**
     * Skip the animation and print `value` immediately.
     *
     * Left undefined, this turns itself on in the two cases where a spring is
     * wrong rather than merely unwanted: when the reader has asked for reduced
     * motion, and under a test runner. In jsdom nothing drives the animation
     * frame, so a spring never leaves 0 — a component that counted up would
     * assert as `"0"` forever, which is why Yunxin's copy of this carried its own
     * `NODE_ENV === "test"` escape hatch. Pass an explicit boolean to override.
     */
    immediate?: boolean;
    /**
     * Minimum time, in ms, between two value changes for the spring to run on the
     * second one. A value that updates faster than this (a polled metric) jumps
     * straight to its new value instead of springing, so digits never keep
     * moving. The first run on mount always springs. Default 5000; pass 0 to
     * always spring.
     */
    settleMs?: number;
}
/**
 * A number that springs from 0 up to `value` on mount. Later changes spring only when
 * they are at least `settleMs` apart; faster (polled) updates jump, so the digits are never
 * mid-flight. Tabular figures keep the width constant while it runs.
 * Starts at 0 on both server and client, so it is SSR-hydration safe.
 */
declare function AnimatedNumber({ value, suffix, prefix, decimals, fixed, group, immediate, settleMs, }: AnimatedNumberProps): React$1.JSX.Element;

interface MotionNumberProps {
    /** A number, or an already formatted string (digits roll, other characters stay put). */
    value: number | string;
    /** Decimal places (fixed). Default 0. */
    decimals?: number;
    prefix?: string;
    suffix?: string;
    /** Custom formatter; wins over `decimals`. Digits in its output roll, other characters pop in. */
    format?: (value: number) => string;
    /** Group thousands with the locale separator. Default false. */
    grouping?: boolean;
    locale?: string;
    className?: string;
}
/**
 * A number whose changing digits roll vertically (with a short blur), in tabular figures; the box
 * width animates when the digit count changes. The first paint is static (no entrance), and under
 * reduced motion a change is an instant swap. Use it for metrics that change discretely (counters,
 * totals). Readings that tick continuously at 1-4 Hz should glide with a tween instead.
 * The only text in the DOM is the formatted string (visually hidden); the digit strips and the other
 * characters are drawn with CSS content, so `textContent` and screen readers see the value once.
 */
declare function MotionNumber({ value, decimals, prefix, suffix, format, grouping, locale, className }: MotionNumberProps): React$1.JSX.Element;

type ViewTransitionKind = "page" | "theme";
/**
 * Run a synchronous DOM-changing `update` (typically a React state change). `page` goes through
 * `document.startViewTransition` where it exists: the outgoing page leaves in 120 ms and the incoming one does the
 * soft entrance. `theme` changes at once, with no fade of the page or of any element. Without the API, or under
 * `prefers-reduced-motion`, `update` simply runs. `flushSync` makes React commit inside the snapshot callback.
 * Resolves when the transition has finished.
 */
declare function runViewTransition(update: () => void, kind?: ViewTransitionKind): Promise<void>;
/** `const { start } = useViewTransition(); start(() => setTheme("dark"), "theme")`. */
declare function useViewTransition(): {
    start: (update: () => void, kind?: ViewTransitionKind) => Promise<void>;
};

/**
 * One element that slides between the items of a group (nav, tabs, segmented control)
 * instead of each item toggling its own background.
 *
 * Render `<span ref={pillRef} className="yunui-slider-pill" aria-hidden />` as the first child of the
 * `position: relative` container that `containerRef` points at. The hook finds the active item with
 * `selector`, writes its box into CSS variables (`--pill-x/y/w/h`, `--pill-o`) and the stylesheet
 * animates transform + size with the motion tokens. The first placement and any container resize
 * are instant (`data-ready="false"`), so nothing slides in from 0,0 on mount.
 * Only transform / size / opacity change; no React state, so no re-render per move.
 */
declare function useSlidingPill<C extends HTMLElement = HTMLElement, P extends HTMLElement = HTMLElement>(selector: string, deps: readonly unknown[], 
/** Attributes that mark the active item, when they change without the owner rendering again (Radix `data-state`). */
watch?: string): {
    containerRef: RefObject<C | null>;
    pillRef: RefObject<P | null>;
};

type MetricHeroState = "live" | "held" | "idle";
interface MetricHeroProps {
    /** The headline value. `null`/`undefined` renders an em dash. */
    value?: number | null;
    /** Unit shown beside the number, e.g. "tok/s". */
    unit?: ReactNode;
    /** Caption above the number, e.g. "Decode speed". Also the accessible name. */
    label: string;
    /**
     * `live` — the value is updating now (green dot); `held` — the last value kept after the source stopped;
     * `idle` — no state indicator (default).
     */
    state?: MetricHeroState;
    /** Decimal places (trailing zeros stripped, as AnimatedNumber). */
    decimals?: number;
    /** Rolling window drawn as a Sparkline to the right. Fewer than 2 points hides it. */
    history?: number[];
    /** Sparkline axis bounds; default to the data range. */
    min?: number;
    max?: number;
    /**
     * Spring the number toward each new value. Off by default: a value that
     * changes many times a second should show the true reading, not trail it.
     * Reduced-motion users never get the spring either way.
     */
    animate?: boolean;
    /** State chip text. English defaults: "Live" / "Held". */
    labels?: {
        live?: string;
        held?: string;
    };
    className?: string;
}
/**
 * A big tabular number with unit, live/held state and optional sparkline. The
 * number is announced once as "label: value unit" (state included) via a hidden
 * summary; the animated digits themselves are hidden from assistive tech so a
 * fast-updating value never floods a screen reader.
 */
declare function MetricHero({ value, unit, label, state, decimals, history, min, max, animate, labels, className, }: MetricHeroProps): React$1.JSX.Element;

type StackedProgressTone = "accent" | "info" | "success" | "warning" | "error" | "neutral";
interface StackedProgressSegment {
    /** Size in the same unit as `total` (tokens, bytes). Negative or non-finite counts as 0. */
    value: number;
    tone: StackedProgressTone;
    /** What this segment is ("Cache hit"); shown in the tooltip. */
    label?: string;
}
interface StackedProgressProps {
    segments: readonly StackedProgressSegment[];
    /** The whole: the bar is full when the segments add up to it. */
    total: number;
    /** Accessible name. */
    label: string;
    /** Human reading for assistive tech and the tooltip ("12,000 of 48,000 tokens"). */
    valueText?: string;
    height?: number;
    className?: string;
}
/** Each segment's width as a fraction of the total; their sum never passes 1. */
declare function stackedFractions(segments: readonly {
    value: number;
}[], total: number): number[];
/** `SegmentedBar` standing for progress: the segments are cut off at the total, and their names are its tooltip. */
declare function StackedProgress({ segments, total, label, valueText, height, className }: StackedProgressProps): React$1.JSX.Element;

type GaugeTone = "accent" | "success" | "warning" | "error" | "info" | "neutral";
interface GaugeProps {
    /** Progress, 0–100 (clamped). */
    value: number;
    /** Diameter in px. */
    size?: number;
    /** Ring thickness in px. */
    thickness?: number;
    /** Semantic arc color. Ignored when `color` is set. */
    tone?: GaugeTone;
    /** Explicit CSS color for the arc, overriding `tone`. */
    color?: string;
    /** Center content. Defaults to the rounded percentage; pass `null` to hide. */
    label?: ReactNode;
    /**
     * Accessible name, when `label` is a node rather than a string. A `role="progressbar"` with no name
     * announces a bare percentage. @defaultValue "Progress"
     */
    ariaLabel?: string;
    /** Start the arc from the top and sweep clockwise (default) or counter-clockwise. */
    counterClockwise?: boolean;
    className?: string;
}
/**
 * A circular percentage gauge. Feed it a `value` (0–100) and it fills the ring
 * proportionally; the center renders the value unless you pass a custom `label`.
 */
declare function Gauge({ value, size, thickness, tone, color, label, ariaLabel, counterClockwise, className, }: GaugeProps): React$1.JSX.Element;

type SegmentMeterTone = "accent" | "info" | "success" | "warning" | "error" | "neutral";
/**
 * How a `0..1` value maps to a position on the bar.
 *
 * - `linear` - position equals value. Right for memory, queue depth, fill ratios.
 * - `log` - a straight decibel scale from -60 dB to 0 dB. Overcorrects: a healthy -11 dB
 *   signal lands at 82% and looks like it is about to clip.
 * - `broadcast` - the value is an amplitude; the top 20 dB take half the bar and the 40 dB
 *   below take the other half, as in YunDesign's level meter.
 */
type SegmentMeterCurve = "linear" | "log" | "broadcast";
/** Maps an amplitude-like value in `0..1` to a bar position in `0..1` along the chosen curve. */
declare function meterPosition(value: number, curve?: SegmentMeterCurve): number;
type SegmentBand = "tone" | "warning" | "danger";
/**
 * The band a segment belongs to. A segment is in a headroom band when its upper edge is past the
 * threshold, so the defaults (0.9, 0.96) on 24 segments give segments 21 and 22 warning and 23 danger,
 * the same split as YunDesign. Pass `warnAt`/`dangerAt` as `null` to turn a band off.
 */
declare function segmentBand(index: number, segments: number, warnAt: number | null, dangerAt: number | null): SegmentBand;
interface SegmentMeterProps {
    /** Current value, `0..1` (clamped). Mapped through `curve`. */
    value: number;
    /** Peak-hold value, `0..1`. Drawn as the lit color at 45% opacity on the segment it reaches, when that segment is not lit. */
    hold?: number;
    /** Number of segments. Default 24. */
    segments?: number;
    /** Value to position mapping. Default `linear`; `broadcast` is for audio amplitude only. */
    curve?: SegmentMeterCurve;
    /** Bar position above which segments use the warning hue. Default 0.9; `null` disables. */
    warnAt?: number | null;
    /** Bar position above which segments use the danger hue. Default 0.96; `null` disables. */
    dangerAt?: number | null;
    /** Lit color of the normal band. Default `accent`. */
    tone?: SegmentMeterTone;
    /** Accessible name of the meter. */
    label: string;
    /** Human-readable reading for assistive tech ("18.2 / 64 GB"). Default: a percentage. */
    valueText?: string;
    /** Color of unlit segments. Default: the track colour every bar shares. */
    trackColor?: string;
    className?: string;
}
/**
 * Segmented level meter with a warning/danger headroom band and an optional peak-hold marker.
 * Unlit segments use the shared track colour; lit segments use the tone, the top segments `--warning` and `--error`.
 */
declare function SegmentMeter({ value, hold, segments, curve, warnAt, dangerAt, tone, label, valueText, trackColor, className, }: SegmentMeterProps): React$1.JSX.Element;

/** Default fade depth in CSS pixels. Shallow enough never to cover a whole row (rows are 28px and up). */
declare const SCROLL_FADE_DEPTH = 22;
/** True while the scroller can still scroll down. `tolerance` absorbs sub-pixel rounding. */
declare function hasMoreBelow(metrics: {
    scrollTop: number;
    clientHeight: number;
    scrollHeight: number;
}, tolerance?: number): boolean;
interface ScrollFadeProps extends HTMLAttributes<HTMLDivElement> {
    /** Fade depth in pixels. Default 22; keep it a constant, not a percentage. */
    depth?: number;
    /** `x` scrolls sideways and fades the right edge while more is past it (tables, charts). @defaultValue "y" */
    axis?: "x" | "y";
}
/**
 * A scrolling region that fades its far edge only while more content is past it: the bottom, or with
 * `axis="x"` the right.
 * Give it a bounded height (`max-h-*` or a flex/grid parent); scrollbars are untouched.
 */
declare const ScrollFade: React$1.ForwardRefExoticComponent<ScrollFadeProps & React$1.RefAttributes<HTMLDivElement>>;

/**
 * Where lines break in a wrapping row, as a pure function of the item widths.
 * After YunDesign's `YunWrap.breaks` (YunAudio).
 *
 * Greedy packing is right for a row of pills that happens to be long. It is wrong for a tab bar:
 * six tabs across a column that fits five leave one alone on a second line, which reads as a
 * mistake. Balanced, the same six go three and three and it reads as deliberate. Balancing never
 * uses more lines than greedy packing would: the point is the shape of the wrap, not more wrapping.
 *
 * @param widths natural width of each item
 * @param maxWidth space available to one line
 * @param spacing distance between neighbouring items
 * @param balanced spread the items evenly over as many lines as greedy packing used
 * @returns the item indices assigned to each line
 */
declare function balancedBreaks(widths: readonly number[], maxWidth: number, spacing: number, balanced: boolean): number[][];

interface UploadItem {
    id: string;
    /** @defaultValue the name of `file` */
    name?: string;
    /** Bytes. @defaultValue the size of `file` */
    size?: number;
    /** The file itself: an image gets a picture of it. */
    file?: File;
    /** A picture that is already somewhere. */
    previewUrl?: string;
    /** @defaultValue "uploading" while `progress` is given, else "done" */
    status?: "queued" | "uploading" | "done" | "error";
    /** 0 to 100. Without it an upload shows a bar that only says it is moving. */
    progress?: number;
    /** Why it failed. */
    error?: string;
}
interface FileListLabels {
    queued: string;
    uploading: string;
    done: string;
    failed: string;
    remove: (name: string) => string;
    retry: (name: string) => string;
    list: string;
}

type FileRefusal = "type" | "size" | "count";
interface RefusedFile {
    file: File;
    code: FileRefusal;
    reason: string;
}
interface FileDropzoneLabels extends Partial<FileListLabels> {
    /** Why a file was turned away. */
    wrongType?: string;
    tooLarge?: (limit: string) => string;
    tooMany?: (max: number) => string;
    dismiss?: (name: string) => string;
}
interface FileDropzoneProps {
    /**
     * `zone` is the dashed target; `button` is a plain button that opens the picker, for a row of actions. Both take the
     * same files, turn away the same ones with the same words, and take a drop.
     * @defaultValue "zone"
     */
    variant?: "zone" | "button";
    /** With `variant="button"`: how the button looks. @defaultValue { variant: "outline" } */
    buttonProps?: Omit<ComponentProps<typeof Button>, "asChild" | "children" | "disabled" | "onClick" | "type">;
    /** Called with the selected/dropped files (already filtered to a File[]). */
    onFiles: (files: File[]) => void;
    /** `accept` attribute forwarded to the input (e.g. "image/*,.wav"). */
    accept?: string;
    /** Allow selecting more than one file. */
    multiple?: boolean;
    /** Disable interaction and dim the zone. */
    disabled?: boolean;
    /** Leading icon shown above the label (ignored when `children` is set). */
    icon?: ReactNode;
    /** Primary call-to-action text (ignored when `children` is set). */
    label?: ReactNode;
    /** Secondary hint under the label (e.g. "PNG, JPG up to 10MB"). */
    hint?: ReactNode;
    /** Replace the entire inner content. */
    children?: ReactNode;
    className?: string;
    /** Largest file taken, in bytes. */
    maxSize?: number;
    /** Most files held: the ones in `items` count. */
    maxFiles?: number;
    /** The files turned away, with why. They are also listed under the zone. */
    onReject?: (files: RefusedFile[]) => void;
    /** Take files pasted anywhere on the page, except into a text field. */
    paste?: boolean;
    /** The files the host holds, listed under the zone. */
    items?: UploadItem[];
    onRemove?: (id: string) => void;
    onRetry?: (id: string) => void;
    /** For sizes. @defaultValue the page's `lang` */
    locale?: string;
    /** Words of this one; left out, they come from the host's `useT("common.fileDropzone")`, else English. */
    labels?: FileDropzoneLabels;
}
/**
 * A dashed drop target that accepts files by drag-and-drop or click. Reports
 * selections through `onFiles`; style it via `className` or replace its body
 * with `children`.
 */
declare function FileDropzone({ onFiles, accept, multiple, disabled, icon, variant, buttonProps, label: labelProp, hint, children, className, maxSize, maxFiles, onReject, paste, items, onRemove, onRetry, locale, labels, }: FileDropzoneProps): React$1.JSX.Element;

type AreaChartTone = "accent" | "success" | "warning" | "error" | "info" | "neutral";
interface AreaChartPoint {
    /** The plotted value. */
    value: number;
    /** X-axis + tooltip label for this point (e.g. a formatted time). */
    label?: ReactNode;
}
interface AreaChartProps {
    /** The series, oldest → newest. Accepts plain numbers or `{ value, label }`. */
    data: Array<AreaChartPoint | number>;
    /** Semantic stroke/fill color. Ignored when `color` is set. */
    tone?: AreaChartTone;
    /** Explicit CSS color, overriding `tone`. */
    color?: string;
    /** Chart height in px (the width fills the container). */
    height?: number;
    /** Format a value for the tooltip (e.g. `(v) => "$" + v.toFixed(2)`). */
    formatValue?: (value: number) => ReactNode;
    /** Draw the horizontal grid. */
    showGrid?: boolean;
    /** Enable the hover guide line + value tooltip. */
    showTooltip?: boolean;
    /** Render the x-axis labels below the chart (needs point `label`s). */
    showXAxis?: boolean;
    /** Line thickness. */
    strokeWidth?: number;
    /** Accessible name for the chart. */
    ariaLabel?: string;
    /** Text shown when there are fewer than two points. @defaultValue "No data" */
    noDataLabel?: string;
    className?: string;
}
/**
 * A container-width interactive area chart. Hover (or focus and use the arrow keys) to reveal a guide
 * line and a tooltip with the point's label + formatted value.
 */
declare function AreaChart({ data, tone, color, height, formatValue, showGrid, showTooltip, showXAxis, strokeWidth, ariaLabel, noDataLabel, className, }: AreaChartProps): React$1.JSX.Element;

type TimeSeriesTone = "accent" | "info" | "success" | "warning" | "error" | "neutral";
interface TimeSeriesPoint {
    /** Numeric domain value (for example a timestamp in epoch milliseconds). */
    x: number;
    /** Missing, null, undefined, NaN and infinities are gaps, never zeroes. */
    values: Readonly<Record<string, number | null | undefined>>;
}
interface TimeSeriesDefinition {
    /** Stable key that selects the corresponding value in each point. */
    key: string;
    label: string;
    tone?: TimeSeriesTone;
    /** Explicit CSS color override for this series. */
    color?: string;
    dashed?: boolean;
}
interface TimeSeriesChartProps {
    data: readonly TimeSeriesPoint[];
    series: readonly TimeSeriesDefinition[];
    ariaLabel: string;
    emptyLabel?: string;
    unavailableLabel?: string;
    hiddenLabel?: string;
    missingValueLabel?: string;
    legendLabel?: string;
    keyboardHint?: string;
    height?: number;
    formatX?: (value: number) => string;
    formatY?: (value: number) => string;
    /** Break a line when adjacent sorted x values differ by more than this value. */
    maxGap?: number;
    /** Controlled selection; without `onActiveXChange`, a supplied value is read-only. */
    activeX?: number | null;
    /** Render the always-on value row under the plot (default true). Hosts that read values from the tooltip and legend turn it off. */
    showReadout?: boolean;
    onActiveXChange?: (value: number | null) => void;
    showLegend?: boolean;
    /**
     * Opt-in idle treatment (YunDesign's idle spectrum): the plot is drawn at 35% opacity with two
     * faint hairline rules at one third and two thirds of its height, so the quiet chart still reads
     * as headroom rather than as a broken or empty one. Axes, legend and keyboard behavior are unchanged.
     */
    idle?: boolean;
    /**
     * Value-axis floor. "zero" (default) starts non-negative series at 0 so noise between 19.7 and 19.8
     * renders as a flat line instead of a canyon; "auto" zooms to the data range.
     */
    baseline?: "zero" | "auto";
    /**
     * Fixed x domain `[min, max]`. By default the x axis spans the first to the newest sample, so every new
     * sample re-scales everything. A host that animates time itself (a live chart that slides with the clock)
     * passes the window instead, and points sit at positions that depend on their own time only.
     */
    xDomain?: readonly [number, number];
    /** Explicit x tick values (absolute, inside `xDomain` or the data extent); replaces the sample-snapped ticks. */
    xTicks?: readonly number[];
    /**
     * Upper bound of the value axis. The axis never ends below the data (it grows to fit), but it does not
     * shrink to the data either, so a host can hold a stable "nice" maximum and the plot stops rescaling
     * on every sample.
     */
    yMax?: number;
    /** Below this many samples the chart shows the calm idle treatment with dots only, not a jagged line. */
    minSamples?: number;
    /** Caption shown over the idle plot while fewer than `minSamples` samples exist. */
    collectingLabel?: (have: number, need: number) => string;
    className?: string;
}
/** Responsive, dependency-free multi-series time chart for arbitrary numeric x data. */
declare function TimeSeriesChart({ data, series, ariaLabel, emptyLabel, unavailableLabel, hiddenLabel, missingValueLabel, legendLabel, keyboardHint, height, formatX, formatY, maxGap, activeX, showReadout, onActiveXChange, showLegend, idle: idleProp, baseline, xDomain, xTicks, yMax, minSamples, collectingLabel, className, }: TimeSeriesChartProps): React$1.JSX.Element;

/** Semantic roles used by the distribution charts. */
type ChartTone = "accent" | "success" | "warning" | "error" | "info" | "neutral";
/** One host-supplied chart value. `null` means unavailable, while `0` is data. */
interface ChartDatum {
    id: string;
    label: string;
    value: number | null;
    tone?: ChartTone;
    /** Explicit CSS color for this datum, when a semantic tone is insufficient. */
    color?: string;
}
interface BarChartProps {
    /** Values must be nonnegative; negative and non-finite values are shown as unavailable. */
    data: readonly ChartDatum[];
    ariaLabel: string;
    formatValue?: (value: number) => string;
    emptyLabel?: string;
    unavailableLabel?: string;
    height?: number;
    onSelect?: (datum: ChartDatum) => void;
    /**
     * `default` has a value axis and gives every bar up to 56 px (past that the bars
     * shrink and only every n-th prints its label). `compact` fits a small card: no
     * axis gutter, bars share the width, tighter gaps, smaller labels, 28 px label
     * slots — for a week of values in a dashboard tile or widget.
     */
    density?: "default" | "compact";
    /**
     * Draw the value axis (the maximum and `0` at the left edge, a rule). It reserves a 40 px
     * gutter, so a long formatted maximum ("1,234.56 MB") can collide with it; pass `false` when
     * every bar already carries its own value label. `compact` never draws it. @defaultValue true
     */
    axis?: boolean;
    className?: string;
}
interface DonutChartProps extends Omit<BarChartProps, "height"> {
    /**
     * Color the slices as a single-hue ink ramp (strongest first) instead of one semantic tone per
     * datum. Explicit `color` values still win. Use when slice identity is carried by the legend.
     */
    monochrome?: boolean;
    center?: ReactNode;
    size?: number;
    /** `compact` tightens the legend for small surfaces (widgets, sidebars): smaller text, whole percents, no minimum width. */
    density?: "default" | "compact";
}
interface HeatmapProps {
    rows: readonly string[];
    columns: readonly string[];
    data: readonly (readonly (number | null)[])[];
    ariaLabel: string;
    formatValue?: (value: number) => string;
    emptyLabel?: string;
    unavailableLabel?: string;
    tone?: ChartTone;
    onSelect?: (rowIndex: number, columnIndex: number) => void;
    /**
     * `table` (default) prints each value in its cell. `compact` draws small
     * square cells without text — a calendar-style activity map; the value is
     * read in the line below the grid on hover or focus.
     */
    density?: "table" | "compact";
    /**
     * Compact only: `alternate` prints every other row label (2nd, 4th…, like a
     * contribution graph's Mon / Wed / Fri) when the rows are too short for all of
     * them. Every cell and the readout keep their full row name.
     */
    rowLabels?: "all" | "alternate";
    /**
     * The line under the grid that reads the hovered / focused cell. `false` drops
     * it for a short card (each cell then carries its value as a tooltip; the
     * accessible names are unchanged). @defaultValue true
     */
    readout?: boolean;
    className?: string;
}
/**
 * A comparison of nonnegative values. Up to twelve categories whose names would not fit are drawn as rows
 * with the name in full; a longer series shrinks to the container (no sideways scroll) and only every n-th
 * bar prints its value and label. Every bar keeps its aria-label and title.
 */
declare function BarChart({ data, ariaLabel, formatValue, emptyLabel, unavailableLabel, height, onSelect, density, axis, className, }: BarChartProps): React$1.JSX.Element;
/** A proportional ring with a textual legend; negative/non-finite values are unavailable. */
declare function DonutChart({ data, ariaLabel, formatValue, emptyLabel, unavailableLabel, center, monochrome, size, onSelect, density, className, }: DonutChartProps): React$1.JSX.Element;
/** A semantic grid for comparing signed or unsigned values across named rows/columns. */
declare function Heatmap({ rows, columns, data, ariaLabel, formatValue, emptyLabel, unavailableLabel, tone, onSelect, density, rowLabels, readout: showReadout, className, }: HeatmapProps): React$1.JSX.Element;

declare function Toaster({ position, visibleToasts, expand, toastOptions, style, icons, ...props }: ToasterProps): React$1.JSX.Element;
/** A button inside the toast, e.g. "Undo". The toast closes after `onClick` runs. */
interface ToastAction {
    label: string;
    onClick: () => void;
}
interface ToastOptions {
    /** One action button on the right of the toast. */
    action?: ToastAction;
    /** Milliseconds before it closes; `Infinity` keeps it until dismissed. */
    duration?: number;
    /** Reuse an id to replace a toast instead of stacking a new one. */
    id?: string | number;
    /**
     * Pressing anywhere on the toast does this and closes it; its buttons still work by themselves. The message is
     * then a button, so the keyboard reaches it too.
     */
    onPress?: () => void;
}
declare const toast: {
    success: (message: string, description?: string, options?: ToastOptions) => void;
    error: (message: string, description?: string, options?: ToastOptions) => void;
    info: (message: string, description?: string, options?: ToastOptions) => void;
    warning: (message: string, description?: string, options?: ToastOptions) => void;
    /**
     * A message with an Undo button, for something done at once that can still be taken back
     * (the caller does the real work only when `onUndo` was not called by the time it closes).
     */
    undo: (message: string, onUndo: () => void, options?: {
        label?: string;
        duration?: number;
        description?: string;
        onPress?: () => void;
    }) => string | number;
    loading: (message: string) => string | number;
    dismiss: (id?: string | number) => void;
    promise: <T>(promise: Promise<T>, messages: {
        loading: string;
        success: string | ((data: T) => string);
        error: string | ((error: Error) => string);
    }) => (string & {
        unwrap: () => Promise<T>;
    }) | (number & {
        unwrap: () => Promise<T>;
    }) | {
        unwrap: () => Promise<T>;
    };
};

/**
 * useEscapeKey - Hook for handling Escape key press
 *
 * Used by modals, dialogs, and other overlays to close on Escape key.
 */

/**
 * Hook that calls the callback when Escape key is pressed
 *
 * @param onEscape - Callback function to call when Escape is pressed
 * @param enabled - Whether the hook is active (default: true)
 *
 * @example
 * ```tsx
 * function MyModal({ onClose }) {
 *   useEscapeKey(onClose);
 *   return <div>Modal content</div>;
 * }
 * ```
 */
declare function useEscapeKey(onEscape: () => void, enabled?: boolean): void;
declare function useBodyScrollLock(locked?: boolean, options?: {
    pin?: boolean;
}): void;
/**
 * Combined hook for modal behavior: Escape key + body scroll lock
 *
 * @param isOpen - Whether the modal is open
 * @param onClose - Callback to close the modal
 *
 * @example
 * ```tsx
 * function MyModal({ isOpen, onClose }) {
 *   useModalBehavior(isOpen, onClose);
 *   if (!isOpen) return null;
 *   return <div>Modal content</div>;
 * }
 * ```
 */
declare function useModalBehavior(isOpen: boolean, onClose: () => void): void;
declare function useFocusTrap(containerRef: RefObject<HTMLElement | null>, enabled?: boolean, 
/** "first" focuses the first control (dialogs with a form); "container" focuses the
 *  panel itself, so a drawer doesn't open with a focus ring on its close button. The
 *  container needs tabIndex={-1}. */
initial?: "first" | "container"): void;
/**
 * Dismiss a floating panel when the pointer goes down outside it.
 *
 * Six components in this library hand-rolled this, and no two agreed:
 * `CustomSelect`, `Combobox`, `ThemeToggle` and `LanguageSwitcher` registered
 * the listener permanently (it ran on every click in the app, open or not) and
 * listened for `mousedown` only — so on a touch device, tapping away did not
 * reliably close them. `ModelSelect` added `touchstart` but still never
 * unregistered while closed. `AccountMenu` gated on open and handled Escape.
 *
 * This is the union of the correct halves: the listeners exist only while
 * `open`, cover both mouse and touch, and optionally close on Escape.
 *
 * @param open        Whether the panel is currently showing.
 * @param onDismiss   Called on an outside press (and on Escape, if enabled).
 * @param ref         The panel's outermost element — a press inside it is ignored.
 * @param options.escape  Also dismiss on Escape. @defaultValue true
 * @param options.extraRefs  Further elements to treat as "inside" — for a panel
 *   rendered through a portal, whose DOM is not a descendant of the trigger.
 *
 * @example
 * ```tsx
 * const ref = useRef<HTMLDivElement>(null);
 * const [open, setOpen] = useState(false);
 * useDismissOnOutside(open, () => setOpen(false), ref);
 * ```
 */
declare function useDismissOnOutside(open: boolean, onDismiss: () => void, ref: RefObject<HTMLElement | null>, options?: {
    escape?: boolean;
    extraRefs?: RefObject<HTMLElement | null>[];
}): void;
/**
 * Make a scroll container keyboard-reachable, but only while it actually
 * scrolls.
 *
 * Chrome quietly makes overflowing scroll containers focusable; Safari and
 * Firefox do not. So a wide `<table>` of plain cells — no links, no buttons —
 * has *no* keyboard route to the columns past the right edge in those engines:
 * the content is simply unreachable. The usual fix is a permanent
 * `tabIndex={0}`, which then adds a dead tab stop to every table that fits.
 *
 * This measures instead. It returns `0` while the element overflows and
 * `undefined` when it does not, re-checking on resize and on content changes.
 *
 * @param ref The scrolling element.
 * @param axis Which overflow to watch. @defaultValue "x"
 *
 * @example
 * ```tsx
 * const ref = useRef<HTMLDivElement>(null);
 * const tabIndex = useScrollableTabStop(ref);
 * return <div ref={ref} tabIndex={tabIndex} className="overflow-x-auto">…</div>;
 * ```
 */
declare function useScrollableTabStop(ref: RefObject<HTMLElement | null>, axis?: "x" | "y" | "both"): 0 | undefined;
/**
 * Presence without a motion library: `present` keeps a floating panel mounted while its exit
 * transition runs, `shown` drives the CSS (opacity / transform) so it enters one frame after mount
 * and leaves before it unmounts. Under reduced motion it mounts and unmounts at once.
 */
declare function usePresence(open: boolean, exitMs?: number): {
    present: boolean;
    shown: boolean;
};

/**
 * On a long page the browser works only on what is near the screen: parts further away keep their place but cost no
 * style, layout or endless animation. A change of theme or brand on a page of thousands of elements is then as quick
 * as on a short one. Give it the element around the parts; `parts` says which of its descendants they are.
 *
 *     const page = useRef<HTMLDivElement>(null);
 *     useSkipOffscreen(page);                       // its children
 *     useSkipOffscreen(page, "section > article");  // or these
 *
 * A part is measured before it is first skipped, so the page keeps its height and anchors land where they should.
 * Find in page, selection and screen readers still reach what is skipped. In sight nothing is set on a part, so what
 * hangs over its edge is not cut.
 *
 * For a list that is scrolled fast or changes all the time (a chat, a log) pass `{ once: true }`: every part is marked
 * after it has been drawn once and never touched again, and the browser alone decides what to skip. Marking parts as
 * they pass costs more there than it saves. What hangs over a part's edge is then cut, and a part that grows out of
 * sight takes its new height when it is seen. `AgentChat` and `ChatMessageList` do this themselves.
 * A list that already draws only the rows near the screen has nothing to skip, and scrolls slower with it.
 */
declare function useSkipOffscreen(root: RefObject<HTMLElement | null>, parts?: string, { once }?: {
    once?: boolean;
}): void;

interface AnchoredPosition {
    /** Horizontal nudge (px) to keep the panel on-screen. Apply as `marginLeft`
     *  — it never collides with `transform` (framer-motion / `animate-in`) or the
     *  panel's left/right anchor. */
    shift: number;
    /** Cap (px) so the panel can't run off the edge; pair with an internal scroll
     *  region (`flex-1 min-h-0` / `overflow-y-auto`). */
    maxHeight?: number;
    /** Optional width cap for panels that must fit a narrow clipping ancestor. */
    maxWidth?: number;
    /** Which side of the trigger to render on. `"top"` when there isn't room
     *  below but there is above — the consumer flips `top-full mt-*` to
     *  `bottom-full mb-*`. Defaults to `"bottom"`. */
    placement: "top" | "bottom";
}
/**
 * Viewport-collision for HAND-ROLLED floating panels (the Radix ones flip/shift
 * on their own). Given the open state and a ref to the absolutely-positioned
 * panel, returns a horizontal `shift`, a `maxHeight`, and a `placement` that keep
 * it inside the viewport and any scroll/clipping ancestor — flipping above the
 * trigger when the usable space below is too small and there's more room above.
 * Measures via untransformed `offset*` / `getBoundingClientRect` so an in-flight
 * scale/translate animation doesn't skew it.
 *
 * @deprecated Use `FloatingPanel` (or `useFloatingPosition`): it is portalled, so no ancestor clips the panel.
 */
declare function useAnchoredPosition(open: boolean, panelRef: React.RefObject<HTMLElement | null>, opts?: {
    gutter?: number;
    minHeight?: number;
    maxWidth?: number;
    /** Keep the panel inside this element too (e.g. the composer, inside a floating card that doesn't clip). */
    boundary?: React.RefObject<HTMLElement | null>;
}): AnchoredPosition;

interface FloatingPosition {
    /** Viewport x of the panel's left edge (px). */
    left: number;
    /** Viewport y of the panel's top edge (px) when it opens below the anchor. */
    top?: number;
    /** Distance from the viewport bottom (px) when it opens above the anchor. */
    bottom?: number;
    /** Height cap (px): the room left on the chosen side. Undefined when the content fits. */
    maxHeight?: number;
    /** Width cap (px): the viewport minus the gutters. */
    maxWidth: number;
    /** Exact width (px) when the panel is asked to follow the anchor's width. */
    width?: number;
    placement: "top" | "bottom";
    /** The anchor has scrolled out of every box that shows it: hide the panel (it comes back with the anchor). */
    hidden?: boolean;
}
interface FloatingOptions {
    /** Which anchor edge the panel lines up with. `"end"` hangs the panel's right edge
     *  on the anchor's right edge. @defaultValue "start" */
    align?: "start" | "end";
    /** Minimum distance (px) kept to every viewport edge. @defaultValue 8 */
    gutter?: number;
    /** Gap (px) between the anchor and the panel. @defaultValue 8 */
    offset?: number;
    /** Follow the anchor's width instead of the panel's own width. */
    matchWidth?: boolean;
    /** Keep the panel within this element's left and right edges too (a menu that must not leave the card or
     *  sheet it belongs to): it may line up with them, and still keeps `gutter` from the viewport's. Up and down
     *  it goes by the viewport. */
    boundaryRef?: RefObject<HTMLElement | null>;
    /** The side taken while it has the room: `"top"` for a control at the foot of what it belongs to. */
    side?: "top";
}
/**
 * Viewport placement for a panel that is portaled to `document.body` and positioned
 * with `position: fixed`, so no ancestor's `overflow` or `transform` can clip it.
 * Opens below the anchor and lines up with its `align` edge, flips above when the
 * room below is smaller than the content and the room above is larger, shifts
 * sideways to stay `gutter` px inside the viewport, and caps its width and height to
 * what is left. Follows scroll, resize and size changes of the anchor and the panel.
 */
declare function useFloatingPosition(open: boolean, anchorRef: RefObject<HTMLElement | null>, panelRef: RefObject<HTMLElement | null>, opts?: FloatingOptions): FloatingPosition;
interface FloatingPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** The element the panel hangs from (usually the trigger's wrapper). */
    anchorRef: RefObject<HTMLElement | null>;
    /** See `FloatingOptions.side`. */
    side?: "top";
    align?: "start" | "end";
    gutter?: number;
    offset?: number;
    matchWidth?: boolean;
    /** Keep the panel inside this element sideways (see `FloatingOptions.boundaryRef`). */
    boundaryRef?: RefObject<HTMLElement | null>;
    /** A CSS length the height never exceeds, combined with the room left on the chosen side. */
    maxHeightLimit?: string;
    /** Tab / Shift+Tab from anywhere in the panel leaves it for the control after / the trigger (a select
     *  that closes on Tab). By default only the first and last control of the panel hand focus across. */
    tabExits?: boolean;
    children?: ReactNode;
}
/**
 * A dropdown panel that floats: rendered into `document.body` with `position: fixed`
 * (never clipped by an ancestor's overflow), placed by {@link useFloatingPosition}.
 * Opened from inside a modal surface (`role="dialog"`, `alertdialog`, `aria-modal`), it is rendered inside that
 * element instead and shown in the browser's top layer: still unclipped, and "inside" to the surface's focus trap,
 * scroll lock, outside press and `aria-hidden`, whichever library they come from.
 * Mount it only while the dropdown is open. The panel is outside the trigger's DOM,
 * so pass its ref to `useDismissOnOutside(..., { extraRefs })`; React events still
 * bubble to the trigger's component tree, so key handlers on the wrapper keep working.
 * A host surface that closes on an outside press finds the panel by `[data-yunui-floating]`.
 */
declare const FloatingPanel: React$1.ForwardRefExoticComponent<FloatingPanelProps & React$1.RefAttributes<HTMLDivElement>>;

interface CommandPaletteItem {
    id: string;
    /** Primary line. */
    title: ReactNode;
    /** Secondary line under the title. */
    description?: ReactNode;
    /** Leading glyph. */
    icon?: ReactNode;
    /** Group heading this item sits under. */
    group?: string;
    /** Run on select. */
    onSelect?: () => void;
    /**
     * Navigate here on select. When set, the row renders as a real anchor
     * (through the adapter's `Link`) rather than a button — so ⌘-click,
     * middle-click and "open in new tab" work, and the destination shows in the
     * status bar. A search result is a link; a command is a button.
     */
    href?: string;
}
interface CommandPaletteProps {
    open: boolean;
    onClose: () => void;
    /** Current query — controlled, so the host can drive a remote search. */
    query: string;
    onQueryChange: (query: string) => void;
    /** Results to show. */
    items?: CommandPaletteItem[];
    /** Show a spinner in place of the list. */
    loading?: boolean;
    /** Rendered when there is a query but no results. */
    empty?: ReactNode;
    /** Rendered before anything is typed — recents, shortcuts, tips. */
    initial?: ReactNode;
    /**
     * A hint bar under the list, usually a keyboard legend. Omit it and
     * the bar is not rendered at all. A bar with key caps (`Kbd`) is hidden on touch.
     */
    footer?: ReactNode;
    /** Every string this renders. */
    labels?: {
        placeholder?: string;
        title?: string;
        close?: string;
    };
    className?: string;
}
/**
 * The ⌘K command palette: a centered overlay with one input, a keyboard-driven
 * result list, and Escape to leave.
 *
 * Controlled on purpose — `query` and `items` live with the host, so the same
 * component covers a local fuzzy filter and a debounced server search without
 * knowing which it is. Pair it with {@link useCommandPaletteShortcut}.
 *
 * Arrow keys move the cursor and Enter selects, so the list is reachable
 * without touching the mouse; the cursor stays on its item when results arrive, and
 * returns to the first when that item is gone or the query changes.
 */
declare function CommandPalette({ open, onClose, query, onQueryChange, items, loading, empty, initial, footer, labels, className, }: CommandPaletteProps): React$1.ReactPortal | null;
/**
 * Opens the palette on ⌘K / Ctrl-K. Kept separate so a host that already owns a
 * shortcut layer can skip it.
 */
declare function useCommandPaletteShortcut(onOpen: () => void): void;

interface SortableListLabels extends ReorderLabels {
    /** The handle of a row; `name` is what `getName` gave, or its place in the list. @defaultValue "Move {name}" */
    handle?: (name: string) => string;
    /** A list with no rows. @defaultValue "Nothing to sort" */
    empty?: string;
}
interface SortableListProps<T> extends Omit<React$1.HTMLAttributes<HTMLUListElement>, "children" | "onDrop"> {
    /** The rows in their order (controlled). Pair with `onReorder`. */
    items?: readonly T[];
    /** The order to start with, when the list keeps its own. */
    defaultItems?: readonly T[];
    /** A row was dropped somewhere else: here is the new order. */
    onReorder?: (items: T[], move: ReorderMove) => void;
    /** @defaultValue `item.id` */
    getKey?: (item: T) => string;
    /** The words a row is spoken and its handle named by. */
    getName?: (item: T) => string;
    /** False pins a row: it cannot be picked up and no row passes it. */
    canMove?: (item: T) => boolean;
    renderItem: (item: T, index: number) => React$1.ReactNode;
    /** `card`: the rows in one card. `plain`: the rows alone, for a card of the host's own. @defaultValue "card" */
    variant?: "card" | "plain";
    disabled?: boolean;
    labels?: SortableListLabels;
}
/**
 * A list put in order by dragging a row's handle: mouse, touch, pen and keyboard (Space, arrows, Space; Escape puts it
 * back). Built on `useReorder`, which other lists can use for themselves.
 */
declare function SortableList<T>({ items: itemsProp, defaultItems, onReorder, getKey, getName, canMove, renderItem, variant, disabled, labels, className, ...props }: SortableListProps<T>): React$1.JSX.Element;

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert, AnimatedNumber, type AnimatedNumberProps, AreaChart, type AreaChartPoint, type AreaChartProps, type AreaChartTone, Avatar, AvatarFallback, AvatarGroup, AvatarImage, Badge, BarChart, type BarChartProps, BarModel, BentoCard, BentoGrid, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, BurstGovernor, Button, Calendar, type CalendarDay, type CalendarLabels, type CalendarProps, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, type ChartDatum, type ChartTone, Checkbox, type CheckboxProps, Chip, ChoiceCard, type ChoiceCardProps, type Clock, Collapsible, CollapsibleContent, type CollapsibleContentProps, type CollapsibleProps, CollapsibleTrigger, type CollapsibleTriggerProps, Column, Combobox, type ComboboxOption, CommandPalette, type CommandPaletteItem, type CommandPaletteProps, ConfirmHost, ConfirmModal, type ConfirmModalVariant, type ConfirmOptions, ContextMenu, type ContextMenuProps, CopyButtonLabels, CopyField, type CopyFieldLabels, type CopyFieldProps, type CopyState, CustomSelect, DatePicker, type DatePickerLabels, type DatePickerProps, type DateRange, type DateRangePickerProps, type DateRangePreset, DeleteConfirmModal, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger, DonutChart, type DonutChartProps, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSearch, type DropdownMenuSearchProps, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, EmptyState, EmptyValue, type EmptyValueProps, ErrorDetailsLabels, type FieldControlOptions, FileDropzone, type FileDropzoneLabels, type FileDropzoneProps, type FileRefusal, Flex, type FlexProps, type FloatingOptions, FloatingPanel, type FloatingPanelProps, type FloatingPosition, Gauge, type GaugeProps, type GaugeTone, Grid, type GridCount, type GridProps, Heatmap, type HeatmapProps, HeldText, type HeldTextProps, HoldButton, type HoldButtonProps, HoverCard, HoverCardContent, type HoverCardProps, HoverCardTrigger, HugWidth, type HugWidthProps, IconButton, InlineCode, InlineStatus, type InlineStatusKind, Input, type JsonErrorCode, JsonInput, type JsonInputLabels, type JsonInputProps, type JsonIssue, type JsonPath, type JsonState, Kbd, Label, type LabelProps, ListItem, type ListItemProps, LiveBar, type LiveBarFixedSegment, type LiveBarProps, LiveNumber, type LiveNumberProps, LiveSparkline, type LiveSparklineProps, Marquee, MetricHero, type MetricHeroProps, type MetricHeroState, Modal, MotionNumber, type MotionNumberProps, NavItem, type NavItemProps, type NavTab, NavTabs, NumberInput, type NumberInputProps, PageLoader, Pagination, type PaginationProps, PaletteSwatches, type PaletteSwatchesProps, PasswordInput, Popover, PopoverAnchor, PopoverClose, PopoverContent, PopoverTrigger, Presence, type PresenceProps, Pressable, Progress, READOUT_MS, RadioGroup, RadioGroupItem, Readout, type RefusedFile, RegenerateConfirmModal, RelativeTime, type RelativeTimeProps, ReorderLabels, ReorderMove, Row, SCROLL_FADE_DEPTH, ScrollArea, ScrollBar, ScrollFade, type ScrollFadeProps, SearchInput, type SegmentBand, SegmentMeter, type SegmentMeterCurve, type SegmentMeterProps, type SegmentMeterTone, SegmentTone, Segmented, type SegmentedItem, SegmentedMultiSelect, type SegmentedMultipleProps, type SegmentedOption, type SegmentedProps, SegmentedSelect, type SegmentedSingleProps, SegmentedTray, type SegmentedTrayOption, type SegmentedTrayProps, Select, SelectContent, SelectGroup, SelectItem, SelectLabel, type SelectOption, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue, Separator, Sheet, ShinyButton, Skeleton, SkeletonSwap, type SkeletonSwapProps, SkipLink, type SkipLinkProps, Slider, SortableList, type SortableListLabels, type SortableListProps, type SpacingScale, SparklineTone, Spinner, StableHeight, type StableHeightProps, Stack, StackedProgress, type StackedProgressProps, type StackedProgressSegment, type StackedProgressTone, StateMessageProps, StatusIndicator, StepSlider, type StepSliderProps, type StepSliderStep, Steps, Switch, type SwitchProps, Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, Tabs, TabsContent, TabsList, TabsTrigger, Tag, TableBody as Tbody, TableCell as Td, TextShimmer, type TextShimmerProps, Textarea, TableFooter as Tfoot, TableHead as Th, TableHeader as Thead, ThemeToggle, Ticker, TimeSeriesChart, type TimeSeriesChartProps, type TimeSeriesDefinition, type TimeSeriesPoint, type TimeSeriesTone, type TimedPoint, type ToastAction, type ToastOptions, Toaster, Toolbar, ToolbarItem, type ToolbarItemProps, type ToolbarProps, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, TableRow as Tr, Tree, type TreeLabels, type TreeMove, type TreeNode, type TreeProps, UnitValue, type UnitValueProps, type UploadItem, type ViewTransitionKind, WidthRatchet, YunUIPalette, balancedBreaks, calendarDay, cn, confirm, copyToClipboard, fadeIn, formatDate, formatDateTime, formatLongDate, formatRelativeTime, formatShortDate, hasMoreBelow, mayAnimate, meterPosition, moveTreeNodes, reducedMotion, runViewTransition, segmentBand, slide, sparkGeometry, stackedFractions, staggerContainer, staggerItem, ticker, toast, useAnchoredPosition, useBodyScrollLock, useCommandPaletteShortcut, useCopy, useDismissOnOutside, useEscapeKey, useFieldControl, useFloatingPosition, useFocusTrap, useModalBehavior, usePresence, useScrollableTabStop, useSkipOffscreen, useSlidingPill, useViewTransition };
