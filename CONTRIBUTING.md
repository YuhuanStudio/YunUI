# Contributing to YunUI

YunUI is a **presentational, framework-agnostic** design system. The golden rule:
components own **look + behavior**, never an app's **data, routing, or copy**.
Everything app-specific is injected by the consumer (via props or the adapter
layer). Follow these rules so a component works in YunUI's showcase, in Yunxin,
and in any future consumer.

**What "never copy" means in practice.** A component may ship an English
*default* for a string it cannot render without — the accessible name on a close
button, a "Previous"/"Next", an empty-state line — **as long as the host can
replace it** through a prop (`labels`, `closeLabel`, `allLabel`, …). The default
exists so the component is usable untranslated, not so it can dictate wording.

```tsx
aria-label={closeLabel ?? "Close"}   // ✓ a default
aria-label="Close"                    // ✗ copy the host cannot reach
```

Adding a visible or assistive-tech-visible string means adding its prop in the
same change. Check yourself with
`rg 'aria-label="[A-Za-z]|title="[A-Za-z]' src --glob '!**/__tests__/**'`:
every hit should be an expression with a `??`, never a bare literal.

Note the check only catches *literal* attributes. A template literal is just as
much hardcoded copy and slips straight past it — `Pagination` announced every
numbered button as `` aria-label={`Go to page ${n}`} `` for a long time, in
English, with no prop behind it.

**Naming those props.** Three shapes, and which one you use is not a matter of
taste:

| The string is… | Prop |
| --- | --- |
| the component's own name / caption | `label` |
| the accessible name of the container, where `label` already means something else (an item's caption) | `ariaLabel` |
| one auxiliary string | `<thing>Label` — `closeLabel`, `dismissLabel`, `retryLabel` |
| **two or more** auxiliary strings | a single `labels` object |

The threshold matters in both directions. Use one `labels` object for multiple
related strings; keep a single auxiliary string as `<thing>Label`. Deprecated
individual props remain supported for compatibility: `SessionItem` has
`currentLabel`, `inactiveLabel`, `runningLabel`, and `revokeLabel`;
`NotificationPanel` has `unreadLabel`, `loadingLabel`, and `emptyLabel`;
`Pagination` has `previousLabel` and `nextLabel`; `ChatComposer` has
`sendLabel` and `stopLabel`. If both forms are supplied, the `labels` value
wins for that field. Sibling components should agree — `Pagination` and
`BlogPagination` both take `labels: { previous, next }`.

## Project layout

| Path | What goes here |
| --- | --- |
| `src/primitives/` | Atomic, app-agnostic UI (Button, Input, Dialog…). Exported from `.` |
| `src/patterns/` | Page-level compositions (FAQ, StatCard, Sidebar…). Exported from `./patterns` |
| `src/ai/` | Yunxin AI-domain components (ProviderIcon, ModelCard…). Exported from `./ai` |
| `src/adapters/` | `YunUIProvider` / `useYunUI` — the injection layer |
| `styles/yunui.css` | The design system: tokens, `@theme`, global classes, keyframes |
| `site/` | The showcase (Next.js). Demo every exported component here |

## The rules

### 1. Components with user-facing text → use the adapter, never hardcode

**YunUI ships NO translations and depends on NO i18n library.** A component that
displays text MUST read it through the adapter's translate function:

```tsx
import { useYunUI } from "../adapters/context";

export function Thing() {
  const t = useYunUI().useT("thing");   // namespace
  return <button>{t("submit")}</button>; // key, not a literal
}
```

- ❌ Do **not** `import { useTranslations } from "next-intl"`, import any i18n
  lib, or hardcode `"Submit"`.
- The consumer injects real translations via `<YunUIProvider adapters={{ useT }}>`.
  Without a provider, `useT` returns built-in English from
  `src/adapters/default-messages.ts`: add the English for every new key there.
- Add the actual strings to the **consumer's** message files (e.g. Yunxin's
  `messages/{en,zh-CN,zh-TW}.json`), **not** to YunUI.

### 2. Routing / images → adapter, not `next/*`

Use `useYunUI().Link` / `.Image` / `.useRouter`, never `next/link`, `next/image`,
or `next/navigation` directly. Defaults are a plain `<a>` / `<img>` /
`window.location`, so components work with zero config.

### 3. App data → props, not contexts / API / storage

No `useBranding()`, `useAuth()`, `fetch`, `localStorage`, etc. inside a component.
Take them as props; let the consumer wire a thin wrapper (see Yunxin's `navbar.tsx`
/ `provider-icons.tsx` for the pattern).

### 4. Markdown content is untrusted input

Keep the raw-HTML sanitizer in the MarkdownRenderer pipeline before KaTeX or
other trusted renderers. Custom `urlTransform` results must continue through
React Markdown's safe-protocol filter. Preserve supported GFM formatting and
code-language markers when changing the sanitizer schema; cover allowed content
and rejected HTML/URL cases when changing this behavior.

### 5. Icon assets are separate from the JavaScript bundle

`yunui/ai` icons resolve to `<iconBasePath>/providers|models/*.png` (see
`iconBasePath` adapter). The published package includes these files under
`icons/`, and the default adapter serves them from jsDelivr at the `@0.3` line.
Consumers may override `iconBasePath` to self-host or extend the icon set. Do not
import binary assets into the JavaScript bundle.

### 6. Styling

Follow the design rules (the `design-language` docs page): the listed names for
ink, surfaces, states and lines, the four heights, the radius and type steps, and
the shared parts in `src/primitives/parts.tsx`. A component writes no `dark:`
colour, hex, `rgba()`, blur or hand-written focus ring. New names go in
`styles/yunui.css`, the single source. Client components need the `"use client"`
banner (tsup re-injects it on build).

`node scripts/check-design.mjs` must pass (`--all` lists every hit). A line that
has to differ says why with `design-ok: reason`.

## Before you open a PR

```bash
pnpm typecheck   # tsc --noEmit
node scripts/check-design.mjs
pnpm test        # vitest (add tests for new components)
pnpm build       # tsup → dist (ESM + .d.ts)
pnpm exec publint # package sanity
```

- Add a **demo to `site/app/page.tsx`** for any new exported component.
- Add a **test** under `src/__tests__/`.
- Update **`CHANGELOG.md`** under `[Unreleased]`.

## Releasing

Bump `package.json` version, commit, run every check with `pnpm check:release`, then
`git tag vX.Y.Z && git push origin main vX.Y.Z`. GitHub Actions (`release.yml`) only publishes to
npm, via OIDC trusted publishing (no token). Consumers then `pnpm up @yuhuanowo/yunui`.
