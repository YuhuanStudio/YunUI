import { ReactNode } from 'react';

/** One button of the host's own beside a picture or a sound: it does something (`onSelect`) or leads somewhere (`href`). */
type MediaAction = {
    key: string;
    /** Its name and tooltip. */
    label: string;
    icon: ReactNode;
} & ({
    onSelect: () => void;
    href?: never;
} | {
    href: string;
    onSelect?: never;
});

export type { MediaAction as M };
