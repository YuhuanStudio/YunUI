// A theme changes every colour on the page. With transitions on, each element animates to its new one: thousands of
// transitions, their events, and old and new colours side by side for a moment. So none start, whoever changes the
// theme (next-themes, `applyTheme`, the host's own line of code): one observer on <html> runs before the browser
// restyles, and holds transitions for that restyle.
//
// Neither the hold nor giving it back may cost a second restyle of the page. WebKit restyles everything when a sheet
// is adopted or dropped, so one sheet is adopted at the first change (inside the restyle that happens then anyway)
// and stays: its rules apply under an attribute of <html>, which is all that is put on and taken off. A browser then
// looks again only at what those rules could match: the selectors that give a transition, never "everything" unless
// a rule that applies says so.
//
// A shadow root has stylesheets of its own, out of reach of the page's rules: it gets a hold of its own, on its host.

const STILL = "data-yunui-still";
const HELD = "{transition:none!important}";
const ATTRIBUTES = ["data-theme", "data-brand", "data-accent", "data-neutral", "data-accent-source"];
const CLASSES = ["dark", "light", "true-black"];

/** The page, or a shadow root: where the rules are read from and the hold is put. */
type Tree = Document | ShadowRoot;
interface Hold {
    sheet: CSSStyleSheet | null;
    builtFor: string;
    held: number;
    /** The media queries the rules read so far stand under: a change in one is a change in what transitions. */
    queries: string[];
}
const holds = new WeakMap<Tree, Hold>();
const holdOf = (tree: Tree): Hold => {
    let one = holds.get(tree);
    if (!one) holds.set(tree, (one = { sheet: null, builtFor: "", held: 0, queries: [] }));
    return one;
};
/** The shadow roots a provider has named. */
const inside = new Map<ShadowRoot, number>();

const applies = (query: string) => typeof matchMedia !== "function" || matchMedia(query).matches;

/** The selectors of every rule in force that gives a transition, nested ones with their parent's written out. */
function collect(rules: CSSRuleList, parent: string, found: Set<string>, queries: string[]) {
    for (const rule of Array.from(rules)) {
        const { selectorText, style, cssRules, styleSheet, media } = rule as CSSStyleRule & { styleSheet?: CSSStyleSheet; media?: MediaList };
        const query = media?.mediaText;
        if (query) {
            if (!queries.includes(query)) queries.push(query);
            // the reset for less motion gives `*` a transition: held regardless, it would restyle everything
            if (!applies(query)) continue;
        }
        let selector = parent;
        if (selectorText !== undefined) {
            selector = !parent ? selectorText : selectorText.includes("&") ? selectorText.replaceAll("&", `:is(${parent})`) : `:is(${parent}) ${selectorText}`;
        }
        // a rule inside a rule has declarations of its own without a selector: its parent's
        if (selector && style && (style.transition || style.transitionProperty || style.transitionDuration) && style.transition !== "none" && style.transitionProperty !== "none" && style.transitionDuration !== "0s") found.add(selector);
        // brought in by `@import`: from another origin (web fonts) it cannot be read, and is left out
        if (styleSheet) {
            try { collect(styleSheet.cssRules, "", found, queries); } catch { /* unreadable */ }
        }
        if (cssRules?.length) collect(cssRules, selector, found, queries);
    }
}

/** A selector list, cut at its own commas. */
function each(list: string): string[] {
    const out: string[] = [];
    let depth = 0;
    let from = 0;
    for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (c === "\\") i++;
        else if (c === "(" || c === "[") depth++;
        else if (c === ")" || c === "]") depth--;
        else if (c === "," && !depth) {
            out.push(list.slice(from, i));
            from = i + 1;
        }
    }
    out.push(list.slice(from));
    return out.map((one) => one.trim());
}

/** `selector` while <html> (or the shadow root's host) says to hold still: matched below it, or itself. */
function under(selector: string, shadow: boolean): string {
    // `:is()` takes no pseudo-element: it goes after
    const pseudo = /(::[\w-]+|:before|:after)$/.exec(selector)?.[0] ?? "";
    let base = selector.slice(0, selector.length - pseudo.length);
    if (!base || /[\s>+~]$/.test(base)) base += "*";
    // the host itself is styled by the tree it stands in
    if (shadow) return base.includes(":host") ? "" : `:host([${STILL}]) :is(${base})${pseudo}${HELD}`;
    return `html[${STILL}] :is(${base})${pseudo}${HELD}\nhtml[${STILL}]:is(${base})${pseudo}${HELD}`;
}

/** The sheet, written again only if the tree's stylesheets have changed since. */
function holdSheet(tree: Tree): CSSStyleSheet {
    const hold = holdOf(tree);
    const sheets = [...Array.from(tree.styleSheets), ...tree.adoptedStyleSheets.filter((one) => one !== hold.sheet)];
    hold.sheet ??= new CSSStyleSheet();
    let key = `${sheets.length}`;
    const readable: CSSStyleSheet[] = [];
    let unknown = false;
    for (const sheet of sheets) {
        try {
            key += `,${sheet.cssRules.length}`;
            readable.push(sheet);
        } catch {
            // a linked sheet from another origin: fonts give no transitions, anything else might, so then all is held
            if (!/font|typekit/i.test(sheet.href ?? "")) unknown = true;
        }
    }
    key += `,${unknown},${hold.queries.map(applies).join("")}`;
    if (key === hold.builtFor) return hold.sheet;
    hold.queries = [];
    // (a style of an element's own is in no sheet)
    const found = new Set(['[style*="transition"]']);
    for (const sheet of readable) collect(sheet.cssRules, "", found, hold.queries);
    if (unknown) found.add("*").add("::before").add("::after");
    // one rule each: a selector this browser cannot take back is dropped alone
    hold.sheet.replaceSync([...found].flatMap(each).map((one) => under(one, tree !== document)).join("\n"));
    hold.builtFor = `${key.slice(0, key.lastIndexOf(",") + 1)}${hold.queries.map(applies).join("")}`;
    return hold.sheet;
}

const supported = () => typeof document !== "undefined" && typeof requestAnimationFrame !== "undefined" && !!document.adoptedStyleSheets;

/**
 * No transitions until the change in hand has been styled and painted, on the page and in every shadow root given to
 * `YunUIProvider`. A theme set on `<html>` or on the host of such a root needs no call; one that is set anywhere else
 * does: call this just before. `roots` adds shadow roots no provider knows.
 */
export function holdTransitions(roots: readonly ShadowRoot[] = []): void {
    if (!supported()) return;
    const trees = new Set<Tree>([document, ...inside.keys(), ...roots]);
    for (const tree of trees) {
        const hold = holdOf(tree);
        const sheet = holdSheet(tree);
        if (!tree.adoptedStyleSheets.includes(sheet)) tree.adoptedStyleSheets = [...tree.adoptedStyleSheets, sheet];
        const root = tree === document ? document.documentElement : (tree as ShadowRoot).host;
        if (hold.held++ === 0) root.setAttribute(STILL, "");
        // two frames: a host sets its class in an effect, one after the press
        requestAnimationFrame(() => requestAnimationFrame(() => {
            if (--hold.held === 0) root.removeAttribute(STILL);
        }));
    }
}

/** What of <html> makes a theme. Hosts keep other things there too: those change no colours. */
function themeOf(root: Element) {
    return [...CLASSES.map((name) => root.classList.contains(name)), ...ATTRIBUTES.map((name) => root.getAttribute(name))].join("|");
}

/** Holds transitions whenever the theme written on `root` changes. */
function watch(root: Element): MutationObserver {
    let theme = themeOf(root);
    const observer = new MutationObserver(() => {
        const next = themeOf(root);
        if (next === theme) return;
        theme = next;
        holdTransitions();
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class", ...ATTRIBUTES] });
    return observer;
}

/** Written ahead, while nothing else is wanted: reading the stylesheets is then not part of the change. */
function ahead(tree: Tree) {
    const write = () => { if (supported()) holdSheet(tree); };
    if (typeof requestIdleCallback === "function") requestIdleCallback(write);
    else setTimeout(write, 1000);
}

let watching = false;
/** One observer for the page, from the first time a component's module runs in a browser. */
export function watchTheme(): void {
    if (watching || typeof window === "undefined" || typeof MutationObserver === "undefined") return;
    watching = true;
    watch(document.documentElement);
    if (document.readyState === "complete") ahead(document);
    else window.addEventListener("load", () => ahead(document), { once: true });
}

/** The same for components in shadow roots, whose theme may stand on the root's host. Returns how to stop. */
export function holdInside(roots: readonly ShadowRoot[]): () => void {
    if (typeof MutationObserver === "undefined") return () => {};
    const observers = roots.map((root) => {
        inside.set(root, (inside.get(root) ?? 0) + 1);
        ahead(root);
        return watch(root.host);
    });
    return () => {
        observers.forEach((observer) => observer.disconnect());
        for (const root of roots) {
            const left = inside.get(root)! - 1;
            if (left) inside.set(root, left);
            else inside.delete(root);
        }
    };
}
