"use client";

import type { HTMLAttributes } from "react";
import { StateMessage } from "./state-message";

interface PageLoaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    /** Primary loading message shown under the spinner. */
    title?: string;
    /** Secondary, lighter message under the title. */
    subtitle?: string;
}

/** `StateMessage` for a whole screen that is loading. */
export function PageLoader({ title, subtitle, ...props }: PageLoaderProps) {
    return <StateMessage status="loading" size="screen" title={title} description={subtitle} {...props} />;
}
