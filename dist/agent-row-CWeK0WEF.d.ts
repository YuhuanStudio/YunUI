import { ReactNode } from 'react';

type AgentRowState = "pending" | "running" | "done" | "warning" | "failed" | "waiting" | "paused" | "cancelled";
type AgentAnswer = "allow" | "always" | "deny";
/** Attributes a host hangs on an answer's button, for its own styles, tests and analytics. */
type AgentAnswerAttributes = {
    [key: `data-${string}`]: string | undefined;
    [key: `aria-${string}`]: string | boolean | undefined;
    /** -1 keeps an answer out of the Tab order, where the host gives it a key of its own. */
    tabIndex?: number;
};
/** `true` draws each answer's number. A map draws the host's own hint instead, by answer id ("allow", "always", "deny" or its own). */
type AgentKeyHints = boolean | Readonly<Record<string, ReactNode>>;
/** An answer of the host's own, beside allow, always and deny. */
interface AgentExtraAnswer {
    /** Reported with the request's id; also the button's `data-agent-answer`. */
    id: string;
    label: string;
    disabled?: boolean;
    attributes?: AgentAnswerAttributes;
}

export type { AgentRowState as A, AgentAnswer as a, AgentExtraAnswer as b, AgentAnswerAttributes as c, AgentKeyHints as d };
