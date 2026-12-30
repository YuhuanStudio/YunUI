// "ResizeObserver loop completed with undelivered notifications" is what a page hears when an observer's callback
// changes the size of something observed that was already looked at in this frame. Waiting a frame before every write
// would end it, and show each frame of a growing reply before it is scrolled to. So the write stays where it is, before
// the paint, and nothing is observed while it is made: the elements are watched again in the next frame, whose first
// report brings whatever changed in between. One observer for all, since what one writes changes what another watches.

type Run = (entries: ResizeObserverEntry[]) => void;

const watching = new Map<Element, Set<Run>>();
const sizes = new Map<Element, string>();
let observer: ResizeObserver | undefined;
let type: typeof ResizeObserver | undefined;
let paused = false;

const sizeOf = (entry: ResizeObserverEntry) => {
    const box = entry.borderBoxSize?.[0];
    const inner = entry.contentRect;
    return `${box?.inlineSize ?? ""} ${box?.blockSize ?? ""} ${inner?.width ?? ""} ${inner?.height ?? ""}`;
};

function resume() {
    paused = false;
    watching.forEach((_, element) => observer!.observe(element));
}

function report(entries: ResizeObserverEntry[]) {
    const jobs = new Map<Run, ResizeObserverEntry[]>();
    for (const entry of entries) {
        const size = sizeOf(entry);
        // watched again after a pause, and as it was
        if (sizes.get(entry.target) === size) continue;
        sizes.set(entry.target, size);
        watching.get(entry.target)?.forEach((run) => jobs.set(run, [...(jobs.get(run) ?? []), entry]));
    }
    if (!jobs.size) return;
    if (!paused) {
        paused = true;
        observer!.disconnect();
        requestAnimationFrame(resume);
    }
    jobs.forEach((own, run) => run(own));
}

/** Calls `run` with the elements given that changed size, before the paint. The same `run` for several gets them together. */
export function watchSizes(elements: readonly Element[], run: Run): () => void {
    if (type !== ResizeObserver) {
        type = ResizeObserver;
        observer = new ResizeObserver(report);
        paused = false;
    }
    const seen = observer!;
    for (const element of elements) {
        const runs = watching.get(element);
        if (runs) runs.add(run);
        else watching.set(element, new Set([run]));
        // a new one is owed its first report, also where another watches the same element
        sizes.delete(element);
        seen.unobserve?.(element);
        seen.observe(element);
    }
    return () => {
        for (const element of elements) {
            const runs = watching.get(element);
            runs?.delete(run);
            if (runs?.size) continue;
            watching.delete(element);
            sizes.delete(element);
            seen.unobserve?.(element);
        }
    };
}
