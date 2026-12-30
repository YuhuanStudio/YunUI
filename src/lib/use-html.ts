import { useMemo } from "react";

/** For `dangerouslySetInnerHTML`: React writes the markup again whenever the object is a new one, also for the same text. */
export function useHtml(html: string): { __html: string } {
    return useMemo(() => ({ __html: html }), [html]);
}
