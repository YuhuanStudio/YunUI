import * as React from 'react';
import { ReactNode, RefObject } from 'react';

type TagCheck = (value: string) => string | null | undefined | false;

interface PickerOption {
    /** Reported to `onChange`. */
    value: string;
    /** The name: trigger text, first line of the row, and the main text searched. */
    label: string;
    /** One muted line under the name. Clipped to one line whatever is passed. */
    description?: ReactNode;
    /** Leading mark, drawn in a fixed 20px box. */
    icon?: ReactNode;
    /** Small glyphs after the name (capabilities, a warning). Drawn at 12px and muted. */
    marks?: ReactNode;
    /** Short trailing text: a size, a context length, why the row is off. */
    meta?: ReactNode;
    /** Group key. Rows of one group sit under one heading. */
    group?: string;
    /** Heading text; defaults to `group`. */
    groupLabel?: string;
    /** Mark beside the group's name in the filter menu. */
    groupIcon?: ReactNode;
    /** Extra text the search looks at (ids, aliases). */
    searchText?: string;
    disabled?: boolean;
}
interface PickerFilter<O = PickerOption> {
    key: string;
    /** Row text in the filter menu. Falls back to `node`, then `key`. */
    title?: string;
    /** Mark (or whole label, when there is no `title`) in the filter menu. */
    node?: ReactNode;
    /** Every active filter must pass. */
    match: (option: O) => boolean;
}
interface PickerLabels {
    placeholder?: string;
    search?: string;
    clearSearch?: string;
    /** Name of the filter button. */
    filters?: string;
    clearFilters?: string;
    /** Heading over the groups inside the filter menu. */
    groups?: string;
    pinned?: string;
    pin?: string;
    unpin?: string;
    noResults?: string;
    /** `multiple`: the count at the foot of the panel. */
    selectedCount?: (count: number) => string;
    /** `multiple`: the button that empties the selection, at the foot of the panel. */
    clear?: string;
    /** `multiple` with `clearable`: name of the clear button in the field. */
    clearAll?: string;
    maxReached?: string;
    /** `allowRepeat`: the button on a chosen row that adds it once more. */
    addAnother?: string;
    removeChip?: (label: string) => string;
    moreCount?: (count: number) => string;
    /** `allowCustom`: the row that takes the typed text. */
    create?: (text: string) => string;
    /** `multiple` free values: a value `allowCustom` turns away. */
    notAllowed?: string;
}
interface PickerBaseProps {
    options: PickerOption[];
    /** A search box at the top of the panel. `"auto"` shows it from nine options. @defaultValue "auto" */
    searchable?: boolean | "auto";
    /** The host does the searching: called with the text after a pause, and nothing is filtered here. */
    onSearch?: (query: string) => void;
    /** @defaultValue 250 */
    searchDebounceMs?: number;
    /** Options are on their way. */
    loading?: boolean;
    /** Called near the end of the list while `hasMore`. */
    onLoadMore?: () => void;
    hasMore?: boolean;
    /** Offer the typed text as a value of its own (turns the search box on). A function decides which texts qualify. */
    allowCustom?: boolean | ((text: string) => boolean);
    /** Filters behind the button beside the search box; groups are listed there too. */
    filters?: PickerFilter[];
    pinned?: string[];
    /** Shows the pin button on each row. */
    onTogglePin?: (value: string) => void;
    /** Pinned above the search box, visible whatever the list holds. */
    header?: ReactNode;
    /** Under the list. A function gets the number of rows shown and is left out with none; a node (a setting that goes with the choice) always stays. */
    footer?: ReactNode | ((count: number) => ReactNode);
    /** Change it to clear the search and the filters without closing the panel. */
    resetKey?: string | number;
    /** `field` is the form control; `ghost` is bare text for a toolbar or a composer. @defaultValue "field" */
    variant?: "field" | "ghost";
    /** `md` 36px, `sm` 28px. @defaultValue "md" */
    size?: "sm" | "md";
    /** `anchor` keeps the panel as wide as the field; `auto` gives rich rows their own 352px. @defaultValue "auto" for grouped options and `ghost`, else "anchor" */
    panelWidth?: "anchor" | "auto";
    align?: "start" | "end";
    /** A button in the field that empties it. */
    clearable?: boolean;
    /** The shut field also says the chosen option's `description`, after its name. One value only. */
    showDescription?: boolean;
    /** A tooltip on the shut field: `true` for the chosen option's name and description, or words of the host's. One value only. */
    tooltip?: boolean | ReactNode;
    disabled?: boolean;
    labels?: PickerLabels;
    /** Accessible name of the field when no visible label is tied to it. */
    "aria-label"?: string;
    id?: string;
    className?: string;
    /** @internal */
    dataYunui?: string;
    /** @internal Marks the field for a host component's own styles and tests. */
    triggerMark?: string;
    /** @internal A host component draws the single-value trigger itself (words in a sentence); the list stays ours. */
    trigger?: (attrs: {
        ref: (node: HTMLElement | null) => void;
        open: boolean;
        disabled: boolean;
        onClick: () => void;
        "aria-haspopup": "listbox";
        "aria-expanded": boolean;
        "aria-controls": string | undefined;
    }) => ReactNode;
    /** @internal Keeps the panel inside this element sideways. */
    boundaryRef?: RefObject<HTMLElement | null>;
    /** @internal The side the panel takes while it has the room for it. Below by default. */
    side?: "top";
}
interface PickerSingleProps extends PickerBaseProps {
    multiple?: false;
    value: string;
    onChange: (value: string) => void;
    max?: undefined;
    maxChips?: undefined;
    allowRepeat?: undefined;
    validate?: undefined;
    split?: undefined;
}
/**
 * What one `onChange` of a `multiple` picker did. `index` is the place in the list: where it was added, or where it was
 * before it left, so a host can tell two equal values apart. `remove-all` is a row pressed under `allowRepeat` that
 * held the value more than once (`index` is the first); `paste` is several typed or pasted values at once.
 */
type PickerChange = {
    type: "add" | "remove" | "remove-all";
    id: string;
    index: number;
} | {
    type: "paste";
    ids: string[];
    index: number;
} | {
    type: "clear";
};
interface PickerMultipleProps extends PickerBaseProps {
    /** Several values: chips in the field, and the panel stays open. */
    multiple: true;
    value: string[];
    /** The next values, and what was done to get them. */
    onChange: (value: string[], change: PickerChange) => void;
    /** Largest number of values. */
    max?: number;
    /**
     * A value may be chosen more than once. A chosen row gets a button that adds it again and says how many there are;
     * pressing the row still removes it altogether, and each chip removes one. @defaultValue false
     */
    allowRepeat?: boolean;
    /** Chips shown before the rest become "+N". @defaultValue 3 */
    maxChips?: number;
    /** `allowCustom`: why a typed or pasted value is wrong, or nothing when it is fine. */
    validate?: TagCheck;
    /**
     * `allowCustom`: where typed or pasted text is cut into several values; `false` keeps it whole. @defaultValue commas,
     * semicolons and lines, and spaces too when there are no options
     */
    split?: RegExp | false;
}
type PickerProps = PickerSingleProps | PickerMultipleProps;
/** One control for choosing from a list. See the props: everything it can do is an option. */
declare function Picker(props: PickerProps): React.JSX.Element;

export { type PickerChange as P, type PickerOption as a, Picker as b, type PickerFilter as c, type PickerLabels as d, type PickerMultipleProps as e, type PickerProps as f, type PickerSingleProps as g };
