/**
 * A key that belongs to an input method (choosing a Chinese or Japanese candidate), not to the control: Enter there
 * commits the word and must not submit. Safari ends the composition before the key arrives, so `isComposing` is
 * already false and only the legacy keyCode 229 tells.
 */
export function isComposingKey(event: { nativeEvent: KeyboardEvent } | KeyboardEvent): boolean {
    const e = "nativeEvent" in event ? event.nativeEvent : event;
    return e.isComposing || e.keyCode === 229;
}
