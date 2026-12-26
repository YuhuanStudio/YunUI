/** Whether the browser sizes a textarea to its text by itself (`field-sizing: content`); then nothing is measured. */
export const sizesItself = () => typeof CSS !== "undefined" && CSS.supports?.("field-sizing", "content") === true;

/** The fallback where it does not: as tall as the text, up to `max` pixels, scrolling beyond. */
export function fitHeight(el: HTMLTextAreaElement, max: number) {
    el.style.height = "auto";
    // the border is outside `scrollHeight`
    const height = el.scrollHeight + el.offsetHeight - el.clientHeight;
    el.style.height = `${Math.min(height, max)}px`;
    el.style.overflowY = height > max ? "auto" : "hidden";
}
