import * as React$1 from 'react';
import React__default, { ReactNode, ElementType, HTMLAttributes, Ref, MouseEvent, RefObject, CSSProperties, ButtonHTMLAttributes, LiHTMLAttributes } from 'react';
export { a as CodeBlock, C as CodeLine } from './code-block-CPEYKppD.js';
export { C as ConfidenceBand, f as ConfidenceSummary, F as Footer, a as FooterLink, b as FooterProps, c as FooterSection, d as FooterSocial, N as NavLink, e as Navbar, g as TokenAlternative, h as TokenConfidence, i as TokenConfidenceLabels, T as TokenConfidenceProps, j as TokenProb, k as confidenceBand, p as probability, s as summarizeConfidence } from './footer-eUlRYWdO.js';
import { S as StateMessageProps, E as ErrorDetailsLabels, W as WeekStart, C as CopyButtonLabels, P as PagerProps, a as PagerLabels, F as FieldProps } from './pager-CapV9upz.js';
export { I as IconTile, b as IconTileProps } from './pager-CapV9upz.js';
import { M as MediaAction } from './media-action-DorqQds0.js';
import { S as SegmentTone } from './segmented-bar-NNk39y8w.js';

declare function BackgroundEffects(): React$1.JSX.Element;

interface CodeDemoProps {
    /** The OpenAI-compatible base URL the snippets point at. */
    baseUrl?: string;
    /** Model id used in the example request. */
    model?: string;
    /** Placeholder shown where the reader's key goes. */
    apiKeyPlaceholder?: string;
    /** Message body sent in the example request. */
    prompt?: string;
    /** Tab labels. Defaults are language names, but they stay overridable. */
    labels?: {
        python?: string;
        javascript?: string;
        curl?: string;
    };
    className?: string;
}
declare function CodeDemo({ baseUrl, model, apiKeyPlaceholder, prompt, labels, className, }?: CodeDemoProps): React$1.JSX.Element;

interface FAQItem {
    /** The question heading. */
    question: string;
    /** The answer content (revealed when expanded). */
    answer: React.ReactNode;
}
interface FAQProps {
    /** The questions to render. The host app supplies (and translates) these. */
    items: FAQItem[];
    /** Which item starts expanded (default: first). Pass null for all collapsed. */
    defaultOpenIndex?: number | null;
}
/** Accordion list of questions where one item expands at a time. Shut answers stay in the page. */
declare function FAQ({ items, defaultOpenIndex }: FAQProps): React$1.JSX.Element;

interface LLMCopyButtonProps {
    markdownUrl: string;
    /**
     * Every string this renders. The library ships no copy of its own — these
     * defaults exist only so the component is usable untranslated.
     */
    labels?: {
        copy?: string;
        copied?: string;
        title?: string;
    };
}
declare function LLMCopyButton({ markdownUrl, labels }: LLMCopyButtonProps): React$1.JSX.Element;
interface ViewOptionsProps {
    markdownUrl: string;
    githubUrl?: string;
    /** Every string this renders; defaults keep it usable untranslated. */
    labels?: {
        markdown?: string;
        markdownTitle?: string;
        github?: string;
        githubTitle?: string;
    };
}
declare function ViewOptions({ markdownUrl, githubUrl, labels }: ViewOptionsProps): React$1.JSX.Element;

interface BlogCardProps {
    /** Post title. */
    title: string;
    /** Short excerpt/summary. */
    description?: string;
    /** Publish date (ISO string); formatted via `locale`. */
    date?: string;
    /** Post author (name shown in the meta row). */
    author?: {
        name?: string;
        avatar?: string;
        url?: string;
    };
    /** Category label shown as a badge. */
    category?: string;
    /** Tag list (first 3 rendered as clickable chips). */
    tags?: string[];
    /** Estimated reading time in minutes. */
    readingTime?: number;
    /** Cover image URL; a placeholder icon is shown when absent. */
    coverImage?: string;
    /** Destination the card links to. */
    url: string;
    /** Layout: `default` or `featured` (spans 2 columns on `md`+). */
    variant?: "default" | "featured";
    /** Locale for the date; defaults to a stable "en-US" (SSR-safe). */
    locale?: string;
    /** Replaces the English words the card writes. */
    labels?: BlogLabels;
}
interface BlogLabels {
    /** @defaultValue `${minutes} min read` */
    readingTime?: (minutes: number) => string;
}
/** Blog post preview card with cover image, category, meta (date/reading time/author), and tags. */
declare function BlogCard({ title, description, date, author, category, tags, readingTime, coverImage, url, variant, locale, labels, }: BlogCardProps): React$1.JSX.Element;

interface BlogPostHeaderProps {
    title: string;
    description?: string;
    date?: string;
    author?: {
        name?: string;
        avatar?: string;
        url?: string;
    };
    category?: string;
    tags?: string[];
    readingTime?: number;
    coverImage?: string;
    /** Locale for the date; defaults to a stable "en-US" (SSR-safe). */
    locale?: string;
    /** Replaces the English words the header writes. */
    labels?: BlogLabels;
}
declare function BlogPostHeader({ title, description, date, author, category, tags, readingTime, coverImage, locale, labels, }: BlogPostHeaderProps): React$1.JSX.Element;

interface BlogPaginationProps {
    currentPage: number;
    totalPages: number;
    /** Navigate to a page. The host app owns routing / query-string updates. */
    onPageChange: (page: number) => void;
    /** Localized labels; default to English. */
    labels?: {
        previous?: string;
        next?: string;
    };
}
/** `Pagination` with the words beside its arrows. */
declare function BlogPagination({ currentPage, totalPages, onPageChange, labels }: BlogPaginationProps): React$1.JSX.Element;

interface ReadingProgressProps {
    /** Scroll distance, in px, before the control appears. */
    threshold?: number;
    /** Draw the circular progress ring around the button. */
    bar?: boolean;
    /** Make the control a back-to-top button (arrow + click-to-top). */
    backToTop?: boolean;
    /** Localized labels; default to English. */
    labels?: {
        backToTop?: string;
    };
    className?: string;
}
/**
 * How far through a long page the reader is, and a way back to the start —
 * as one floating control in the corner, not a mystery hairline across the top.
 *
 * A circular ring fills as you scroll; an up-arrow sits in the middle and
 * returns you to the top on click. Both live in one component because they
 * answer the same question — where am I — and share a single scroll listener.
 * Two components would mean two listeners on the pages least able to afford them.
 *
 * The host app owns nothing here: no data, no routing, no copy beyond an
 * overridable label.
 */
declare function ReadingProgress({ threshold, bar, backToTop, labels, className, }: ReadingProgressProps): React$1.JSX.Element | null;

interface SimplePaginationProps {
    /** 1-indexed current page, shown in the centre indicator. */
    currentPage: number;
    /** Whether a previous page exists. Defaults to `currentPage > 1`. */
    hasPrevious?: boolean;
    /** Whether a next page exists — cursor-style, for lists with no known total. */
    hasNext: boolean;
    onPrevious: () => void;
    onNext: () => void;
    /** Localized labels. `page` renders the centre indicator (default `Page {n}`). */
    labels?: {
        previous?: string;
        next?: string;
        page?: (n: number) => ReactNode;
    };
}
/** `Pagination` for a list with no known total. */
declare function SimplePagination({ currentPage, hasPrevious, hasNext, onPrevious, onNext, labels }: SimplePaginationProps): React$1.JSX.Element;

interface CategoryFilterProps {
    categories: string[];
    selectedCategory?: string;
    /** Called with the chosen category, or null for "all". Host owns routing. */
    onSelect: (category: string | null) => void;
    /** Localized label for the "all posts" button; defaults to English. */
    allLabel?: string;
}
/** One row of `Chip`s: every category, and "all" first. */
declare function CategoryFilter({ categories, selectedCategory, onSelect, allLabel }: CategoryFilterProps): React$1.JSX.Element;

type ActionBarTone = "neutral" | "warning" | "error";
/** What is chosen, for a bar that acts on it: the count, "Select all" and "Clear" stand before the actions. */
interface ActionBarSelection {
    count: number;
    /** How many could be chosen. "Select all" goes once all of them are. */
    total?: number;
    /** Without it there is no "Select all". */
    onSelectAll?: () => void;
    onClear: () => void;
    /** The same words and keys as `DataTable`'s labels, so one object can serve both. */
    labels?: {
        selected?: (count: number) => string;
        selectAll?: string;
        clear?: string;
    };
}
interface ActionBarProps {
    /** Shown, or away with its room kept. @defaultValue true, or `selection.count > 0` with `selection` */
    open?: boolean;
    /**
     * The bar of a selection, e.g. for a `DataTable` with `bulkBar="none"`. The count is read out unless
     * `announcement` says something else.
     */
    selection?: ActionBarSelection;
    /** What the bar says. */
    children?: ReactNode;
    /** Buttons at the end. */
    actions?: ReactNode;
    /** Colour of the dot before the words; no dot without it. */
    tone?: ActionBarTone;
    /** What is read out, politely, when it changes. */
    announcement?: string;
    /** Name of the group. @defaultValue "Actions" */
    ariaLabel?: string;
    className?: string;
}
declare function ActionBar({ open: asked, selection, children, actions, tone, announcement, ariaLabel, className }: ActionBarProps): React$1.JSX.Element;
interface UnsavedBarLabels {
    unsaved?: (count: number) => string;
    /** When no count is given. */
    unsavedChanges?: string;
    save?: string;
    discard?: string;
    saving?: string;
    saved?: string;
    retry?: string;
    /** Name of the group. */
    bar?: string;
}
interface UnsavedBarProps {
    /** There is something unsaved. @defaultValue `count > 0` or a non-empty `changes` */
    open?: boolean;
    /** How many things are unsaved. @defaultValue `changes.length` */
    count?: number;
    /** Names of what is unsaved, listed after the count. */
    changes?: string[];
    onSave: () => void;
    onDiscard: () => void;
    saving?: boolean;
    /** Why the last save failed; the save button offers to try again. */
    error?: ReactNode;
    /** More buttons, between Discard and Save: a preview of what would change, say. Use `size="sm"`. */
    actions?: ReactNode;
    /** Save is off, e.g. while a field is wrong. */
    saveDisabled?: boolean;
    /** Ask the browser to confirm leaving the page while something is unsaved. */
    guard?: boolean;
    labels?: UnsavedBarLabels;
    className?: string;
}
/** Says what is unsaved, with Save and Discard, at the foot of a form. */
declare function UnsavedBar({ open, count, changes, onSave, onDiscard, saving, error, saveDisabled, guard, actions, labels, className }: UnsavedBarProps): React$1.JSX.Element;

interface SidebarSectionProps {
    /** The heading. */
    title: React$1.ReactNode;
    /** A button beside the heading. A 24px icon button keeps the heading's height. */
    action?: React$1.ReactNode;
    /** Said in small quiet words when there are no rows. */
    empty?: React$1.ReactNode;
    /** The rows. */
    children?: React$1.ReactNode;
    /** The heading folds and unfolds the rows. @defaultValue false */
    collapsible?: boolean;
    /** Unfolded, when the host holds it. */
    open?: boolean;
    /** @defaultValue true */
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** While given, it stands where the heading was: a `SidebarSelectBar`. The rows stay unfolded. */
    selectBar?: React$1.ReactNode;
    className?: string;
}
/** A group of the Sidebar's `sections`. The component of the same name draws such a group around rows of your own. */
interface SidebarSection {
    /** Optional section heading. */
    title?: string;
    /** Nav items in this section. */
    items: SidebarNavItem[];
    /** A button beside the heading ("New project"). A 24px icon button keeps the heading's height. */
    action?: React$1.ReactNode;
}
declare function SidebarSection({ title, action, empty, children, collapsible, open: asked, defaultOpen, onOpenChange, selectBar, className }: SidebarSectionProps): React$1.JSX.Element;
interface SidebarSelectBarProps {
    /** How many are chosen. */
    count: number;
    /** How many could be. "Select all" goes once all of them are. */
    total?: number;
    /** Without it there is no "Select all". */
    onSelectAll?: () => void;
    /** Choosing is over; Escape in the section does the same. */
    onDone: () => void;
    /** A delete button, off while nothing is chosen. */
    onDelete?: () => void;
    /** More actions on the chosen rows, before delete: `IconButton size="sm"` or the like. */
    actions?: React$1.ReactNode;
    /** `selected` and `selectAll` as in `ActionBar`'s selection, so one object serves both. `bar` names the group. */
    labels?: ActionBarSelection["labels"] & {
        done?: string;
        delete?: string;
        bar?: string;
    };
    className?: string;
}
declare function SidebarSelectBar({ count, total, onSelectAll, onDone, onDelete, actions, labels, className }: SidebarSelectBarProps): React$1.JSX.Element;

interface SidebarNavItem {
    /** Link text. */
    label: string;
    /** Destination href; also the basis for active-state matching. */
    href: string;
    /** Optional leading icon component. */
    icon?: ElementType;
    /** Extra path prefixes that should also mark this item active. */
    match?: string[];
    /**
     * Rows inside this one, which then folds: pressing it opens and shuts, and its own `href` only names it. Shut, the
     * row you are on stays in sight. In the rail the rows open beside it.
     */
    items?: SidebarNavItem[];
    /** A folder that starts open. One that holds the current page does already. */
    defaultOpen?: boolean;
}

interface SidebarProps {
    /** Brand name shown next to the logo. */
    appName: string;
    /** Logo image src. @defaultValue "/favicon.ico" */
    logoSrc?: string;
    /** Where the logo links to. @defaultValue "/" */
    homeHref?: string;
    /** Grouped navigation sections. */
    sections: SidebarSection[];
    /** Used to compute the active item. */
    currentPath?: string;
    /** Mobile drawer open state. */
    isOpen?: boolean;
    /** Called to close the mobile drawer: its button, the page beside it, Escape, or a row pressed in it. Never for a row or Escape on a wide screen, where the sidebar stands beside the page. */
    onClose?: () => void;
    /** Desktop collapse state: what it looks like is `collapseMode`. */
    collapsed?: boolean;
    /**
     * `offcanvas` slides the collapsed sidebar away. `rail` narrows it to its icons on a wide screen (the drawer of a
     * phone stays whole): names become tooltips, section headings a gap.
     * @defaultValue "offcanvas"
     */
    collapseMode?: "offcanvas" | "rail";
    /** In the rail, in place of `header` (which is hidden there). */
    railHeader?: ReactNode;
    /** In the rail, in place of `footer` (which is hidden there). */
    railFooter?: ReactNode;
    /** Name of the button that widens a rail again. @defaultValue "Expand" */
    expandLabel?: string;
    /** The line at the right edge. @defaultValue true */
    border?: boolean;
    /** Called to toggle the desktop collapse state (also renders the collapse button when set). */
    onToggleCollapse?: () => void;
    /**
     * Called when a nav item is clicked. When provided, default link navigation
     * is prevented and the host owns routing (useful in SPAs / demos). When
     * omitted, items navigate via the injected Link adapter.
     */
    onNavigate?: (href: string) => void;
    /** Nav items pinned above the footer slot (e.g. Settings); same active-bar style and matching as `sections`. */
    footerItems?: SidebarNavItem[];
    /** Bottom-pinned slot (balance card, user card, etc.). */
    footer?: ReactNode;
    /** Accessible label for the close/collapse buttons. @defaultValue "Close" */
    closeLabel?: string;
    /** While true, the nav (and footer slot) render shimmer skeletons. */
    loading?: boolean;
    /** The folders that are open, by their `href`; without it the sidebar keeps and remembers its own. */
    openItems?: string[];
    onOpenItemsChange?: (hrefs: string[]) => void;
    /** Said of a shut folder that shows only the current page. @defaultValue "2 more hidden" */
    hiddenLabel?: (count: number) => string;
    /** localStorage key for which folders were opened and shut. @defaultValue "yunui-sidebar-open" */
    foldStorageKey?: string;
    /** sessionStorage key for persisting nav scroll position across navigations. */
    scrollStorageKey?: string;
    /** Fixed application rail or an in-flow shell owned by the host layout. */
    layout?: "fixed" | "inline";
    /** Replaces the built-in logo row while retaining the Sidebar shell. */
    header?: ReactNode;
    /** Replaces generated sections with custom dynamic Sidebar content. */
    children?: ReactNode;
    /**
     * A page's own list (`SidebarSection` and rows), under the navigation and scrolling with it. Hidden in the rail.
     */
    content?: ReactNode;
    /** `replace` puts `content` in the navigation's place; the rail still shows the navigation. @defaultValue "below" */
    contentPlacement?: "below" | "replace";
    /** Additional shell classes. */
    className?: string;
    /** Landmark role for custom application layouts. */
    role?: "navigation" | "complementary";
    /** Accessible name for the Sidebar landmark. */
    ariaLabel?: string;
}
/** App navigation sidebar: logo, grouped nav sections with active-state matching, a mobile drawer, desktop collapse, and a footer slot. */
declare function Sidebar({ appName, logoSrc, homeHref, sections, currentPath, isOpen, onClose, collapsed, collapseMode, railHeader, railFooter, expandLabel, border, onToggleCollapse, onNavigate, footer, footerItems, closeLabel, loading, scrollStorageKey, openItems, onOpenItemsChange, foldStorageKey, hiddenLabel, layout, header, children, content: own, contentPlacement, className, role, ariaLabel, }: SidebarProps): React$1.JSX.Element;

/** One action of a `PageHeader` whose `actions` is a list. */
interface PageHeaderAction {
    key: string;
    label: string;
    /** Glyph before the label. */
    icon?: ReactNode;
    onSelect?: () => void;
    /** Makes the action a link, through the adapter's `Link`. */
    href?: string;
    /** Filled, and still shown when the header is narrow. */
    primary?: boolean;
    /** It deletes or cannot be undone. */
    danger?: boolean;
    disabled?: boolean;
    /** Why it cannot be used. A reason alone turns the action off, and is said with it. */
    reason?: ReactNode;
}
interface PageHeaderProps {
    /** The page's name: words, or a node (a name with a badge, a rename field). */
    title: ReactNode;
    /** A mark before the title: an icon, a brand mark or an avatar, up to 28px. */
    mark?: ReactNode;
    description?: string;
    /**
     * A node, placed as it is; or a list of actions, which the header lays out by its own width: all of them as
     * buttons when wide, the `primary` ones and a "More" menu of the rest when narrow.
     */
    actions?: ReactNode | PageHeaderAction[];
    /** Name of the menu button of a narrow header. @defaultValue "More" */
    moreLabel?: string;
    className?: string;
}
declare function PageHeader({ title, mark, description, actions, moreLabel, className }: PageHeaderProps): React$1.JSX.Element;

interface PageLayoutProps {
    /** Page content, rendered inside `<main>`. */
    children: ReactNode;
    /** Top navigation slot — typically `<Navbar/>`. Rendered above `<main>`. */
    navbar?: ReactNode;
    /** Bottom slot — typically `<Footer/>`. Hidden when `hideFooter`. */
    footer?: ReactNode;
    /** Drop the footer (e.g. focused/app pages). */
    hideFooter?: boolean;
    /** Skip the default `bg-background` so a page can paint its own backdrop. */
    transparentBg?: boolean;
    /** Override the `<main>` classes — defaults to `flex-1 pt-28` (clears the
     *  fixed navbar). Pass your own offset for a taller/shorter bar. */
    mainClassName?: string;
    /**
     * `id` on the `<main>` element — the target a "skip to main content" link
     * jumps to. Defaults to `"main-content"`, the conventional value, so the
     * skip link in a consumer's root layout actually lands somewhere. Pass
     * `undefined` explicitly if a page must not carry the id (e.g. two shells
     * on one page). @defaultValue "main-content"
     */
    mainId?: string;
    /** Extra classes on the outer wrapper. */
    className?: string;
}
/** Full-height page shell: navbar slot · offset `<main>` · footer slot. */
declare function PageLayout({ children, navbar, footer, hideFooter, transparentBg, mainClassName, mainId, className, }: PageLayoutProps): React$1.JSX.Element;

interface PageLoadingStateProps {
    /** Optional text shown under the spinner. */
    message?: string;
    /** Less vertical room, for a loading line inside a panel or settings group. */
    compact?: boolean;
}
/** `StateMessage` for a page or panel that is loading. */
declare function PageLoadingState({ message, compact }: PageLoadingStateProps): React$1.JSX.Element;
interface PageErrorStateProps extends Pick<StateMessageProps, "details" | "detailsLabels"> {
    /** Error message to display. */
    message: string;
    /** When provided, shows a retry button that calls this. */
    onRetry?: () => void;
    /** Label for the retry button. @defaultValue "Retry" */
    retryLabel?: string;
    /** Less vertical room, for an error inside a panel or settings group. */
    compact?: boolean;
}
/** `StateMessage` for a page or panel that failed, with an optional retry. */
declare function PageErrorState({ message, onRetry, retryLabel, compact, details, detailsLabels }: PageErrorStateProps): React$1.JSX.Element;
interface PageEmptyStateProps {
    /** Optional icon component shown above the title. */
    icon?: ElementType;
    /** Heading text. */
    title: string;
    /** Supporting text below the title. */
    description?: string;
    /** Action slot (e.g. a button) below the text. */
    action?: ReactNode;
    /** Less vertical room, for an empty line inside a panel or settings group. */
    compact?: boolean;
}
/** `StateMessage` for a page or panel with nothing in it. */
declare function PageEmptyState({ icon: Icon, title, description, action, compact }: PageEmptyStateProps): React$1.JSX.Element;

/**
 * The one card for a figure: icon and label, trend at the right, the number, a note under it. `compact` is the same
 * card with less padding.
 */
declare const TONES: Record<string, string>;
/** Other attributes (`id`, `title`, `data-*`, `aria-*`) go to the card. */
interface StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** Optional leading icon component (e.g. a Lucide icon). */
    icon?: ElementType;
    /** Metric name. */
    label: string;
    /** The metric value (string, number, or node). */
    value: ReactNode;
    /** Optional supporting line under the value. */
    subtext?: ReactNode;
    /**
     * Let the sub-line wrap under compact density, where it is otherwise one line with an ellipsis. `2` also keeps the
     * room of two lines, with or without a `subtext`, so the card holds its height. @defaultValue false
     */
    wrapSubtext?: boolean | 2;
    /** Unit after the value, smaller and quieter. */
    unit?: ReactNode;
    /** Optional trend indicator: percent `value` plus whether it's `positive` (up/green) or down/red. */
    trend?: {
        value: number;
        positive: boolean;
        /** Arrow direction, independent of whether the change is good. Defaults to `positive` up / down. */
        direction?: "up" | "down";
        /** Calm tone: muted ink instead of success/error, so the arrow alone carries direction. */
        neutral?: boolean;
        /** Replaces the formatted percent (e.g. ">100%" for a capped change). */
        label?: string;
    };
    /** Colour of the number: `success`, `warning`, `error`, `info` or `accent`. */
    tone?: keyof typeof TONES | string;
    /** Stagger entrance delay in ms. */
    delay?: number;
    /** @deprecated No effect: every stat card has one layout now. */
    inline?: boolean;
    /** @deprecated No effect: every stat card has one layout now. */
    valueFirst?: boolean;
    /** Dense tile: 12px of padding instead of 16 (admin stat grids). */
    compact?: boolean;
    className?: string;
}
declare function StatCard({ icon: Icon, label, value: rawValue, subtext, trend, tone, delay, compact, wrapSubtext, unit, className, style, inline: _inline, valueFirst: _valueFirst, ...props }: StatCardProps): React$1.JSX.Element;

interface ShortcutItem {
    /** What the keys do. */
    label: React$1.ReactNode;
    /** The keys in order, one `Kbd` each ("⌘", "K"). */
    keys: readonly string[];
}
interface ShortcutGroup {
    title: React$1.ReactNode;
    items: readonly ShortcutItem[];
}
interface ShortcutSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: string;
    closeLabel: string;
    /** Groups lay out in two columns from `sm` up, in order. */
    groups: readonly ShortcutGroup[];
    className?: string;
}
/**
 * The keyboard-shortcuts help overlay: a dialog with grouped rows of "what it does" and its keys. Presentational; the
 * host owns the key bindings and when the sheet opens (usually `?`).
 */
declare function ShortcutSheet({ open, onOpenChange, title, description, closeLabel, groups, className }: ShortcutSheetProps): React$1.JSX.Element;

interface FellowsBannerProps {
    title: string;
    description: string;
    ctaText: string;
    /** Pre-resolved feature labels, rendered as a "·"-joined list. */
    features?: string[];
    href?: string;
    className?: string;
}
declare function FellowsBanner({ title, description, ctaText, features, href, className, }: FellowsBannerProps): React$1.JSX.Element;

interface ErrorBoundaryLabels {
    title?: string;
    /**
     * The sentence under the title. The error's own message is never shown unless a function returns it.
     * @defaultValue "An unexpected error occurred."
     */
    message?: string | ((error: Error) => string);
    retry?: string;
}
interface ErrorBoundaryProps {
    children: React__default.ReactNode;
    fallback?: React__default.ReactNode;
    /** Override the default English copy. */
    labels?: ErrorBoundaryLabels;
    /** Notified when an error is caught (e.g. for logging). */
    onError?: (error: Error, info: React__default.ErrorInfo) => void;
}
interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
}
declare class ErrorBoundary extends React__default.Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps);
    static getDerivedStateFromError(error: Error): ErrorBoundaryState;
    componentDidCatch(error: Error, errorInfo: React__default.ErrorInfo): void;
    handleRetry: () => void;
    render(): string | number | bigint | boolean | React__default.JSX.Element | Iterable<React__default.ReactNode> | Promise<string | number | bigint | boolean | React__default.ReactPortal | React__default.ReactElement<unknown, string | React__default.JSXElementConstructor<any>> | Iterable<React__default.ReactNode> | null | undefined> | null | undefined;
}

/**
 * Card for terminal "your account is locked" auth screens (banned / suspended).
 * Presentational only — the host owns the logout/redirect behind `onBack`.
 */
interface AccountLockedCardProps {
    appName: string;
    logoSrc?: string;
    icon: ReactNode;
    title: string;
    subtitle: string;
    appeal: string;
    backLabel: string;
    onBack: () => void;
    /**
     * Run once on mount. Yunxin uses this to drop the (now-useless) session via
     * api.logout() so background auth probes can't bounce the user back into a
     * loop on these terminal screens.
     */
    onMount?: () => void;
    loading?: boolean;
    children?: ReactNode;
}
declare function AccountLockedCard({ appName, logoSrc, icon, title, subtitle, appeal, backLabel, onBack, onMount, loading, children, }: AccountLockedCardProps): React$1.JSX.Element;

interface MediaPageHeaderProps {
    /** Page title. */
    title: string;
    /** Page subtitle/description. */
    description: string;
    /** While true, the sync button spins and is disabled. */
    isSyncing: boolean;
    /** Sync error message; shown in a red banner when non-null. */
    syncError: string | null;
    /** Called when the sync button is clicked. */
    onSync: () => void;
    /** Optional inline stat chips (`label` + `value`) below the header. */
    stats?: {
        label: string;
        value: string | number;
    }[];
}
/** Media library page header with a title, description, sync button, error banner, and optional stats. */
declare function MediaPageHeader({ title, description, isSyncing, syncError, onSync, stats }: MediaPageHeaderProps): React$1.JSX.Element;
interface MediaEmptyStateProps {
    /** Icon component shown above the title. */
    icon: ElementType;
    /** Heading text. */
    title: string;
    /** Supporting text below the title. */
    description: string;
    /** Action slot (e.g. a button) below the text. */
    action?: ReactNode;
}
/** `StateMessage` for a media page with nothing in it. */
declare function MediaEmptyState({ icon: Icon, title, description, action }: MediaEmptyStateProps): React$1.JSX.Element;
/** `StateMessage` for a media page that is loading (falls back to the i18n default). */
declare function MediaLoadingState({ message }: {
    message?: string;
}): React$1.JSX.Element;
/** `StateMessage` for a media page that failed, with an optional retry. */
declare function MediaErrorState({ message, onRetry }: {
    message: string;
    onRetry?: () => void;
}): React$1.JSX.Element;

declare function FellowBadge({ variant, className }: {
    variant?: "inline" | "pill";
    className?: string;
}): React$1.JSX.Element;
declare function CapabilityBadge({ capability, short }: {
    capability: string;
    short?: boolean;
}): React$1.JSX.Element | null;
declare function StatusBadge({ status, size }: {
    status: string;
    size?: "sm" | "md";
}): React$1.JSX.Element | null;
declare function SourceBadge({ source, showIcon }: {
    source: string;
    showIcon?: boolean;
}): React$1.JSX.Element | null;
declare function ActiveBadge({ isActive }: {
    isActive: boolean;
}): React$1.JSX.Element;
declare function DeprecatedBadge({ isDeprecated }: {
    isDeprecated: boolean;
}): React$1.JSX.Element | null;

interface FeatureLockedStateProps {
    /** Glyph inside the top medallion (defaults to a sparkles icon). */
    icon?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    /** The one thing to do about it, usually a `Button`. */
    action?: ReactNode;
    /** A second, quieter heading. Prefer saying it all in `description`. */
    noteTitle?: ReactNode;
    /** A second, quieter line under the action. */
    noteText?: ReactNode;
    className?: string;
}
declare function FeatureLockedState({ icon, title, description, action, noteTitle, noteText, className }: FeatureLockedStateProps): React$1.JSX.Element;

interface SessionItemProps {
    /** Device glyph (host maps the device type to an icon). */
    icon?: ReactNode;
    /** Device name / label. */
    name: ReactNode;
    /** Secondary detail line, e.g. "Chrome on macOS". */
    detail?: ReactNode;
    /** IP address, on the third line. */
    ip?: ReactNode;
    /** Host-formatted relative time. Not shown in a `card` for the current session, which the badge already says. */
    time?: ReactNode;
    /** Marks the current session — shows a badge and hides the sign-out button. */
    current?: boolean;
    /** Quiets the row; with no `time` to say so, an "inactive" badge. */
    inactive?: boolean;
    /** Marks the row selected without adding a badge. */
    selected?: boolean;
    /** Shows a pulsing leading activity rail and exposes aria-busy. */
    running?: boolean;
    /** Revoke handler — when set (and not current), shows the revoke button. */
    onRevoke?: () => void;
    revoking?: boolean;
    /** @deprecated Use labels.current. Retained for 0.2.17 compatibility. */
    currentLabel?: ReactNode;
    /** @deprecated Use labels.inactive. Retained for 0.2.17 compatibility. */
    inactiveLabel?: ReactNode;
    /** @deprecated Use labels.running. Retained for 0.2.17 compatibility. */
    runningLabel?: ReactNode;
    /** @deprecated Use labels.revoke. Retained for 0.2.17 compatibility. */
    revokeLabel?: string;
    /** Every string this row renders. See CONTRIBUTING.md — a component
     *  needing more than one auxiliary string groups them here. */
    labels?: {
        /** Badge on the current session. */
        current?: ReactNode;
        /** Badge on a dimmed / inactive session. */
        inactive?: ReactNode;
        /** Announced to screen readers while `running`. */
        running?: ReactNode;
        /** The words of the sign-out button. */
        revoke?: string;
    };
    /**
     * `card` (default) is the full device entry: a box of its own when it stands alone, a plain row
     * inside a `RowList`. `row` is one lean line for a list or menu: an optional mark
     * (the line at the left when `selected`), the name, `time` at the end, and the action button on hover or focus.
     * `detail`, `ip` and the badges are not shown in a row.
     */
    variant?: "card" | "row";
    /** The action button's icon (default: log-out). */
    actionIcon?: ReactNode;
    /** The host's own buttons (rename, trust), before the sign-out button; shown for the current session too. */
    actions?: ReactNode;
    /** Holds the row at least this tall (a number is pixels), its contents in the middle: for lists whose rows carry different numbers of lines. */
    minHeight?: number | string;
    className?: string;
}
declare function SessionItem({ icon, name, detail, ip, time, current, inactive, selected, running, onRevoke, revoking, labels, currentLabel, inactiveLabel, runningLabel, revokeLabel, variant, actionIcon, actions, minHeight, className, }: SessionItemProps): React$1.JSX.Element;

interface NavStateIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
    /** Shows the indicator in its selected state. */
    active?: boolean;
    /** Animates the same indicator without changing its geometry. */
    running?: boolean;
}
/** The single active/running indicator shared by YunUI navigation surfaces. */
declare function NavStateIndicator({ active, running, className, ...props }: NavStateIndicatorProps): React$1.JSX.Element;

interface MetricBarProps {
    /** Leading icon. The bar carries the colour, so without one nothing leads the row (`false` means the same). */
    icon?: ReactNode | false;
    label: ReactNode;
    /** Right-aligned value (e.g. "120 credits"). */
    value?: ReactNode;
    /**
     * Room kept for the value, so that new digits move nothing: a number is in `ch`, a string is any CSS width.
     * The value stands at its end.
     */
    valueWidth?: number | string;
    /** Bar fill, 0–100. */
    percentage: number;
    /** CSS color for the bar fill. Default: the primary color. */
    color?: string;
    className?: string;
}
declare function MetricBar({ icon, label, value, valueWidth, percentage, color, className }: MetricBarProps): React$1.JSX.Element;

/** Localized accessible labels for the audio controls. */
interface AudioPlayerLabels {
    play?: string;
    pause?: string;
    seek?: string;
    download?: string;
    /** Shown when the source cannot be loaded. */
    error?: string;
}
/** What a `ref` on the player gives. */
interface AudioPlayerHandle {
    /** Moves to this many seconds from the start, held inside the sound once its length is known. */
    seek: (seconds: number) => void;
}
interface AudioPlayerProps {
    /** `ref.current.seek(seconds)`, as when a line of a transcript is pressed. */
    ref?: Ref<AudioPlayerHandle>;
    /** The position in seconds, as the sound reports it: about four times a second while it plays, and after a seek. */
    onTimeUpdate?: (seconds: number) => void;
    /** Audio source URL or object URL. */
    src: string;
    /** Optional title shown above the controls. */
    title?: string;
    /** Show a download button linking to `src`; the value is the download filename. */
    downloadName?: string;
    /** The host's own buttons, after the time and before the download. */
    actions?: readonly MediaAction[];
    /** Begin playing as soon as the source is ready. */
    autoPlay?: boolean;
    /** Localized `aria-label`s for the controls (defaults are English). */
    labels?: AudioPlayerLabels;
    /** Loudness 0..1 along the sound: the seek bar becomes its waveform. */
    peaks?: readonly number[];
    /**
     * Without `peaks`: work them out from the file once the player is in view. The file is fetched a second time, so its
     * address has to allow that; where it cannot be read the plain seek bar stays.
     */
    waveform?: boolean;
    className?: string;
}
/**
 * A styled wrapper over `<audio>`: play/pause, a seekable progress bar, time
 * readout, and an optional download button. Presentation only — no fetching.
 */
declare function AudioPlayer({ ref, onTimeUpdate, src, title, downloadName, actions, autoPlay, labels, peaks, waveform, className }: AudioPlayerProps): React$1.JSX.Element;

/** Localized names for the controls: `AudioPlayer`'s, and the ones only a picture has. */
interface VideoPlayerLabels extends AudioPlayerLabels {
    /** The player as a whole, when it has no `title`. @defaultValue "Video player" */
    player?: string;
    mute?: string;
    unmute?: string;
    volume?: string;
    speed?: string;
    captions?: string;
    captionsOff?: string;
    pictureInPicture?: string;
    exitPictureInPicture?: string;
    fullScreen?: string;
    exitFullScreen?: string;
    loading?: string;
    retry?: string;
}
/** What a `ref` on the player gives: `seek(seconds)`, as `AudioPlayer`'s. */
type VideoPlayerHandle = AudioPlayerHandle;
/** One track of words over the picture, a WebVTT file. */
interface VideoTrack {
    src: string;
    /** Its language, such as `en` or `zh-TW`. */
    srcLang: string;
    /** Its name in the menu. */
    label: string;
    /** @defaultValue "captions" */
    kind?: "captions" | "subtitles";
    /** Shown from the start. */
    default?: boolean;
}
interface VideoPlayerProps {
    /** `ref.current.seek(seconds)`. */
    ref?: Ref<VideoPlayerHandle>;
    /** The position in seconds, as the video reports it. */
    onTimeUpdate?: (seconds: number) => void;
    /** Video source URL or object URL. */
    src: string;
    /** The picture shown before it plays. */
    poster?: string;
    /** Shown in the bar, above the controls, and the player's name to a screen reader. */
    title?: string;
    /** Caption and subtitle files. */
    tracks?: readonly VideoTrack[];
    /** Show a download button linking to `src`; the value is the download filename. */
    downloadName?: string;
    /** The host's own buttons, before the download. */
    actions?: readonly MediaAction[];
    /** Begin playing as soon as it can. Browsers allow this only with `muted`. */
    autoPlay?: boolean;
    /** Start without sound. */
    muted?: boolean;
    loop?: boolean;
    /** The speeds offered; an empty list takes the button away. @defaultValue [0.5, 0.75, 1, 1.25, 1.5, 2] */
    rates?: readonly number[];
    /** Width over height, held before the video is known, as `16 / 9` or `"4 / 3"`. @defaultValue the video's own, 16 / 9 until it is known */
    aspectRatio?: number | string;
    /** For tracks or a file on another origin. */
    crossOrigin?: "anonymous" | "use-credentials";
    /** Localized names of the controls (defaults are English). */
    labels?: VideoPlayerLabels;
    className?: string;
}
/**
 * A `<video>` with the library's own controls: play, time, seeking with what has arrived, volume, speed, captions,
 * picture in picture, full screen and download. The bar lies over the foot of the picture and goes after a short rest
 * while it plays; it stays while paused, while the keyboard is in it and while a menu is open. Keys, only while the
 * player has the focus: Space or K, arrows (5 s, volume), J and L (10 s), M, F, C, and 0 to 9. Presentation only.
 */
declare function VideoPlayer({ ref, onTimeUpdate, src, poster, title, tracks, downloadName, actions, autoPlay, muted, loop, rates, aspectRatio, crossOrigin, labels, className }: VideoPlayerProps): React$1.JSX.Element;

interface ImagePreviewProps {
    src: string;
    /** What the picture shows. */
    alt: string;
    /**
     * The height of the box, a number of pixels or any CSS length. It is the same while loading, loaded and failed; a
     * larger picture is fitted inside and a smaller one is not enlarged. @defaultValue 192
     */
    maxHeight?: number | string;
    /** A two-tone check under the picture, so that its transparent parts are seen as such. */
    checkered?: boolean;
    /** Draws a remove button at the top right (top left in right-to-left). */
    onRemove?: () => void;
    /** Name of that button. @defaultValue "Remove image" */
    removeLabel?: string;
    /** A press on a loaded picture, as to open it in an `ImageLightbox`. */
    onOpen?: () => void;
    /** Name of that press; the `alt` follows it. @defaultValue "Open image" */
    openLabel?: string;
    /** Said while the picture loads. @defaultValue "Loading…" */
    loadingLabel?: string;
    /** Shown when the picture cannot be loaded. @defaultValue "Image failed to load" */
    failedLabel?: string;
    className?: string;
}
/**
 * One picture in a box of its own, as an attachment or a chosen image is shown in a form: it can be opened and taken
 * away. For pictures inside written content use `ContentImage`.
 */
declare function ImagePreview({ src, alt, maxHeight, checkered, onRemove, removeLabel, onOpen, openLabel, loadingLabel, failedLabel, className }: ImagePreviewProps): React$1.JSX.Element;

type MediaStatus = "pending" | "processing" | "completed" | "failed";
interface MediaResult {
    /** Stable id (used as React key and passed back to callbacks). */
    id: string;
    /** Source URL of the finished media (may be a signed URL that can expire). With `loadSrc` it may be "". */
    url: string;
    /**
     * How to render the media. Defaults to `"image"`. `"text"` is a written result (a transcript, a reading): a row
     * across the gallery with `prompt` as its title, the first lines of `text`, and copy. Its `url` is "".
     */
    kind?: "image" | "video" | "audio" | "text";
    /** The written result of a `"text"` item: its first lines are shown, all of it is copied. */
    text?: string;
    /** Prompt / caption shown under the media (clamped to 2 lines). */
    prompt?: ReactNode;
    /** Model id — the last path segment is shown in the meta row. */
    model?: string;
    /** Extra meta node appended to the caption row (e.g. size, duration, seed). */
    meta?: ReactNode;
    /** Generation lifecycle. Absent is treated as `"completed"`. */
    status?: MediaStatus;
    /** 0–100 progress while `pending`/`processing`. */
    progress?: number;
    /** Failure message shown in the error state. */
    error?: string;
    /** Whether the host has it as a favourite (with `onToggleFavorite`). */
    favorite?: boolean;
    /** When it was made, for `groupByDate`. */
    date?: Date | string | number;
}
/** Copy overrides so hosts can localize the built-in status/aria strings. */
interface MediaGalleryLabels {
    starting?: string;
    processing?: string;
    failed?: string;
    expired?: string;
    /** The words on a tile too narrow for `failed` / `expired`. */
    failedShort?: string;
    expiredShort?: string;
    download?: string;
    delete?: string;
    gridView?: string;
    listView?: string;
    /** Name of the button over a completed image. */
    preview?: string;
    retry?: string;
    favorite?: string;
    unfavorite?: string;
    /** The copy button of a text item. */
    copy?: string;
    copied?: string;
    copyFailed?: string;
    /** Name of a picture's checkbox. */
    select?: string;
    selected?: (count: number) => string;
    clearSelection?: string;
    /** Headings of `groupByDate`; `date` writes every other day (default "Jan 5, 2026"). */
    today?: string;
    yesterday?: string;
    undated?: string;
    date?: (date: Date) => string;
}
interface MediaGalleryProps {
    /** The results to display, newest-first is conventional. */
    items: MediaResult[];
    /** Controlled view mode. Omit for uncontrolled (defaults to grid). */
    viewMode?: "grid" | "list";
    /** Called when the built-in grid/list toggle is used (renders the toggle). */
    onViewModeChange?: (mode: "grid" | "list") => void;
    /** Show a download control per completed item. */
    onDownload?: (item: MediaResult) => void;
    /** Show a delete control per item. */
    onDelete?: (item: MediaResult) => void;
    /** Show a retry control on a failed or expired item. */
    onRetry?: (item: MediaResult) => void;
    /** Make completed items clickable (e.g. open a lightbox). A `"text"` item is clickable only with this. */
    onPreview?: (item: MediaResult) => void;
    /** The host's own buttons for a picture, beside download and delete. They stand on the dark in the grid: `<IconAction tone="onDark" size="md">`. */
    itemActions?: (item: MediaResult, view: "grid" | "list") => ReactNode;
    /** Show a favourite button per completed item; the host flips `item.favorite`. */
    onToggleFavorite?: (item: MediaResult) => void;
    /** The text item that is open now: it carries the short line at its left. */
    activeId?: string | null;
    /** Ids of the selected items (controlled). Giving this, `defaultSelectedIds` or `onSelectionChange` turns selecting on. */
    selectedIds?: readonly string[];
    defaultSelectedIds?: readonly string[];
    onSelectionChange?: (ids: string[]) => void;
    /** The host's buttons for the selection ("Delete", "Download"), in the header while something is selected. */
    selectionActions?: (ids: string[]) => ReactNode;
    /**
     * The address of an item, asked for only when its tile nears the view (and by the viewer for the pictures it
     * shows). Its room is held meanwhile. Pictures with a plain `url` are fetched by the browser as they near it.
     */
    loadSrc?: (item: MediaResult) => string | Promise<string>;
    /** `false` takes the grid and list switch away. @defaultValue true */
    viewToggle?: boolean;
    /** Headings by the day of `item.date`, in the order the items come. */
    groupByDate?: boolean;
    /** Optional heading rendered above the gallery. */
    title?: ReactNode;
    /** Rendered in place of the grid when `items` is empty. */
    empty?: ReactNode;
    /** Localized copy for status/aria strings. */
    labels?: MediaGalleryLabels;
    className?: string;
}
/**
 * A unified grid/list of generated media results (image · video · audio) with
 * status, progress, expiry handling, and download/delete/preview controls.
 * Shared across generation pages so every modality renders results identically.
 */
declare function MediaGallery({ items, viewMode, onViewModeChange, onDownload, onDelete, onRetry, onPreview, itemActions, onToggleFavorite, activeId, selectedIds, defaultSelectedIds, onSelectionChange, selectionActions, groupByDate, loadSrc, viewToggle, title, empty, labels, className, }: MediaGalleryProps): React$1.JSX.Element;

type BannerTone = "info" | "warning" | "critical" | "success" | "neutral";
interface BannerProps {
    /** Tone — the colour of the glyph; `critical` also tints the ground. */
    tone?: BannerTone;
    /** Leading icon; defaults to a tone-appropriate glyph (pass `null` to omit). */
    icon?: ReactNode;
    /** The banner headline. */
    title: ReactNode;
    /** Secondary text after the title; under it on a phone. */
    description?: ReactNode;
    /** Small right-aligned meta (e.g. a relative timestamp). */
    meta?: ReactNode;
    /** Trailing actions — links or buttons. */
    actions?: ReactNode;
    /** Show a dismiss (✕) button. */
    dismissible?: boolean;
    onDismiss?: () => void;
    /** Name of the dismiss button. @defaultValue "Dismiss" */
    dismissLabel?: string;
    /** The word for the tone, heard by screen readers before the title. Left out, see `Alert`. */
    kindLabel?: string;
    /** ARIA live role, for a notice that appears while the user is working (e.g. `status`). */
    role?: "status" | "alert";
    /** The raw error, under the message behind "Details"; see `Alert`. */
    details?: string | ReactNode;
    /** Words of the details and their copy button. */
    detailsLabels?: ErrorDetailsLabels;
    className?: string;
}
declare function Banner({ tone, title, description, dismissible, onDismiss, role, ...rest }: BannerProps): React$1.JSX.Element;

/** An icon trigger (the bell) carrying an unread-count badge. */
interface NotificationBellProps {
    /** Unread count; the badge is hidden when 0 / undefined. */
    count?: number;
    /** Cap the displayed number — above it shows `{max}+`. */
    max?: number;
    /** Accessible label for the trigger. @defaultValue "Notifications" */
    label?: string;
    /** Override the bell glyph. */
    icon?: ReactNode;
    onClick?: () => void;
    className?: string;
}
declare function NotificationBell({ count, max, label, icon, onClick, className }: NotificationBellProps): React$1.JSX.Element;
/** A single notification row: type glyph · title + body · time, optionally a
 *  link (adapter Link) and a dismiss button (on hover or focus; always there on touch). */
interface NotificationItemProps {
    /** Type glyph — the host renders it (e.g. an icon for the notification type). */
    icon?: ReactNode;
    /** Tint classes for the icon square (bg + text color). */
    iconClassName?: string;
    title: ReactNode;
    body?: ReactNode;
    /** Host-formatted relative time (e.g. "2h"). */
    time?: ReactNode;
    /** An unread row has an ink dot by its time and a darker title; read rows are muted. */
    unread?: boolean;
    /** What the dot says to a screen reader. @defaultValue "Unread" */
    unreadLabel?: string;
    /** Optional target — when set the row is an adapter `<Link>`. */
    href?: string;
    /** Fires on row activation (also use to close the panel). */
    onSelect?: () => void;
    /** Show a dismiss (trash) button. */
    dismissible?: boolean;
    onDismiss?: () => void;
    /** @defaultValue "Dismiss" */
    dismissLabel?: string;
    className?: string;
}
declare function NotificationItem({ icon, iconClassName, title, body, time, unread, unreadLabel, href, onSelect, dismissible, onDismiss, dismissLabel, className, }: NotificationItemProps): React$1.JSX.Element;
/** The dropdown panel chrome: header (title + unread count), a scrollable list
 *  with loading / empty states, and a footer slot (e.g. a "view all" link).
 *  Render `<NotificationItem>`s as children. */
interface NotificationPanelProps {
    title: ReactNode;
    /** Unread count shown in the header; hidden when 0. */
    unreadCount?: number;
    loading?: boolean;
    /** When true (and not loading) the empty state replaces the children. */
    empty?: boolean;
    /** @deprecated Use labels.unread. Retained for 0.2.17 compatibility. */
    unreadLabel?: ReactNode;
    /** @deprecated Use labels.loading. Retained for 0.2.17 compatibility. */
    loadingLabel?: ReactNode;
    /** @deprecated Use labels.empty. Retained for 0.2.17 compatibility. */
    emptyLabel?: ReactNode;
    /** Every string the panel renders besides `title`. See CONTRIBUTING.md. */
    labels?: {
        /** Word rendered after the unread count (e.g. "unread"). */
        unread?: ReactNode;
        /** Shown in place of the list while `loading`. */
        loading?: ReactNode;
        /** Shown in place of the list while `empty`. */
        empty?: ReactNode;
    };
    /** Footer slot — typically a centered "view all" adapter Link. */
    footer?: ReactNode;
    /** The notification rows. */
    children?: ReactNode;
    className?: string;
}
declare function NotificationPanel({ title, unreadCount, loading, empty, labels, unreadLabel, loadingLabel, emptyLabel, footer, children, className, }: NotificationPanelProps): React$1.JSX.Element;

interface SettingRowProps {
    title: ReactNode;
    description?: ReactNode;
    /** The trailing control (e.g. a `<Switch>`). */
    control?: ReactNode;
    /**
     * Whether the control drops under the text where the row itself is narrow (under 30rem, whatever the screen
     * measures). Left out, the control decides: a switch, checkbox or button stays at the right at every width, and
     * only a wide one (an input, a select, a slider, a segmented choice) goes under, so it never squeezes the label.
     * Pass `true` or `false` to decide yourself.
     */
    stack?: boolean;
    /**
     * Draw the hairline under the row (the last row never has one). Pass `false` where the host
     * keeps cards free of rules and separates rows by spacing alone. @defaultValue true
     */
    divider?: boolean;
    className?: string;
}
declare function SettingRow({ title, description, control, stack, divider, className }: SettingRowProps): React$1.JSX.Element;
interface SettingsGroupProps {
    /** Small heading above the card. */
    title?: ReactNode;
    /** Footnote under the card (what these settings do, a caveat…). */
    footer?: ReactNode;
    /** Shown on the right of the heading (a reset link, a count…). */
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}
declare function SettingsGroup({ title, footer, action, children, className }: SettingsGroupProps): React$1.JSX.Element;

interface SettingsNavItem {
    key: string;
    label: ReactNode;
    icon?: ElementType;
}
interface SettingsNavGroup {
    key: string;
    label?: ReactNode;
    items: SettingsNavItem[];
}
interface SettingsShellProps {
    /** Dialog/page heading. Pass the host's accessible title primitive here. */
    header: ReactNode;
    groups: SettingsNavGroup[];
    value: string;
    onValueChange: (key: string) => void;
    children: ReactNode;
    navigationLabel?: string;
    /**
     * Draws a close button. In a `Dialog`, hide the dialog's own so there is one.
     */
    onClose?: () => void;
    /**
     * `"heading"`: beside the heading of the navigation. `"corner"`: in the top right corner of the whole, over the
     * content, where a window has it. On a phone both are the corner.
     * @defaultValue "heading"
     */
    closePosition?: "heading" | "corner";
    /**
     * From which window width the navigation stands beside the content; below it, it is the picker of a phone. Raise it
     * in an app with a sidebar of its own, which leaves the page less room than the window has.
     * @defaultValue "sm"
     */
    sidebarFrom?: "sm" | "md" | "lg" | "xl";
    /** Name of the close button. @defaultValue "Close" */
    closeLabel?: string;
    /** Stands under the navigation (version, sign out); at the foot of the screen on a phone. */
    footer?: ReactNode;
    className?: string;
    sidebarClassName?: string;
    contentClassName?: string;
}
/**
 * Canonical settings layout: grouped desktop navigation, compact mobile
 * navigation and one scroll-safe content lane. The host owns the active panel
 * and dialog lifecycle; YunUI owns all navigation spacing and active states.
 */
declare function SettingsShell({ header, groups, value, onValueChange, children, navigationLabel, onClose, closePosition, closeLabel, sidebarFrom, footer, className, sidebarClassName, contentClassName, }: SettingsShellProps): React$1.JSX.Element;

interface LinkRowProps {
    icon?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    /** Destination. */
    href: string;
    /** Open in a new tab via a plain anchor (default false → adapter Link). */
    external?: boolean;
    className?: string;
}
declare function LinkRow({ icon, title, description, href, external, className }: LinkRowProps): React$1.JSX.Element;

/** For a row component: `true` means no border, corner or background of its own. */
declare const useInRowList: () => boolean;
interface RowListProps {
    /** Rows: `LinkRow`, `ConnectedAccountRow`, or anything that reads `useInRowList`. */
    children?: ReactNode;
    /** Names the group for assistive tech. */
    "aria-label"?: string;
    className?: string;
}
/** Several rows on one surface. No lines: each row is a fill of its own, 4px in from the card. */
declare function RowList({ children, className, "aria-label": label }: RowListProps): React$1.JSX.Element;

interface ConnectedAccountRowProps {
    /** Provider glyph or brand mark, standing bare when there's no avatar image. */
    icon?: ReactNode;
    /** Small provider badge overlaid bottom-right. Left out when it would only repeat `icon`. */
    badge?: ReactNode;
    /** Avatar image URL; falls back to `icon`. */
    avatarUrl?: string;
    name: ReactNode;
    /** A faint "· extra" after the name. */
    subname?: ReactNode;
    /** Detail line — e.g. @username or an email. */
    detail?: ReactNode;
    /** Host-formatted connected time, on the third line. */
    time?: ReactNode;
    onUnlink?: () => void;
    unlinking?: boolean;
    /** Name of the button. Also its words when `unlinkText` is left out. @defaultValue "Disconnect" */
    unlinkLabel?: string;
    /** The words on the button, when `unlinkLabel` says more ("Disconnect GitHub"). */
    unlinkText?: string;
    /** Where the host puts its own control: a "Connect" button, a switch. Beside the disconnect button when both are given. */
    action?: ReactNode;
    className?: string;
}
declare function ConnectedAccountRow({ icon, badge, avatarUrl, name, subname, detail, time, onUnlink, unlinking, unlinkLabel, unlinkText, action, className, }: ConnectedAccountRowProps): React$1.JSX.Element;

interface AvatarUploaderProps {
    /** Current avatar image URL; when absent, `fallback` is shown. */
    src?: string;
    /** Fallback content (e.g. the user's initials). */
    fallback?: ReactNode;
    /** Diameter in px. */
    size?: number;
    /** True while an upload is in flight — shows a spinner. */
    uploading?: boolean;
    /** Called with the picked file. */
    onSelectFile?: (file: File) => void;
    /** Accessible label for the control. @defaultValue "Change avatar" */
    label?: string;
    className?: string;
}
declare function AvatarUploader({ src, fallback, size, uploading, onSelectFile, label, className, }: AvatarUploaderProps): React$1.JSX.Element;

interface EyebrowProps extends HTMLAttributes<HTMLDivElement> {
    /** Small leading glyph, e.g. a lucide icon at `w-4 h-4`. */
    icon?: ReactNode;
    /** The label text. */
    children: ReactNode;
}
/**
 * The pill badge that sits above a marketing section title — a tinted, hairline
 * capsule holding an icon and a short label ("Why YunUI", "功能特性").
 *
 * Pulled out on its own because it appears far away from any heading too:
 * above a hero title, inside a CTA band, as a "trusted by" chip.
 */
declare function Eyebrow({ icon, children, className, ...props }: EyebrowProps): React$1.JSX.Element;
interface SectionHeadingProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    /** Eyebrow label above the title. Omit for a bare heading. */
    badge?: ReactNode;
    /** Glyph inside the eyebrow pill. */
    icon?: ReactNode;
    /** The section title. */
    title: ReactNode;
    /** Supporting line under the title. */
    subtitle?: ReactNode;
    /** Horizontal alignment. @defaultValue "center" */
    align?: "center" | "left";
    /**
     * Play the entrance animation, staggering badge → title → subtitle.
     * Turn it off for headings that are already visible on load.
     * @defaultValue true
     */
    animate?: boolean;
}
/**
 * The centered pill-badge → title → subcopy rhythm that sits above every
 * marketing band (landing page, Fellows, docs index).
 *
 * This exact block was hand-rolled in Yunxin's landing, Yunxin's Fellows page
 * AND YunUI's own showcase site — three copies of the same eight lines, each
 * re-deriving the stagger delays. It lives here now so every surface inherits
 * the same rhythm instead of drifting apart.
 */
declare function SectionHeading({ badge, icon, title, subtitle, align, animate, className, ...props }: SectionHeadingProps): React$1.JSX.Element;

interface FeatureCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    /** Glyph above the title. */
    icon?: ReactNode;
    /** Feature name. */
    title: ReactNode;
    /** Supporting copy. */
    description?: ReactNode;
    /**
     * Stagger the entrance animation by this many milliseconds — pass
     * `index * 100` when mapping a grid. Omit to render without animation.
     */
    delay?: number;
    /** Extra content below the description (a link, a chip row). */
    children?: ReactNode;
}
/**
 * The marketing feature tile: a bare icon, a title and a line of copy, with a faint light on the top edge; the border darkens on hover.
 * For uniform feature grids. {@link BentoCard} is the sibling for asymmetric bento layouts.
 */
declare function FeatureCard({ icon, title, description, delay, children, className, style, ...props }: FeatureCardProps): React$1.JSX.Element;

interface MembershipCardStat {
    /** The number, rendered in tabular figures so a row of them lines up. */
    value: ReactNode;
    /** Short caption under the number. */
    label: ReactNode;
}
interface MembershipCardProps extends HTMLAttributes<HTMLDivElement> {
    /** Programme name, top-left — e.g. "Yunxin Fellows". */
    brand?: ReactNode;
    /** Tier, top right. */
    badge?: {
        label: ReactNode;
        icon?: ReactNode;
    };
    /**
     * A large glyph bled off the bottom-right corner at 6% opacity. Pass a
     * lucide icon sized `w-48 h-48`; the component positions it.
     */
    watermark?: ReactNode;
    /** Small caption above the status line. */
    label?: ReactNode;
    /** The membership's headline state — "Active", "Renews in 12 days". */
    status?: ReactNode;
    /** Up to three figures along the bottom. */
    stats?: MembershipCardStat[];
    /** A chip drawn beside the status. @defaultValue false */
    chip?: boolean;
}
/**
 * A membership card as an object: a graphite face under one light, a brighter top edge, a faint watermark off
 * the corner and a row of figures.
 *
 * It is the same card in every theme, as a card in the hand is: dark enough to stand on a white page, and
 * edged enough to stand on a black one.
 *
 * `aspect-[1.586/1]` is the real credit-card ratio; `min-h` wins over it where the figures need room.
 */
declare function MembershipCard({ brand, badge, watermark, label, status, stats, chip, className, ...props }: MembershipCardProps): React$1.JSX.Element;

interface CTASectionProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    /** Headline. */
    title: ReactNode;
    /** Supporting line under the headline. */
    body?: ReactNode;
    /** The call to action — a Button, or a pair of them. */
    actions?: ReactNode;
    /** Small label above the headline (an {@link Eyebrow}, a badge). */
    eyebrow?: ReactNode;
    /** Play the staggered entrance animation. @defaultValue true */
    animate?: boolean;
}
/**
 * The closing call-to-action band: a large rounded panel with a soft radial
 * wash blooming from its top edge, a headline, a line of copy and the action.
 *
 * Extracted from Yunxin, where the same panel closes both the landing page and
 * the Fellows page. The wash is an inline `radial-gradient` on `--accent-subtle`
 * rather than a utility class because it needs a precise ellipse origin.
 */
declare function CTASection({ title, body, actions, eyebrow, animate, className, ...props }: CTASectionProps): React$1.JSX.Element;

interface PullQuoteProps extends HTMLAttributes<HTMLElement> {
    /** The quoted line — a manifesto, an ethos, a testimonial. */
    children: ReactNode;
    /** Attribution shown under the quote. */
    cite?: ReactNode;
    /** Show the leading quote glyph. @defaultValue true */
    showIcon?: boolean;
}
/**
 * A centered manifesto/pull-quote: a soft quote glyph over one large line of
 * display text that fades from `--foreground` into the muted tone.
 *
 * Extracted verbatim from Yunxin's Fellows manifesto block. The gradient text
 * is the whole point — a flat colour at this size reads as a heading, not a
 * statement — so it stays a `bg-clip-text` fade rather than a solid fill.
 */
declare function PullQuote({ children, cite, showIcon, className, ...props }: PullQuoteProps): React$1.JSX.Element;

interface MarketingHeroProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
    /** Pill badge above the title — pass an {@link Eyebrow} or any node. */
    badge?: ReactNode;
    /** Headline. Wrap the part that should fade with {@link HeroAccent}. */
    title: ReactNode;
    /** Supporting paragraph. */
    subtitle?: ReactNode;
    /** Primary/secondary buttons. */
    actions?: ReactNode;
    /** Short reassurance chips under the actions ("Free to apply", "6 weeks"). */
    facts?: ReactNode[];
    /** Anchor the scroll-down chevron links to. Omit to hide the chevron. */
    scrollToId?: string;
    /** Accessible label for the scroll-down chevron. @defaultValue "Scroll down" */
    scrollLabel?: string;
    /** Fill the viewport (`min-h-dvh`). @defaultValue true */
    fullHeight?: boolean;
}
/**
 * The full-bleed landing hero: a soft radial wash, a pill badge, a large
 * two-tone headline, subcopy, the actions, a row of reassurance chips, and a
 * scroll-down chevron.
 *
 * Extracted from Yunxin, where the landing page and the Fellows page each
 * hand-rolled the identical block. Everything is a slot — YunUI owns the
 * geometry, the wash and the entrance stagger; the host owns every word.
 */
declare function MarketingHero({ badge, title, subtitle, actions, facts, scrollToId, scrollLabel, fullHeight, className, ...props }: MarketingHeroProps): React$1.JSX.Element;
/**
 * The faded tail of a hero headline — wrap the second half of the title so it
 * washes from the foreground colour into the muted tone.
 */
declare function HeroAccent({ children }: {
    children: ReactNode;
}): React$1.JSX.Element;

interface ProseArticleProps extends HTMLAttributes<HTMLElement> {
    children: ReactNode;
    /**
     * Drop Tailwind Typography's `prose` classes on the inner wrapper.
     * Turn it off when the content already ships its own styles (e.g. YunUI's
     * `MarkdownRenderer`, which would then be styled twice).
     * @defaultValue true
     */
    prose?: boolean;
}
/**
 * The reading column for long-form pages — About, a blog post, a changelog.
 * A 3xl measure, centered, with the page's vertical rhythm.
 *
 * Extracted from Yunxin, where About and the blog post page each hand-rolled
 * the identical wrapper. `prose` is a prop because the two callers differ: MDX
 * bodies want Typography, `MarkdownRenderer` output does not (see the
 * double-styling note in the content docs).
 */
declare function ProseArticle({ children, prose, className, ...props }: ProseArticleProps): React$1.JSX.Element;
interface BackLinkProps {
    /** Destination. */
    href: string;
    /** Link text — localize it yourself. */
    children: ReactNode;
    className?: string;
}
/**
 * The muted "‹ back to …" link above a detail page. Routes through the
 * {@link useYunUI} adapter, so it uses the host framework's Link.
 */
declare function BackLink({ href, children, className }: BackLinkProps): React$1.JSX.Element;

interface AuthShellProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    /**
     * Brand row above the card — the logo + wordmark. Rendered inside a
     * centered flex row; pass the image and the name as siblings.
     */
    brand?: ReactNode;
    /** When set, the brand row becomes a link to this destination (usually "/"). */
    homeHref?: string;
    /** Card heading. */
    title?: ReactNode;
    /** Optional line under the heading. */
    subtitle?: ReactNode;
    /**
     * A block above the form for a failed submit — rendered in the soft-error
     * box these screens all use. Falsy values render nothing.
     */
    error?: ReactNode;
    /** Optional medallion / spinner above the heading, centered. */
    icon?: ReactNode;
    /** The form (or whatever the screen is for). */
    children: ReactNode;
    /** Content under the card — "Don't have an account?", legal links. */
    footer?: ReactNode;
    /** Centers everything in the card — for confirmation and status screens. */
    centered?: boolean;
    /**
     * Width of the column. `sm` suits a sign-in form; `md` suits the wider
     * error / not-found screens. @defaultValue "sm"
     */
    width?: "sm" | "md";
    /** Extra classes on the card box itself (the wrapper takes `className`). */
    cardClassName?: string;
}
/**
 * The centered single-column screen every auth flow uses: sign in, sign up,
 * forgot/reset password, verify email, resend verification, OAuth callback.
 *
 * Yunxin hand-rolls this shell **nine times** — each copy re-deriving the
 * viewport centring, the column width, the brand row spacing and the card
 * chrome. This is an extraction of that markup.
 *
 * The panel takes the house card corner (`rounded-2xl`) but NOT the `.card`
 * class, which adds a hover transition and a shadow that a form has no use for.
 * Only the parts that are identical in every copy live here; whatever varies
 * (medallions, spinners, per-screen copy) stays in `children`.
 */
declare function AuthShell({ brand, homeHref, title, subtitle, error, icon, children, footer, centered, width, className, cardClassName, ...props }: AuthShellProps): React$1.JSX.Element;

interface OAuthProvider {
    id: string;
    /** Provider name, used for the button's accessible name and tooltip. */
    name: string;
    /** Brand mark, drawn at 16px. */
    icon: ReactNode;
    /** Shown but not clickable (e.g. not configured on this deployment). */
    disabled?: boolean;
}
interface OAuthButtonsProps {
    providers: readonly OAuthProvider[];
    onSelect: (id: string) => void;
    /** The provider currently redirecting; every button is disabled meanwhile. */
    loadingId?: string | null;
    /** The words above the buttons. Omit (or pass null) to drop them. */
    dividerLabel?: ReactNode;
    /** Accessible name / tooltip per provider. @defaultValue name => name */
    buttonLabel?: (name: string) => string;
    className?: string;
}
declare function OAuthButtons({ providers, onSelect, loadingId, dividerLabel, buttonLabel, className }: OAuthButtonsProps): React$1.JSX.Element | null;
/** Brand marks for the common providers (Google in colour, others in their brand colour). */
declare const OAUTH_ICONS: {
    readonly google: React$1.JSX.Element;
    readonly github: React$1.JSX.Element;
    readonly discord: React$1.JSX.Element;
};

interface BrandIcon {
    /** Display name of the service. */
    name: string;
    /** The mark, ~20px, in the brand colour (Apple follows currentColor). */
    mark: ReactNode;
}
declare const BRAND_ICONS: {
    spotify: {
        name: string;
        mark: React$1.JSX.Element;
    };
    appleMusic: {
        name: string;
        mark: React$1.JSX.Element;
    };
    youtube: {
        name: string;
        mark: React$1.JSX.Element;
    };
    youtubeMusic: {
        name: string;
        mark: React$1.JSX.Element;
    };
    soundcloud: {
        name: string;
        mark: React$1.JSX.Element;
    };
    bandcamp: {
        name: string;
        mark: React$1.JSX.Element;
    };
    netease: {
        name: string;
        mark: React$1.JSX.Element;
    };
    icloud: {
        name: string;
        mark: React$1.JSX.Element;
    };
    apple: {
        name: string;
        mark: React$1.JSX.Element;
    };
    googleCalendar: {
        name: string;
        mark: React$1.JSX.Element;
    };
    google: {
        name: string;
        mark: React$1.JSX.Element;
    };
    github: {
        name: string;
        mark: React$1.JSX.Element;
    };
    discord: {
        name: string;
        mark: React$1.JSX.Element;
    };
};
type BrandId = keyof typeof BRAND_ICONS;

/** A service's mark in an IconTile (`<BrandTile brand="spotify" />`). */
declare function BrandTile({ brand, size, className, labelled }: {
    brand: BrandId;
    size?: number;
    className?: string;
    labelled?: boolean;
}): React$1.JSX.Element;

interface TableStateProps extends HTMLAttributes<HTMLDivElement> {
    /** The message — "No results", "Nothing to review". */
    children: ReactNode;
    /** Show a spinner before the message. @defaultValue false */
    loading?: boolean;
    /** Vertical padding. `card` also draws the card surface. @defaultValue "plain" */
    surface?: "plain" | "card";
}
/**
 * The single muted line an empty or loading table/panel shows in place of rows.
 */
declare function TableState({ children, loading, surface, className, ...props }: TableStateProps): React$1.JSX.Element;
interface StatGridProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    /** Columns at the widest breakpoint. @defaultValue 4 */
    columns?: 2 | 3 | 4;
}
/**
 * The responsive tile row that carries {@link StatCard}s at the top of a
 * dashboard page — two up on phones, `columns` up from `sm`/`lg`.
 *
 * Extracted because Yunxin hand-rolls the same grid on ~12 admin pages, and the
 * copies had already drifted between `sm:grid-cols-4` and `lg:grid-cols-4`.
 */
declare function StatGrid({ children, columns, className, ...props }: StatGridProps): React$1.JSX.Element;
interface DashboardPageProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    /** Max content width. @defaultValue "7xl" */
    width?: "5xl" | "6xl" | "7xl";
}
/**
 * The content column for a dashboard/admin page: a capped, centered width with
 * the house vertical rhythm between sections.
 *
 * Distinct from {@link PageLayout}, which is the marketing shell (navbar +
 * footer). Yunxin repeats `space-y-6 max-w-7xl mx-auto` on 11 admin pages.
 */
declare function DashboardPage({ children, width, className, ...props }: DashboardPageProps): React$1.JSX.Element;
interface SectionRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    /** Section title. */
    title: ReactNode;
    /** Trailing control — a button, a filter, a link. */
    action?: ReactNode;
}
/**
 * A section title with a trailing action on the same baseline — the header that
 * sits above a table or a card list inside a page (not the page header itself;
 * that is {@link PageHeader}). Repeated 13 times across Yunxin's dashboard.
 */
declare function SectionRow({ title, action, className, ...props }: SectionRowProps): React$1.JSX.Element;

interface SectionNavItem {
    /** Element id to scroll to; also the observed target. */
    id: string;
    label: string;
    /** Shown right-aligned — how many things are in the section. */
    count?: number;
    /** How deep the section sits under the one above: indented one step a level. @defaultValue 0 */
    level?: number;
}
interface SectionNavProps {
    items: SectionNavItem[];
    /** Offset in px for a fixed header, used when scrolling and when spying. */
    offset?: number;
    /** Accessible name for the nav landmark — localize it. @defaultValue "Sections" */
    label?: string;
    /**
     * The address of each link, for a host whose router lives in the hash. A plain press then scrolls to the section
     * itself and leaves the address alone; a press with a modifier still opens this address elsewhere.
     * @defaultValue `#id`
     */
    hrefFor?: (id: string) => string;
    /** A plain press on an item. `event.preventDefault()` takes the jump over: nothing else is done. */
    onNavigate?: (id: string, event: MouseEvent<HTMLAnchorElement>) => void;
    className?: string;
}
/**
 * In-page section navigator with scroll spy.
 *
 * Written because a digest can run to forty entries across nine sections, and
 * without this the only way to reach 產業動態 is to scroll past everything
 * before it. Distinct from `Sidebar`, which is site navigation (brand, logo, routes):
 * this covers "navigate within one long page". Upstreamed from YunNEWS, where
 * it was written to library standards from the start.
 *
 * IntersectionObserver rather than a scroll handler: a scroll listener fires on
 * every frame and has to measure each section's box, which is the same work the
 * browser has already done.
 */
declare function SectionNav({ items, offset, label, hrefFor, onNavigate, className }: SectionNavProps): React$1.JSX.Element | null;

interface ArchiveCalendarProps {
    /** Dates that have an issue, as YYYY-MM-DD. Order does not matter. */
    dates: string[];
    /** Where a date links to. */
    href: (date: string) => string;
    /**
     * Most months to draw. A ceiling, not a count: the range comes from the data,
     * so an archive three weeks old draws one month rather than six, five of them
     * empty.
     */
    maxMonths?: number;
    /** Weekday initials, Sunday first. @defaultValue the locale's initials */
    weekdays?: readonly string[];
    /** Format a month heading. @defaultValue the month and year as the locale writes them */
    formatMonth?: (year: number, month: number) => string;
    /** Label the per-month count, e.g. `(n) => `${n} issues``. Omit to hide it. */
    formatCount?: (count: number) => string;
    /** Accessible label for a filled day. @defaultValue the ISO date */
    formatDayLabel?: (date: string) => string;
    /** First column, 0 is Sunday. @defaultValue the locale's, or 1 (Monday) where Intl does not say */
    weekStartsOn?: WeekStart;
    /** The day that wears the ring, as YYYY-MM-DD; `null` for none. @defaultValue the reader's today */
    today?: string | null;
    /** For the month headings, weekday initials and first column. @defaultValue the page's `lang` */
    locale?: string;
    className?: string;
}
declare function ArchiveCalendar({ dates, href, maxMonths, weekdays: weekdaysProp, formatMonth: formatMonthProp, weekStartsOn: weekStartsOnProp, locale: localeProp, formatCount, formatDayLabel, today: todayProp, className, }: ArchiveCalendarProps): React$1.JSX.Element | null;

type StatusPillTone = "neutral" | "success" | "warning" | "danger" | "info";
interface StatusPillProps extends HTMLAttributes<HTMLElement> {
    /** The pill's word ("Engine", "TTFT"). Keep it to one or two words. */
    label: ReactNode;
    /** Optional measured value, set in the monospaced face with tabular digits. */
    value?: ReactNode;
    tone?: StatusPillTone;
    /** The value takes the tone's colour too, for a reading that must be seen (an overload). @defaultValue false */
    toneValue?: boolean;
    /** "floating": on its own ground with an edge, for a pill that lies over content. @defaultValue "plain" */
    surface?: "plain" | "floating";
    /** Reserve this many `ch` for the value, left-aligned, so a changing reading never resizes the pill. */
    valueMinCh?: number;
    /** Leading status dot in the tone colour. Default: shown, except on a `neutral` reading in a row. */
    dot?: boolean;
    /** Leading glyph that replaces the dot (a dot and an icon together read as a badge). */
    icon?: ReactNode;
    /** The sentence behind the two words: shown as a tooltip and read by assistive tech. */
    help?: ReactNode;
    /**
     * Flat reading: no capsule fill, the value in the body face with tabular digits
     * (mono stays for ids and code). A dot plus plain muted text, for a bottom status band.
     */
    flat?: boolean;
    /**
     * Render the single child element as the pill's root instead of an `<li>`, so the pill can be
     * a button. The child gets the pill classes, data attributes and props; the pill's content
     * (dot, label, value) replaces the child's children.
     */
    asChild?: boolean;
    className?: string;
}
declare function StatusPill({ label, value, valueMinCh, toneValue, surface, tone, dot, icon, help, flat: flatProp, asChild, className, children, ...rest }: StatusPillProps): React$1.JSX.Element;
interface StatusPillBarProps {
    /** Accessible name of the band ("Last request"). */
    ariaLabel?: string;
    /** Announce changes politely (role="status"). Leave off for fast-changing readings. */
    live?: boolean;
    children?: ReactNode;
    className?: string;
}
/**
 * The wrapping bottom band. Renders nothing at all when it has no children, so a
 * band with nothing to say leaves no gap. Gaps are 8px, 4px above and 12px below
 * (YunAudio's statusBandTopPadding / BottomPadding) unless `className` overrides.
 */
declare function StatusPillBar({ ariaLabel, live, children, className }: StatusPillBarProps): React$1.JSX.Element | null;

interface StatusIslandProps {
    open: boolean;
    /** Esc, an outside press, a swipe down, or a nav row asked to close. */
    onClose: () => void;
    /** The trigger the card grows from. Focus returns to it on close; a press on it is not "outside". */
    anchorRef: RefObject<HTMLElement | null>;
    /** Accessible name of the card. */
    label: string;
    /** Card width on wider screens, in px. Default 360. */
    width?: number;
    /**
     * How the card comes and goes. `morph` grows it out of the trigger's own rounded rectangle, upwards or downwards
     * by where there is room, and carries it over when `anchorRef` moves to another trigger while open. With less
     * motion asked for, it only fades.
     * @defaultValue "scale"
     */
    motion?: "scale" | "morph";
    /** Holds the triggers the card moves between: a press inside it is not "outside". */
    anchorGroupRef?: RefObject<HTMLElement | null>;
    children?: ReactNode;
    className?: string;
}
declare function StatusIsland({ open, onClose, anchorRef, label, width, motion, anchorGroupRef, children, className }: StatusIslandProps): React$1.ReactPortal | null;
interface StatusIslandHeaderProps {
    /** Leading status dot (already toned by the host). */
    indicator?: ReactNode;
    title: ReactNode;
    /** Plain-text tag beside the title ("VLM"). */
    tag?: ReactNode;
    /** Second line: version · uptime. */
    subtitle?: ReactNode;
    /** One action at the right edge. */
    action?: ReactNode;
    className?: string;
}
/** The island's top row: state dot, name, tag, one line of detail and at most one action. */
declare function StatusIslandHeader({ indicator, title, tag, subtitle, action, className }: StatusIslandHeaderProps): React$1.JSX.Element;
interface StatusIslandCardProps {
    /** Small section title above the content. */
    title?: ReactNode;
    /** Right-aligned note on the title line (source and age). */
    note?: ReactNode;
    children?: ReactNode;
    className?: string;
    "data-testid"?: string;
}
/** A section of the island, told apart by its title and the space above it: the unit of its layout. */
declare function StatusIslandCard({ title, note, children, className, ...rest }: StatusIslandCardProps): React$1.JSX.Element;
interface StatusIslandMetricProps {
    label: ReactNode;
    /** The reading; pass an em dash (with `title`) when unknown. */
    value: ReactNode;
    /** Unit right after the number, smaller and muted, on the same baseline. */
    unit?: ReactNode;
    /** Tooltip, e.g. the reason a reading is unknown. */
    title?: string;
    className?: string;
}
/** One label/value line inside a card, tabular digits so a changing reading never moves its neighbours. */
declare function StatusIslandMetric({ label, value, unit, title, className }: StatusIslandMetricProps): React$1.JSX.Element;
/** Several nav rows as one section. */
declare function StatusIslandNavGroup({ children, className }: {
    children?: ReactNode;
    className?: string;
}): React$1.JSX.Element;
interface StatusIslandNavRowProps {
    label: ReactNode;
    /** Muted detail beside the label ("2 running"). */
    detail?: ReactNode;
    href?: string;
    onClick?: () => void;
    className?: string;
}
/** A row with a chevron (YunAudio's "Devices >" row). A link when `href` is set. */
declare function StatusIslandNavRow({ label, detail, href, onClick, className }: StatusIslandNavRowProps): React$1.JSX.Element;

interface DisclosureCardProps {
    /** Header label. */
    title: ReactNode;
    /** One-line state of the section, shown (truncated) only while collapsed. */
    summary?: ReactNode;
    /** Initial state when uncontrolled. Default collapsed. */
    defaultOpen?: boolean;
    /** Controlled open state. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
    /** The section body, rendered while open. */
    children?: ReactNode;
}
/** Collapsible card with a header summary visible only when closed. The card surface, with the house disclosure row as
 *  its header. Put side by side (siblings, no gap), several join into one card of rows. */
declare function DisclosureCard({ title, summary, defaultOpen, open, onOpenChange, className, children, }: DisclosureCardProps): React$1.JSX.Element;

type DetailTone = "neutral" | "success" | "warning" | "error";
interface DetailRowProps {
    /** Caption on the left. Never shrinks and stays on one line. */
    label: ReactNode;
    /** Value on the right; one that does not fit beside the caption goes under it, left-aligned. */
    value: ReactNode;
    /** Colors the value; neutral uses the primary text color. Hue stays reserved for status. */
    tone?: DetailTone;
    /** Set the value in the monospaced face with tabular digits. Default true. */
    mono?: boolean;
    /** Maximum lines of the value before tail truncation. Default 3. */
    maxLines?: number;
    /** Tooltip with the full text. Defaults to the value when it is a string or number. */
    title?: string;
    /** The words of the button that opens a cut value. @defaultValue "Show all" / "Show less" */
    labels?: {
        showAll?: string;
        showLess?: string;
    } & CopyButtonLabels;
    /** The text behind a copy button after the value. */
    copyValue?: string;
    className?: string;
}
/** One caption/value line. Use inside `DetailList`. */
declare function DetailRow({ label, value, tone, mono, maxLines, title, labels, copyValue, className }: DetailRowProps): React$1.JSX.Element;
interface DetailListProps {
    children?: ReactNode;
    /** Accessible name of the list. */
    ariaLabel?: string;
    className?: string;
}
/** A definition list of `DetailRow`s, 8px apart. */
declare function DetailList({ children, ariaLabel, className }: DetailListProps): React$1.JSX.Element;
interface FigureProps {
    /** Caption above the value. */
    label: ReactNode;
    /** The reading. Mono, 14px, medium weight, tabular digits. */
    value: ReactNode;
    /** Unit after the value, 11px and tertiary (muted fails AA at this size), baseline-aligned. */
    unit?: ReactNode;
    /** A quiet line under the value. `""` or `null` keeps the line's height for a hint to come; left out, there is none. */
    hint?: ReactNode;
    className?: string;
}
/** A captioned number: caption above, value with a baseline-aligned unit below. */
declare function Figure({ label, value, unit, hint, className }: FigureProps): React$1.JSX.Element;

interface WorkspaceLayoutProps {
    /** The flexible master column. */
    list: ReactNode;
    /** The inspector column. */
    detail: ReactNode;
    /** Fixed inspector width in px from the `xl` breakpoint up. Default 360. */
    detailWidth?: number;
    /**
     * Below `xl` the inspector is hidden by default so the host can open it in a Sheet. Set
     * `stackDetail` to render it under the list instead.
     */
    stackDetail?: boolean;
    /** Scroll each column independently from `xl` up. The layout then needs a bounded height (`h-full`, `h-dvh`, ...). */
    scroll?: boolean;
    /** Accessible name of the inspector region. */
    detailLabel?: string;
    /** From `xl` up, a handle between the columns sets the inspector's width. `detailWidth` is then where it rests. */
    resizable?: boolean;
    /** The width kept by the host; without it the layout keeps its own. */
    width?: number;
    onWidthChange?: (width: number) => void;
    /** @defaultValue 240 and 640 */
    detailMin?: number;
    detailMax?: number;
    /** @defaultValue "Resize inspector" */
    resizeLabel?: string;
    className?: string;
}
/**
 * Master/detail layout: a flexible list and a fixed-width inspector column, `gap-4`, no rules between
 * them. Below `xl` only the list shows (or both stacked with `stackDetail`).
 */
declare function WorkspaceLayout({ list, detail, detailWidth, stackDetail, scroll, detailLabel, resizable, width, onWidthChange, detailMin, detailMax, resizeLabel, className, }: WorkspaceLayoutProps): React$1.JSX.Element;
interface GroupLabelProps {
    /** The small label above a card. */
    title: ReactNode;
    /** One-line caption beside the title. */
    description?: ReactNode;
    /** Slot on the right, usually a ghost button ("Refresh"). */
    action?: ReactNode;
    /** Element for the title. Default `h3`. */
    as?: ElementType;
    className?: string;
}
/** Section heading that sits above a card instead of inside it. Uses the existing `.text-label` style. */
declare function GroupLabel({ title, description, action, as: Title, className }: GroupLabelProps): React$1.JSX.Element;

/**
 * Collapses an exact repetition of the complete word sequence into one copy, only when the
 * repeated unit ends with `. ! ? 。 ！ ？`. Everything else is returned trimmed and unchanged.
 * Words are whitespace-separated, found with a KMP failure function like the Swift original.
 */
declare function collapseRepeatedMessage(fullText: string): string;
interface BoundedMessage {
    /** The text to display: repeated sentences collapsed. */
    text: string;
    /** The complete original text, for the tooltip. */
    title: string;
    /** Line clamp with tail truncation; spread onto the element that shows `text`. */
    style: CSSProperties;
}
/** Collapses repeats and clamps lines (default 3). Spread `style`, render `text`, set `title`. */
declare function boundedMessage(fullText: string, maximumLines?: number): BoundedMessage;
interface BoundedTextProps {
    /** The full message, as received. */
    text: string;
    /** Maximum visible lines. Default 3. */
    maxLines?: number;
    /** Element to render. Default `p`. */
    as?: ElementType;
    /** A press, Enter or Space on a cut text opens all of it in place, and closes it again. */
    expandable?: boolean;
    /** What a press does, as the tooltip and description of an expandable text. @defaultValue "Show all" / "Show less" */
    labels?: {
        expand?: string;
        collapse?: string;
    };
    className?: string;
    children?: ReactNode;
}
/** A message bounded to a few lines, repeated sentences collapsed, the full text in the tooltip. */
declare function BoundedText({ text, maxLines, as: Tag, expandable, labels, className }: BoundedTextProps): React$1.JSX.Element;

type HoverRowProps = (HTMLAttributes<HTMLDivElement> & {
    onClick?: undefined;
}) | (ButtonHTMLAttributes<HTMLButtonElement> & {
    onClick: NonNullable<ButtonHTMLAttributes<HTMLButtonElement>["onClick"]>;
});
/**
 * A list row with a hover fill. Pass `onClick` to render a real `button`; otherwise a plain `div`.
 *
 * @deprecated Use `ListItem`: a button by default, or `asChild` for a link or another element.
 */
declare function HoverRow(props: HoverRowProps): React$1.JSX.Element;

interface TraceTrack {
    id: string;
    /** Row heading, e.g. "Request 3" or "GPU". */
    label: ReactNode;
}
interface TraceSpan {
    id: string;
    /** `TraceTrack.id` this span is drawn on. */
    track: string;
    /** Start on the time axis (same unit as `duration`, ms by default). */
    start: number;
    /** End. Omit for a span still in progress: it runs to the axis end. */
    end?: number;
    /** Phase name drawn inside the span and used as its accessible name. */
    label: string;
    tone?: SegmentTone;
    /** Explicit CSS color, overriding `tone`. */
    color?: string;
    /** Expanded-row content. A span without detail is not expandable. */
    detail?: ReactNode;
}
interface TraceMarker {
    id: string;
    /** Position on the time axis. */
    at: number;
    label: string;
    tone?: SegmentTone;
    color?: string;
    /** Optional track to attach the marker to; omit for a full-height line. */
    track?: string;
}
interface TraceTimelineLabels {
    /** Heading of the timeline/table view switch group. */
    view?: string;
    timeline?: string;
    table?: string;
    /** Table column headings. */
    track?: string;
    span?: string;
    start?: string;
    end?: string;
    duration?: string;
    marker?: string;
    /** Appended to a span that has no `end` yet. */
    running?: string;
    /** Spoken hint for an expandable span. */
    expand?: string;
}
interface TraceTimelineProps {
    tracks: TraceTrack[];
    spans: TraceSpan[];
    markers?: TraceMarker[];
    /** Axis length. Defaults to the latest span end / marker position. */
    duration?: number;
    /** Format a time value for the axis, tooltips and table (default `"12 ms"`). */
    formatTime?: (t: number) => string;
    /** Accessible name of the whole timeline, e.g. "Request 8f2c timeline". */
    label: string;
    /** Visible heading. Omit when the page already has one. */
    title?: ReactNode;
    /** `"card"` draws a box around the timeline; leave `"plain"` inside one. @defaultValue "plain" */
    surface?: "plain" | "card";
    labels?: TraceTimelineLabels;
    /**
     * Least width of the plot: a number is px, a string any CSS length. A narrower column scrolls it sideways; without
     * one the plot fits the room it has.
     */
    minWidth?: number | string;
    /** Controlled set of expanded span ids; pair with `onExpandedChange`. */
    expanded?: string[];
    defaultExpanded?: string[];
    onExpandedChange?: (ids: string[]) => void;
    /** `"timeline"` (default) or the accessible `"table"` fallback. */
    view?: "timeline" | "table";
    defaultView?: "timeline" | "table";
    onViewChange?: (view: "timeline" | "table") => void;
    className?: string;
}
/**
 * Parallel-track, time-proportional waterfall with expandable spans, point
 * markers, roving-tabindex keyboard navigation (arrows / Home / End, Enter or
 * Space to expand) and a real `<table>` fallback view.
 */
declare function TraceTimeline({ tracks, spans, markers, duration, formatTime, label, title, surface, labels, minWidth, expanded: expandedProp, defaultExpanded, onExpandedChange, view: viewProp, defaultView, onViewChange, className, }: TraceTimelineProps): React$1.JSX.Element;

interface MediaBox {
    id: string;
    /** Left, top, width, height as fractions of the image (0..1). */
    x: number;
    y: number;
    w: number;
    h: number;
    label?: string;
}
interface MediaInspectorProps {
    src: string;
    alt: string;
    /** The extracted result (text, table, JSON). Scrolls inside when long. */
    result: ReactNode;
    boxes?: readonly MediaBox[];
    activeId?: string | null;
    onActiveChange?: (id: string | null) => void;
    labels: {
        preview: ReactNode;
        result: ReactNode;
        noBoxes?: ReactNode;
    };
    /** One line under the image: size, format, timing. */
    caption?: ReactNode;
    className?: string;
}
declare function MediaInspector({ src, alt, result, boxes, activeId, onActiveChange, labels, caption, className }: MediaInspectorProps): React$1.JSX.Element;

type StreamState = "idle" | "connecting" | "open" | "closed" | "error";
interface StreamHealthRow {
    label: ReactNode;
    /** Pass null when unmeasured: rendered as an em dash with `unknownTitle`. */
    value: ReactNode | null;
    unit?: ReactNode;
    /** Where the number comes from: "browser" or "server", so the two never blur. */
    source?: ReactNode;
    unknownTitle?: string;
}
interface StreamHealthProps {
    title: ReactNode;
    state: StreamState;
    /** The state in words, from the host's dictionary. */
    stateLabel: ReactNode;
    rows: readonly StreamHealthRow[];
    /** One sentence under the rows: what the test did, or why it could not run. */
    note?: ReactNode;
    /** The action (a test button), at the right of the header. */
    action?: ReactNode;
    className?: string;
}
declare function StreamHealth({ title, state, stateLabel, rows, note, action, className }: StreamHealthProps): React$1.JSX.Element;

interface RankedListItem {
    id: string;
    title: React$1.ReactNode;
    subtitle?: React$1.ReactNode;
    /** Chips between the name and the value. */
    badges?: React$1.ReactNode;
    /** Right-aligned figure ("12 calls · 3K tokens"). */
    value?: React$1.ReactNode;
}
interface RankedListProps {
    items: readonly RankedListItem[];
    /** Accessible name of the list. */
    ariaLabel?: string;
    /** Shown when `items` is empty. */
    empty?: React$1.ReactNode;
    className?: string;
}
/** A numbered ranking ("top users"): rank, title and subtitle, badges, value. */
declare function RankedList({ items, ariaLabel, empty, className }: RankedListProps): React$1.JSX.Element | null;

interface QuotaLimit {
    id: string;
    /** Accessible name of the field. */
    ariaLabel: string;
    /** What the number counts, written in the field after it ("messages a day"). */
    unit?: React$1.ReactNode;
    /** The person's own limit; `null` = use the default. */
    value: number | null;
    /** The default, shown greyed when `value` is empty. */
    placeholder?: string;
    min?: number;
    step?: number;
    /** Called on blur with the new value (`null` when emptied). */
    onCommit: (value: number | null) => void;
}
interface QuotaRowProps {
    name: React$1.ReactNode;
    /** Secondary line: email, usage today. */
    subtitle?: React$1.ReactNode;
    /** Chips after the name ("own key"). */
    badges?: React$1.ReactNode;
    limits?: readonly QuotaLimit[];
    blocked?: boolean;
    /** Pause / resume. The button shows only when given. */
    onBlockedChange?: (blocked: boolean) => void;
    /** Accessible name of the button while the person is not paused. Default: its words. */
    blockLabel?: string;
    /** The button's words while the person is not paused. Default "Pause". */
    blockText?: React$1.ReactNode;
    /** Accessible name of the button while the person is paused. Default: its words. */
    resumeLabel?: string;
    /** The button's words while the person is paused. Default "Resume". */
    resumeText?: React$1.ReactNode;
    /** The mark beside the name of a paused person. Default "Paused". */
    pausedText?: React$1.ReactNode;
    className?: string;
}
/** One person's quota line: who they are, their limits (blank = the default) and a pause / resume button. */
declare function QuotaRow({ name, subtitle, badges, limits, blocked, onBlockedChange, blockLabel, blockText, resumeLabel, resumeText, pausedText, className }: QuotaRowProps): React$1.JSX.Element;

interface SectionCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
    /** A glyph before the title, drawn bare at 16px. */
    icon?: ReactNode;
    /** The heading. Keep it free of links and buttons when the card is `collapsible`: it is inside the toggle. */
    title: ReactNode;
    /** One or two quiet lines under the title. */
    description?: ReactNode;
    /** A button, a select or a status at the far end of the head. It wraps under the title when it cannot fit. */
    action?: ReactNode;
    /** Under the body, for the buttons that belong to the whole card. It folds away with the body. */
    footer?: ReactNode;
    /** `none` lets a table or a list reach the card's edges; the head keeps its own room. @defaultValue "default" */
    padding?: "default" | "none";
    /** The head opens and shuts the body. @defaultValue false */
    collapsible?: boolean;
    /** Whether a collapsible card starts open, when `open` is left out. @defaultValue true */
    defaultOpen?: boolean;
    /** Open state of a collapsible card, held by the host. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** The element of the card. A `section` is named by its title. @defaultValue "section" */
    as?: "section" | "div" | "article" | "aside";
    /** Level of the title's heading. @defaultValue 2 */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
}
/** A card with a titled head, optionally foldable. The body is `children`. */
declare const SectionCard: React$1.ForwardRefExoticComponent<SectionCardProps & React$1.RefAttributes<HTMLElement>>;

interface RecordListProps extends HTMLAttributes<HTMLUListElement> {
    /** `card` draws the list's own surface; leave `plain` inside a card. @defaultValue "plain" */
    surface?: "plain" | "card";
}
/** A list of `RecordRow`s. */
declare const RecordList: React$1.ForwardRefExoticComponent<RecordListProps & React$1.RefAttributes<HTMLUListElement>>;
interface RecordRowLabels {
    /** Name of the chevron that opens the detail. @defaultValue "Show details" */
    showDetail?: string;
    /** @defaultValue "Hide details" */
    hideDetail?: string;
    /** Said of a running row. @defaultValue "Running" */
    running?: string;
}
interface RecordRowProps extends Omit<LiHTMLAttributes<HTMLLIElement>, "title" | "onSelect"> {
    /** A glyph before the title, drawn bare at 16px. */
    icon?: ReactNode;
    /** What the record is. With `href`, `onSelect` or only a `detail`, this is what is pressed: keep it free of buttons. */
    title: ReactNode;
    /** Small marks on the title's line: a `StatusIndicator`, a `Badge`. */
    badges?: ReactNode;
    /** Times, sizes, counts. At the end of the title's line; under it in a narrow list. */
    meta?: ReactNode;
    /** Up to two quiet lines under the title. */
    description?: ReactNode;
    /** Buttons and switches of this record, at the far end. */
    actions?: ReactNode;
    /** `hover` keeps the actions out of sight until the row is pointed at or holds the focus; a finger always sees them. @defaultValue "always" */
    actionsReveal?: "always" | "hover";
    /** More about the record, opened under the row by its chevron. */
    detail?: ReactNode;
    /** Makes the title a link. */
    href?: string;
    /** Open `href` in a new tab through a plain anchor. @defaultValue false */
    external?: boolean;
    /** Makes the title a button. */
    onSelect?: () => void;
    /** The chosen record: the line at its left, and `aria-current`. */
    selected?: boolean;
    /** Something is happening to it: the line breathes. */
    running?: boolean;
    /** The title cannot be pressed and the row reads fainter. The actions are the host's to disable. */
    disabled?: boolean;
    /** Whether the detail starts open, when `open` is left out. */
    defaultOpen?: boolean;
    /** Open state of the detail, held by the host. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    labels?: RecordRowLabels;
}
/** One record of a `RecordList`. */
declare const RecordRow: React$1.ForwardRefExoticComponent<RecordRowProps & React$1.RefAttributes<HTMLLIElement>>;

interface LogLine {
    /** Unique among the lines, and the same for the same line from one render to the next. */
    id: string | number;
    /** A time the host has already written, or a `Date` / milliseconds for `formatTime`. */
    time?: string | number | Date;
    /** `error`, `fatal`, `warn` and `info` have a colour; any other word is shown quiet. */
    level?: string;
    /** Who said it: a logger, a service. */
    source?: string;
    /** The line itself. ANSI colours are drawn, other escape sequences dropped. */
    text: string;
    /** Anything more, opened under the line: an object is shown as JSON. */
    data?: unknown;
}
interface LogViewerLabels {
    /** Name of the scrolling region. @defaultValue "Log" */
    region?: string;
    /** Name of the level filters. @defaultValue "Levels" */
    levels?: string;
    /** The word shown for a level. @defaultValue the level itself */
    level?: (level: string) => string;
    search?: string;
    clearSearch?: string;
    previous?: string;
    next?: string;
    /** @defaultValue "3 of 12" */
    matches?: (at: number, total: number) => string;
    noMatches?: string;
    pause?: string;
    resume?: string;
    /** Said while paused. @defaultValue "12 waiting" */
    waiting?: (count: number) => string;
    wrap?: string;
    copyShown?: string;
    copyLine?: string;
    copied?: string;
    copyFailed?: string;
    showData?: string;
    hideData?: string;
    jump?: string;
    newLines?: (count: number) => string;
    loading?: string;
    empty?: string;
    /** When the level filters leave nothing. */
    filtered?: string;
}
interface LogViewerProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** Oldest first. */
    lines: readonly LogLine[];
    /** How a `Date` or a number is written. @defaultValue `HH:mm:ss.SSS` in the reader's zone */
    formatTime?: (time: number | Date) => string;
    /** The levels shown, held by the host. Empty shows every level. */
    levelFilter?: string[];
    defaultLevelFilter?: string[];
    onLevelFilterChange?: (levels: string[]) => void;
    /** The search words, held by the host. */
    query?: string;
    defaultQuery?: string;
    onQueryChange?: (query: string) => void;
    /** Whether the view stays on the newest line. Scrolling up lets go and says so. */
    following?: boolean;
    /** @defaultValue true */
    defaultFollowing?: boolean;
    onFollowingChange?: (following: boolean) => void;
    /** Holds the lines shown still; those that arrive are counted and wait. */
    paused?: boolean;
    defaultPaused?: boolean;
    onPausedChange?: (paused: boolean) => void;
    wrap?: boolean;
    /** @defaultValue true */
    defaultWrap?: boolean;
    onWrapChange?: (wrap: boolean) => void;
    /** The first lines are on their way. */
    loading?: boolean;
    /** What stands where there are no lines. */
    empty?: ReactNode;
    /** The host's own controls, at the end of the toolbar: a time range, a download. */
    toolbar?: ReactNode;
    /** A height class for the scrolling part. @defaultValue "h-96" */
    heightClass?: string;
    labels?: LogViewerLabels;
}
/** A log of many lines: filtered, searched, followed. */
declare function LogViewer({ lines, formatTime, levelFilter, defaultLevelFilter, onLevelFilterChange, query: givenQuery, defaultQuery, onQueryChange, following: givenFollowing, defaultFollowing, onFollowingChange, paused: givenPaused, defaultPaused, onPausedChange, wrap: givenWrap, defaultWrap, onWrapChange, loading, empty, toolbar, heightClass, labels, className, ...props }: LogViewerProps): React$1.JSX.Element;

interface TraceSection {
    /** Stable for the same kind of section from one request to the next: what the reader opened stays open. */
    key: string;
    title: ReactNode;
    content: ReactNode;
    defaultOpen?: boolean;
}
interface TraceStatus {
    /** The state in words. */
    label: ReactNode;
    /** Colour of the dot beside them. @defaultValue "neutral" */
    tone?: "neutral" | "success" | "warning" | "error" | "info";
}
interface TraceInspectorLabels {
    previous?: string;
    next?: string;
    loading?: string;
    retry?: string;
    /** Name of the timeline. @defaultValue "Timeline" */
    timeline?: string;
    /** Words of the timeline itself. */
    spans?: TraceTimelineLabels;
}
interface TraceInspectorProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "id"> {
    status?: TraceStatus;
    title: ReactNode;
    /** The request's id, shown as an `IDBadge`. */
    id?: string;
    /** One plain sentence: what happened, or why it took so long. */
    summary?: ReactNode;
    /** The numbers, in a grid. */
    figures?: FigureProps[];
    /** Where the time went, as a `TraceTimeline`. */
    spans?: TraceSpan[];
    /** Rows of the timeline. @defaultValue one for each `track` the spans name, named by it */
    tracks?: TraceTrack[];
    markers?: TraceMarker[];
    /** Length of the time axis. */
    duration?: number;
    /** How a time on the axis is written. */
    formatTime?: (t: number) => string;
    /** Parts that open: a prompt, a response, the settings. */
    sections?: TraceSection[];
    /** Buttons for this request. */
    actions?: ReactNode;
    /** The details are on their way: the head stays, the rest waits. */
    loading?: boolean;
    /** Why there are none, in place of the body. */
    error?: ReactNode;
    /** Adds a retry button to `error`. */
    onRetry?: () => void;
    /** With either of these, both arrows show; the one left out is disabled. */
    onPrevious?: () => void;
    onNext?: () => void;
    /** Level of the title's heading. @defaultValue 2 */
    headingLevel?: 2 | 3 | 4;
    labels?: TraceInspectorLabels;
}
/** The details of one request. */
declare const TraceInspector: React$1.ForwardRefExoticComponent<TraceInspectorProps & React$1.RefAttributes<HTMLElement>>;

type DataTableSort = {
    column: string;
    direction: "asc" | "desc";
} | null;
/** What a cell is doing: there, being worked out, or failed (with the reason, if there is one). */
type DataTableCellState = "ready" | "pending" | "error" | {
    error: ReactNode;
};
interface DataTableColumn<Row> {
    /** Stable name of the column: what sorting, hiding, pinning and widths refer to. */
    id: string;
    header: ReactNode;
    /** Plain words for the column, for the column menu, card labels and assistive technology. @defaultValue `header` when it is a string, else `id` */
    label?: string;
    cell: (row: Row) => ReactNode;
    /** Glyph before the heading. */
    icon?: ReactNode;
    align?: "left" | "right" | "center";
    /**
     * Width in px, or `"content"`: as wide as its widest value and heading, never cut. Columns without one share the
     * room that is left. A content column is not resized by hand. In a windowed table (from 100 rows) it is measured
     * from the rows drawn so far and only grows.
     */
    width?: number | "content";
    /** Left out while the table itself is narrower than this, in px. Ignored while rows are cards. */
    hideBelow?: number;
    /**
     * Narrowest it can be resized to; beside `width: "content"` columns, the least a column without a width keeps.
     * @defaultValue 80 to resize, 160 beside content columns
     */
    minWidth?: number;
    /** The heading sorts by this column. */
    sortable?: boolean;
    /** What the column sorts by when the table sorts itself. @defaultValue `row[id]` */
    sortValue?: (row: Row) => string | number | boolean | Date | null | undefined;
    /** Can be pinned from the column menu. @defaultValue true */
    pinnable?: boolean;
    /** Can be hidden from the column menu. @defaultValue true */
    hideable?: boolean;
    /** @defaultValue true, false for a `width: "content"` column */
    resizable?: boolean;
    /** The whole column is being worked out: every cell whose `state` says nothing is pending. */
    pending?: boolean;
    /** What this row's cell is doing. */
    state?: (row: Row) => DataTableCellState | undefined;
    /**
     * Where the value stands when rows are cards (`responsive`, narrow screens): the name of the row, at the end of
     * its first line, on a line of its own, in the quiet line of facts, on a line with its label, or nowhere.
     * @defaultValue "title" for the first column, "field" for the rest
     */
    card?: "title" | "aside" | "line" | "meta" | "field" | "none";
    /** What a card reads instead of `cell`, such as "6 seats" where the column head said "Seats". */
    cardCell?: (row: Row) => ReactNode;
    /**
     * The cell can be changed in place: a double press, or Enter on it, opens a field. `cell` should draw plain
     * content here, since all of it is the button that opens the field.
     */
    edit?: DataTableEdit<Row>;
}
/** How a column's cells are changed in place. */
interface DataTableEdit<Row> {
    /** What the field opens with. */
    value: (row: Row) => string;
    /**
     * Asked on Enter, or as the field loses the focus, when the value was changed. While a promise is pending the field
     * stays, dimmed; a rejected one keeps it open and says the error's message.
     */
    onCommit: (row: Row, next: string) => void | Promise<void>;
    /** @defaultValue "text" */
    type?: "text" | "number";
    /** Why `next` will not do, or `null`. */
    validate?: (next: string) => string | null;
    /** Name of the field. @defaultValue the column's `label` */
    label?: string;
}
/** Height of a row in px, or one by the width of the table itself: `sm` from 640px, `md` from 768, `lg` from 1024. */
type DataTableRowHeight = number | {
    base: number;
    sm?: number;
    md?: number;
    lg?: number;
};
interface DataTableAction {
    id: string;
    label: string;
    icon?: ReactNode;
    disabled?: boolean;
    /** It cannot be undone: written in the error colour. */
    destructive?: boolean;
    onSelect: (ids: string[], clear: () => void) => void;
}
interface DataTableFilter<Row> {
    id: string;
    label: ReactNode;
    /** Colour of the dot before the label. */
    tone?: "neutral" | "success" | "warning" | "error" | "info";
    /** Which rows it keeps. Without it (and without the host filtering) it keeps all. */
    match?: (row: Row) => boolean;
    /** @defaultValue the number of rows `match` keeps */
    count?: number;
}
interface DataTableLabels {
    selectAll?: string;
    selectRow?: (name: string) => string;
    selected?: (count: number) => string;
    clear?: string;
    more?: string;
    filters?: string;
    columns?: string;
    shownColumns?: string;
    pinnedColumns?: string;
    sortBy?: string;
    resetColumns?: string;
    resizeColumn?: (column: string) => string;
    rowActions?: (name: string) => string;
    /** Names the field of an editable cell, and the cell that opens it (before its value). */
    editCell?: (column: string, row: string) => string;
    /** A commit that was refused without a message. */
    editFailed?: string;
    loading?: string;
    empty?: string;
    emptyDescription?: string;
    noResults?: string;
    noResultsDescription?: string;
    error?: string;
    retry?: string;
    pending?: string;
    failed?: string;
    moreScroll?: string;
}
interface DataTableProps<Row> {
    columns: DataTableColumn<Row>[];
    /**
     * `null` is an empty slot: it keeps the height of a row, the keyboard skips it and screen readers do not see it.
     * Sorting and filtering leave it where it is.
     */
    rows: (Row | null)[];
    /**
     * Height of every row in px, empty slots included. Content taller than it still makes its row grow. An object goes
     * by the width of the table's own container; a server and the first draw use `base`.
     * @defaultValue 40
     */
    rowHeight?: DataTableRowHeight;
    /**
     * A heading between rows: asked for every row with the row before it (`null` for the first), in the order drawn.
     * Whatever it gives back, other than `null`, stands over that row across all columns. It is not a row of the data:
     * not chosen, not counted, and the keyboard passes it.
     */
    divider?: (row: Row, previous: Row | null) => ReactNode | null;
    /**
     * Attributes for a row, such as a `data-*` state the host styles. Classes and styles are added to the table's
     * own, and `onClick` runs before `onRowClick` (`preventDefault` stops it).
     */
    rowProps?: (row: Row) => HTMLAttributes<HTMLTableRowElement> & Record<`data-${string}`, unknown>;
    /** A stable name for a row. @defaultValue `row.id` */
    rowId?: (row: Row) => string;
    /** Words that name a row to assistive technology. @defaultValue the row's id */
    rowLabel?: (row: Row) => string;
    /** Accessible name of the table. */
    label?: string;
    /** `null` is unsorted. Pass with `onSortChange` to hold it. */
    sort?: DataTableSort;
    defaultSort?: DataTableSort;
    onSortChange?: (sort: DataTableSort) => void;
    /** The host orders the rows (server-side sorting): the table only shows which column is sorted. */
    manualSort?: boolean;
    /** Rows can be chosen. A function says which. */
    selectable?: boolean | ((row: Row) => boolean);
    selected?: string[];
    defaultSelected?: string[];
    onSelectedChange?: (ids: string[]) => void;
    /** What can be done with the chosen rows. What does not fit on the bar goes into its "more" menu. */
    bulkActions?: DataTableAction[];
    /**
     * Who draws the bar of a selection. With `"none"` the table draws none, leaves no room for one and does not read
     * out the count: draw your own (an `ActionBar` with `selection`) from `selected` and `onSelectedChange`.
     * @defaultValue "own"
     */
    bulkBar?: "own" | "none";
    /** The id of the row that is open or current, such as the one a side panel shows: the line marks it. */
    activeRow?: string;
    /** A hairline between rows, for dense figures that would run together. @defaultValue false */
    lines?: boolean;
    filters?: DataTableFilter<Row>[];
    filter?: string;
    defaultFilter?: string;
    onFilterChange?: (id: string) => void;
    /** The host has narrowed `rows` itself (a search field), so having none means no match, not an empty table. */
    filtered?: boolean;
    hiddenColumns?: string[];
    defaultHiddenColumns?: string[];
    onHiddenColumnsChange?: (ids: string[]) => void;
    /** Columns held at the left while scrolling sideways. @defaultValue the first column */
    pinnedColumns?: string[];
    defaultPinnedColumns?: string[];
    onPinnedColumnsChange?: (ids: string[]) => void;
    /** Widths set by resizing, in px by column id. */
    columnWidths?: Record<string, number>;
    defaultColumnWidths?: Record<string, number>;
    onColumnWidthsChange?: (widths: Record<string, number>) => void;
    /**
     * Tables on one page with the same name give their columns of the same `id` one width, that of the widest contents.
     * A column with a number for `width`, or one the reader has resized here, keeps its own. Ignored while rows are
     * cards.
     */
    columnGroup?: string;
    /** The menu that shows, hides and pins columns. @defaultValue true */
    columnMenu?: boolean;
    /** Host controls at the start of the toolbar, such as a search field. */
    toolbar?: ReactNode;
    onRowClick?: (row: Row) => void;
    /** With `rowMenu`, the same rows also come on a right press, a held finger or Shift+F10. @defaultValue true */
    rowContextMenu?: boolean;
    /** Items of the menu at the end of a row (`DropdownMenuItem`s). Asked for when the menu opens. */
    rowMenu?: (row: Row) => ReactNode;
    /** A cell in the error state gets a retry button. */
    onRetryCell?: (rowId: string, columnId: string) => void;
    loading?: boolean;
    /** @defaultValue 5 */
    loadingRows?: number;
    error?: ReactNode | boolean;
    onRetry?: () => void;
    /** What stands in place of the rows when there are none. */
    emptyState?: ReactNode;
    /** Under the rows, inside the frame: paging, totals. */
    footer?: ReactNode;
    /** Height of the scrolling area (a number is px). The header then stays at its top. */
    maxHeight?: number | string;
    /** Rows become labelled cards on narrow screens, as `Table responsive`. */
    responsive?: boolean;
    /** Draw only the rows near the screen. @defaultValue true from 100 rows */
    virtualize?: boolean;
    labels?: DataTableLabels;
    className?: string;
}
/** The next of none, ascending, descending. */
declare function nextSort(sort: DataTableSort, column: string): DataTableSort;
/** Rows in the order a sort asks for; rows without a value come last either way. A `null` slot stays where it is. */
declare function sortRows<Row, Slot extends Row | null = Row>(rows: Slot[], columns: DataTableColumn<Row>[], sort: DataTableSort): Slot[];
/**
 * A table of records: sorting, choosing rows, filter chips, columns that can be resized, pinned and hidden, and cells
 * that are still being worked out. For a few rows that only need to be read, use `Table`.
 */
declare function DataTable<Row>(props: DataTableProps<Row>): React$1.JSX.Element;

interface TagListProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** The tags, in the order they are kept: the first ones are the ones shown. */
    tags: string[];
    /** Draws one tag. @defaultValue an outline `Badge` */
    renderTag?: (tag: string) => ReactNode;
    /** Words for the count of tags that did not fit, for assistive technology. @defaultValue "3 more: a, b, c" */
    moreLabel?: (count: number, tags: string[]) => string;
}
/**
 * Tags on one line: as many as fit, then "+3". It follows the width it is given, so it can stand in a table column that
 * is being resized.
 */
declare function TagList({ tags, renderTag, moreLabel, className, title, ...props }: TagListProps): React$1.JSX.Element;

interface Insight {
    id: string;
    /** The finding, in a sentence or two. */
    text: ReactNode;
    /** What shows it: a chart, a bar, a figure. */
    visual?: ReactNode;
    /** Buttons under it, such as a follow-up question. */
    actions?: ReactNode;
}
interface InsightCardsLabels extends PagerLabels {
    title: string;
    empty: string;
    loading: string;
    error: string;
    retry: string;
}
interface InsightCardsProps extends Omit<PagerProps, "children" | "labels" | "title"> {
    insights: Insight[];
    /** @defaultValue "ready" */
    status?: "ready" | "loading" | "error";
    onRetry?: () => void;
    labels?: Partial<InsightCardsLabels>;
}
/** Findings one at a time, each a sentence with the visual that shows it: a `Pager` of cards. */
declare function InsightCards({ insights, status, onRetry, labels, className, ...pager }: InsightCardsProps): React$1.JSX.Element;

interface SplitHandleProps {
    /** `x`: an upright handle between two columns. `y`: a lying one between two rows. */
    axis?: "x" | "y";
    /** Size in px of the area this handle sets; 0 is shut. */
    value: number;
    min: number;
    max: number;
    /** 1 when the area lies before the handle (moving towards the end makes it larger), -1 when after. */
    grow?: 1 | -1;
    /** Where a double press takes it, and where a dragged edge settles. */
    rest?: number;
    /** It can be shut: drag past half the smallest size, or Enter. */
    collapsible?: boolean;
    /** While held: write the size to the page. Nothing of React's should run. */
    onLive: (size: number) => void;
    /** The size to keep. */
    onCommit: (size: number) => void;
    /** A double press, when the host's resting size is not a number of px. */
    onReset?: () => void;
    label: string;
    disabled?: boolean;
    controls?: string;
    className?: string;
    style?: React$1.CSSProperties;
}
/**
 * The handle alone, for a host that lays out its two areas itself: stand it between them, write the size in `onLive`
 * (straight to the element, so nothing is drawn anew while it is held) and keep it in `onCommit`. For whole panes use
 * `SplitPanes`.
 */
declare function SplitHandle({ axis, value, min, max, grow, rest, collapsible, onLive, onCommit, onReset, label, disabled, controls, className, style }: SplitHandleProps): React$1.JSX.Element;

interface SplitPaneProps {
    /** Names the pane in `sizes`, and `active`. */
    id: string;
    /** Its name: said with its handle, and written on the switch where panes are shown one at a time. */
    label: string;
    /**
     * How large it starts, in px or as a percentage of the whole. A pane without one takes what is left; when all have
     * one, the last takes what is left.
     */
    defaultSize?: number | `${number}%`;
    /** @defaultValue 120 */
    min?: number;
    max?: number;
    /** It can be shut towards its side: dragged past half its smallest size, or Enter on its handle. */
    collapsible?: boolean;
    className?: string;
    children?: React$1.ReactNode;
}
/** One area of `SplitPanes`. It draws nothing by itself. */
declare function SplitPane(_: SplitPaneProps): null;
interface SplitPanesProps extends Omit<React$1.HTMLAttributes<HTMLDivElement>, "children" | "onChange"> {
    /** Two or three `SplitPane`. */
    children: React$1.ReactNode;
    /** `horizontal`: side by side. `vertical`: one above the other, in a box of a given height. */
    orientation?: "horizontal" | "vertical";
    /** Sizes in px by pane id; 0 is shut. Keep what `onSizesChange` gives and they come back. */
    sizes?: Record<string, number>;
    defaultSizes?: Record<string, number>;
    onSizesChange?: (sizes: Record<string, number>) => void;
    /** Narrower than this, side by side panes are shown one at a time under a switch. 0 never. @defaultValue 560 */
    stackBelow?: number;
    /** The pane shown where they are shown one at a time. */
    active?: string;
    defaultActive?: string;
    onActiveChange?: (id: string) => void;
    /** @defaultValue resize: "Resize {name}", view: "Pane" */
    labels?: {
        resize?: (name: string) => string;
        view?: string;
    };
}
/**
 * Two or three areas with a handle between them: the short line, which waits faint and comes to where it is pointed at.
 * Arrows move it, Home and End take it to its ends, a double press puts it back, Enter shuts a pane that may be shut.
 * The host keeps the sizes. On a phone the panes are shown one at a time.
 */
declare function SplitPanes({ children, orientation, sizes, defaultSizes, onSizesChange, stackBelow, active, defaultActive, onActiveChange, labels, className, ...props }: SplitPanesProps): React$1.JSX.Element;

interface InspectorProps extends Omit<React$1.HTMLAttributes<HTMLElement>, "title"> {
    /** What is being edited. */
    title?: React$1.ReactNode;
    /** At the end of the title's line. */
    action?: React$1.ReactNode;
}
/**
 * A small card of properties to adjust: sections of `NumberInput` fields two to a line, segmented choices and labelled
 * rows. The host holds every value. After Beautiful UI's `FineTuneCard` (commit d89776f, MIT).
 */
declare const Inspector: React$1.ForwardRefExoticComponent<InspectorProps & React$1.RefAttributes<HTMLElement>>;
interface InspectorSectionProps extends Omit<React$1.HTMLAttributes<HTMLDivElement>, "title"> {
    title?: React$1.ReactNode;
    /** Controls side by side. @defaultValue 2 */
    columns?: 1 | 2;
}
/** A group of an `Inspector`: its children in pairs; an `InspectorRow` takes a whole line. */
declare function InspectorSection({ title, columns, className, children, ...props }: InspectorSectionProps): React$1.JSX.Element;
type InspectorRowProps = Omit<FieldProps, "layout"> & {
    /** Classes of the box around the control: 128px wide, and down to 72 where the label needs the room. */
    controlClassName?: string;
};
/** A label and, at the far end, its control, which gives way first where the two do not fit. It is a `Field`, so they are tied. */
declare function InspectorRow({ className, controlClassName, children, ...props }: InspectorRowProps): React$1.JSX.Element;

interface WaveformProps {
    /** Loudness 0..1 along the sound, any number of them (`audioPeaks` makes them from a file). */
    peaks?: readonly number[];
    /** How much has played, 0..1. */
    progress?: number;
    /** With it the drawing is a slider: click, drag and the arrow keys. */
    onSeek?: (fraction: number) => void;
    /**
     * Draw levels as they happen instead: a recording `MediaStream`, or a function asked for the level (0..1) about
     * twenty times a second. New bars come in at the right. The host owns the stream and stops it.
     */
    live?: MediaStream | (() => number) | null;
    /** Accessible name. @defaultValue "Seek", or "Recording level" while `live` */
    label?: string;
    /** Spoken for a position, e.g. a time. @defaultValue the percentage */
    valueText?: (fraction: number) => string;
    /** One arrow key's step, as a fraction. @defaultValue 0.05 */
    step?: number;
    /** How tall the drawing is, in pixels; the bars stay 2 px wide. @defaultValue 32 */
    height?: number;
    className?: string;
}
declare function Waveform({ peaks, progress, onSeek, live, label, valueText, step, height, className }: WaveformProps): React$1.JSX.Element;

/** Peaks 0..1 of samples, the loudest stretch drawn full. */
declare function peaksOf(samples: Float32Array | readonly number[], bars: number): number[];
/**
 * Decodes a sound in the browser and returns its peaks. A URL is fetched, so it has to allow that (same origin, a blob
 * URL, or CORS). Rejects when the file cannot be had or decoded.
 */
declare function audioPeaks(source: string | Blob | ArrayBuffer, bars?: number): Promise<number[]>;

type NoticeTone = "neutral" | "info" | "success" | "warning" | "error";
interface Notice {
    /** The same state keeps the same id. */
    id: string;
    /** The dot before the title; `error` is also read out at once, and stands on top. @defaultValue "neutral" */
    tone?: NoticeTone;
    /** What is so. Read out once, when the notice arrives or its tone changes. */
    title: string;
    /** A second, quiet line. */
    detail?: React$1.ReactNode;
    /** Percent done, 0 to 100. Its changes are not read out. */
    progress?: number;
    /** What can be done about it: a small button or link. */
    action?: React$1.ReactNode;
    /** Shows a dismiss button. The host then stops passing the notice. */
    onDismiss?: () => void;
}
interface NoticeStackLabels {
    /** Name of the group. */
    region?: string;
    dismiss?: string;
    /** On the button that opens the stack. */
    more?: (count: number) => string;
    /** On the button that closes it again. */
    less?: string;
}
interface NoticeStackProps {
    notices: Notice[];
    /** All of them in sight, when the host holds it. */
    open?: boolean;
    /** @defaultValue false */
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    labels?: NoticeStackLabels;
    className?: string;
}
declare function NoticeStack({ notices, open: asked, defaultOpen, onOpenChange, labels, className }: NoticeStackProps): React$1.JSX.Element;

/** What the shell hands to a sidebar given as a function: spread it on `Sidebar`. */
interface AppShellDrawer {
    isOpen: boolean;
    onClose: () => void;
    collapsed: boolean;
    collapseMode: "offcanvas" | "rail";
    onToggleCollapse: () => void;
    /** Keeps the sidebar clear of notches and the home indicator. */
    className: string;
}
interface AppShellProps {
    /** A `Sidebar` with its fixed layout, best as `(drawer) => <Sidebar {...drawer} … />`. */
    sidebar?: React$1.ReactNode | ((drawer: AppShellDrawer) => React$1.ReactNode);
    /** The start of the top bar: a breadcrumb, a title, a state. Each child is a capsule of its own and truncates. */
    topStart?: React$1.ReactNode;
    /**
     * The end of the top bar: the children of a capsule `Toolbar`. `ToolbarItem`s move into "More" when there is no
     * room; other elements stay.
     */
    topEnd?: React$1.ReactNode;
    /** Floats at the foot; a `StatusPillBar` is common. Hidden while the on-screen keyboard is up. */
    statusBar?: React$1.ReactNode;
    /** Stacked above the status bar: a `NoticeStack`. */
    notices?: React$1.ReactNode;
    children?: React$1.ReactNode;
    /** The widest the content gets, centred. @defaultValue "72rem" */
    contentMaxWidth?: number | string;
    /** `div` where the shell stands inside a page that has a `main` of its own. @defaultValue "main" */
    mainAs?: "main" | "div";
    /** Room at the sides and under the content. @defaultValue "1rem", "1.5rem" from 1024px */
    contentPadding?: number | string;
    /** The drawer of a phone, when the host holds it. */
    drawerOpen?: boolean;
    onDrawerOpenChange?: (open: boolean) => void;
    /** The sidebar put away on a wide screen, when the host holds it. */
    collapsed?: boolean;
    /** @defaultValue false */
    defaultCollapsed?: boolean;
    onCollapsedChange?: (collapsed: boolean) => void;
    /** As on `Sidebar`. @defaultValue "offcanvas" */
    collapseMode?: "offcanvas" | "rail";
    /** A dot or a count on the menu button. */
    menuBadge?: boolean | number;
    menuBadgeLabel?: string;
    /** @defaultValue "Open menu" */
    menuLabel?: string;
    /** On the button that brings a put-away sidebar back. @defaultValue "Show sidebar" */
    expandLabel?: string;
    /** Name of the tools at the end of the top bar. @defaultValue "Tools" */
    toolsLabel?: string;
    /** @defaultValue "More" */
    moreLabel?: string;
    /** As `SkipLink`'s words. */
    skipLabel?: string;
    /** The id of the main part, for the skip link. @defaultValue "main-content" */
    mainId?: string;
    className?: string;
}
declare function AppShell({ sidebar, topStart, topEnd, statusBar, notices, children, mainAs: Main, contentMaxWidth, contentPadding, drawerOpen: askedDrawer, onDrawerOpenChange, collapsed: askedCollapsed, defaultCollapsed, onCollapsedChange, collapseMode, menuBadge, menuBadgeLabel, menuLabel, expandLabel, toolsLabel, moreLabel, skipLabel, mainId, className, }: AppShellProps): React$1.JSX.Element;

type ResultStageState = "empty" | "running" | "waiting" | "failed" | "cancelled" | "done";
interface ResultStageProgress {
    /** 0 to 100. Left out (and without `step` and `steps`), the line slides: the amount is unknown. */
    value?: number;
    /** The step it is on, counted from 1. */
    step?: number;
    /** How many steps there are. */
    steps?: number;
    /** A few words beside the step: what is being done, how long is left. */
    label?: ReactNode;
}
interface Words {
    title?: ReactNode;
    description?: ReactNode;
}
interface ResultStageLabels extends Omit<ErrorDetailsLabels, "failed"> {
    /** The copy button when copying failed. @defaultValue "Copy failed" */
    copyFailed?: string;
    /** @defaultValue title "Nothing here yet" */
    empty?: Words;
    /** @defaultValue title "Working…" */
    running?: Words;
    /** @defaultValue title "Waiting" */
    waiting?: Words;
    /** `description` stands in when there is no `error`. @defaultValue title "Something went wrong" */
    failed?: Words;
    /** @defaultValue title "Cancelled" */
    cancelled?: Words;
    /** Only read aloud. @defaultValue title "Done" */
    done?: Words;
    /** @defaultValue "Cancel" */
    cancel?: string;
    /** @defaultValue "Retry" */
    retry?: string;
    /** @defaultValue "Step 3 of 20" */
    step?: (step: number, steps: number) => string;
    /** Name of the progress line. @defaultValue "Progress" */
    progress?: string;
}
interface ResultStageProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** What there is to show. */
    state: ResultStageState;
    /** The result; drawn when `state` is `done`. */
    children?: ReactNode;
    /** How far a `running` job is. */
    progress?: ResultStageProgress;
    /** What there is so far (a waveform, a rough picture), under the progress of a `running` or `waiting` job. */
    preview?: ReactNode;
    /** A Cancel button while `running` or `waiting`. */
    onCancel?: () => void;
    /** A Retry button when `failed` or `cancelled`. */
    onRetry?: () => void;
    /** One sentence about the failure. */
    error?: ReactNode;
    /** The raw error, behind "Details". A string can be copied. */
    details?: string | ReactNode;
    /** Buttons under a `done` result. */
    actions?: ReactNode;
    /** Glyph of the `empty` state. */
    icon?: ReactNode;
    /** The least height, kept in every state. A number is px. Not used with `ratio`. @defaultValue "16rem" */
    minHeight?: number | string;
    /** Width to height, as CSS writes it (`1`, `"16 / 9"`): the room is kept from the width. A taller result grows it. */
    ratio?: number | string;
    labels?: ResultStageLabels;
}
/** The room where a generated result appears: empty, running, waiting, failed, cancelled or done. */
declare function ResultStage({ state, children, progress, preview, onCancel, onRetry, error, details, actions, icon, minHeight, ratio, labels, className, style, ...props }: ResultStageProps): React$1.JSX.Element;

interface GenerationWorkspaceProps extends Omit<React$1.HTMLAttributes<HTMLDivElement>, "children"> {
    /** The fields of the job: model, prompt, sizes. */
    controls: React$1.ReactNode;
    /** Where the result appears, usually a `ResultStage`. */
    stage: React$1.ReactNode;
    /** What was made before, under the stage: a `MediaGallery`, or a list. */
    history?: React$1.ReactNode;
    /** Words over the history. */
    historyTitle?: React$1.ReactNode;
    /** Buttons beside them ("Clear"). */
    historyActions?: React$1.ReactNode;
    /**
     * The button that starts the job. It stands at the foot of the controls and stays in reach: stuck to the bottom of
     * the window when the controls are longer than it, and on a phone always, above the safe area.
     */
    primaryAction?: React$1.ReactNode;
    /** Whether the controls are unfolded where the room is narrow. Where it is wide they always show. */
    controlsOpen?: boolean;
    /** @defaultValue true */
    defaultControlsOpen?: boolean;
    onControlsOpenChange?: (open: boolean) => void;
    /** A handle between the controls and the stage, where they are side by side. */
    resizable?: boolean;
    /** Width of the controls in px, where side by side. */
    controlsWidth?: number;
    /** @defaultValue 320 */
    defaultControlsWidth?: number;
    onControlsWidthChange?: (width: number) => void;
    /** @defaultValue controls: "Settings", resize: "Resize settings" */
    labels?: {
        controls?: string;
        resize?: string;
    };
}
/** The page of a generation job: controls, the result, its history and one action that stays in reach. */
declare function GenerationWorkspace({ controls, stage, history, historyTitle, historyActions, primaryAction, controlsOpen, defaultControlsOpen, onControlsOpenChange, resizable, controlsWidth, defaultControlsWidth, onControlsWidthChange, labels, className, ...props }: GenerationWorkspaceProps): React$1.JSX.Element;

interface PageTurnLink {
    href: string;
    /** The page's title; up to two lines. */
    title: ReactNode;
}
interface PageTurnProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    /** The page before, in reading order. Left out on the first page. */
    previous?: PageTurnLink | null;
    /** The page after. Left out on the last. */
    next?: PageTurnLink | null;
    /** @defaultValue previous: "Previous", next: "Next", nav: "Previous and next page" */
    labels?: {
        previous?: string;
        next?: string;
        nav?: string;
    };
}
/** Links to the previous and next page. One alone keeps its side. With neither it draws nothing. */
declare function PageTurn({ previous, next, labels, className, ...props }: PageTurnProps): React$1.JSX.Element | null;

interface FigureGridProps extends HTMLAttributes<HTMLDivElement> {
    /** The narrowest a column gets, in px. Two columns stay even where they are narrower than this. @defaultValue 144 */
    min?: number;
    /** The most columns, from 2 to 6. @defaultValue 6 */
    max?: 2 | 3 | 4 | 5 | 6;
    /** A hairline between columns, with no boxes. @defaultValue false */
    dividers?: boolean;
}
/** `Figure`s in an even grid. Put only `Figure`s in it. */
declare function FigureGrid({ min, max, dividers, className, style, children, ...props }: FigureGridProps): React$1.JSX.Element;

export { AccountLockedCard, type AccountLockedCardProps, ActionBar, type ActionBarProps, type ActionBarSelection, type ActionBarTone, ActiveBadge, AppShell, type AppShellDrawer, type AppShellProps, ArchiveCalendar, type ArchiveCalendarProps, AudioPlayer, type AudioPlayerHandle, type AudioPlayerProps, AuthShell, type AuthShellProps, AvatarUploader, type AvatarUploaderProps, BRAND_ICONS, BackLink, type BackLinkProps, BackgroundEffects, Banner, type BannerProps, type BannerTone, BlogCard, BlogPagination, BlogPostHeader, type BoundedMessage, BoundedText, type BoundedTextProps, type BrandIcon, type BrandId, BrandTile, CTASection, type CTASectionProps, CapabilityBadge, CategoryFilter, CodeDemo, ConnectedAccountRow, type ConnectedAccountRowProps, DashboardPage, type DashboardPageProps, DataTable, type DataTableAction, type DataTableCellState, type DataTableColumn, type DataTableEdit, type DataTableFilter, type DataTableLabels, type DataTableProps, type DataTableRowHeight, type DataTableSort, DeprecatedBadge, DetailList, type DetailListProps, DetailRow, type DetailRowProps, type DetailTone, DisclosureCard, type DisclosureCardProps, ErrorBoundary, type ErrorBoundaryLabels, Eyebrow, type EyebrowProps, FAQ, type FAQItem, type FAQProps, FeatureCard, type FeatureCardProps, FeatureLockedState, type FeatureLockedStateProps, FellowBadge, FellowsBanner, type FellowsBannerProps, Figure, FigureGrid, type FigureGridProps, type FigureProps, GenerationWorkspace, type GenerationWorkspaceProps, GroupLabel, type GroupLabelProps, HeroAccent, HoverRow, type HoverRowProps, ImagePreview, type ImagePreviewProps, type Insight, InsightCards, type InsightCardsLabels, type InsightCardsProps, Inspector, type InspectorProps, InspectorRow, type InspectorRowProps, InspectorSection, type InspectorSectionProps, LLMCopyButton, LinkRow, type LinkRowProps, type LogLine, LogViewer, type LogViewerLabels, type LogViewerProps, MarketingHero, type MarketingHeroProps, MediaAction, type MediaBox, MediaEmptyState, MediaErrorState, MediaGallery, type MediaGalleryLabels, type MediaGalleryProps, MediaInspector, type MediaInspectorProps, MediaLoadingState, MediaPageHeader, type MediaResult, type MediaStatus, MembershipCard, type MembershipCardProps, type MembershipCardStat, MetricBar, type MetricBarProps, NavStateIndicator, type NavStateIndicatorProps, type Notice, NoticeStack, type NoticeStackLabels, type NoticeStackProps, type NoticeTone, NotificationBell, type NotificationBellProps, NotificationItem, type NotificationItemProps, NotificationPanel, type NotificationPanelProps, OAUTH_ICONS, OAuthButtons, type OAuthButtonsProps, type OAuthProvider, PageEmptyState, PageErrorState, PageHeader, type PageHeaderAction, PageLayout, type PageLayoutProps, PageLoadingState, PageTurn, type PageTurnLink, type PageTurnProps, ProseArticle, type ProseArticleProps, PullQuote, type PullQuoteProps, type QuotaLimit, QuotaRow, type QuotaRowProps, RankedList, type RankedListItem, type RankedListProps, ReadingProgress, RecordList, type RecordListProps, RecordRow, type RecordRowLabels, type RecordRowProps, ResultStage, type ResultStageLabels, type ResultStageProgress, type ResultStageProps, type ResultStageState, RowList, type RowListProps, SectionCard, type SectionCardProps, SectionHeading, type SectionHeadingProps, SectionNav, type SectionNavItem, type SectionNavProps, SectionRow, type SectionRowProps, SessionItem, type SessionItemProps, SettingRow, type SettingRowProps, SettingsGroup, type SettingsGroupProps, type SettingsNavGroup, type SettingsNavItem, SettingsShell, type SettingsShellProps, type ShortcutGroup, type ShortcutItem, ShortcutSheet, type ShortcutSheetProps, Sidebar, type SidebarNavItem, type SidebarProps, SidebarSection, type SidebarSectionProps, SidebarSelectBar, type SidebarSelectBarProps, SimplePagination, SourceBadge, SplitHandle, type SplitHandleProps, SplitPane, type SplitPaneProps, SplitPanes, type SplitPanesProps, StatCard, StatGrid, type StatGridProps, StatusBadge, StatusIsland, StatusIslandCard, type StatusIslandCardProps, StatusIslandHeader, type StatusIslandHeaderProps, StatusIslandMetric, type StatusIslandMetricProps, StatusIslandNavGroup, StatusIslandNavRow, type StatusIslandNavRowProps, type StatusIslandProps, StatusPill, StatusPillBar, type StatusPillBarProps, type StatusPillProps, type StatusPillTone, StreamHealth, type StreamHealthProps, type StreamHealthRow, type StreamState, TableState, type TableStateProps, TagList, type TagListProps, TraceInspector, type TraceInspectorLabels, type TraceInspectorProps, type TraceMarker, type TraceSection, type TraceSpan, type TraceStatus, TraceTimeline, type TraceTimelineLabels, type TraceTimelineProps, type TraceTrack, UnsavedBar, type UnsavedBarLabels, type UnsavedBarProps, VideoPlayer, type VideoPlayerHandle, type VideoPlayerLabels, type VideoPlayerProps, type VideoTrack, ViewOptions, Waveform, type WaveformProps, WorkspaceLayout, type WorkspaceLayoutProps, audioPeaks, boundedMessage, collapseRepeatedMessage, nextSort, peaksOf, sortRows, useInRowList };
