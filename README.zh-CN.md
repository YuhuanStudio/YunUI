# YunUI

[![npm](https://img.shields.io/npm/v/@yuhuanowo/yunui.svg)](https://www.npmjs.com/package/@yuhuanowo/yunui)
[![showcase & docs](https://img.shields.io/badge/showcase%20%26%20docs-ui.yuhuanstudio.com-111)](https://ui.yuhuanstudio.com)

[English](./README.md) · **简体中文** · [繁體中文](./README.zh-TW.md)

为有 AI 的产品而做的 React 19 与 Tailwind v4 设计系统：从一颗按钮，到一整段和智能体的对话。安静的好看，安静的扎实。

**[看所有组件](https://ui.yuhuanstudio.com/showcase)** · **[文档](https://ui.yuhuanstudio.com/docs)** · **[更新日志](https://ui.yuhuanstudio.com/changelog)**

<p align="center">
  <a href="https://ui.yuhuanstudio.com"><img src="https://raw.githubusercontent.com/YuhuanStudio/YunUI/main/assets/hero-light.png" alt="YunUI 首页" width="100%"></a>
</p>
<p align="center">
  <img src="https://raw.githubusercontent.com/YuhuanStudio/YunUI/main/assets/showcase-light.png" alt="展示页：所有组件都在同一页实际运行" width="49%">
  <img src="https://raw.githubusercontent.com/YuhuanStudio/YunUI/main/assets/chat-dark.png" alt="深色主题的 AgentChat：智能体列计划、改文件、跑测试" width="49%">
</p>

## 有什么

- **一个组件就是一整段对话。** `AgentChat` 会画出思考、工具、提问、批准、来源、文件、版本与输入框；数据和模型留在你的应用里。
- **智能体需要的零件**：计划、执行过程、变更对照、记忆、用量、带版本的产出、模型选择器，以及 900 多个 AI 供应商、模型与应用的图标。
- **应用的其他部分也有**：从按钮到对话框、日期选择、树形列表、可选取与就地编辑的数据表、图表、媒体、应用外壳。
- **一种样貌，颜色由你决定。** 没选之前是黑白，可换成 24 组配色；浅色、深色、纯黑。全部都是 CSS 变量。
- **没有换不掉的东西**：每段文字都能用属性或你的翻译函数替换；链接、图片、路由由适配层接入。不绑 i18n 库，不发请求，不存数据。
- **有称过。** 每次发版都会检查每个组件的体积上限，并在 Chromium 与 WebKit 上测试键盘操作与无障碍。

所有组件都在[同一页](https://ui.yuhuanstudio.com/showcase)实际运行，也各有自己的[文档](https://ui.yuhuanstudio.com/docs)，提供英文、简体与繁体中文。

## 开始

```bash
npm i @yuhuanowo/yunui
```

需要 **React 19** 与 **Tailwind CSS v4**。

```css
/* app/globals.css */
@import "tailwindcss";
@import "@yuhuanowo/yunui/css";
@source "../node_modules/@yuhuanowo/yunui/dist"; /* 让 Tailwind 看得到样式；路径相对于这个文件 */
```

```tsx
import { Button, Dialog, Picker } from "@yuhuanowo/yunui";
import { DataTable, Sidebar } from "@yuhuanowo/yunui/patterns";
import { AgentChat } from "@yuhuanowo/yunui/ai";

<AgentChat
  messages={messages}                 {/* 你自己的状态 */}
  composer={{ value, onChange: setValue, onSend: send, loading, onStop: stop }}
/>
```

不用 Next.js 也一样。要接上你的框架，在最外层设置一次：

```tsx
import { YunUIProvider } from "@yuhuanowo/yunui/adapters";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

<YunUIProvider adapters={{ Link, Image, useRouter, useT: useTranslations }}>{children}</YunUIProvider>
```

没有设置时，会使用普通的 `<a>`、`<img>` 和英文。字体不包含在内。

<details>
<summary>Markdown、代码与图表（<code>yunui/content</code>）</summary>

另外安装它用来渲染的包：`react-markdown remark-gfm remark-math rehype-raw rehype-slug katex shiki`；要画图表再加 `mermaid`（有图时才加载）。并引入 `@yuhuanowo/yunui/content.css` 与 `katex/dist/katex.min.css`。Markdown 里的 HTML 会经过清理，不安全的元素、属性和网址都会移除。
</details>

<details>
<summary>想用短一点的名称</summary>

在 `package.json` 写 `"yunui": "npm:@yuhuanowo/yunui@^0.3.0"`，就能用 `import { Button } from "yunui"`。样式改为 `yunui/css`，扫描的文件夹改为 `node_modules/yunui/dist`。
</details>

## 入口

| 入口 | 内容 |
| --- | --- |
| `yunui` | 按钮、输入框、选择器、菜单、对话框、表格、树形列表、通知、版面、主题 hook |
| `yunui/patterns` | 页面区块：数据表、侧栏、设置、记录、媒体、卡片 |
| `yunui/ai` | 智能体：对话、时间轴、工具、批准、产出、模型、用量 |
| `yunui/chat` | 消息、输入框、来源、流式文字、建议 |
| `yunui/content` | Markdown、代码、公式、图表、看图 |
| `yunui/voice` *（在 `main`，下一版推出）* | `AgentOrb`、实时通话、字幕 |
| `yunui/workflow` | 有分支与运行状态的步骤画布 |
| `yunui/charts` | 时间序列、柱状、环形、热力图 |
| `yunui/conversations` | 对话列表的数据存放 |
| `yunui/adapters` | `YunUIProvider` 与 `missingMessages` |

只要其中一样时，还有更小的入口：`/pickers`、`/model`、`/model-card`、`/language`、`/code`、`/motion`、`/theme`。

### 一个组件多重

以下是每个组件的上限，压缩后（gzip），包含它引入的一切，不含 React。菜单、查看器等不常用的部分需要时才加载，不计在内。

| 组件 | 最多 |
| --- | --- |
| `Button` | 12 KB |
| `Input` | 13.25 KB |
| `Dialog` | 4 KB |
| `Sidebar` | 17.75 KB |
| `DataTable` | 30.5 KB |
| `ChatComposer` | 64.5 KB |
| `AgentChat` | 95 KB |
| `MarkdownRenderer` | 113 KB |

它们大部分是共用的，同时用两个不会是相加的重量。

## 主题

在 `<html>` 加上 `dark` 或 `true-black`（`next-themes` 会处理）。换颜色只要一行：

```tsx
import { applyTheme } from "@yuhuanowo/yunui/theme";

applyTheme({ accentSource: "brand", brand: "violet" });
```

配色、预设组合与变量请看[主题](https://ui.yuhuanstudio.com/docs/theming)。

## 文字

每段文字没有翻译时显示英文。`missingMessages` 和 `yunui messages` 会告诉你还缺哪些。请看[工具](https://ui.yuhuanstudio.com/docs/utilities)。

## 模型与供应商图标

默认从 jsDelivr 加载，不必设置。要离线使用时，用 `yunui icons` 复制一份，并在 provider 设置 `iconBasePath: "/icons"`。不认识的名称会画出字母，不会出现破图。

## 给写代码的智能体

包里自带一份导出目录与属性，还有能查询它的命令。智能体可以先查有什么，不必用猜的，也不会重造一次。

```bash
npx yunui init --css app/globals.css   # 在你的项目加入 Codex 与 Claude 的规则
npx yunui find composer                # 有哪些
npx yunui info ./chat/ChatComposer     # 怎么引入、确切的属性
npx yunui doctor --strict              # 接得对不对
npx yunui audit                        # 哪些其实库里已经有
npx yunui messages messages/zh.json    # 哪些文字还没翻译
npx yunui icons public/icons           # 图标，供自行托管
```

## 谁在用

- **[Yunxin](https://api.yuhuanstudio.com)**：一组 API，接上二十多家模型供应商。YunUI 就是从它抽出来的。
- **[Yunshu](https://github.com/YuhuanStudio/Yunshu)**：Apple 芯片上的本地多模态推理引擎，开源。

你也在用？欢迎开 pull request。

## 版本

0.3 每天都在实际使用。新东西以 0.3 的修订版推出，改了什么、为什么改都写在[更新日志](CHANGELOG.md)。`main` 可能比 npm 新。

## 参与开发

```bash
pnpm install
pnpm dev              # 库与网站，实时更新，端口 3000
pnpm test             # 单元测试
pnpm check:release    # 发版需要的所有检查，在本机运行（Node 22）
```

`src/` 与 `styles/` 是库，`dist/` 是已提交的构建结果，`site/` 是文档与展示，`agent/` 是目录与指引。[ARCHITECTURE.md](ARCHITECTURE.md) 说明分层与适配层，[CONTRIBUTING.md](CONTRIBUTING.md) 说明怎么新增组件。

## 许可

Apache-2.0 © YuhuanStudio
