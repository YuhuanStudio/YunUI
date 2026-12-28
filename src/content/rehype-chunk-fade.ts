/**
 * Marks the text that arrived since the previous render of a streaming Markdown answer, so it
 * can fade in (opacity + 1.5px blur, see `.yunui-chunk-a/b` in yunui.css).
 *
 * `state.prev` is the number of text characters (document order, outside code) that were on
 * screen after the last commit; the host updates it in an effect. Everything past it is wrapped in
 * one `yunui-chunk` element, which the renderer draws as a `span` keyed by where it starts: every tail is a
 * new element. A reused one is seen by the browser's layout-shift score as a box that moved to the next line.
 * The class alternates between two identical keyframes (`a`/`b`) per commit. `prev < 0` means "first render": nothing is marked, so a late-mounted
 * stream or a long existing answer never replays. Code (`pre`, `code`) is left alone because
 * the code components read their children as plain strings.
 */
export const CHUNK_TAG = "yunui-chunk";

export interface ChunkFadeState {
    prev: number;
    total: number;
    flip: boolean;
}

interface HNode {
    type: string;
    tagName?: string;
    value?: string;
    properties?: Record<string, unknown>;
    children?: HNode[];
}

export function rehypeChunkFade(state: ChunkFadeState) {
    return () => (tree: HNode) => {
        let count = 0;
        const from = state.prev < 0 ? Number.POSITIVE_INFINITY : state.prev;
        const cls = state.flip ? "yunui-chunk-a" : "yunui-chunk-b";
        const walk = (node: HNode) => {
            if (!node.children) return;
            if (node.type === "element" && (node.tagName === "pre" || node.tagName === "code")) return;
            const next: HNode[] = [];
            for (const child of node.children) {
                if (child.type === "text" && typeof child.value === "string") {
                    const start = count;
                    count += child.value.length;
                    if (count <= from) {
                        next.push(child);
                    } else {
                        const cut = Math.max(0, from - start);
                        if (cut > 0) next.push({ type: "text", value: child.value.slice(0, cut) });
                        next.push({
                            type: "element",
                            tagName: CHUNK_TAG,
                            properties: { className: [cls], dataAt: start + cut },
                            children: [{ type: "text", value: child.value.slice(cut) }],
                        });
                    }
                } else {
                    walk(child);
                    next.push(child);
                }
            }
            node.children = next;
        };
        walk(tree);
        state.total = count;
    };
}
