/** What a host's `onClose` answered: `false`, or a promise of it, keeps the tab. Anything else lets it go. */
export function afterClose(answer: unknown, proceed: () => void, keep: () => void): void {
    const settle = (value: unknown) => (value === false ? keep() : proceed());
    if (answer && typeof (answer as PromiseLike<unknown>).then === "function") (answer as PromiseLike<unknown>).then(settle, keep);
    else settle(answer);
}
