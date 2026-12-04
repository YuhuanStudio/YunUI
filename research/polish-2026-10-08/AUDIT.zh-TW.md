# YunUI 元件視覺審查（2026-10-08）

方法：`site/app/gallery/page.tsx`（內部頁，非導覽連結）列出各元件狀態；`research/polish-2026-10-08/shoot.mjs`
以 WebKit 在 1440 與 402 寬、light/dark 截圖並逐張檢視。截圖：`shots/before/`（修改前）、`shots/after/`（修改後），
彙整圖 `sheet-<寬>-<主題>.png`、`sheets.png`、`ov-*.png`。

## 發現與處置

| # | 元件 | 問題 | 處置 |
|---|---|---|---|
| 1 | Sheet | 手機為滿高側拉抽屜，下方大片空白；blur scrim；標頭無層級；無 footer／握把／滑動關閉 | 已修：手機內容高度底部卡片＋握把＋下滑關閉；桌面為內縮浮動卡片；標題 14/600＋說明＋關閉；sticky footer；底部 ScrollFade；0.18 s ease-out；reduced motion |
| 2 | Popover | `bg-popover/85`＋blur，在淺色底上幾乎透明、邊界難辨 | 已修：實色 `bg-popover` |
| 3 | Modal / ConfirmModal / ConfirmCloseDialog | 面板半透明灰；scrim 50–60% 黑＋blur；標題 18px 過大 | 已修：實色面板、scrim `bg-black/40` 無 blur、標題 16px |
| 4 | DropdownMenu / CustomSelect / theme-toggle / Notification 面板 | 同 #2 半透明＋blur | 已修：實色 |
| 5 | Dialog scrim | 60% 黑＋blur | 已修：40% 無 blur |
| 6 | Button primary / accent / outline | primary 與 accent 幾乎無法區分（皆深邊框淺填）；這是 YunUI 的外觀識別 | 不改（保留識別）；:hover/:active 三階已存在，測試確認 |
| 7 | Checkbox / Radio | 16px 偏小、disabled 與 idle 對比低 | 已修：18px；disabled 未勾選填 `--bg-elevated` 並用 0.7 不透明度，已勾 0.6 |
| 8 | Input error | 狀態正常（需用 `error` prop，非 aria-invalid）；錯誤訊息列與其他欄位高度不齊 | 已修：Input／Textarea 錯誤列同為 `leading-4`、頂端對齊，圖示不位移 |
| 9 | Alert | 圖示與標題/內文對齊略鬆，四色底色過飽和 | 已修：底色改為 6% 訊號色混合頁面底、內文用頁面墨色，只有圖示與標題帶訊號色 |
| 10 | Tooltip / Toast / Menu | 檢視後樣式一致，無需改 | — |
| 11 | reading-progress、sidebar scrim、command palette、chart tooltip、account menu、language switcher、lightbox、ai-search | 仍有 blur／半透明 | 已修：實色面板、scrim 無 blur（行銷用的 navbar／hero／feature-card 不是浮層，保留） |
| 12 | Dropdown 項目 | 高亮列有白色外框，像第二個控制項 | 已修：改為填色列 |

## 驗證

- vitest 576 項全過（新增 Sheet 版型、滑動關閉、實色面板測試）。
- `site/visual/polish.spec.ts`：Chromium 像素基線（sheet phone/desktop × light/dark）與 WebKit 行為檢查，全過。
- 未重跑既有 showcase 基線（含 Modal/Popover 的頁面可能因實色面板而需重錄；請合併前跑 `pnpm test:visual` 檢視差異）。
