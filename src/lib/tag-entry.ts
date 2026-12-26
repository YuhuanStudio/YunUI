// Turning typed or pasted text into values: split it, check each, keep what is wrong where it can be put right.

export type TagCheck = (value: string) => string | null | undefined | false;

/** A list pasted into a field of free values: commas, semicolons, spaces or lines, in either script. */
export const FREE_SPLIT = /[\s,;，；、]+/;
/** Beside a list of options, whose names may have spaces in them. */
export const LIST_SPLIT = /[\n\r\t,;，；、]+/;

export interface Refused {
    value: string;
    reason: string;
}

export function takeTags(text: string, { values, split, validate, max, full }: { values: string[]; split: RegExp | false; validate?: TagCheck; max?: number; full: string }) {
    const added: string[] = [];
    const refused: Refused[] = [];
    for (const part of split ? text.split(split) : [text]) {
        const value = part.trim();
        // one of the same is enough, and asking for it twice is not a mistake
        if (!value || values.includes(value) || added.includes(value)) continue;
        const reason = validate?.(value) || (max != null && values.length + added.length >= max ? full : "");
        if (!reason) added.push(value);
        else if (!refused.some((r) => r.value === value)) refused.push({ value, reason });
    }
    return { added, refused, rest: refused.map((r) => r.value).join(split && split.test(" ") ? " " : ", ") };
}
