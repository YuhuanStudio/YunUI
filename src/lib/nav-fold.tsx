"use client";

// Rows inside a folding row of navigation (Sidebar, NavItem). Shut, the rows fold away around the one that is kept
// (where you are), which stays where it was: the answer to "where am I" is never folded away. Not exported.

import * as React from "react";
import { onDemand } from "./on-demand";

export function NavFold({ folded, children }: { folded: boolean; children: React.ReactNode }) {
    return (
        <div className="yunui-fold" data-folded={folded ? "" : undefined} inert={folded || undefined}>
            <div className="yunui-fold-body">{children}</div>
        </div>
    );
}

const load = onDemand(() => import("./nav-flyout"));
type FlyoutProps = { title: React.ReactNode; trigger: React.ReactElement; children: React.ReactNode };

function Flyout(props: FlyoutProps) {
    const found = React.use(load());
    return found ? <found.NavFlyoutCard {...props} /> : props.trigger;
}

/** In a rail a folder opens beside itself: a hover card with its rows. Fetched when there is a rail; the row is there meanwhile. */
export function NavFlyout(props: FlyoutProps) {
    return (
        <React.Suspense fallback={props.trigger}>
            <Flyout {...props} />
        </React.Suspense>
    );
}
