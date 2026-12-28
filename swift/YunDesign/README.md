# YunDesign

YunDesign 是 YuhuanStudio 的原生 macOS SwiftUI 設計系統：design tokens（色彩、間距、圓角、動效、字級）、主題與外觀（淺色／深色、強調色、flat／glass 表面）、控制項樣式（按鈕、分段選擇、開關、進度條），以及跨應用共用的元件（狀態膠囊、細節列、摺疊區、捲動漸層、電平表等）。

本套件從 YunAudio 的 `Sources/YunDesign` 獨立出來，YunAudio 與 Pocket3-Controller 目前各有一份較舊的副本，尚未改用本套件。

## 與 YunUI 的關係

**外觀由 YunUI 自動產生**：`Sources/YunDesign/Generated/` 由 [`swift/index.mjs`](../README.md) 從同一個 repo 裡的 YunUI 元件寫出，不要手改。顏色、圓角也來自那裡。行為（點擊、選單、焦點）在本套件手寫。

目前已使用產生外觀的公開元件是 `YunButtonStyle`、`YunBadge`、`YunSwitch`／`YunToggleStyle`、`YunDetailRow`、`YunSelect`。其他元件仍是手寫的舊外觀；哪些已有產生好的外觀、等著接上，見 [COVERAGE.md](../COVERAGE.md)。下表是手寫部分的對應，寫於 YunUI 0.2.18，之後的改動不一定反映在內。

### 對應表

| YunUI（arc） | YunDesign | 備註 |
| --- | --- | --- |
| `--bg-base`／`--bg-elevated`／`--bg-card`、`--border-*`、`--text-*`、`--accent*`、狀態色 | `Yun.Palette.*` | 淺／深／true-black 三組值皆被測試比對；`accentMuted` 為新增 |
| `--text-tertiary` `#6b6b73`／`#91919a`（AA） | `Palette.textTertiary` | 已更新（舊值 `#71717a` 在 elevated 上僅 4.40:1） |
| `--bg-window` | `Palette.windowBackground` | 淺 `#f7f7f8`、深 `#0b0b0d`、midnight `#000` |
| `true-black` 主題 | `YunMidnight.isEnabled` | 見下「刻意不同」 |
| `--chart-1…8`、`--chart-muted`、`--chart-grid／axis／ink／marker／surface` | `Yun.Chart.series(i)`、`.muted`、`.grid`、`.axis`、`.ink`、`.marker`、`.surface` | 順序即色盲安全機制，勿重排 |
| MOTION：`--dur-*`、`--ease-*`、`--enter-offset／blur`、`--pop-scale`、reduced-motion 區塊 | `Yun.Motion`、`.yunAnimation(_:value:)`、`.yunEnter(_:)` | 讀 `accessibilityReduceMotion`；spring 為臨界阻尼（無回彈） |
| `data-yunui-density="compact"` | `YunDensity`、`.yunDensity(_:)`、`Yun.Text.pageTitle／section／caption12／stat／hero／table` | 預設 comfortable = 既有 `Yun.Text` |
| `.card` 20、`.btn` 14、`.input` 14、`.btn-sm` 11、`.badge` 8、面板 24 | `Radius.card／button／input／buttonSmall／control／panel` | 被測試比對 |
| `StatusPill`（含 `flat`）、`StatusPillBar` | `YunStatusPill(flat:help:)`、`YunStatusPillBar` | |
| `SegmentMeter`、`meterPosition`、`segmentBand` | `YunSegmentMeter`、`yunMeterPosition`、`yunSegmentBand` | `YunLevelMeter` 保留，內部委派給 `YunSegmentMeter(.broadcast)` |
| `DetailRow`／`DetailList` | `YunDetailRow`／`YunDetailList` | |
| `DisclosureCard` | `YunDisclosureCard`（= `YunDisclosure` 別名） | |
| `EmptyState`（`size="inline"`） | `YunEmptyState(inline:title:)` | |
| `HoverRow` | `YunHoverRow` | |
| `StatCard`、`MotionNumber`、`MetricHero`、`Sparkline` | `YunStatCard`、`YunMotionNumber`、`YunMetricHero`、`YunSparkline` | 數字用 `numericText` 滾動 |
| `Table` | `YunTable`、`YunTableColumn`（文字或 `.view` 自訂 cell）、`YunTableSort` | 表頭固定於捲動區外；數字欄右對齊＋等寬數字；單選、點兩下、`rowHeight`、`scrollToBottom`、LazyVStack |
| `Tabs`／`SegmentedSelect`（含 `variant="tray"`） | `YunTabs(style: .underline／.tray)`、`YunSegmented` | 滑動指示器用 matchedGeometryEffect |
| `Sidebar`／`.nav-item` | `YunSidebar`、`YunSidebarSection`、`YunSidebarItem` | 選取 = 6% 底色＋主色字＋左側 3pt 條；無 YunUI 的 stat strip 對應，未新增 |
| `Input`／`NumberField`／`CustomSelect` | `YunTextField`、`YunNumberField`、`YunSelect` | |
| `Dialog`／`Sheet`／popover／modal 面板 | `YunDialog(width:)`、`View.yunSheet`、`View.yunInlineModal`、`View.yunPanelSurface` | 不透明面板，scrim 無模糊（`Yun.Palette.scrim`） |
| `Toast`／`Toaster`、`Banner`／`Alert` | `YunToast`、`YunToaster`＋`.yunToaster(_:)`、`YunBanner` | |
| `Progress`（determinate／indeterminate） | `YunProgress(value:)`（nil = 不定）；`YunProgressBar` 保留 | |
| `Tooltip` | `View.yunTooltip(_:)`、`YunTooltipBubble` | |
| `MetricChart` 的 axis／grid／legend／crosshair／legend isolate | `YunChartGrid`、`YunChartTick`、`YunChartLegend`、`YunChartCrosshair`、`YunChartIsolation` | 只有樣式原語，不是圖表引擎 |
| `ThinkingBlock`、`ToolCall`／`ToolCallGroup`、`AgentRunStatus` | `YunThinkingBlock`、`YunToolCall`／`YunToolCallGroup`、`YunAgentRunStatus` | 骨架：結構與樣式為真，串流由宿主 |
| `ChatMessage`、`ChatComposer`（send↔stop、progress ring） | `YunChatMessage`、`YunChatComposer` | |
| `CodeBlock`（>16 行摺成 8 行預覽） | `YunCodeBlock` | 不含語法上色，由宿主處理 |
| `ApprovalQuestion` | `YunApprovalQuestion` | 單題骨架 |
| `ScrollFade`、`SegmentedSelect`（選取態修正） | `YunScrollFade`、`YunSegmented` | 選取 = 全強度前景外框＋6% 底色（`YunSegmentedStyle`） |

### 儀表面板（instrument pane）

以下名稱是兩端約定的 1:1 名單，YunUI 若改名須同步改這張表。

| YunUI（規格名） | YunDesign | 備註 |
| --- | --- | --- |
| `Pane` | `YunPane(scroll:)` | 貼邊面板：`Yun.Palette.panel`，無圓角、框、陰影、外距；`scroll: true` 內容捲動 |
| `PaneSplit`（`axis` row／column，`weights`、`fixed`、百分比） | `YunPaneSplit(.row／.column)` ＋ `.yunPaneSize(.weight(_) ／ .fixed(_) ／ .fraction(_))` | 1 pt 分隔＝容器底色從間隙透出。長度規則是純函式 `yunPaneLengths(total:gap:sizes:)`，有測試。**未實作 `grid` 軸** |
| `PaneHeader`（22 pt；`title`、`leading`、`trailing`、`inset`） | `YunPaneHeader(_:inset:leading:trailing:)`、`YunPaneHeader.height` | 標題 10 pt 等寬、大寫、字距 1；無底色無線 |
| `StatCell`、`StatStrip` | `YunStatCell(_:value:unit:sub:tone:density:)`、`YunStatStrip(_:density:columns:)`、`YunStatDensity.compact／.normal／.spacious` | `tone` 是任意 `Color`（資料色），不限語意 tone；strip 以環境值傳遞密度 |
| `InlineSelect`（22／28 pt，`leadingIcon`） | `YunInlineSelect(selection:options:placeholder:symbol:size:menuWidth:)`、`YunInlineSelectSize.small／.regular` | 無框、透明，hover 填底；選單沿用 `YunSelectMenu` |
| `IconToggle`（pressed／disabled） | `YunIconToggle(_:label:isOn:)` | 按下＝accent 底＋反白字；`.disabled` 為不可用態 |
| `TintBadge` | `YunTintBadge(_:tint:)`、`YunTintBadge.fillOpacity`（0.13） | 任意色字＋同色 13% 底 |
| `LegendToggle` | `YunLegendToggle(_:colour:isOn:style:)`、`.regular`／`.small` | 點擊切換顯示；隱藏為灰階。隔離（isolate）由呼叫端以 `YunChartIsolation` 處理 |
| `Table` 的 pane 款 | `YunTable(…, style: .pane)`、`YunTableStyle.pane` | 無底、無框、無圓角；22 pt 表頭；儲存格用等寬字 |
| `Progress`（`height`、`color`） | `YunProgress(value:tone:strings:height:color:)` | 預設高 4；`color` 覆蓋 `tone` |
| `Dialog`（寬度） | `YunDialog(_:message:width:…)` | 既有參數，預設 420，未改動 |

等寬字：儀表元件使用 `Yun.Text.paneTitle`／`paneLabel`／`paneNote` 與 `.design: .monospaced` 字型（spec D1）。

### 刻意不同（原生）

- **字體：用 SF（系統字），不內建 Geist。** 依據：YunUI `README`「Fonts (Geist / JetBrains Mono) are not bundled; load them yourself in the consuming app」，`agent/skills/yunui/SKILL.md`「Geist and JetBrains Mono are host-loaded fonts」；`yunui.css` 的 `.font-mono` 本身就以 `'SF Mono'` 為後備；compact density 區塊註明「derived from YunDesign (title 15 / body 13 / label 12 / caption 11 / mono 11)」，即該字級表原本就來自 SF 版 YunDesign。arc 的 `DESIGN-AUDIT.md` 對原生字體沒有規定。等寬數字用 `.monospacedDigit()`（對應 `tabular-nums`）。
- **midnight 不是第四個 `YunAppearance`**：新增 enum case 會破壞消費端的 exhaustive switch。改為 `YunMidnight.isEnabled`（在深色外觀下生效）。
- 輸入框圓角用 `Radius.input`（14），與 YunUI `.input` 一致，`YunSelect` 觸發器同用。注意：原生欄位約 30pt 高，14 幾乎就是膠囊；此為 2026-11-02 依指示改為 14，若覺得過圓，改回 `Radius.control`（8）即可。
- 無陰影（效能考量，見 `yunSurface`）；`YunStyle.glass` 為 YunDesign 獨有。
- 文字由 `loc()` 查表（YunUI 則由 props 注入）。元件自己會顯示的字詞以 `YunComponentStrings` 參數傳入（如 `YunToolCall(…, strings:)`），預設值為 `loc("英文")`：無譯文時仍是英文，宿主 `.lproj` 已有的譯文照常生效。`YunThinkingBlock` 的 `title:`、`YunChatComposer` 的 `placeholder:` 為一般字串參數。列舉選項名（`YunAccent.title`、`YunAppearance.title` 等）仍只走 `loc()`。
- 焦點環：自繪 `borderStrong` 2pt，不用系統藍環。
- 不實作：Command palette、Markdown／Math／Mermaid、圖表引擎。

## 依賴方式

本套件目前在 YunUI 的分支裡，尚未發布。用本機路徑加入（路徑以消費端的 `Package.swift` 為準）：

```swift
.package(path: "../YunUI/swift/YunDesign"),
```

## 建置與測試

需要 Swift 6.2 與 macOS 14.2 以上。

```sh
DEVELOPER_DIR=/Applications/Xcode-beta.app/Contents/Developer swift build
DEVELOPER_DIR=/Applications/Xcode-beta.app/Contents/Developer swift test
```

測試：`MainThreadDirectlyTests`、`TokenParityTests`（token 與 YunUI CSS 逐值比對）、`SegmentedSelectedStateTests`、meter／chart 純函式。

## 驗收與 Gallery

```sh
./verify.sh    # swift build、swift test、離屏渲染；以結束碼判定，摘要列出未檢查項
```

`YunDesignGallery`（executable target）把每個元件在 light／dark／midnight 離屏渲染為 PNG，輸出到 `build/gallery/`（30 組畫面 × 3 = 90 張）。儀表面板場景：`instrument-panes`、`stat-strips`、`instrument-controls`、`instrument-dashboard`（1200×700，複製 Overview 版面骨架）。通過不代表好看：請實際打開 PNG 看。欄位在渲染時以靜態文字繪製（`yunRendersFieldsStatically`，因 ImageRenderer 無法承載 AppKit 文字視圖）。

## 來源與授權

- 來源：YunDesign 套件（最初由 YunAudio 獨立出來）。
- 授權：Apache License 2.0，見 `LICENSE` 與 `NOTICE`。
