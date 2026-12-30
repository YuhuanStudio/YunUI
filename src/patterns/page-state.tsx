"use client";

import type { ElementType, ReactNode } from "react";
import { StateMessage, type StateMessageProps } from "../primitives/state-message";

interface PageLoadingStateProps {
    /** Optional text shown under the spinner. */
    message?: string;
    /** Less vertical room, for a loading line inside a panel or settings group. */
    compact?: boolean;
}

/** `StateMessage` for a page or panel that is loading. */
export function PageLoadingState({ message, compact }: PageLoadingStateProps) {
    return <StateMessage status="loading" size={compact ? "panel" : "section"} title={message} />;
}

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
export function PageErrorState({ message, onRetry, retryLabel, compact, details, detailsLabels }: PageErrorStateProps) {
    return <StateMessage status="error" size={compact ? "panel" : "section"} title={message} onRetry={onRetry} retryLabel={retryLabel} details={details} detailsLabels={detailsLabels} />;
}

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
export function PageEmptyState({ icon: Icon, title, description, action, compact }: PageEmptyStateProps) {
    return <StateMessage size={compact ? "panel" : "section"} icon={Icon && <Icon aria-hidden="true" />} title={title} description={description} action={action} />;
}
