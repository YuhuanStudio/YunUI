// The first block in a language used to compile the whole grammar in one task (hundreds of regexes, each built and
// then compiled by the engine the first time it runs: 180-280 ms on a slow phone). Here the same work is done before
// the first colouring, a few milliseconds at a time, into the cache Shiki's JavaScript engine reads from.

/** How long one turn may run before the page gets a chance to answer a press and paint. */
const SLICE_MS = 8;
/** V8 compiles a regex when it first runs, not when it is made: each one is run once over a line of code. */
const SAMPLE = 'export const a = fn(1, "b") // c';

/** The patterns a grammar's own rules search with. The grammars it embeds compile as they are used, as before. */
export function grammarPatterns(registration: unknown): string[] {
    const found = new Set<string>();
    const walk = (node: unknown) => {
        if (!node || typeof node !== "object") return;
        for (const [key, value] of Object.entries(node)) {
            if (typeof value !== "string") walk(value);
            else if (key === "match" || key === "begin" || key === "end" || key === "while") found.add(value);
        }
    };
    walk(registration);
    return [...found];
}

const pause = () => new Promise<void>((done) => {
    const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
    if (scheduler?.yield) return void scheduler.yield().then(done);
    // without it, a message: timers that follow one another are held back 4 ms each, and there are many turns
    if (typeof MessageChannel === "undefined") return void setTimeout(done, 0);
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => { port1.close(); done(); };
    port2.postMessage(null);
});

export async function warmPatterns(patterns: readonly string[], cache: Map<string, RegExp | Error>, construct: (pattern: string) => RegExp) {
    let since = performance.now();
    for (const pattern of patterns) {
        if (cache.has(pattern)) continue;
        try {
            const regex = construct(pattern);
            regex.lastIndex = 0;
            regex.exec(SAMPLE);
            cache.set(pattern, regex);
        } catch {
            // left to Shiki, which says what is wrong with it
        }
        if (performance.now() - since < SLICE_MS) continue;
        await pause();
        since = performance.now();
    }
}
