// A theme changes every colour on the page. With transitions on, each element animates to its new one: thousands of
// transitions, their events, and old and new colours side by side for a moment. So none start, whoever changes the
// theme (next-themes, `applyTheme`, the host's own line of code): one observer on <html> runs before the browser
// restyles, and holds transitions for that restyle.
//
// Neither the hold nor giving it back may cost a second restyle of the page. WebKit restyles everything when a sheet
// is adopted or dropped, so one sheet is adopted at the first change (inside the restyle that happens then anyway)
// and stays: its rules apply under an attribute of <html>, which is all that is put on and taken off. A browser then
// looks again only at what those rules could match: the selectors that give a transition, never "everything" unless
// a rule that applies says so. Not exported.

const STILL = "data-yunui-still";
const HELD = "{transition:none!important}";
const ATTRIBUTES = ["data-theme", "data-brand", "data-accent", "data-neutral", "data-accent-source"];
const CLASSES = ["dark", "light", "true-black"];

let hold: CSSStyleSheet | null = null;
let builtFor = "";
let held = 0;
/** The media queries the rules read so far stand under: a change in one is a change in what transitions. */
let queries: string[] = [];

const applies = (query: string) => typeof matchMedia !== "function" || matchMedia(query).matches;

/** The selectors of every rule in force that gives a transition, nested ones with their parent's written out. */
function collect(rules: CSSRuleList, parent: string, found: Set<string>) {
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
            try { collect(styleSheet.cssRules, "", found); } catch { /* unreadable */ }
        }
        if (cssRules?.length) collect(cssRules, selector, found);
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

/** `selector` while <html> says to hold still: matched below <html>, or <html> itself. */
function under(selector: string): string {
    // `:is()` takes no pseudo-element: it goes after
    const pseudo = /(::[\w-]+|:before|:after)$/.exec(selector)?.[0] ?? "";
    let base = selector.slice(0, selector.length - pseudo.length);
    if (!base || /[\s>+~]$/.test(base)) base += "*";
    return `html[${STILL}] :is(${base})${pseudo}${HELD}\nhtml[${STILL}]:is(${base})${pseudo}${HELD}`;
}

/** The sheet, written again only if the page's stylesheets have changed since. */
function holdSheet(): CSSStyleSheet {
    const sheets = [...Array.from(document.styleSheets), ...document.adoptedStyleSheets.filter((one) => one !== hold)];
    hold ??= new CSSStyleSheet();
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
    key += `,${unknown},${queries.map(applies).join("")}`;
    if (key === builtFor) return hold;
    queries = [];
    // (a style of an element's own is in no sheet)
    const found = new Set(['[style*="transition"]']);
    for (const sheet of readable) collect(sheet.cssRules, "", found);
    if (unknown) found.add("*").add("::before").add("::after");
    // one rule each: a selector this browser cannot take back is dropped alone
    hold.replaceSync([...found].flatMap(each).map(under).join("\n"));
    builtFor = `${key.slice(0, key.lastIndexOf(",") + 1)}${queries.map(applies).join("")}`;
    return hold;
}

const supported = () => typeof document !== "undefined" && typeof requestAnimationFrame !== "undefined" && !!document.adoptedStyleSheets;

/** No transitions until the change in hand has been styled and painted. */
export function holdTransitions(): void {
    if (!supported()) return;
    const sheet = holdSheet();
    if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    const root = document.documentElement;
    if (held++ === 0) root.setAttribute(STILL, "");
    // two frames: a host sets its class in an effect, one after the press
    requestAnimationFrame(() => requestAnimationFrame(() => {
        if (--held === 0) root.removeAttribute(STILL);
    }));
}

/** What of <html> makes a theme. Hosts keep other things there too: those change no colours. */
function themeOf(root: Element) {
    return [...CLASSES.map((name) => root.classList.contains(name)), ...ATTRIBUTES.map((name) => root.getAttribute(name))].join("|");
}

let watching = false;
/** One observer for the page, from the first time a component's module runs in a browser. */
export function watchTheme(): void {
    if (watching || typeof window === "undefined" || typeof MutationObserver === "undefined") return;
    watching = true;
    const root = document.documentElement;
    let theme = themeOf(root);
    new MutationObserver(() => {
        const next = themeOf(root);
        if (next === theme) return;
        theme = next;
        holdTransitions();
    }).observe(root, { attributes: true, attributeFilter: ["class", ...ATTRIBUTES] });
    // written ahead, while nothing else is wanted: reading the stylesheets is then not part of the change
    const ahead = () => { if (supported()) holdSheet(); };
    const later = () => (typeof requestIdleCallback === "function" ? requestIdleCallback(ahead) : setTimeout(ahead, 1000));
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
}
