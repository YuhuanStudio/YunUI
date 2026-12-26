# Brief for one group of components

Repo `/Users/yuhuan/Documents/YuhuanStudio/YunUI`, branch `design/one-language`. YunUI is a React 19 + Tailwind v4 design system, grown from several projects. The owner finds it messy: many sizes, looks and habits for one idea. You bring your group of components onto one language.

Read first: `research/design-iteration/RULES.md` (the law), `src/primitives/parts.tsx`, `src/primitives/picker.tsx` (`PickerRow`), `src/primitives/state-message.tsx`, `src/primitives/badge.tsx`, and `styles/yunui.css` from "THE NAMES" and for any global class you meet.

## The work: every file in your list, one at a time, none skipped
Read the whole file and its tests. Then ask, for each state (rest, hover, focus, selected, disabled, loading, empty, error, long text, 320px, dark):
1. Structure: does it draw something a part or another component already draws? Compose that instead. A raw `<button>` becomes `Button`, `IconAction`, `TextAction`, `disclosureClass` or a row, unless RULES allows it.
2. Size, corner, type, icon and spacing on the scale? Do marks and text line up? Is anything boxed twice, too heavy, too empty, wrapping, clipped?
3. Behaviour: keyboard, focus return, Escape used up by the top layer (`useDismissOnOutside`, `FloatingPanel`), target of 24px, `aria-*`, reduced motion, an endless animation that has no meaning.
4. Wasted work: state that could be derived, effects that recompute layout, listeners per row, `backdrop-blur` (remove, except Navbar).
5. Words: every English default replaceable through `labels`.
Do not only fix what is listed for you; the list is where someone already looked. Improve the look where it is weak, in the calm, compact, monochrome style. A real rebuild of an ugly component is welcome; keep its public props working.

## Limits
- Edit only files in your list, their own tests in `src/__tests__`, and your ledger. Others are working in the same folder at the same time: never run git commands that change anything (no add, commit, stash, checkout, reset), never build, never touch `dist/`, `styles/`, `site/` (unless your list has it), `src/index.ts` or an `index.ts`. If you need one of those changed, write it under "Requests" in your ledger.
- Never remove or rename an exported name or prop. New props are optional.
- Tests: when one only pins an old class name, update it. When one pins behaviour, the behaviour stays. Do not delete a test or weaken it to get it green.
- No component is exempt from the rules. A comment that explains a look explains it; it does not protect it.
- No new dependency. Comments short, about why.

## Check
`npx tsc --noEmit` (errors in files that are not yours are someone else's work in progress) and `npx vitest run <related test files>`. Existing pictures of each documented example from before this work, light / dark / phone: `/private/tmp/claude-501/s/055768275969/scratchpad/d/{light,dark,phone}/<section>_<component>~N[open|toggled]M.png`; look at those of your components (Read shows an image) before changing them.

## Ledger
Write `research/design-iteration/ledger/<group>.md` as you go. One line per component, all of them: `| Component | What was wrong | What changed | Left on purpose |`. Be concrete ("chevron 16px, others 14"), and write "nothing" when you looked and found nothing. End with "Requests" and "Unsure" (judgement calls the reviewer should look at).

Your final message: at most 15 lines. What you rebuilt, what you are unsure of, tests run and their result. Report failures as failures.
