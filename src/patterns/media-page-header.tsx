"use client";

import { type ElementType, type ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { StateMessage } from "../primitives/state-message";
import { Alert } from "../primitives/alert";
import { Button } from "../primitives/button";
import { PageHeader } from "./page-header";
import { useYunUI } from "../adapters/context";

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
    stats?: { label: string; value: string | number }[];
}

/** Media library page header with a title, description, sync button, error banner, and optional stats. */
export function MediaPageHeader({ title, description, isSyncing, syncError, onSync, stats }: MediaPageHeaderProps) {
    const t = useYunUI().useT("components.mediaPageHeader");

    return (
        <div className="space-y-3">
            <PageHeader
                title={title}
                description={description}
                actions={
                    <Button variant="secondary" size="sm" onClick={onSync} disabled={isSyncing}>
                        <RefreshCw size={14} aria-hidden className={isSyncing ? "animate-spin motion-reduce:animate-none" : undefined} />
                        {isSyncing ? t("syncing") : t("sync")}
                    </Button>
                }
            />

            {syncError && <Alert variant="error" className="text-ui">{syncError}</Alert>}

            {stats && stats.length > 0 && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-ui text-muted-foreground">
                    {stats.map((stat, index) => (
                        <div key={index} className="flex items-center gap-1">
                            <span className="font-medium tabular-nums text-foreground">{stat.value}</span>
                            <span>{stat.label}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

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
export function MediaEmptyState({ icon: Icon, title, description, action }: MediaEmptyStateProps) {
    return <StateMessage icon={<Icon aria-hidden="true" />} title={title} description={description} action={action} />;
}

/** `StateMessage` for a media page that is loading (falls back to the i18n default). */
export function MediaLoadingState({ message }: { message?: string }) {
    const t = useYunUI().useT("components.mediaPageHeader");
    return <StateMessage status="loading" title={message ?? t("loading")} />;
}

/** `StateMessage` for a media page that failed, with an optional retry. */
export function MediaErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
    const t = useYunUI().useT("components.mediaPageHeader");
    return <StateMessage status="error" title={t("error")} description={message} onRetry={onRetry} retryLabel={t("retry")} />;
}
