# YunUI

[![npm](https://img.shields.io/npm/v/@yuhuanowo/yunui.svg)](https://www.npmjs.com/package/@yuhuanowo/yunui)
[![showcase & docs](https://img.shields.io/badge/showcase%20%26%20docs-ui.yuhuanstudio.com-111)](https://ui.yuhuanstudio.com)

[English](./README.md) · [简体中文](./README.zh-CN.md) · **繁體中文**

為有 AI 的產品而做的 React 19 與 Tailwind v4 設計系統：從一顆按鈕，到一整段和智能體的對話。安靜的好看，安靜的扎實。

**[看所有元件](https://ui.yuhuanstudio.com/showcase)** · **[文件](https://ui.yuhuanstudio.com/docs)** · **[更新日誌](https://ui.yuhuanstudio.com/changelog)**

<p align="center">
  <a href="https://ui.yuhuanstudio.com"><img src="https://raw.githubusercontent.com/YuhuanStudio/YunUI/main/assets/hero-light.png" alt="YunUI 首頁" width="100%"></a>
</p>
<p align="center">
  <img src="https://raw.githubusercontent.com/YuhuanStudio/YunUI/main/assets/showcase-light.png" alt="展示頁：所有元件都在同一頁實際運作" width="49%">
  <img src="https://raw.githubusercontent.com/YuhuanStudio/YunUI/main/assets/chat-dark.png" alt="深色主題的 AgentChat：智能體列計畫、改檔案、跑測試" width="49%">
</p>

## 有什麼

- **一個元件就是一整段對話。** `AgentChat` 會畫出思考、工具、提問、核准、來源、檔案、版本與輸入框；資料和模型留在你的應用裡。
- **智能體需要的零件**：計畫、執行過程、變更對照、記憶、用量、帶版本的產出、模型選擇器，以及 900 多個 AI 供應商、模型與應用的圖示。
- **應用的其他部分也有**：從按鈕到對話框、日期選擇、樹狀清單、可選取與就地編輯的資料表、圖表、媒體、應用外殼。
- **一種樣貌，顏色由你決定。** 沒選之前是黑白，可換成 24 組配色；淺色、深色、純黑。全部都是 CSS 變數。
- **沒有換不掉的東西**：每段文字都能用屬性或你的翻譯函式替換；連結、圖片、路由由轉接層接入。不綁 i18n 套件，不發請求，不存資料。
- **有秤過。** 每次發版都會檢查每個元件的體積上限，並在 Chromium 與 WebKit 上測試鍵盤操作與無障礙。

所有元件都在[同一頁](https://ui.yuhuanstudio.com/showcase)實際運作，也各有自己的[文件](https://ui.yuhuanstudio.com/docs)，提供英文、簡體與繁體中文。

## 開始

```bash
npm i @yuhuanowo/yunui
```

需要 **React 19** 與 **Tailwind CSS v4**。

```css
/* app/globals.css */
@import "tailwindcss";
@import "@yuhuanowo/yunui/css";
@source "../node_modules/@yuhuanowo/yunui/dist"; /* 讓 Tailwind 看得到樣式；路徑相對於這個檔案 */
```

```tsx
import { Button, Dialog, Picker } from "@yuhuanowo/yunui";
import { DataTable, Sidebar } from "@yuhuanowo/yunui/patterns";
import { AgentChat } from "@yuhuanowo/yunui/ai";

<AgentChat
  messages={messages}                 {/* 你自己的狀態 */}
  composer={{ value, onChange: setValue, onSend: send, loading, onStop: stop }}
/>
```

不用 Next.js 也一樣。要接上你的框架，在最外層設定一次：

```tsx
import { YunUIProvider } from "@yuhuanowo/yunui/adapters";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

<YunUIProvider adapters={{ Link, Image, useRouter, useT: useTranslations }}>{children}</YunUIProvider>
```

沒有設定時，會使用一般的 `<a>`、`<img>` 和英文。字型不包含在內。

<details>
<summary>Markdown、程式碼與圖表（<code>yunui/content</code>）</summary>

另外安裝它用來渲染的套件：`react-markdown remark-gfm remark-math rehype-raw rehype-slug katex shiki`；要畫圖表再加 `mermaid`（有圖時才載入）。並引入 `@yuhuanowo/yunui/content.css` 與 `katex/dist/katex.min.css`。Markdown 裡的 HTML 會經過清理，不安全的元素、屬性和網址都會移除。
</details>

<details>
<summary>想用短一點的名稱</summary>

在 `package.json` 寫 `"yunui": "npm:@yuhuanowo/yunui@^0.3.0"`，就能用 `import { Button } from "yunui"`。樣式改為 `yunui/css`，掃描的資料夾改為 `node_modules/yunui/dist`。
</details>

## 入口

| 入口 | 內容 |
| --- | --- |
| `yunui` | 按鈕、欄位、選擇器、選單、對話框、表格、樹狀清單、通知、版面、主題 hook |
| `yunui/patterns` | 頁面區塊：資料表、側欄、設定、紀錄、媒體、卡片 |
| `yunui/ai` | 智能體：對話、時間軸、工具、核准、產出、模型、用量 |
| `yunui/chat` | 訊息、輸入框、來源、串流文字、建議 |
| `yunui/content` | Markdown、程式碼、公式、圖表、看圖 |
| `yunui/voice` *（在 `main`，下一版推出）* | `AgentOrb`、即時通話、字幕 |
| `yunui/workflow` | 有分支與執行狀態的步驟畫布 |
| `yunui/charts` | 時間序列、長條、環形、熱力圖 |
| `yunui/conversations` | 對話清單的資料存放 |
| `yunui/adapters` | `YunUIProvider` 與 `missingMessages` |

只要其中一樣時，還有更小的入口：`/pickers`、`/model`、`/model-card`、`/language`、`/code`、`/motion`、`/theme`。

### 一個元件多重

以下是每個元件的上限，壓縮後（gzip），包含它引入的一切，不含 React。選單、檢視器等不常用的部分需要時才載入，不計在內。

| 元件 | 最多 |
| --- | --- |
| `Button` | 12 KB |
| `Input` | 13.25 KB |
| `Dialog` | 4 KB |
| `Sidebar` | 17.75 KB |
| `DataTable` | 30.5 KB |
| `ChatComposer` | 64.5 KB |
| `AgentChat` | 95 KB |
| `MarkdownRenderer` | 113 KB |

它們大部分是共用的，同時用兩個不會是相加的重量。

## 主題

在 `<html>` 加上 `dark` 或 `true-black`（`next-themes` 會處理）。換顏色只要一行：

```tsx
import { applyTheme } from "@yuhuanowo/yunui/theme";

applyTheme({ accentSource: "brand", brand: "violet" });
```

配色、預設組合與變數請看[主題](https://ui.yuhuanstudio.com/docs/theming)。

## 文字

每段文字沒有翻譯時顯示英文。`missingMessages` 和 `yunui messages` 會告訴你還缺哪些。請看[工具](https://ui.yuhuanstudio.com/docs/utilities)。

## 模型與供應商圖示

預設從 jsDelivr 載入，不必設定。要離線使用時，用 `yunui icons` 複製一份，並在 provider 設定 `iconBasePath: "/icons"`。不認得的名稱會畫出字母，不會出現破圖。

## 給寫程式的智能體

套件自帶一份匯出目錄與屬性，還有能查詢它的指令。智能體可以先查有什麼，不必用猜的，也不會重造一次。

```bash
npx yunui init --css app/globals.css   # 在你的專案加入 Codex 與 Claude 的規則
npx yunui find composer                # 有哪些
npx yunui info ./chat/ChatComposer     # 怎麼引入、確切的屬性
npx yunui doctor --strict              # 接得對不對
npx yunui audit                        # 哪些其實函式庫已經有
npx yunui messages messages/zh.json    # 哪些文字還沒翻譯
npx yunui icons public/icons           # 圖示，供自行託管
```

## 誰在用

- **[Yunxin](https://api.yuhuanstudio.com)**：一組 API，接上二十多家模型供應商。YunUI 就是從它抽出來的。
- **[Yunshu](https://github.com/YuhuanStudio/Yunshu)**：Apple 晶片上的本機多模態推理引擎，開源。

你也在用？歡迎開 pull request。

## 版本

0.3 每天都在實際使用。新東西以 0.3 的修訂版推出，改了什麼、為什麼改都寫在[更新日誌](CHANGELOG.md)。`main` 可能比 npm 新。

## 參與開發

```bash
pnpm install
pnpm dev              # 函式庫與網站，即時更新，連接埠 3000
pnpm test             # 單元測試
pnpm check:release    # 發版需要的所有檢查，在本機執行（Node 22）
```

`src/` 與 `styles/` 是函式庫，`dist/` 是已提交的建置結果，`site/` 是文件與展示，`agent/` 是目錄與指引。[ARCHITECTURE.md](ARCHITECTURE.md) 說明分層與轉接層，[CONTRIBUTING.md](CONTRIBUTING.md) 說明怎麼新增元件。

## 授權

Apache-2.0 © YuhuanStudio
