// What a shut menu may know about the things it holds. Each adds itself as it is drawn, so that the menu's root names
// none of them and a host that imports `DropdownMenu` alone takes none of them with it.

/** Menu panels: nothing of one is there while its menu is shut. */
export const panels = new WeakSet<object>();
/** Components that draw from their props (and contexts) alone. */
export const fromProps = new WeakSet<object>();
