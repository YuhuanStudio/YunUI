// A language is hundreds of regexes, each built and then compiled by the engine the first time it runs. Colouring the
// first block used to do that in one task: 180-280 ms on a slow phone, over a second for TSX in WebKit. Here a run that
// meets rules not compiled yet stops, has just those compiled a few milliseconds at a time, and starts again. A run is
// short once its rules are there, and what the code does not use (four in ten rules of TSX) is never compiled.

/** How long one turn may run before the page gets a chance to answer a press and paint. */
const SLICE_MS = 8;
/** V8 compiles a regex when it first runs, not when it is made: each one is run once over a line of code. */
const SAMPLE = 'export const a = fn(1, "b") // c';

type RegexCache = Map<string, RegExp | Error>;

class Uncompiled extends Error {
    constructor(readonly patterns: string[]) { super("rules to compile first"); }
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

/**
 * Shiki's regex engine, with runs that give way. `run(work)` calls the synchronous `work` as often as it takes to
 * have every rule it asks for compiled; one runs at a time, in the order they were asked for, so the first block on a
 * page does not wait for the languages of those after it. Outside `run` the engine is as it was.
 */
export function yieldingEngine<Engine extends { createScanner: (patterns: never) => unknown }>(engine: Engine, cache: RegexCache, construct: (pattern: string) => RegExp) {
    let giving = false;
    // tried once: one that cannot be built is left to Shiki, which says what is wrong with it
    const tried = new Set<string>();
    let since = 0;
    const turn = async () => {
        if (performance.now() - since < SLICE_MS) return;
        await pause();
        since = performance.now();
    };
    const yielding: Engine = {
        ...engine,
        createScanner(patterns: never) {
            if (giving) {
                const missing = (patterns as unknown[]).filter((one): one is string => typeof one === "string" && !cache.has(one) && !tried.has(one));
                if (missing.length) throw new Uncompiled(missing);
            }
            return engine.createScanner(patterns);
        },
    };
    let last: Promise<unknown> = Promise.resolve();
    const run = <Result>(work: () => Result): Promise<Result> => {
        const mine = last.then(async () => {
            since = performance.now();
            for (;;) {
                let missing: string[];
                giving = true;
                try {
                    return work();
                } catch (error) {
                    if (!(error instanceof Uncompiled)) throw error;
                    missing = error.patterns;
                } finally {
                    giving = false;
                }
                for (const pattern of missing) {
                    tried.add(pattern);
                    try {
                        const regex = construct(pattern);
                        regex.lastIndex = 0;
                        regex.exec(SAMPLE);
                        cache.set(pattern, regex);
                    } catch { /* see `tried` */ }
                    await turn();
                }
            }
        });
        last = mine.catch(() => {});
        return mine;
    };
    return { engine: yielding, run };
}
