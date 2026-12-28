import * as React from 'react';

type CalloutType = "note" | "tip" | "important" | "warning" | "caution" | "success";
interface CalloutBlockProps {
    type: CalloutType;
    title?: string;
    children: React.ReactNode;
    className?: string;
}
/**
 * An aside in a text (note / tip / important / warning / caution / success): no box. The short line at the left, grown
 * to the aside's height in the kind's colour and clear of any edge, then a glyph and a word in that ink and the text
 * in ordinary ink. (A message of an app, not of an article, is an `Alert`.)
 */
declare function CalloutBlock({ type, title, children, className, }: CalloutBlockProps): React.JSX.Element;
/**
 * Parse a GitHub-style callout marker (`[!NOTE] optional title`) from the first
 * line of a blockquote. Returns `{ type: null }` when the line isn't a callout.
 */
declare function parseCalloutType(text: string): {
    type: CalloutType | null;
    title: string | null;
};

export { CalloutBlock as C, type CalloutBlockProps as a, type CalloutType as b, parseCalloutType as p };
