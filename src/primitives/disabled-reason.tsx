"use client";

import * as React from "react";

// What a button with a `disabledReason` shares with `IconButton`. It is not `disabled`, so that it stays in the Tab
// order and can be asked why; it only refuses to be pressed. The words and their bubble are fetched by the first such
// button: a lone Button pays only for the refusing.

// a part that cannot be had leaves a button that is off without saying why, not an error
const Words = React.lazy(() => import("./reason-tip").catch(() => ({ default: () => null as never })));

/** The props that turn a press away. They go after the host's own. */
export const refuse = (id: string, props: React.ButtonHTMLAttributes<HTMLButtonElement>) => ({
    "aria-disabled": true,
    "data-why": "",
    "aria-describedby": [props["aria-describedby"], id].join(" ").trim(),
    // Enter, Space and submitting a form all arrive as a click: no submit, no link, and the row around it is not pressed
    onClick: (event: React.SyntheticEvent) => {
        event.preventDefault();
        event.stopPropagation();
    },
    // the host's own handlers, a menu trigger's among them, are not told: a disabled button hears nothing
    onPointerDown: undefined,
    onKeyDown: undefined,
});

/** The words for a screen reader and the bubble. Stands right after the button. */
export function Reason(props: { id: string; reason: React.ReactNode; tip?: React.ReactNode }) {
    return (
        <React.Suspense>
            <Words {...props} />
        </React.Suspense>
    );
}
