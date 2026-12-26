// One clock for every relative time on the page: one timer, one view observer and one watch on the page's language,
// however many dates there are. Only the ones in view are repainted, and with none in view there is no timer.

type Paint = () => void;

const EVERY = 15_000;
const all = new Map<Element, Paint>();
const inView = new Set<Element>();
let timer: ReturnType<typeof setInterval> | undefined;
let view: IntersectionObserver | undefined;
let language: MutationObserver | undefined;

const paintSeen = () => inView.forEach((el) => all.get(el)?.());
const onShown = () => {
    if (!document.hidden) paintSeen();
};

function arm() {
    if (inView.size && timer === undefined) timer = setInterval(() => { if (!document.hidden) paintSeen(); }, EVERY);
    else if (!inView.size && timer !== undefined) {
        clearInterval(timer);
        timer = undefined;
    }
}

export function watchTime(el: Element, paint: Paint): () => void {
    if (!all.size) {
        if (typeof IntersectionObserver !== "undefined") {
            view = new IntersectionObserver((entries) => {
                for (const { target, isIntersecting } of entries) {
                    if (!isIntersecting) inView.delete(target);
                    else if (all.has(target)) {
                        inView.add(target);
                        all.get(target)!();
                    }
                }
                arm();
            });
        }
        // a language switched in place, without a reload
        language = typeof MutationObserver === "undefined" ? undefined : new MutationObserver(() => all.forEach((each) => each()));
        language?.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
        document.addEventListener("visibilitychange", onShown);
    }
    all.set(el, paint);
    if (view) view.observe(el);
    else inView.add(el);
    paint();
    arm();
    return () => {
        all.delete(el);
        inView.delete(el);
        view?.unobserve(el);
        arm();
        if (all.size) return;
        view?.disconnect();
        view = undefined;
        language?.disconnect();
        document.removeEventListener("visibilitychange", onShown);
    };
}
