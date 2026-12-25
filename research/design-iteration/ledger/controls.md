# Ledger: controls

| Component | What was wrong | What changed | Left on purpose |
|---|---|---|---|
| accordion | header hover fill butted the text; focus ring clipped by `overflow-hidden`; radius 10 on a card | hairline + 12px above content; `focus-ring-inset`; radius 14; `Chevron`; header min 44px | bordered card per item |
| alert | body at `opacity-90`; icon/text gap 12 | full ink, gap 8, long words break | radius 10; surfaces and tones |
| avatar | non-square image stretched; fallback nearly invisible on the page | `object-cover`; fallback `bg-tile text-soft` | default 40px |
| avatar-group | "+N" stayed 40px beside smaller avatars | takes the first avatar's classes | separating ring |
| breadcrumb | 14px; ellipsis 36px tall; "More" hidden from screen readers; links 20px, no focus ring | 13px; ellipsis 24px; new `label`; 24px links with ring; long names wrap | wrapping trail |
| button | `asChild` dropped every prop and ref; spinner 16px at all sizes | props, ref, `aria-disabled` pass through; spinner 12/14/16; `aria-busy` | variants, sheen, `.btn` css |
| calendar | own nav/Today buttons; other-month days at `opacity-80` | `IconAction`, `TextAction`; muted at full strength; unpickable days 50% + line-through | day cell raw button; today ring in `primary` |
| card | padding 20, title 16 | padding 16, title 14, description 13; footer gap | `.card` class and hover lift |
| checkbox | target 18px on desktop; custom ring; disabled two different dimmings | 24px (more on touch); `focus-ring`; `opacity-50` | 18px box |
| chip (+ StatusIndicator) | label could wrap; `asChild` dropped props | nowrap, 14px icons; props pass | pill shape; opt-in ping |
| choice-card | `outline-none` beside `focus-ring` could swallow the ring | removed | selected outline (commented) |
| collapsible | duplicate `"use client"` | removed | bare Radix trigger; mount guard |
| command-palette | own surface; 48px search; rows had no line for the keyboard cursor; no focus trap or return; cursor reset on every parent render; "…" as loading; Tab walked rows | `dialogClass`, 40px picker-like search, `dropdown-item` rows with `data-highlighted`/44px two-line, `IconAction` close, `StateMessage` loading, trap + focus return, shared Escape layer and scroll lock | 16px input on phones; `z-100` |
| confirm-modal.tsx | nothing (re-export) | - | - |
| date-picker | focus opened on a heading button, so arrows did nothing; effect to reset month; comment said 32/40px | opens on the day; reset in `onOpenChange`; comment 28/36 | field look |
| dialog | p-24, title 18, own close, footer unlike others, no max height | shared anatomy: 48px title band, 14px title, `IconAction` md, 20px body, hairline footer, 85dvh scroll, `dialogClass` | Radix behaviour |
| file-dropzone | 32px padding, 2px dash, flicker over children, keys on inner controls opened the picker, `accent` hover | 20px, 1px dash, 13px label, ring; both bugs fixed; neutral hover/drag | English `label` default (replaceable) |
| hold-button | passing `onBlur` etc. replaced the cancel; disabled mid-hold still fired | handlers composed; disabling cancels | fill animation |
| icon-button | md was padding-sized, corner 8 | sm 28/8/14px, md 36/10/16px, `bg-selected` pressed, disabled look | xs 11px glyph box; rich tooltip |
| icon-tile | nothing | - | radius ladder |
| kbd | radius 4 | 6 | - |
| label | nothing | - | uppercase |
| layout | nothing | - | - |
| list-item | doubled hover; long names overflowed; `asChild` dropped props | one hover, 32px, ellipsis + title, disabled look, inset ring | host draws dividers |
| modal.tsx, modal/index, constants, types | nothing | - | - |
| modal/Modal | own header/close(20px)/badge (`badge-warning` with no base); closing animation cancelled itself at once; `onBackdropClick` ignored by a real backdrop press; Escape closed stacked modals together and closed the modal under an open popover | shared anatomy, `Badge`, `ModalShell` for the confirmations, bugs fixed; hairlines only with footer or scroll | focus on first control |
| modal/ConfirmModal | own surface, 40px round tile, stretched buttons; `size` ignored; same animation bug | composes Modal; 28px `IconTile`; right-aligned buttons; `Button loading`; `size` works | no close X (Cancel is the way out) |
| modal/ConfirmCloseDialog | third surface, `.card` | composes Modal | backdrop press does nothing |
| modal/anatomy (new) | - | scrim, header, title, footer classes; `useLayerEscape` | - |
| nav-item | long label had no tooltip | `title` | `.nav-item` css (36px) |
| nav-tabs | height 34, corner 12; on touch/phone the global enlarged-target `::after` took over the tab's bar | 36px, corner 10, `data-no-tap-target` | bar and sliding highlight |
| palette-swatches | 20px target; no Home/End; `outline-none` | `hit-area`, Home/End | hover scale |
| pressable | nothing | - | unstyled |
| radio-group | target 18px; disabled 70% + fill | 24px (more on touch); `opacity-50` | 18px ring |
| sheet | own close, scrim 30%, header line always | shared anatomy and scrim, `IconAction`, `dialogClass`, line on scroll/footer, Escape layer | drag to dismiss, grabber, motion |
| shiny-button | `div` inside `button`; arrow moved under reduced motion | spans; `motion-reduce` | sheen |
| switch | sm track 32x16; coarse target capped at 24 by `hit-area`; custom ring | sm 36x20; 24px desktop, larger touch; `focus-ring` | md 44x24 |
| tabs | a strip too long was centred, first tabs unreachable; 30px triggers | `safe center`; 28px triggers | tray look, sliding indicator |
| tag | height by padding; 16px remove target; long text | 24px, `hit-area`, ellipsis | - |
| theme-toggle | hand-written panel; no arrows, wrong `aria-haspopup`; 36px trigger with 8px corner | `panelClass`, menu roles, arrows/Home/End, focus on current and back, `IconAction` lg, 32px `dropdown-item` rows | pill variant |
| toast | white toast on dark pages (sonner's css beat the classes); card surface; 20px icons | sonner variables from tokens, popover surface, 13px title, 16px icons | one visible, expanded (commented) |
| toolbar | `backdrop-blur`; claimed one Tab stop but every control was one | popover surface; roving tabindex; `max-w-full` | 44px floating pill |
| toolbar-item | 14px text, 18px icons, barrel import | 13px, 16px, direct import, `bg-selected` | solid `emphasis` |
| tooltip | under the palette and confirmations (z-50); long text one wide line | z 120, max 20rem | inverted bubble |

## Tests changed (class pins only)
- `console-gaps-1204`: IconButton md `p-2` -> `h-9 w-9`; ListItem no longer pins `hover:bg-hover`.
- `source-dist-convergence`: dialog surface `bg-background` -> `bg-popover` (still opaque).
- `toast`: title class `text-sm` -> `text-ui`.

## Requests
- `agent/recipes/chat.tsx` had a type error on `AgentReplyPart` (not this group).
- Docs demos (`site/`): disabled checkbox/radio labels measure 4.2 contrast; use `text-muted-foreground` with no extra opacity (the components draw no label). Radio demo stacks label under the dot; put them in a row. Collapsible "What's included" demo wraps its icon under the text.
- `styles/yunui.css`: `.nav-item` is 36px where rows are 32; `.nav-tab` radius 12; the touch-target `::after` rule collides with any control using its own `::after` and adds scroll to lists of touching rows.
- `lib/hooks`: one shared layer stack for Escape would let pickers, lightbox and `useDismissOnOutside` join the one in `modal/anatomy`.

## Unsure
- Body top padding is 8px (not 20) when a Modal/Sheet has no footer, because there is then no header line.
- Card padding 20 -> 16 and title 16 -> 14 change every `CardHeader` user.
- `ModalShell` focuses the close button first in a plain modal (as before), now with a visible ring.
- Escape stands back for anything focused outside the panel or an expanded combobox/menu trigger.
- Toast and theme menu were seen in a scratch harness, not the docs site; tooltip open state was not seen.
