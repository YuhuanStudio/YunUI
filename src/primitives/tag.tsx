"use client";

import * as React from "react";
import { Badge } from "./badge";

interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
    /** Show a remove (×) button and call this when it's pressed. */
    onRemove?: () => void;
    /** Accessible label for the remove button (English default). */
    removeLabel?: string;
}

/** A small label, optionally removable: `Badge` at `size="md"`. Use `Badge` for non-interactive status text. */
export function Tag(props: TagProps) {
    return <Badge size="md" {...props} />;
}
