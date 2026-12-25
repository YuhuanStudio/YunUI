"use client";

// Demos that hand a function to a component: a server-rendered MDX page cannot, so they live here.
import { useState } from "react";
import { Alert, Badge, Button } from "yunui";

export function BadgeRemoveDemo({ tags, removeLabel = "Remove", resetLabel = "Reset" }: { tags: string[]; removeLabel?: string; resetLabel?: string }) {
    const [left, setLeft] = useState(tags);
    return (
        <div className="flex flex-wrap items-center gap-2">
            {left.map((tag) => (
                <Badge key={tag} size="md" removeLabel={`${removeLabel} ${tag}`} onRemove={() => setLeft(left.filter((t) => t !== tag))}>{tag}</Badge>
            ))}
            {left.length < tags.length && <Button variant="ghost" size="xs" onClick={() => setLeft(tags)}>{resetLabel}</Button>}
        </div>
    );
}

export function AlertActionsDemo({ title, body, meta, action, dismissLabel, resetLabel }: { title: string; body: string; meta: string; action: string; dismissLabel: string; resetLabel: string }) {
    const [shown, setShown] = useState(true);
    if (!shown) return <Button variant="secondary" size="sm" onClick={() => setShown(true)}>{resetLabel}</Button>;
    return (
        <div className="w-full max-w-lg">
            <Alert titleInline title={title} meta={meta} actions={<Button variant="secondary" size="sm">{action}</Button>} onDismiss={() => setShown(false)} dismissLabel={dismissLabel}>{body}</Alert>
        </div>
    );
}
