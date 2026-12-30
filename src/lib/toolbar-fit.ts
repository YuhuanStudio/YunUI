// How a Toolbar makes room for its items that may give way (`ToolbarItem` with `truncate` or `priority`). Written to
// the DOM before the paint and never through React state, so nothing flickers. Each run starts from the whole bar and
// takes the same steps, so the same room always gives the same picture and a resize cannot loop.

export interface ToolbarFitInfo {
    label: string;
    icon?: unknown;
    pressed?: boolean;
    disabled?: boolean;
}
export type ToolbarFitElement = HTMLButtonElement & { yunuiToolbarItem?: ToolbarFitInfo };

/** The narrowest words are cut to before something else gives way. */
const LEAST = 72;
const CONTROL = "button, a[href], [role=button]";

export function fitToolbar(root: HTMLElement) {
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-toolbar-fit]"));
    const more = root.querySelector<HTMLElement>("[data-toolbar-more]");
    for (const item of items) {
        item.removeAttribute("data-fit");
        item.style.maxWidth = "";
        if (item.hasAttribute("data-fit-title")) {
            item.removeAttribute("title");
            item.removeAttribute("data-fit-title");
        }
    }
    root.querySelectorAll("[data-toolbar-capsule][data-fit]").forEach((capsule) => capsule.removeAttribute("data-fit"));
    more?.removeAttribute("data-shown");
    if (!items.length) return;
    root.setAttribute("data-fitted", "");

    // the room there is, then the room everything would like
    const room = root.offsetWidth;
    const before = [root.style.width, root.style.maxWidth, root.style.flex];
    root.style.width = "max-content";
    root.style.maxWidth = "none";
    root.style.flex = "0 0 auto";
    // words on their own give way first, by the stylesheet: counted here as already cut
    const words = Array.from(root.querySelectorAll<HTMLElement>("[data-toolbar-capsule]")).filter((capsule) => !capsule.querySelector(CONTROL) && capsule.offsetWidth > LEAST);
    words.forEach((capsule) => (capsule.style.maxWidth = `${LEAST}px`));
    const over = () => root.offsetWidth - room;

    if (room > 0 && over() > 0) {
        const rank = (item: HTMLElement) => Number(item.getAttribute("data-toolbar-priority") ?? 0);
        // lowest priority first; among equals the one nearest the end
        const order = items.map((item, at) => ({ item, at })).sort((a, b) => rank(a.item) - rank(b.item) || b.at - a.at).map((each) => each.item);
        const cut: HTMLElement[] = [];
        for (const item of order) {
            if (over() <= 0) break;
            if (!item.hasAttribute("data-toolbar-truncate")) continue;
            const width = item.offsetWidth;
            if (width <= LEAST) continue;
            item.style.maxWidth = `${Math.max(LEAST, width - over())}px`;
            cut.push(item);
        }
        const mayLeave = order.filter((item) => item.hasAttribute("data-toolbar-priority"));
        for (const item of mayLeave) {
            if (over() <= 0) break;
            if (!item.hasAttribute("data-toolbar-icon")) continue;
            item.setAttribute("data-fit", "icon");
            item.style.maxWidth = "";
            if (!item.title) {
                item.title = item.getAttribute("data-toolbar-fit")!;
                item.setAttribute("data-fit-title", "");
            }
        }
        if (more && over() > 0 && mayLeave.length) {
            more.setAttribute("data-shown", "");
            for (const item of mayLeave) {
                if (over() <= 0) break;
                item.setAttribute("data-fit", "more");
                const capsule = item.closest("[data-toolbar-capsule]");
                if (capsule && Array.from(capsule.querySelectorAll(CONTROL)).every((each) => each.getAttribute("data-fit") === "more")) capsule.setAttribute("data-fit", "more");
            }
        }
        // what left may have freed more than was needed: cut words get it back
        for (const item of cut.reverse()) {
            if (over() >= 0 || !item.style.maxWidth) continue;
            item.style.maxWidth = `${parseFloat(item.style.maxWidth) - over()}px`;
        }
    }
    words.forEach((capsule) => (capsule.style.maxWidth = ""));
    [root.style.width, root.style.maxWidth, root.style.flex] = before;
}
