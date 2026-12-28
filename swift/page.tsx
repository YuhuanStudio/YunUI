// Draws one look of one component, for `capture.mjs`.
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { specs } from "./specs";

declare global { interface Window { specs: typeof specs; draw: (name: string, look: Record<string, string>, words?: Record<string, string>, width?: number) => void } }
window.specs = specs;
let root: Root | null = null;
window.draw = (name, look, words, width) => {
    root?.unmount();
    document.body.replaceChildren();
    const host = document.body.appendChild(document.createElement("div"));
    const s = specs[name]!, wide = width ?? s.width;
    host.id = "case";
    host.style.cssText = `margin:24px;width:${wide ? `${wide}px` : "max-content"}`;
    root = createRoot(host);
    flushSync(() => root!.render(s.render(look, words ?? s.words ?? {}, (slot) => s.free?.includes(slot) ? <span data-slot={slot} data-free="" style={{ width: 40, height: 20, display: "block" }} /> : <span data-slot={slot} style={{ width: 12, height: 12, display: "block" }} />)));
};
