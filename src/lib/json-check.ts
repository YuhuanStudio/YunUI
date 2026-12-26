// Reads JSON text for an editor: where it goes wrong, which line each value starts on, and the same text laid out
// again. The browser's own parser says the first differently in every engine and the rest not at all.

export type JsonErrorCode = "value" | "name" | "colon" | "comma" | "string" | "escape" | "number" | "end" | "depth";
export type JsonPath = readonly (string | number)[];

export interface JsonSyntaxError {
    code: JsonErrorCode;
    /** Index into the text. */
    position: number;
    /** Both from 1. */
    line: number;
    column: number;
}

export interface JsonScan {
    error?: JsonSyntaxError;
    /** The line a value starts on; a path that is not there gives its nearest parent's. */
    lineOf: (path: JsonPath) => number;
    /** Two spaces a level, every name, string and number exactly as written (a long id keeps its digits). */
    formatted?: string;
}

const DEPTH = 500;

export function scanJson(text: string): JsonScan {
    let at = 0;
    const lines = new Map<string, number>();
    const out: string[] = [];
    let counted = 0;
    let line = 1;
    const lineAt = (position: number) => {
        // asked for in order as the scan moves on; only the error may look back
        if (position < counted) return text.slice(0, position).split("\n").length;
        for (; counted < position; counted += 1) if (text[counted] === "\n") line += 1;
        return line;
    };
    class Stop { constructor(readonly code: JsonErrorCode, readonly position: number) {} }
    const stop = (code: JsonErrorCode, position = at): never => { throw new Stop(code, position); };
    const space = () => {
        while (text[at] === " " || text[at] === "\n" || text[at] === "\t" || text[at] === "\r") at += 1;
    };
    const string = () => {
        const from = at;
        for (at += 1; at < text.length; at += 1) {
            const c = text[at];
            if (c === '"') return text.slice(from, ++at);
            if (c === "\\") {
                const next = text[at + 1];
                if (next === "u" && /^[0-9a-fA-F]{4}$/.test(text.slice(at + 2, at + 6))) at += 5;
                else if (next !== undefined && '"\\/bfnrt'.includes(next)) at += 1;
                else stop("escape");
            } else if (c < " ") stop(c === "\n" ? "string" : "escape", c === "\n" ? from : at);
        }
        return stop("string", from);
    };
    const word = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y;
    const value = (path: (string | number)[], indent: string) => {
        space();
        lines.set(JSON.stringify(path), lineAt(at));
        const c = text[at];
        if (c === '"') { out.push(string()); return; }
        if (c === "{" || c === "[") {
            if (path.length >= DEPTH) stop("depth");
            const object = c === "{";
            const close = object ? "}" : "]";
            const inner = `${indent}  `;
            at += 1;
            space();
            if (text[at] === close) { at += 1; out.push(c + close); return; }
            out.push(c, "\n");
            for (let index = 0; ; index += 1) {
                out.push(inner);
                let key: string | number = index;
                if (object) {
                    space();
                    if (text[at] !== '"') stop("name");
                    const name = string();
                    key = JSON.parse(name) as string;
                    space();
                    if (text[at] !== ":") stop("colon");
                    at += 1;
                    out.push(name, ": ");
                }
                value([...path, key], inner);
                space();
                if (text[at] === close) { at += 1; out.push("\n", indent, close); return; }
                if (text[at] !== ",") stop("comma");
                at += 1;
                out.push(",\n");
            }
        }
        word.lastIndex = at;
        const found = word.exec(text)?.[0];
        if (!found) stop(c === "-" || (c >= "0" && c <= "9") ? "number" : "value");
        at += found!.length;
        // "01" and "1x" are one bad number, not a good one with something after it
        if (/[\w.+-]/.test(text[at] ?? "")) stop(/[\d-]/.test(c) ? "number" : "value", at - found!.length);
        out.push(found!);
    };

    const lineOf = (path: JsonPath) => {
        for (let length = path.length; length >= 0; length -= 1) {
            const found = lines.get(JSON.stringify(path.slice(0, length)));
            if (found !== undefined) return found;
        }
        return 1;
    };
    try {
        value([], "");
        space();
        if (at < text.length) stop("end");
        return { lineOf, formatted: out.join("") };
    } catch (stopped) {
        if (!(stopped instanceof Stop)) throw stopped;
        // a text that just ends is wrong where it ends, not after its last line break
        const position = stopped.position >= text.length ? text.trimEnd().length : stopped.position;
        const before = text.slice(0, position).split("\n");
        return { lineOf, error: { code: stopped.code, position, line: before.length, column: before[before.length - 1].length + 1 } };
    }
}
