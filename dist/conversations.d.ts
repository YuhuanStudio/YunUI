import * as React from 'react';

interface ConversationMenuItem {
    id: string;
    label: string;
    icon?: React.ReactNode;
    danger?: boolean;
    onSelect: () => void;
}

/** What one exported conversation holds. `AgentChat`'s `messages` fit as they are. */
interface ConversationExport {
    messages: readonly ConversationExportMessage[];
    /** Instead of the row's title. */
    title?: string;
}
/** Of each field only plain text and dates are written; markers are left out. */
interface ConversationExportMessage {
    role: string;
    id?: unknown;
    name?: unknown;
    content?: unknown;
    /** In place of `content`: text parts in order, an artifact by its title. */
    parts?: readonly unknown[];
    timestamp?: unknown;
    sources?: readonly unknown[];
}
interface Conversation {
    id: string;
    title: string;
    /** Places it under a day, when the list groups by day. */
    updatedAt?: number | string | Date;
    /** The host's own heading. Without `updatedAt`, or with `groupBy="group"`. */
    group?: string;
    /** Searched besides the title; where it matches, the words around the match are shown under the title. */
    text?: string;
    pinned?: boolean;
    archived?: boolean;
    /** A reply is being written: the line at the left breathes. */
    running?: boolean;
    unread?: boolean;
    icon?: React.ReactNode;
    /**
     * A quiet second line under the title: how many messages, the model, the time. One line, cut where it ends. While a
     * search shows the words it found, those stand here instead.
     */
    meta?: React.ReactNode;
}
interface ConversationListLabels {
    /** Name of the list. @defaultValue "Conversations" */
    list?: string;
    /** @defaultValue "Search conversations" */
    search?: string;
    /** @defaultValue "Today" */
    today?: string;
    /** @defaultValue "Yesterday" */
    yesterday?: string;
    /** @defaultValue "Previous 7 days" */
    week?: string;
    /** @defaultValue "Previous 30 days" */
    month?: string;
    /** @defaultValue "Pinned" */
    pinned?: string;
    /** @defaultValue "Archived" */
    archived?: string;
    /** @defaultValue "Running" */
    running?: string;
    /** @defaultValue "Unread" */
    unread?: string;
    /** @defaultValue "More" */
    more?: string;
    /** @defaultValue "Pin" */
    pin?: string;
    /** @defaultValue "Unpin" */
    unpin?: string;
    /** @defaultValue "Rename" */
    rename?: string;
    /** @defaultValue "Conversation title" */
    renameField?: string;
    /** @defaultValue "Archive" */
    archive?: string;
    /** @defaultValue "Unarchive" */
    unarchive?: string;
    /** @defaultValue "Delete" */
    delete?: string;
    /** @defaultValue (title) => `Deleted “${title}”` */
    deleted?: (title: string) => string;
    /** @defaultValue "Undo" */
    undo?: string;
    /** @defaultValue "Dismiss" */
    dismiss?: string;
    /** @defaultValue "No conversations yet" */
    empty?: string;
    /** @defaultValue "No matching conversations" */
    noMatches?: string;
    /** @defaultValue "Load more" */
    loadMore?: string;
    /** @defaultValue "Loading…" */
    loading?: string;
    /** @defaultValue "Could not load conversations" */
    error?: string;
    /** @defaultValue "Retry" */
    retry?: string;
    /** @defaultValue "Export as Markdown" */
    exportMarkdown?: string;
    /** @defaultValue "Export as JSON" */
    exportJson?: string;
    /** @defaultValue "Could not export the conversation" */
    exportFailed?: string;
    /** Headings in an exported Markdown file. @defaultValue "You", "Assistant" and "Sources" */
    you?: string;
    assistant?: string;
    sources?: string;
}
interface ConversationListProps {
    items: readonly Conversation[];
    activeId?: string;
    onSelect?: (id: string) => void;
    /** `day` when the items have times, else their `group`, else one run. */
    groupBy?: "day" | "group" | "none";
    /** What "today" is measured from. @defaultValue the time of rendering */
    now?: Date | number;
    /** For month names. @defaultValue "en-US" */
    locale?: string;
    /** A search field over the list. @defaultValue false */
    searchable?: boolean;
    query?: string;
    onQueryChange?: (query: string) => void;
    /** False when the host searches (a server): `items` are then shown as given, and only the words are marked. @defaultValue true */
    filter?: boolean;
    /** Leaving a callback out removes what would call it. */
    onRename?: (id: string, title: string) => void;
    onDelete?: (id: string) => void;
    /** Gives the deleted one back: the list then offers "Undo". The host should keep it until then. */
    onRestore?: (id: string) => void;
    onPin?: (id: string, pinned: boolean) => void;
    onArchive?: (id: string, archived: boolean) => void;
    /** The host's own rows in a conversation's menu: export, share, move. */
    actions?: (conversation: Conversation) => readonly ConversationMenuItem[];
    /**
     * With it a row's menu offers "Export as Markdown" and "Export as JSON": give what was said in that conversation,
     * now or when it has been fetched. The file is written and downloaded here.
     */
    exportConversation?: (id: string) => ConversationExport | Promise<ConversationExport>;
    /** @defaultValue both */
    exportFormats?: readonly ("markdown" | "json")[];
    hasMore?: boolean;
    /** Also asked by itself when the end comes into view. */
    onLoadMore?: () => void;
    loadingMore?: boolean;
    loading?: boolean;
    error?: React.ReactNode;
    onRetry?: () => void;
    /** Over the list: a "New chat" button. */
    header?: React.ReactNode;
    labels?: ConversationListLabels;
    className?: string;
}
/**
 * The reader's past conversations: grouped by day or by the host's headings, searched, renamed in place, pinned,
 * archived and deleted. The host holds the data and does the work; this draws it, two thousand rows as readily as
 * twenty. It fills the height it is given and scrolls inside it: in a `Sidebar`, a `Sheet` or a column of its own.
 */
declare function ConversationList({ items, activeId, onSelect, groupBy, now, locale, searchable: hasSearch, query: queryProp, onQueryChange, filter, onRename, onDelete, onRestore, onPin, onArchive, actions, exportConversation, exportFormats, hasMore, onLoadMore, loadingMore, loading, error, onRetry, header, labels, className, }: ConversationListProps): React.JSX.Element;

export { type Conversation, type ConversationExport, type ConversationExportMessage, ConversationList, type ConversationListLabels, type ConversationListProps, type ConversationMenuItem };
