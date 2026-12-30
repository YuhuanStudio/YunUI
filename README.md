# YunUI

[![npm](https://img.shields.io/npm/v/@yuhuanowo/yunui.svg)](https://www.npmjs.com/package/@yuhuanowo/yunui)
[![showcase & docs](https://img.shields.io/badge/showcase%20%26%20docs-ui.yuhuanstudio.com-111)](https://ui.yuhuanstudio.com)

**English** · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md)

A React 19 and Tailwind v4 design system for products with an AI in them: from one button to a whole conversation with an agent. Quietly beautiful, quietly engineered.

**[See every component](https://ui.yuhuanstudio.com/showcase)** · **[Docs](https://ui.yuhuanstudio.com/docs)** · **[Changelog](https://ui.yuhuanstudio.com/changelog)**

<p align="center">
  <a href="https://ui.yuhuanstudio.com"><img src="https://raw.githubusercontent.com/YuhuanStudio/YunUI/main/assets/hero-light.png" alt="The YunUI home page" width="100%"></a>
</p>
<p align="center">
  <img src="https://raw.githubusercontent.com/YuhuanStudio/YunUI/main/assets/showcase-light.png" alt="The showcase: every component live on one page" width="49%">
  <img src="https://raw.githubusercontent.com/YuhuanStudio/YunUI/main/assets/chat-dark.png" alt="AgentChat in the dark theme: an agent plans, edits and runs the tests" width="49%">
</p>

## What is in it

- **A whole conversation in one component.** `AgentChat` draws thinking, tools, questions, approvals, sources, files, versions and the composer. Your app keeps the data and the model.
- **The parts agents need**: plans, runs, diffs, memory, usage, artifacts with versions, model pickers, and over 900 marks of AI providers, models and apps.
- **The rest of the app too**: buttons to dialogs, date pickers, trees, a data table with selection and editing in place, charts, media, app shells.
- **One look, yours to colour.** Monochrome until you choose one of 24 palettes; light, dark and true black. All of it is CSS variables.
- **Nothing you cannot replace**: every word through props or your own translation function; links, images and router through an adapter. No i18n library, no fetches, no storage.
- **Weighed.** Every release is checked against a size limit for each component, in Chromium and WebKit, by keyboard and for accessibility.

Every component runs live on [one page](https://ui.yuhuanstudio.com/showcase), and has a page of its own in the [docs](https://ui.yuhuanstudio.com/docs), in English, Simplified and Traditional Chinese.

## Start

```bash
npm i @yuhuanowo/yunui
```

You need **React 19** and **Tailwind CSS v4**.

```css
/* app/globals.css */
@import "tailwindcss";
@import "@yuhuanowo/yunui/css";
@source "../node_modules/@yuhuanowo/yunui/dist"; /* so Tailwind sees the classes; relative to this file */
```

```tsx
import { Button, Dialog, Picker } from "@yuhuanowo/yunui";
import { DataTable, Sidebar } from "@yuhuanowo/yunui/patterns";
import { AgentChat } from "@yuhuanowo/yunui/ai";

<AgentChat
  messages={messages}                 {/* your own state */}
  composer={{ value, onChange: setValue, onSend: send, loading, onStop: stop }}
/>
```

Outside Next.js it works the same. To hand it your framework's parts, once, at the root:

```tsx
import { YunUIProvider } from "@yuhuanowo/yunui/adapters";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

<YunUIProvider adapters={{ Link, Image, useRouter, useT: useTranslations }}>{children}</YunUIProvider>
```

Without a provider it uses plain `<a>` and `<img>` and English words. Fonts are not bundled.

<details>
<summary>Markdown, code and diagrams (<code>yunui/content</code>)</summary>

Install what it renders with: `react-markdown remark-gfm remark-math rehype-raw rehype-slug katex shiki`, and `mermaid` for diagrams (loaded only when there is one). Import `@yuhuanowo/yunui/content.css` and `katex/dist/katex.min.css` as well. HTML inside Markdown is sanitised: unsafe elements, attributes and addresses are removed.
</details>

<details>
<summary>A shorter import name</summary>

`"yunui": "npm:@yuhuanowo/yunui@^0.3.0"` in `package.json` lets you write `import { Button } from "yunui"`. The stylesheet is then `yunui/css` and the folder to scan `node_modules/yunui/dist`.
</details>

## Entries

| Entry | What is in it |
| --- | --- |
| `yunui` | Buttons, fields, pickers, menus, dialogs, tables, trees, toasts, layout, theming hooks |
| `yunui/patterns` | Page parts: data table, sidebar, settings, records, media, cards |
| `yunui/ai` | Agents: chat, timelines, tools, approvals, artifacts, models, usage |
| `yunui/chat` | Messages, composer, sources, streaming text, suggestions |
| `yunui/content` | Markdown, code, formulas, diagrams, image viewer |
| `yunui/voice` *(on `main`, in the next release)* | `AgentOrb`, live calls, captions |
| `yunui/workflow` | A canvas of steps with branches and run states |
| `yunui/charts` | Time series, bars, donuts, heat maps |
| `yunui/conversations` | A store for a list of conversations |
| `yunui/adapters` | `YunUIProvider` and `missingMessages` |

Smaller doors for one thing each: `/pickers`, `/model`, `/model-card`, `/language`, `/code`, `/motion`, `/theme`.

### What a component weighs

The limit each is held to, minified and gzipped, with everything it imports and without React. Menus, viewers and panels that are seldom used load when they are needed and are not counted.

| Component | At most |
| --- | --- |
| `Button` | 12 KB |
| `Input` | 13.25 KB |
| `Dialog` | 4 KB |
| `Sidebar` | 17.75 KB |
| `DataTable` | 30.5 KB |
| `ChatComposer` | 64.5 KB |
| `AgentChat` | 95 KB |
| `MarkdownRenderer` | 113 KB |

They share most of it: two of them do not weigh the sum.

## Themes

Put `dark` or `true-black` on `<html>` (`next-themes` does). Colour is one call:

```tsx
import { applyTheme } from "@yuhuanowo/yunui/theme";

applyTheme({ accentSource: "brand", brand: "violet" });
```

See [Theming](https://ui.yuhuanstudio.com/docs/theming) for palettes, presets and tokens.

## Words

English is the fallback for every string. `missingMessages` tells you what your translations lack, and so does `yunui messages`. See [Utilities](https://ui.yuhuanstudio.com/docs/utilities).

## Icons of models and providers

They come from jsDelivr by default, so nothing has to be set up. For an app that works offline, copy them with `yunui icons` and set `iconBasePath: "/icons"` on the provider. An unknown name draws a letter, never a broken picture.

## For coding agents

The package carries a catalogue of its own exports, with props, and a command that reads it. An agent looks up what there is instead of guessing or building it again.

```bash
npx yunui init --css app/globals.css   # rules for Codex and Claude in your project
npx yunui find composer                # what is there
npx yunui info ./chat/ChatComposer     # its import and exact props
npx yunui doctor --strict              # is it wired right
npx yunui audit                        # what was built by hand that the library has
npx yunui messages messages/zh.json    # which strings are not translated
npx yunui icons public/icons           # the icons, for hosting them yourself
```

## Used by

- **[Yunxin](https://api.yuhuanstudio.com)**: one API in front of more than twenty model providers. YunUI was taken out of it.
- **[Yunshu](https://github.com/YuhuanStudio/Yunshu)**: a local multimodal inference engine for Apple silicon, open source.

Something of yours? Open a pull request.

## Versions

0.3 is in daily use. New things come as patch releases of 0.3; what changed and why is in the [changelog](CHANGELOG.md). `main` can be ahead of npm.

## Working on it

```bash
pnpm install
pnpm dev              # the library and the site, live, on port 3000
pnpm test             # unit tests
pnpm check:release    # everything a release needs, on this machine (Node 22)
```

`src/` and `styles/` are the library, `dist/` its committed build, `site/` the docs and showcase, `agent/` the catalogue and guides. [ARCHITECTURE.md](ARCHITECTURE.md) explains the layers and the adapter, [CONTRIBUTING.md](CONTRIBUTING.md) how to add a component.

## License

Apache-2.0 © YuhuanStudio
