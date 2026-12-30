/**
 * docs.ts — the YunUI documentation manifest.
 *
 * One entry per MDX page under `content/docs/`. This is the single source of
 * truth for: the fumadocs sidebar tree, page metadata (title/description),
 * the search index, and the slug → MDX-module loader the route uses.
 *
 * ── i18n ──────────────────────────────────────────────────────────────────
 * The site has client-side i18n (cookie-backed `useLocale()`, no locale
 * routing — see app/locale-provider.tsx). Docs prose is localized by shipping
 * per-locale MDX variants next to each page:
 *
 *     components/button.mdx        (en — the default/fallback)
 *     components/button.zh-CN.mdx  (simplified Chinese)
 *     components/button.zh-TW.mdx  (traditional Chinese)
 *
 * The manifest's `load` is a map of locale → importer (only `en` is required;
 * missing locales fall back to `en`). Likewise `title`/`description` accept a
 * per-locale map so the sidebar and page heading localize too. Code samples,
 * imports, component names and <ComponentPreview>/<PropsTable> usages stay
 * identical across locale variants — only the surrounding prose is translated.
 *
 * To add a page: drop `content/docs/<path>.mdx` (en) plus optional
 * `<path>.zh-CN.mdx` / `<path>.zh-TW.mdx`, then add an entry here (slug,
 * title, description, load, keywords) and list it in a `groups` section.
 */
import type { ComponentType } from "react";
import type { MDXComponents } from "mdx/types";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

/** Shape of a compiled MDX module (see mdx.d.ts). */
export interface MDXModule {
  default: ComponentType<{ components?: MDXComponents }>;
  toc?: unknown;
}

/** A lazy importer for one compiled MDX module. */
export type MDXLoader = () => Promise<MDXModule>;

/**
 * Per-locale value: either a single value shared across all locales, or a
 * partial map keyed by locale (the `en` key is required as the fallback).
 */
export type Localized<T> = T | ({ en: T } & Partial<Record<Locale, T>>);

/** Resolve a `Localized<T>` for a locale, falling back to the default locale. */
export function resolveLocalized<T>(value: Localized<T>, locale: Locale): T {
  if (value && typeof value === "object" && "en" in (value as object)) {
    const map = value as { en: T } & Partial<Record<Locale, T>>;
    return map[locale] ?? map[DEFAULT_LOCALE];
  }
  return value as T;
}

export interface DocEntry {
  /** URL slug segments under /docs (empty array = the /docs index). */
  slugs: string[];
  /** Page title — a string, or a per-locale map (en required). */
  title: Localized<string>;
  /** Page description — a string, or a per-locale map (en required). */
  description: Localized<string>;
  /** Lazy import of the compiled MDX module, per locale (en required). */
  load: Localized<MDXLoader>;
  /** Short search-text blob (headings/keywords) used to build the static index. */
  keywords?: string;
}

export interface DocGroup {
  title: Localized<string>;
  /** Slugs (joined with "/") of pages in this sidebar group, in order. */
  pages: string[];
}

/** Join slugs into the manifest key used for lookups ("" for the index). */
export const slugKey = (slugs: string[]): string => slugs.join("/");

/** Helper to declare a component page entry (slug under /docs/components). */
function comp(
  slug: string,
  title: Localized<string>,
  description: Localized<string>,
  keywords: string,
): DocEntry {
  return {
    slugs: ["components", slug],
    title,
    description,
    load: {
      en: () => import(`@/content/docs/components/${slug}.mdx`),
      "zh-CN": () => import(`@/content/docs/components/${slug}.zh-CN.mdx`),
      "zh-TW": () => import(`@/content/docs/components/${slug}.zh-TW.mdx`),
    },
    keywords,
  };
}

/** Helper to declare a pattern page entry (slug under /docs/patterns). */
function pat(
  slug: string,
  title: Localized<string>,
  description: Localized<string>,
  keywords: string,
): DocEntry {
  return {
    slugs: ["patterns", slug],
    title,
    description,
    load: {
      en: () => import(`@/content/docs/patterns/${slug}.mdx`),
      "zh-CN": () => import(`@/content/docs/patterns/${slug}.zh-CN.mdx`),
      "zh-TW": () => import(`@/content/docs/patterns/${slug}.zh-TW.mdx`),
    },
    keywords,
  };
}

/** Helper to declare an AI-component page entry (slug under /docs/ai). */
function aiDoc(
  slug: string,
  title: Localized<string>,
  description: Localized<string>,
  keywords: string,
): DocEntry {
  return {
    slugs: ["ai", slug],
    title,
    description,
    load: {
      en: () => import(`@/content/docs/ai/${slug}.mdx`),
      "zh-CN": () => import(`@/content/docs/ai/${slug}.zh-CN.mdx`),
      "zh-TW": () => import(`@/content/docs/ai/${slug}.zh-TW.mdx`),
    },
    keywords,
  };
}

/** Helper to declare a content page entry (slug under /docs/content). */
function contentDoc(
  slug: string,
  title: Localized<string>,
  description: Localized<string>,
  keywords: string,
): DocEntry {
  return {
    slugs: ["content", slug],
    title,
    description,
    load: {
      en: () => import(`@/content/docs/content/${slug}.mdx`),
      "zh-CN": () => import(`@/content/docs/content/${slug}.zh-CN.mdx`),
      "zh-TW": () => import(`@/content/docs/content/${slug}.zh-TW.mdx`),
    },
    keywords,
  };
}

/** Helper to declare a chat page entry (slug under /docs/chat). */
function chatDoc(
  slug: string,
  title: Localized<string>,
  description: Localized<string>,
  keywords: string,
): DocEntry {
  return {
    slugs: ["chat", slug],
    title,
    description,
    load: {
      en: () => import(`@/content/docs/chat/${slug}.mdx`),
      "zh-CN": () => import(`@/content/docs/chat/${slug}.zh-CN.mdx`),
      "zh-TW": () => import(`@/content/docs/chat/${slug}.zh-TW.mdx`),
    },
    keywords,
  };
}

export const docs: DocEntry[] = [
  {
    slugs: [],
    title: { en: "Getting Started", "zh-CN": "快速开始", "zh-TW": "快速開始" },
    description: {
      en: "Install YunUI, wire up Tailwind, and plug in the framework adapters.",
      "zh-CN": "安装 YunUI、配置 Tailwind，并接入框架适配器。",
      "zh-TW": "安裝 YunUI、設定 Tailwind，並接入框架轉接器。",
    },
    load: {
      en: () => import("@/content/docs/index.mdx"),
      "zh-CN": () => import("@/content/docs/index.zh-CN.mdx"),
      "zh-TW": () => import("@/content/docs/index.zh-TW.mdx"),
    },
    keywords: "install tailwind source adapters provider getting started setup",
  },
  {
    slugs: ["hooks"],
    title: { en: "Hooks", "zh-CN": "Hooks", "zh-TW": "Hooks" },
    description: {
      en: "The ten hooks that ship with the components — outside-press dismissal, viewport-aware panel placement, focus trapping, scroll locking.",
      "zh-CN": "随组件提供的十个 hook——点击外部关闭、感知视口的浮层定位、焦点困住、捲动锁定。",
      "zh-TW": "隨元件提供的十個 hook——點擊外部關閉、感知視口的浮層定位、焦點困住、捲動鎖定。",
    },
    load: {
      en: () => import("@/content/docs/hooks.mdx"),
      "zh-CN": () => import("@/content/docs/hooks.zh-CN.mdx"),
      "zh-TW": () => import("@/content/docs/hooks.zh-TW.mdx"),
    },
    keywords: "hooks useEscapeKey useDismissOnOutside useAnchoredPosition useFocusTrap useBodyScrollLock useModalBehavior useScrollableTabStop outside click dismiss focus trap scroll lock",
  },
  {
    slugs: ["theming"],
    title: { en: "Theming", "zh-CN": "主题", "zh-TW": "主題" },
    description: {
      en: "Switch brand / accent / neutral palettes at runtime through data-* attributes — applyTheme, useYunUITheme, and twelve presets.",
      "zh-CN": "透过 data-* 属性在执行期切换 brand／accent／neutral 调色盘——applyTheme、useYunUITheme 与十二组预设。",
      "zh-TW": "透過 data-* 屬性在執行期切換 brand／accent／neutral 調色盤——applyTheme、useYunUITheme 與十二組預設。",
    },
    load: {
      en: () => import("@/content/docs/theming.mdx"),
      "zh-CN": () => import("@/content/docs/theming.zh-CN.mdx"),
      "zh-TW": () => import("@/content/docs/theming.zh-TW.mdx"),
    },
    keywords: "theming theme tokens palette brand accent neutral applyTheme readTheme useYunUITheme presets dark light scheme runtime",
  },
  comp(
    "picker",
    { en: "Picker", "zh-CN": "Picker", "zh-TW": "Picker" },
    { en: "One control for choosing from a list: single or multiple, search, custom values, filters, pins.", "zh-CN": "从列表挑选的唯一控件：单选或多选、搜索、自定义值、筛选、置顶。", "zh-TW": "從清單挑選的唯一控制項：單選或多選、搜尋、自訂值、篩選、釘選。" },
    "picker select combobox dropdown multiple search filter pinned ghost",
  ),
  comp(
    "segmented",
    { en: "Segmented", "zh-CN": "Segmented", "zh-TW": "Segmented" },
    { en: "A few choices that stay in sight, one or several on.", "zh-CN": "几个一直看得见的选项，单选或多选。", "zh-TW": "幾個一直看得見的選項，單選或多選。" },
    "segmented toggle tray multiple wrap fill",
  ),
  comp(
    "state-message",
    { en: "StateMessage", "zh-CN": "StateMessage", "zh-TW": "StateMessage" },
    { en: "Empty, loading and failed, from a table line to the whole screen.", "zh-CN": "空白、加载中与失败，从表格里的一行到整个屏幕。", "zh-TW": "空白、載入中與失敗，從表格裡的一列到整個螢幕。" },
    "state message empty loading error retry",
  ),
  pat(
    "section-card",
    { en: "SectionCard", "zh-CN": "SectionCard", "zh-TW": "SectionCard" },
    { en: "A card with a titled head, an action and an optional fold.", "zh-CN": "带标题区、操作、可折叠的卡片。", "zh-TW": "帶標題區、操作、可折疊的卡片。" },
    "section card header title icon action collapsible panel",
  ),
  pat(
    "record-list",
    { en: "RecordList", "zh-CN": "RecordList", "zh-TW": "RecordList" },
    { en: "Records with their own buttons that open in place.", "zh-CN": "带自身按钮、可原地展开的记录列表。", "zh-TW": "帶自身按鈕、可原地展開的紀錄清單。" },
    "record list row expandable actions detail keys devices jobs",
  ),
  pat(
    "log-viewer",
    { en: "LogViewer", "zh-CN": "LogViewer", "zh-TW": "LogViewer" },
    { en: "Log lines with levels, search, follow and pause.", "zh-CN": "支持级别、搜索、跟随与暂停的日志查看器。", "zh-TW": "支援層級、搜尋、跟隨與暫停的日誌檢視器。" },
    "log viewer lines level search follow pause ansi console tail",
  ),
  pat(
    "trace-inspector",
    { en: "TraceInspector", "zh-CN": "TraceInspector", "zh-TW": "TraceInspector" },
    { en: "Everything about one request.", "zh-CN": "单个请求的全部详情。", "zh-TW": "單一請求的全部詳情。" },
    "trace inspector request detail timeline figures sections",
  ),
  pat(
    "row-list",
    { en: "RowList", "zh-CN": "RowList", "zh-TW": "RowList" },
    { en: "Several rows on one surface, divided by hairlines.", "zh-CN": "多行共用一个表面，细线分隔。", "zh-TW": "多列共用一個表面，細線分隔。" },
    "row list link account session group",
  ),
  aiDoc(
    "connect-request",
    { en: "ConnectRequest", "zh-CN": "ConnectRequest", "zh-TW": "ConnectRequest" },
    { en: "The agent asks for a connection that would let it do more.", "zh-CN": "Agent 请求一项能让它做更多事的连接。", "zh-TW": "Agent 請求一項能讓它做更多事的連線。" },
    "connect request integration permission ask stack",
  ),
  aiDoc(
    "agent-avatar",
    { en: "AgentAvatar", "zh-CN": "AgentAvatar", "zh-TW": "AgentAvatar" },
    { en: "An abstract mark for an agent, generated from a seed.", "zh-CN": "由种子生成的 Agent 标记。", "zh-TW": "由種子產生的代理標記。" },
    "agent avatar mark seed squares identicon working waiting",
  ),
  aiDoc(
    "agent-orb",
    { en: "AgentOrb", "zh-CN": "AgentOrb", "zh-TW": "AgentOrb" },
    { en: "The agent where there is no text: light moving over small squares, for a voice, a wait or work under way.", "zh-CN": "没有文字时的智能体：光在小方格上移动，用于语音、等待与进行中的工作。", "zh-TW": "沒有文字時的智能體：光在小方格上移動，用於語音、等待與進行中的工作。" },
    "agent orb voice audio level thinking speaking listening pixel crystal live",
  ),
  aiDoc(
    "live-call",
    { en: "Live call", "zh-CN": "实时对话", "zh-TW": "即時對話" },
    { en: "A live voice conversation: the agent, captions, controls and the camera, on a phone or beside other work.", "zh-CN": "实时语音对话：智能体、字幕、按钮与镜头，可在手机上或放在其他工作旁边。", "zh-TW": "即時語音對話：智能體、字幕、按鈕與鏡頭，可在手機上或放在其他工作旁邊。" },
    "voice call live conversation captions microphone camera mute hang up LiveCallShell LiveCaptions CallControls CameraPreview",
  ),
  aiDoc(
    "automation-sentence",
    { en: "AutomationSentence", "zh-CN": "AutomationSentence", "zh-TW": "AutomationSentence" },
    { en: "A rule written as a sentence with pickable parts.", "zh-CN": "写成一句话、部分可选的自动化规则。", "zh-TW": "寫成一句話、部分可選的自動化規則。" },
    "automation rule sentence trigger schedule",
  ),
  aiDoc(
    "credential-setup",
    { en: "CredentialSetup", "zh-CN": "CredentialSetup", "zh-TW": "CredentialSetup" },
    { en: "Connect a service with named secrets.", "zh-CN": "用具名密钥连接服务。", "zh-TW": "用具名金鑰連接服務。" },
    "credential api key secret env connect setup",
  ),
  aiDoc(
    "recommendation-card",
    { en: "RecommendationCard", "zh-CN": "RecommendationCard", "zh-TW": "RecommendationCard" },
    { en: "A suggestion with its reason, how sure the agent is, and the alternatives.", "zh-CN": "带理由与把握程度的建议，以及其他选项。", "zh-TW": "附理由與把握程度的建議，以及其他選項。" },
    "recommendation suggestion confidence alternatives accept",
  ),
  aiDoc(
    "agent-plan",
    { en: "AgentPlan", "zh-CN": "AgentPlan", "zh-TW": "AgentPlan" },
    { en: "The to-do list an agent keeps while it works.", "zh-CN": "Agent 工作时维护的待办清单。", "zh-TW": "Agent 工作時維護的待辦清單。" },
    "agent plan todo checklist steps progress",
  ),
  {
    slugs: ["design-language"],
    title: { en: "Design Language", "zh-CN": "设计语言", "zh-TW": "設計語言" },
    description: {
      en: "The names, sizes, corners, type, parts and motion every component follows.",
      "zh-CN": "每个组件遵守的名称、尺寸、圆角、字号、基础零件与动效。",
      "zh-TW": "每個元件遵守的名稱、尺寸、圓角、字級、基礎零件與動態效果。",
    },
    load: {
      en: () => import("@/content/docs/design-language.mdx"),
      "zh-CN": () => import("@/content/docs/design-language.zh-CN.mdx"),
      "zh-TW": () => import("@/content/docs/design-language.zh-TW.mdx"),
    },
    keywords: "design language rules tokens names sizes radius type parts motion contributing",
  },
  {
    slugs: ["utilities"],
    title: { en: "Utilities", "zh-CN": "工具函数", "zh-TW": "工具函式" },
    description: {
      en: "cn, the date formatters, the provider-icon helpers and the capability colour map.",
      "zh-CN": "cn、日期格式化、provider 图标辅助函数与能力色对照表。",
      "zh-TW": "cn、日期格式化、provider 圖示輔助函式與能力色對照表。",
    },
    load: {
      en: () => import("@/content/docs/utilities.mdx"),
      "zh-CN": () => import("@/content/docs/utilities.zh-CN.mdx"),
      "zh-TW": () => import("@/content/docs/utilities.zh-TW.mdx"),
    },
    keywords: "utilities cn clsx tailwind-merge formatDate formatDateTime getIconPath getProviderName normalizeProviderId capability colors helpers",
  },
  {
    slugs: ["components"],
    title: { en: "Components", "zh-CN": "组件", "zh-TW": "元件" },
    description: {
      en: "Every YunUI primitive, with live previews and prop tables.",
      "zh-CN": "每一个 YunUI 基础组件，配有实时预览和属性表。",
      "zh-TW": "每一個 YunUI 基礎元件，配有即時預覽和屬性表。",
    },
    load: {
      en: () => import("@/content/docs/components/index.mdx"),
      "zh-CN": () => import("@/content/docs/components/index.zh-CN.mdx"),
      "zh-TW": () => import("@/content/docs/components/index.zh-TW.mdx"),
    },
    keywords: "components overview primitives catalog",
  },

  // ---- Buttons & Actions --------------------------------------------------
  comp(
    "button",
    { en: "Button", "zh-CN": "按钮", "zh-TW": "按鈕" },
    {
      en: "Primary action button with variants, sizes, a loading spinner and asChild slotting.",
      "zh-CN": "主操作按钮，支持多种变体、尺寸、加载指示器以及 asChild 插槽。",
      "zh-TW": "主操作按鈕，支援多種變體、尺寸、載入指示器以及 asChild 插槽。",
    },
    "button variant size loading icon action primary secondary ghost",
  ),
  comp(
    "icon-button",
    { en: "Icon Button", "zh-CN": "图标按钮", "zh-TW": "圖示按鈕" },
    {
      en: "An icon-only button with a built-in tooltip; its label doubles as the accessible name.",
      "zh-CN": "带内置工具提示的纯图标按钮；label 同时充当无障碍名称。",
      "zh-TW": "帶內建工具提示的純圖示按鈕;label 同時充當無障礙名稱。",
    },
    "icon button tooltip icon-only action accessible",
  ),
  comp(
    "shiny-button",
    { en: "Shiny Button", "zh-CN": "闪光按钮", "zh-TW": "閃光按鈕" },
    {
      en: "A high-emphasis CTA button with an animated shimmer sweep; renders a link when href is set.",
      "zh-CN": "带微光扫过动画的高强调号召按钮；设置 href 时渲染为链接。",
      "zh-TW": "帶微光掃過動畫的高強調呼籲按鈕;設定 href 時渲染為連結。",
    },
    "shiny button cta shimmer gradient call to action animated",
  ),
  comp(
    "theme-toggle",
    { en: "Theme Toggle", "zh-CN": "主题切换", "zh-TW": "主題切換" },
    {
      en: "A theme switcher dropdown (light / zinc-dark / true-black / system) backed by next-themes.",
      "zh-CN": "由 next-themes 驱动的主题切换下拉菜单（浅色 / 锌灰深色 / 纯黑 / 系统）。",
      "zh-TW": "由 next-themes 驅動的主題切換下拉選單（淺色 / 鋅灰深色 / 純黑 / 系統）。",
    },
    "theme toggle dark mode light next-themes switcher appearance",
  ),

  // ---- Forms & Inputs -----------------------------------------------------
  comp(
    "input",
    { en: "Input", "zh-CN": "输入框", "zh-TW": "輸入框" },
    {
      en: "Single-line text field with an optional leading icon and inline error.",
      "zh-CN": "单行文本输入框，支持可选的前置图标与内联错误提示。",
      "zh-TW": "單行文字輸入框,支援可選的前置圖示與內聯錯誤提示。",
    },
    "input text field form icon error",
  ),
  comp(
    "textarea",
    { en: "Textarea", "zh-CN": "多行输入框", "zh-TW": "多行輸入框" },
    {
      en: "Multi-line text field with an inline error message.",
      "zh-CN": "多行文本输入框,带内联错误提示。",
      "zh-TW": "多行文字輸入框,帶內聯錯誤提示。",
    },
    "textarea multiline text field form error",
  ),
  comp(
    "label",
    { en: "Label", "zh-CN": "标签", "zh-TW": "標籤" },
    {
      en: "Styled form label; pairs with a control via htmlFor.",
      "zh-CN": "样式化的表单标签,通过 htmlFor 与控件关联。",
      "zh-TW": "樣式化的表單標籤,透過 htmlFor 與控制項關聯。",
    },
    "label form field htmlFor accessibility",
  ),
  comp(
    "checkbox",
    { en: "Checkbox", "zh-CN": "复选框", "zh-TW": "核取方塊" },
    {
      en: "Controlled checkbox, pairs with a label for an accessible row.",
      "zh-CN": "受控复选框,与标签配对组成无障碍选项行。",
      "zh-TW": "受控核取方塊,與標籤配對組成無障礙選項列。",
    },
    "checkbox check controlled form boolean toggle",
  ),
  comp(
    "switch",
    { en: "Switch", "zh-CN": "开关", "zh-TW": "開關" },
    {
      en: "Controlled on/off toggle with sizes and color variants.",
      "zh-CN": "受控的开/关切换开关,支持尺寸与颜色变体。",
      "zh-TW": "受控的開/關切換開關,支援尺寸與顏色變體。",
    },
    "switch toggle on off controlled checked variant size",
  ),
  comp(
    "radio-group",
    { en: "Radio Group", "zh-CN": "单选组", "zh-TW": "單選組" },
    {
      en: "Radix RadioGroup — a single-choice set of radio items.",
      "zh-CN": "基于 Radix RadioGroup 的单选项集合。",
      "zh-TW": "基於 Radix RadioGroup 的單選項集合。",
    },
    "radio group single choice select option form control",
  ),
  comp(
    "slider",
    { en: "Slider", "zh-CN": "滑块", "zh-TW": "滑桿" },
    {
      en: "Range slider built on Radix Slider, with single or dual thumbs.",
      "zh-CN": "基于 Radix Slider 的范围滑块,支持单个或双滑块。",
      "zh-TW": "基於 Radix Slider 的範圍滑桿,支援單個或雙滑桿。",
    },
    "slider range input radix value min max step",
  ),
  comp(
    "select",
    { en: "Select", "zh-CN": "选择器", "zh-TW": "選擇器" },
    {
      en: "Dropdown select built on Radix Select — a composed family of parts.",
      "zh-CN": "基于 Radix Select 的下拉选择器,由多个部件组合而成。",
      "zh-TW": "基於 Radix Select 的下拉選擇器,由多個部件組合而成。",
    },
    "select dropdown listbox option radix value",
  ),
  comp(
    "combobox",
    { en: "Combobox", "zh-CN": "组合框", "zh-TW": "組合框" },
    {
      en: "Searchable, optionally creatable combobox — type to filter, Enter to pick or create.",
      "zh-CN": "可搜索、可选择创建新值的组合框 —— 输入即可过滤，按 Enter 选中或创建。",
      "zh-TW": "可搜尋、可選擇建立新值的組合框 —— 輸入即可篩選,按 Enter 選取或建立。",
    },
    "combobox autocomplete search creatable typeahead filter select input",
  ),
  comp(
    "custom-select",
    { en: "CustomSelect", "zh-CN": "自定义选择器", "zh-TW": "自訂選擇器" },
    {
      en: "Fully custom-styled select with optional search, icons, descriptions and keyboard support.",
      "zh-CN": "完全自定义样式的选择框，支持可选搜索、图标、描述与完整键盘操作。",
      "zh-TW": "完全自訂樣式的選擇框,支援可選搜尋、圖示、描述與完整鍵盤操作。",
    },
    "select dropdown listbox searchable options icons descriptions keyboard",
  ),
  comp(
    "segmented-select",
    { en: "SegmentedSelect", "zh-CN": "分段选择器", "zh-TW": "分段選擇器" },
    {
      en: "Inline segmented control — a row of buttons where one option is active at a time.",
      "zh-CN": "内联分段控件 —— 一排按钮，任意时刻只有一个选项处于激活状态。",
      "zh-TW": "內嵌分段控制項 —— 一排按鈕,任何時刻只有一個選項處於啟用狀態。",
    },
    "segmented control toggle group view switcher button group filter",
  ),
  comp(
    "segment-meter",
    { en: "SegmentMeter", "zh-CN": "分段电平表", "zh-TW": "分段電平表" },
    {
      en: "Segmented level meter with a warning and danger headroom band and a peak-hold marker; linear, log or broadcast curve.",
      "zh-CN": "分段电平表，带警告与危险余量区带和峰值保持标记；支持线性、对数或广播曲线。",
      "zh-TW": "分段電平表，帶警告與危險餘量區帶和峰值保持標記；支援線性、對數或廣播曲線。",
    },
    "meter level segment memory headroom peak hold gauge usage",
  ),
  comp(
    "scroll-fade",
    { en: "ScrollFade", "zh-CN": "滚动渐隐", "zh-TW": "滾動漸隱" },
    {
      en: "A scrolling region that fades its bottom edge only while more content is below, at a constant pixel depth.",
      "zh-CN": "仅在下方仍有内容时淡出底部边缘的滚动区域，深度为固定像素。",
      "zh-TW": "僅在下方仍有內容時淡出底部邊緣的捲動區域，深度為固定像素。",
    },
    "scroll fade mask overflow more content cue gradient",
  ),
  comp(
    "file-dropzone",
    { en: "File Dropzone", "zh-CN": "文件拖放区", "zh-TW": "檔案拖放區" },
    {
      en: "Drag-and-drop (and click-to-browse) upload target that reports files via onFiles.",
      "zh-CN": "拖放（及点击浏览）上传目标，通过 onFiles 回传所选文件。",
      "zh-TW": "拖放（及點擊瀏覽）上傳目標，透過 onFiles 回傳所選檔案。",
    },
    "file dropzone upload drag drop input browse attachment files",
  ),

  // ---- Layout -------------------------------------------------------------
  comp(
    "flex",
    { en: "Flex", "zh-CN": "Flex 弹性布局", "zh-TW": "Flex 彈性佈局" },
    {
      en: "Flexbox layout primitive with token-mapped direction, align, justify, gap and padding.",
      "zh-CN": "Flexbox 布局基础组件，方向、对齐、分布、间距和内边距均映射到设计令牌。",
      "zh-TW": "Flexbox 佈局基礎元件，方向、對齊、分佈、間距和內邊距均對應到設計權杖。",
    },
    "flex layout flexbox direction align justify gap row column stack",
  ),
  comp(
    "grid",
    { en: "Grid", "zh-CN": "Grid 网格布局", "zh-TW": "Grid 網格佈局" },
    {
      en: "CSS-grid layout primitive with token-mapped columns, rows and gap.",
      "zh-CN": "CSS Grid 布局基础组件，列、行和间距均映射到设计令牌。",
      "zh-TW": "CSS Grid 佈局基礎元件，欄、列和間距均對應到設計權杖。",
    },
    "grid layout columns rows gap css grid",
  ),
  comp(
    "bento-grid",
    { en: "Bento Grid", "zh-CN": "便当网格", "zh-TW": "便當網格" },
    {
      en: "Responsive bento-style grid of glass cards with icon, title and description.",
      "zh-CN": "由玻璃卡片组成的响应式便当风格网格，带图标、标题和描述。",
      "zh-TW": "由玻璃卡片組成的響應式便當風格網格,帶圖示、標題和描述。",
    },
    "bento grid card glass layout feature tiles span responsive",
  ),
  comp(
    "scroll-area",
    { en: "Scroll Area", "zh-CN": "滚动区域", "zh-TW": "捲動區域" },
    {
      en: "A styled, cross-browser custom scrollbar around any overflowing content.",
      "zh-CN": "包裹任意溢出内容的跨浏览器自定义滚动条。",
      "zh-TW": "包裹任意溢出內容的跨瀏覽器自訂捲軸。",
    },
    "scroll area scrollbar overflow custom radix viewport vertical horizontal thumb",
  ),
  comp("split-panes", { en: "SplitPanes", "zh-CN": "分栏", "zh-TW": "分欄" }, { en: "Resizable areas with a quiet handle.", "zh-CN": "可调整大小的区域。", "zh-TW": "可調整大小的區域。" }, "split panes resizable resize handle splitter sidebar inspector"),

  // ---- Data Display -------------------------------------------------------
  comp(
    "card",
    { en: "Card", "zh-CN": "卡片", "zh-TW": "卡片" },
    {
      en: "Surface container rendering the canonical .card style.",
      "zh-CN": "渲染标准 .card 样式的表面容器。",
      "zh-TW": "渲染標準 .card 樣式的表面容器。",
    },
    "card surface container hover panel",
  ),
  comp(
    "badge",
    { en: "Badge", "zh-CN": "徽章", "zh-TW": "徽章" },
    {
      en: "Small inline pill for statuses and labels, with semantic color variants.",
      "zh-CN": "用于状态和标签的小型行内胶囊，带语义化颜色变体。",
      "zh-TW": "用於狀態和標籤的小型行內膠囊,帶語義化顏色變體。",
    },
    "badge pill status label tag variant success warning error info",
  ),
  comp(
    "chip",
    { en: "Chip", "zh-CN": "筛选标签", "zh-TW": "篩選標籤" },
    {
      en: "Interactive pressed pill for filters and toggles, with aria-pressed and asChild slotting.",
      "zh-CN": "用于筛选和切换的可按下胶囊，带 aria-pressed 与 asChild 插槽。",
      "zh-TW": "用於篩選和切換的可按下膠囊，帶 aria-pressed 與 asChild 插槽。",
    },
    "chip filter pill toggle pressed aria-pressed badge",
  ),
  comp(
    "nav-item",
    { en: "Nav Item", "zh-CN": "导航项", "zh-TW": "導覽項" },
    {
      en: "Sidebar navigation row as a button (action or disclosure) or a link, with an expanded chevron slot.",
      "zh-CN": "侧边栏导航行，可为按钮（操作或折叠）或链接，带 expanded 与 chevron 插槽。",
      "zh-TW": "側邊欄導覽列，可為按鈕（操作或折疊）或連結，帶 expanded 與 chevron 插槽。",
    },
    "nav item sidebar navigation row expanded disclosure folder link tree",
  ),
  comp(
    "list-item",
    { en: "List Item", "zh-CN": "列表项", "zh-TW": "列表項" },
    {
      en: "Full-width, left-aligned selectable row for result lists, as a button or an asChild link.",
      "zh-CN": "用于结果列表的全宽、左对齐可选行，可作为按钮或 asChild 链接。",
      "zh-TW": "用於結果列表的全寬、靠左對齊可選列，可作為按鈕或 asChild 連結。",
    },
    "list item row result search hit pick dropdown option select",
  ),
  comp(
    "live-bar",
    { en: "LiveBar", "zh-CN": "即时进度条", "zh-TW": "即時進度條" },
    {
      en: "A segmented bar for something in progress that eases toward each real sample.",
      "zh-CN": "用于进行中事物的分段条，向每个真实采样缓动。",
      "zh-TW": "用於進行中事物的分段條，向每個真實取樣緩動。",
    },
    "live progress bar prefill stream eased segmented",
  ),
  comp(
    "live-number",
    { en: "LiveNumber", "zh-CN": "实时数字", "zh-TW": "即時數字" },
    {
      en: "A live reading drawn at a readable pace on tabular digits, holding its own width.",
      "zh-CN": "以可阅读的节奏绘制、自行保持宽度的实时读数。",
      "zh-TW": "以可閱讀的節奏繪製、自行保持寬度的即時讀數。",
    },
    "live number readout rate tok/s tabular",
  ),
  comp(
    "live-sparkline",
    { en: "LiveSparkline", "zh-CN": "实时迷你折线", "zh-TW": "即時迷你折線" },
    {
      en: "A sparkline on a wall-clock axis that slides left between samples.",
      "zh-CN": "时间轴为实际时钟、采样之间向左滑动的迷你折线。",
      "zh-TW": "時間軸為實際時鐘、取樣之間向左滑動的迷你折線。",
    },
    "live sparkline time axis slide stream",
  ),
  comp(
    "hug-width",
    { en: "HugWidth", "zh-CN": "贴合宽度", "zh-TW": "貼合寬度" },
    {
      en: "A box that hugs its content and keeps its width steady while it changes.",
      "zh-CN": "贴合内容并在变动时保持宽度稳定的方块。",
      "zh-TW": "貼合內容並在變動時維持寬度穩定的方塊。",
    },
    "hug width ratchet stable number layout shift",
  ),
  comp(
    "held-text",
    { en: "HeldText", "zh-CN": "数字保持文字", "zh-TW": "數字保持文字" },
    {
      en: "Text whose numbers each hold their own width, for status pills.",
      "zh-CN": "数字各自保持宽度的文字，用于状态胶囊。",
      "zh-TW": "數字各自保持寬度的文字，用於狀態膠囊。",
    },
    "held text numbers pill width status",
  ),
  comp(
    "stable-height",
    { en: "StableHeight", "zh-CN": "稳定高度", "zh-TW": "穩定高度" },
    {
      en: "Keeps a tabbed area's height when the active tab changes.",
      "zh-CN": "切换标签页时保持标签页区域的高度。",
      "zh-TW": "切換分頁時保持分頁區域的高度。",
    },
    "stable height tabs scroll clamp jump",
  ),
  comp(
    "presence",
    { en: "Presence", "zh-CN": "进退场", "zh-TW": "進退場" },
    {
      en: "Keeps content mounted for its exit animation, with the system's enter and exit motion.",
      "zh-CN": "为退场动画保持内容挂载，使用系统的进退场动态。",
      "zh-TW": "為退場動畫保持內容掛載，使用系統的進退場動態。",
    },
    "presence enter exit mount unmount animation",
  ),
  comp(
    "skeleton-swap",
    { en: "SkeletonSwap", "zh-CN": "骨架换内容", "zh-TW": "骨架換內容" },
    {
      en: "Skeleton to content in one grid cell, without a pop or a layout shift.",
      "zh-CN": "在同一格内由骨架换成内容，不闪烁、不位移。",
      "zh-TW": "在同一格內由骨架換成內容，不閃爍、不位移。",
    },
    "skeleton swap loading content layout shift",
  ),
  comp(
    "segmented-tray",
    { en: "SegmentedTray", "zh-CN": "分段托盘", "zh-TW": "分段托盤" },
    {
      en: "One recessed tray with a sliding highlight on the selected segment, for two to five visible choices.",
      "zh-CN": "单一下凹托盘，已选分段上有滑动高亮，适用于二到五个可见选项。",
      "zh-TW": "單一下凹托盤，已選分段上有滑動高亮，適用於二到五個可見選項。",
    },
    "segmented tray tabs switcher range filter view toggle sliding highlight",
  ),
  comp(
    "icon-tile",
    { en: "IconTile", "zh-CN": "图标方块", "zh-TW": "圖示方塊" },
    {
      en: "A small tile that carries one glyph: the leading slot of a header, table cell or list row.",
      "zh-CN": "承载单一符号的小方块：标题、表格单元格或列表行的前导位置。",
      "zh-TW": "承載單一符號的小方塊：標題、表格儲存格或清單列的前導位置。",
    },
    "icon tile glyph leading slot avatar entity cell header row",
  ),
  comp(
    "unit-value",
    { en: "UnitValue", "zh-CN": "带单位数值", "zh-TW": "帶單位數值" },
    {
      en: "A figure with a smaller, muted unit after it, aligned on the number.",
      "zh-CN": "数值后接较小、弱化的单位，以数字对齐。",
      "zh-TW": "數值後接較小、弱化的單位，以數字對齊。",
    },
    "unit value number bytes gb tok/s tabular figure unit",
  ),
  comp(
    "empty-value",
    { en: "Empty Value", "zh-CN": "空值", "zh-TW": "空值" },
    {
      en: "A muted value that states why it is empty instead of showing a bare dash.",
      "zh-CN": "以弱化样式说明为何为空的值，取代单纯的破折号。",
      "zh-TW": "以弱化樣式說明為何為空的值，取代單純的破折號。",
    },
    "empty value placeholder dash no data not measured stat readout why",
  ),
  comp(
    "avatar",
    { en: "Avatar", "zh-CN": "头像", "zh-TW": "頭像" },
    {
      en: "Radix-backed circular avatar with image and initials fallback.",
      "zh-CN": "基于 Radix 的圆形头像，带图片和首字母缩写后备。",
      "zh-TW": "基於 Radix 的圓形頭像,帶圖片和首字母縮寫後備。",
    },
    "avatar image fallback initials profile user radix",
  ),
  comp(
    "table",
    { en: "Table", "zh-CN": "表格", "zh-TW": "表格" },
    {
      en: "Semantic, presentational table family using design-system tokens.",
      "zh-CN": "基于设计系统令牌的语义化、纯展示型表格组件族。",
      "zh-TW": "基於設計系統權杖的語義化、純展示型表格元件族。",
    },
    "table thead tbody row cell data display",
  ),
  comp(
    "data-table",
    { en: "Data Table", "zh-CN": "数据表格", "zh-TW": "資料表格" },
    {
      en: "Records with sorting, selection, filters, resizable and pinned columns.",
      "zh-CN": "带排序、选取、筛选、可调宽与固定列的记录表。",
      "zh-TW": "具備排序、選取、篩選、可調寬與固定欄的記錄表。",
    },
    "data table grid records sort select bulk actions filter resize pin columns virtual tags",
  ),
  comp(
    "animated-number",
    { en: "Animated Number", "zh-CN": "数字动画", "zh-TW": "數字動畫" },
    {
      en: "A number that springs from 0 to value on mount; SSR-hydration safe.",
      "zh-CN": "挂载时从 0 弹簧动画增长到目标值的数字；SSR 水合安全。",
      "zh-TW": "掛載時從 0 彈簧動畫增長到目標值的數字;SSR 水合安全。",
    },
    "animated number count up spring counter stat suffix decimals",
  ),
  comp(
    "marquee",
    { en: "Marquee", "zh-CN": "跑马灯", "zh-TW": "跑馬燈" },
    {
      en: "Infinitely scrolling row or column with reverse, vertical and pause-on-hover.",
      "zh-CN": "无限滚动的行或列，支持反向、垂直和悬停暂停。",
      "zh-TW": "無限捲動的行或列,支援反向、垂直和懸停暫停。",
    },
    "marquee scroll ticker infinite loop reverse vertical pause hover",
  ),
  comp(
    "area-chart",
    { en: "Area Chart", "zh-CN": "面积图", "zh-TW": "面積圖" },
    {
      en: "Interactive line/area chart for a time series — grid, gradient fill, hover tooltip. Pure SVG.",
      "zh-CN": "用于时间序列的交互式折线/面积图——网格、渐变填充、悬停提示。纯 SVG。",
      "zh-TW": "用於時間序列的互動式折線/面積圖——格線、漸層填充、懸停提示。純 SVG。",
    },
    "area chart line graph time series trend interactive tooltip gradient grid analytics",
  ),
  comp(
    "analytics-charts",
    { en: "Analytics Charts", "zh-CN": "分析图表", "zh-TW": "分析圖表" },
    {
      en: "Host-data time series, bars, donuts and heatmaps with explicit gaps, selection and keyboard behavior.",
      "zh-CN": "使用 host 数据的时间序列、长条、环形与热力图，明确处理缺值、选取与键盘操作。",
      "zh-TW": "使用 host 資料的時間序列、長條、環形與熱力圖，明確處理缺值、選取與鍵盤操作。",
    },
    "analytics charts time series BarChart DonutChart Heatmap TimeSeriesChart missing null zero host data telemetry metrics",
  ),
  comp(
    "stacked-progress",
    { en: "Stacked Progress", "zh-CN": "分段进度条", "zh-TW": "分段進度條" },
    {
      en: "One thin bar of consecutive segments against a known total: a cache hit as its own colour, then the computed part filling in after it.",
      "zh-CN": "对照已知总量的一条细进度条，由连续分段组成：缓存命中是独立的颜色，已计算的部分接在它之后填入。",
      "zh-TW": "對照已知總量的一條細進度條，由連續分段組成：快取命中是獨立的顏色，已計算的部分接在它之後填入。",
    },
    "stacked progress bar segments cache hit prefill total tokens",
  ),
  comp(
    "sparkline",
    { en: "Sparkline", "zh-CN": "迷你折线图", "zh-TW": "迷你折線圖" },
    {
      en: "Tiny inline line/area chart for a single number series; pure SVG, no chart library.",
      "zh-CN": "用于单条数值序列的迷你行内折线/面积图；纯 SVG，无需图表库。",
      "zh-TW": "用於單條數值序列的迷你行內折線/面積圖；純 SVG，無需圖表庫。",
    },
    "sparkline chart line area trend graph metric svg mini series",
  ),
  comp(
    "metric-hero",
    { en: "Metric Hero", "zh-CN": "核心指标", "zh-TW": "核心指標" },
    {
      en: "One big tabular number with unit, live/held state and an optional sparkline — a live tok/s readout.",
      "zh-CN": "带单位、实时/保持状态与可选迷你折线的大号等宽数字——例如实时 tok/s 读数。",
      "zh-TW": "帶單位、即時/保持狀態與可選迷你折線的大號等寬數字——例如即時 tok/s 讀數。",
    },
    "metric hero big number kpi live held tok/s throughput sparkline readout stat",
  ),
  comp(
    "gauge",
    { en: "Gauge", "zh-CN": "仪表环", "zh-TW": "儀表環" },
    {
      en: "Circular progress ring for a single 0–100 percentage; value or custom label in the center.",
      "zh-CN": "用于单个 0–100 百分比的圆形进度环；中心显示数值或自定义标签。",
      "zh-TW": "用於單個 0–100 百分比的圓形進度環；中心顯示數值或自訂標籤。",
    },
    "gauge ring circular progress percentage dial radial meter utilization",
  ),
  comp(
    "segmented-bar",
    { en: "Segmented Bar", "zh-CN": "分段条", "zh-TW": "分段條" },
    {
      en: "Horizontal bar split into proportional colored segments toward a total, with optional legend.",
      "zh-CN": "按比例拆分为多个彩色分段并汇总到 total 的水平条，可选图例。",
      "zh-TW": "按比例拆分為多個彩色分段並彙總到 total 的水平條，可選圖例。",
    },
    "segmented bar stacked proportion allocation memory usage breakdown legend",
  ),

  // ---- Navigation ---------------------------------------------------------
  comp(
    "tabs",
    { en: "Tabs", "zh-CN": "选项卡", "zh-TW": "頁籤" },
    {
      en: "Radix-backed tabbed sections with keyboard-accessible triggers and content panels.",
      "zh-CN": "基于 Radix 的选项卡，触发器支持完整键盘无障碍，含内容面板。",
      "zh-TW": "基於 Radix 的頁籤,觸發器支援完整鍵盤無障礙,含內容面板。",
    },
    "tabs tab panel trigger content radix navigation switch",
  ),
  comp(
    "nav-tabs",
    { en: "Nav Tabs", "zh-CN": "导航标签", "zh-TW": "導覽頁籤" },
    {
      en: "The horizontal tab bar for page-level navigation, with a sliding active indicator.",
      "zh-CN": "用于页面级导航的横向标签栏，带滑动激活指示器。",
      "zh-TW": "用於頁面層級導覽的橫向頁籤列,帶滑動作用中指示器。",
    },
    "nav tabs navigation tab bar link active indicator page",
  ),
  comp(
    "breadcrumb",
    { en: "Breadcrumb", "zh-CN": "面包屑", "zh-TW": "麵包屑" },
    {
      en: "An accessible breadcrumb trail with links, a current page, separators and an ellipsis.",
      "zh-CN": "无障碍面包屑导航，含链接、当前页、分隔符与省略号。",
      "zh-TW": "無障礙麵包屑導覽,含連結、目前頁、分隔符與省略號。",
    },
    "breadcrumb trail navigation link page separator ellipsis",
  ),
  comp(
    "pagination",
    { en: "Pagination", "zh-CN": "分页", "zh-TW": "分頁" },
    {
      en: "A controlled page navigator with prev/next arrows and ellipsis truncation.",
      "zh-CN": "受控的分页导航，带上一页/下一页箭头与省略号截断。",
      "zh-TW": "受控的分頁導覽,帶上一頁/下一頁箭頭與省略號截斷。",
    },
    "pagination pager page navigation prev next ellipsis controlled",
  ),
  comp(
    "dropdown-menu",
    { en: "Dropdown Menu", "zh-CN": "下拉菜单", "zh-TW": "下拉選單" },
    {
      en: "Radix-backed contextual actions menu with labels, separators, shortcuts and submenus.",
      "zh-CN": "基于 Radix 的上下文操作菜单，含标题、分隔符、快捷键与子菜单。",
      "zh-TW": "基於 Radix 的情境操作選單,含標題、分隔符、快捷鍵與子選單。",
    },
    "dropdown menu actions context radix item label separator shortcut submenu",
  ),
  comp("context-menu", { en: "ContextMenu", "zh-CN": "右键菜单", "zh-TW": "右鍵選單" }, { en: "A menu on right press, held finger or Shift+F10.", "zh-CN": "右键、长按或 Shift+F10 打开的菜单。", "zh-TW": "右鍵、長按或 Shift+F10 開啟的選單。" }, "context menu right click long press actions"),

  // ---- Overlays -----------------------------------------------------------
  comp(
    "dialog",
    { en: "Dialog", "zh-CN": "对话框", "zh-TW": "對話框" },
    {
      en: "Radix-backed modal dialog with a trigger, portalled panel and built-in close button.",
      "zh-CN": "基于 Radix 的模态对话框，包含触发器、传送面板和内置关闭按钮。",
      "zh-TW": "基於 Radix 的模態對話框,包含觸發器、傳送面板和內建關閉按鈕。",
    },
    "dialog modal radix overlay trigger portal popup confirm",
  ),
  comp(
    "modal",
    { en: "Modal", "zh-CN": "模态框", "zh-TW": "模態框" },
    {
      en: "YunUI's controlled modal — a portalled card with title, scrollable body and footer.",
      "zh-CN": "YunUI 的受控模态框——一个带标题、可滚动主体和底部的传送卡片。",
      "zh-TW": "YunUI 的受控模態框——一個帶標題、可捲動主體和底部的傳送卡片。",
    },
    "modal dialog overlay controlled isOpen onClose footer size portal",
  ),
  comp(
    "sheet",
    { en: "Sheet", "zh-CN": "抽屉", "zh-TW": "抽屜" },
    {
      en: "A side card on desktop, a bottom card on a phone, over a backdrop.",
      "zh-CN": "桌面上是侧边卡片，手机上是底部卡片，背后带遮罩。",
      "zh-TW": "桌面上是側邊卡片，手機上是底部卡片，背後帶遮罩。",
    },
    "sheet drawer mobile slide-in panel side overlay controlled",
  ),
  comp(
    "popover",
    { en: "Popover", "zh-CN": "气泡卡片", "zh-TW": "彈出卡片" },
    {
      en: "Radix-backed floating panel anchored to a trigger, with alignment and offset props.",
      "zh-CN": "基于 Radix 的浮动面板，锚定在触发器上，支持对齐和偏移属性。",
      "zh-TW": "基於 Radix 的浮動面板,錨定在觸發器上,支援對齊和偏移屬性。",
    },
    "popover floating panel radix anchor align trigger non-modal",
  ),
  comp("hover-card", { en: "HoverCard", "zh-CN": "悬停卡片", "zh-TW": "懸停卡片" }, { en: "A preview that comes with the pointer or the keyboard.", "zh-CN": "指针或键盘到达时出现的预览。", "zh-TW": "指標或鍵盤到達時出現的預覽。" }, "hover card preview popover profile"),
  comp(
    "tooltip",
    { en: "Tooltip", "zh-CN": "工具提示", "zh-TW": "工具提示" },
    {
      en: "Radix-backed hover/focus label; wrap triggers in a TooltipProvider.",
      "zh-CN": "基于 Radix 的悬停/聚焦标签；将触发器包裹在 TooltipProvider 中。",
      "zh-TW": "基於 Radix 的懸停/聚焦標籤;將觸發器包裹在 TooltipProvider 中。",
    },
    "tooltip hover focus hint label radix provider side",
  ),
  comp(
    "confirm-modal",
    { en: "Confirm Modal", "zh-CN": "确认对话框", "zh-TW": "確認對話框" },
    {
      en: "Variant-colored confirmation dialog with a loading state for destructive actions.",
      "zh-CN": "带变体配色和加载状态的确认对话框，用于破坏性操作。",
      "zh-TW": "帶變體配色和載入狀態的確認對話框,用於破壞性操作。",
    },
    "confirm modal dialog danger delete warning onConfirm controlled loading",
  ),
  comp(
    "toast",
    { en: "Toast", "zh-CN": "轻提示", "zh-TW": "輕提示" },
    {
      en: "Imperative Sonner-powered notifications; render <Toaster /> once at the app root.",
      "zh-CN": "由 Sonner 驱动的命令式通知；在应用根部只渲染一次 <Toaster />。",
      "zh-TW": "由 Sonner 驅動的命令式通知;在應用根部只渲染一次 <Toaster />。",
    },
    "toast notification sonner success error info warning promise imperative",
  ),

  // ---- Feedback -----------------------------------------------------------
  comp(
    "progress",
    { en: "Progress", "zh-CN": "进度条", "zh-TW": "進度條" },
    {
      en: "A horizontal progress bar; pass a value from 0–100 and the indicator animates to it.",
      "zh-CN": "水平进度条；传入 0–100 的 value，指示条会动画过渡到该百分比。",
      "zh-TW": "水平進度條;傳入 0–100 的 value,指示條會動畫過渡到該百分比。",
    },
    "progress bar loading percent indicator determinate",
  ),
  comp(
    "spinner",
    { en: "Spinner", "zh-CN": "加载图标", "zh-TW": "載入圖示" },
    {
      en: "An animated loading spinner in three sizes with a built-in screen-reader label.",
      "zh-CN": "三种尺寸的加载旋转图标，内置屏幕阅读器标签。",
      "zh-TW": "三種尺寸的載入旋轉圖示,內建螢幕閱讀器標籤。",
    },
    "spinner loading loader busy indicator sizes",
  ),
  comp(
    "skeleton",
    { en: "Skeleton", "zh-CN": "骨架屏", "zh-TW": "骨架屏" },
    {
      en: "A pulsing placeholder block for loading states, shaped entirely with className.",
      "zh-CN": "用于加载状态的脉冲占位块，完全通过 className 控制形状。",
      "zh-TW": "用於載入狀態的脈衝佔位塊,完全透過 className 控制形狀。",
    },
    "skeleton placeholder loading shimmer pulse ghost",
  ),
  comp(
    "page-loader",
    { en: "Page Loader", "zh-CN": "页面加载器", "zh-TW": "頁面載入器" },
    {
      en: "A full-viewport centered loading screen with a spinner and optional title/subtitle.",
      "zh-CN": "占满视口、居中的加载屏幕，含旋转图标与可选标题/副标题。",
      "zh-TW": "佔滿視口、置中的載入畫面,含旋轉圖示與可選標題/副標題。",
    },
    "page loader fullscreen loading route fallback splash",
  ),
  comp(
    "kbd",
    { en: "Kbd", "zh-CN": "按键", "zh-TW": "按鍵" },
    {
      en: "A single keyboard key rendered as a real <kbd> — a bordered, monospaced chip for documenting shortcuts inline.",
      "zh-CN": "单个键盘按键，渲染为真正的 <kbd>——带边框的等宽小方块，用于行内说明快捷键。",
      "zh-TW": "單個鍵盤按鍵，渲染為真正的 <kbd>——帶邊框的等寬小方塊，用於行內說明快捷鍵。",
    },
    "kbd keyboard key shortcut hotkey command chip inline mono",
  ),
  comp(
    "steps",
    { en: "Steps", "zh-CN": "步骤条", "zh-TW": "步驟條" },
    {
      en: "Steps in order, down or across: what is done, what is in progress and what is still ahead.",
      "zh-CN": "步骤条，可纵向或横向，标示哪些已完成、哪一步进行中、哪些还在后面。",
      "zh-TW": "步驟條，可縱向或橫向，標示哪些已完成、哪一步進行中、哪些還在後面。",
    },
    "steps stepper wizard onboarding progress milestone timeline vertical horizontal",
  ),
  comp(
    "separator",
    { en: "Separator", "zh-CN": "分隔线", "zh-TW": "分隔線" },
    {
      en: "A one-pixel rule that divides content horizontally or vertically, with a decorative mode that hides it from assistive tech.",
      "zh-CN": "一像素分隔线，可横向或纵向分隔内容；装饰模式会将其从无障碍树中隐藏。",
      "zh-TW": "一像素分隔線，可橫向或縱向分隔內容；裝飾模式會將其從無障礙樹中隱藏。",
    },
    "separator divider rule hr line horizontal vertical decorative",
  ),
  comp(
    "avatar-group",
    { en: "Avatar Group", "zh-CN": "头像组", "zh-TW": "頭像組" },
    {
      en: "A row of overlapping avatars with an optional +N overflow chip.",
      "zh-CN": "一排相互叠压的头像，可带 +N 溢出计数。",
      "zh-TW": "一排相互疊壓的頭像，可帶 +N 溢位計數。",
    },
    "avatar group stack overlap facepile members team participants overflow max",
  ),
  comp(
    "motion",
    { en: "Motion", "zh-CN": "动效元件", "zh-TW": "動效元件" },
    {
      en: "MotionDiv and MotionSpan — YunUI's re-exports of Framer Motion, so apps animate with the bundled instance instead of a second copy.",
      "zh-CN": "MotionDiv 与 MotionSpan——YunUI 对 Framer Motion 的再导出，让应用共用已打包的那一份，而非引入第二份。",
      "zh-TW": "MotionDiv 與 MotionSpan——YunUI 對 Framer Motion 的再匯出，讓應用共用已打包的那一份，而非引入第二份。",
    },
    "motion framer animation animate transition variants gesture spring exit presence fadein staggercontainer staggeritem stagger",
  ),
  comp(
    "number-input",
    { en: "Number Input", "zh-CN": "数字输入框", "zh-TW": "數字輸入框" },
    {
      en: "A controlled numeric field with decrement/increment buttons that clamp to min and max.",
      "zh-CN": "受控数字输入框，带减少／增加按钮，并按 min／max 夹紧数值。",
      "zh-TW": "受控數字輸入框，帶減少／增加按鈕，並按 min／max 夾緊數值。",
    },
    "number input numeric stepper spinner quantity increment decrement min max clamp",
  ),
  comp(
    "password-input",
    { en: "Password Input", "zh-CN": "密码输入框", "zh-TW": "密碼輸入框" },
    {
      en: "A password field with a built-in reveal toggle and wired-up error messaging.",
      "zh-CN": "内建显示／隐藏切换的密码输入框，并已接好错误讯息关联。",
      "zh-TW": "內建顯示／隱藏切換的密碼輸入框，並已接好錯誤訊息關聯。",
    },
    "password input reveal show hide toggle eye secret credential login signup",
  ),
  comp(
    "search-input",
    { en: "Search Input", "zh-CN": "搜索输入框", "zh-TW": "搜尋輸入框" },
    {
      en: "A search field with a leading magnifier and a focus-restoring clear button.",
      "zh-CN": "搜索输入框，左侧带放大镜，清除后会把焦点还给输入框。",
      "zh-TW": "搜尋輸入框，左側帶放大鏡，清除後會把焦點還給輸入框。",
    },
    "search input filter query magnifier clear searchbox find lookup",
  ),
  comp(
    "alert",
    { en: "Alert", "zh-CN": "提示框", "zh-TW": "提示框" },
    {
      en: "An inline callout for info / success / warning / error messages, with a leading icon and optional title.",
      "zh-CN": "内联提示框，用于信息／成功／警告／错误消息，带前置图标与可选标题。",
      "zh-TW": "內聯提示框，用於資訊／成功／警告／錯誤訊息，帶前置圖示與可選標題。",
    },
    "alert callout message box info success warning error inline notice",
  ),
  comp(
    "status-indicator",
    { en: "Status Indicator", "zh-CN": "状态指示点", "zh-TW": "狀態指示點" },
    {
      en: "A small coloured presence dot — online / busy / away / offline — optionally labelled and pulsing.",
      "zh-CN": "小型在线状态圆点——online / busy / away / offline，可加标签与脉动。",
      "zh-TW": "小型在線狀態圓點——online / busy / away / offline，可加標籤與脈動。",
    },
    "status indicator dot presence online offline busy away pulse live",
  ),
  comp(
    "inline-status",
    { en: "Inline Status", "zh-CN": "内联状态", "zh-TW": "內聯狀態" },
    {
      en: "A compact inline async-job status — a (spinning) icon plus a label, or a percentage while running.",
      "zh-CN": "紧凑的内联异步任务状态——一个（旋转的）图标加标签，或运行时显示百分比。",
      "zh-TW": "精簡的內聯非同步任務狀態——一個（旋轉的）圖示加標籤，或執行時顯示百分比。",
    },
    "inline status async job pending processing completed failed progress percent spinner",
  ),
  comp(
    "command-palette",
    { en: "Command Palette", "zh-CN": "命令面板", "zh-TW": "命令面板" },
    {
      en: "The ⌘K palette — one input, a keyboard-driven result list, grouping, and Escape to leave.",
      "zh-CN": "⌘K 命令面板——一个输入框、可用键盘操作的结果列表、分组，按 Escape 离开。",
      "zh-TW": "⌘K 命令面板——一個輸入框、可用鍵盤操作的結果清單、分組，按 Escape 離開。",
    },
    "command palette cmdk ctrl k search overlay quick open spotlight keyboard",
  ),
  comp(
    "text-shimmer",
    { en: "Text Shimmer", "zh-CN": "文字微光", "zh-TW": "文字微光" },
    {
      en: "A restrained animated text sweep for transient work states like \"Thinking…\"; the label is announced to screen readers exactly once.",
      "zh-CN": "用于短暂工作状态（如“思考中…”）的克制型文字扫光动画;标签仅对屏幕阅读器朗读一次。",
      "zh-TW": "用於短暫工作狀態（如「思考中…」）的克制型文字掃光動畫;標籤僅對螢幕閱讀器朗讀一次。",
    },
    "text shimmer sweep loading thinking streaming animated label accessible",
  ),
  comp(
    "empty-state",
    { en: "Empty State", "zh-CN": "空状态", "zh-TW": "空狀態" },
    {
      en: "A centered placeholder for empty lists and no-results screens, with icon, title, description and action.",
      "zh-CN": "用于空列表和无结果界面的居中占位符，含图标、标题、描述和操作槽位。",
      "zh-TW": "用於空清單和無結果畫面的置中佔位符,含圖示、標題、描述和操作插槽。",
    },
    "empty state placeholder no results no data zero state",
  ),

  // ---- Disclosure ---------------------------------------------------------
  comp(
    "accordion",
    { en: "Accordion", "zh-CN": "手风琴", "zh-TW": "手風琴" },
    {
      en: "Radix-backed vertically stacked set of collapsible sections.",
      "zh-CN": "基于 Radix 的垂直堆叠可折叠区块集合。",
      "zh-TW": "基於 Radix 的垂直堆疊可折疊區塊集合。",
    },
    "accordion collapse expand disclosure radix sections",
  ),
  comp(
    "collapsible",
    { en: "Collapsible", "zh-CN": "可折叠区域", "zh-TW": "可摺疊區域" },
    {
      en: "An animated show/hide region with a trigger and content, built on Radix Collapsible.",
      "zh-CN": "基于 Radix Collapsible 的带动画显示/隐藏区域，含触发器与内容。",
      "zh-TW": "基於 Radix Collapsible 的帶動畫顯示/隱藏區域,含觸發器與內容。",
    },
    "collapsible expand collapse toggle disclosure show hide radix",
  ),

  // ---- Patterns -----------------------------------------------------------
  {
    slugs: ["patterns"],
    title: { en: "Patterns", "zh-CN": "模式", "zh-TW": "模式" },
    description: {
      en: "Higher-level, prop-driven page compositions built on the primitives.",
      "zh-CN": "基于基础组件构建的、由属性驱动的高层页面组合。",
      "zh-TW": "基於基礎元件構建的、由屬性驅動的高層頁面組合。",
    },
    load: {
      en: () => import("@/content/docs/patterns/index.mdx"),
      "zh-CN": () => import("@/content/docs/patterns/index.zh-CN.mdx"),
      "zh-TW": () => import("@/content/docs/patterns/index.zh-TW.mdx"),
    },
    keywords: "patterns page-level sidebar footer model card stat card blog",
  },
  pat(
    "navbar",
    { en: "Navbar", "zh-CN": "导航栏", "zh-TW": "導覽列" },
    {
      en: "Generic navigation using the same existing YunUI header implementation.",
      "zh-CN": "直接使用现有 YunUI 页头实现的通用导航栏。",
      "zh-TW": "直接使用既有 YunUI 頁首實作的通用導覽列。",
    },
    "navbar generic navigation header menu direct use reuse",
  ),
  pat(
    "shortcut-sheet",
    { en: "Shortcut Sheet", "zh-CN": "快捷键面板", "zh-TW": "快速鍵面板" },
    {
      en: "The keyboard-shortcuts help overlay: grouped rows of what a key does and its keys.",
      "zh-CN": "键盘快捷键说明浮层：按组列出每个按键的作用与按键。",
      "zh-TW": "鍵盤快速鍵說明浮層：依群組列出每個按鍵的作用與按鍵。",
    },
    "shortcut sheet keyboard shortcuts help overlay dialog kbd keys",
  ),
  pat(
    "stat-card",
    { en: "Stat Card", "zh-CN": "统计卡片", "zh-TW": "統計卡片" },
    {
      en: "Canonical dashboard metric tile with icon, trend, tone, and layout variants.",
      "zh-CN": "标准仪表盘指标卡片，支持图标、趋势、色调和布局变体。",
      "zh-TW": "標準儀表板指標卡片，支援圖示、趨勢、色調與版面變體。",
    },
    "stat card metric dashboard kpi tile trend tone inline valueFirst",
  ),
  pat(
    "faq",
    { en: "FAQ", "zh-CN": "常见问题", "zh-TW": "常見問題" },
    {
      en: "Accordion list of questions where one item expands at a time.",
      "zh-CN": "手风琴式问题列表，每次展开一项。",
      "zh-TW": "手風琴式問題清單，每次展開一項。",
    },
    "faq accordion questions collapse expand",
  ),
  pat(
    "fellows-banner",
    { en: "Fellows Banner", "zh-CN": "Fellows 横幅", "zh-TW": "Fellows 橫幅" },
    {
      en: "Clickable gradient promo banner with title, features, and a CTA.",
      "zh-CN": "可点击的渐变推广横幅，含标题、特性列表和行动号召。",
      "zh-TW": "可點擊的漸層推廣橫幅，含標題、特性清單與行動呼籲。",
    },
    "banner promo cta fellows callout upgrade",
  ),
  pat(
    "page-header",
    { en: "Page Header", "zh-CN": "页头", "zh-TW": "頁首" },
    {
      en: "Page title block with heading, description, and an actions slot.",
      "zh-CN": "页面标题区块，含标题、描述和操作插槽。",
      "zh-TW": "頁面標題區塊，含標題、描述與操作插槽。",
    },
    "page header title heading actions toolbar",
  ),
  pat(
    "page-layout",
    { en: "Page Layout", "zh-CN": "页面布局", "zh-TW": "頁面版面" },
    {
      en: "Full-height page shell — navbar slot, offset main area, footer slot.",
      "zh-CN": "全高页面外壳 — 导航栏插槽、偏移的主区域、页脚插槽。",
      "zh-TW": "全高頁面外殼 — 導覽列插槽、偏移的主區域、頁尾插槽。",
    },
    "page layout shell navbar footer main scaffold marketing",
  ),
  pat(
    "sidebar",
    { en: "Sidebar", "zh-CN": "侧边栏", "zh-TW": "側邊欄" },
    {
      en: "App navigation sidebar with grouped sections, mobile drawer, and collapse.",
      "zh-CN": "应用导航侧边栏，含分组导航、移动端抽屉和折叠。",
      "zh-TW": "應用導覽側邊欄，含分組導覽、行動裝置抽屜與收合。",
    },
    "sidebar navigation nav drawer menu collapse",
  ),
  pat("app-shell", { en: "AppShell", "zh-CN": "应用外壳", "zh-TW": "應用外殼" }, { en: "Sidebar, floating top bar, one scroller, notices and a status bar.", "zh-CN": "侧边栏、悬浮顶栏、单一滚动区、状态提示与状态栏。", "zh-TW": "側邊欄、懸浮頂列、單一捲動區、狀態提示與狀態列。" }, "app shell layout sidebar top bar status bar safe area drawer"),
  pat("notice-stack", { en: "NoticeStack", "zh-CN": "状态提示堆叠", "zh-TW": "狀態提示堆疊" }, { en: "States that are still so, stacked until they end.", "zh-CN": "仍在持续的状态，堆叠显示直到结束。", "zh-TW": "仍在持續的狀態，堆疊顯示直到結束。" }, "notice stack persistent status connection download progress alert"),
  pat(
    "code-block",
    { en: "Code Block", "zh-CN": "代码块", "zh-TW": "程式碼區塊" },
    {
      en: "Styled code block with header, line numbers, tabs, and copy.",
      "zh-CN": "带样式的代码块，含标题、行号、标签页和复制。",
      "zh-TW": "帶樣式的程式碼區塊，含標頭、行號、分頁與複製。",
    },
    "code block syntax highlight copy tabs snippet",
  ),
  pat(
    "error-boundary",
    { en: "Error Boundary", "zh-CN": "错误边界", "zh-TW": "錯誤邊界" },
    {
      en: "React error boundary with a friendly retry fallback.",
      "zh-CN": "React 错误边界，提供友好的重试回退界面。",
      "zh-TW": "React 錯誤邊界，提供友善的重試後備介面。",
    },
    "error boundary fallback retry crash react",
  ),
  pat(
    "badges",
    { en: "Badges", "zh-CN": "徽章组", "zh-TW": "徽章組" },
    {
      en: "Self-labeling status badges: fellow, capability, status, source, active, deprecated.",
      "zh-CN": "自带标签的状态徽章：会员、能力、状态、来源、激活、弃用。",
      "zh-TW": "自帶標籤的狀態徽章：會員、能力、狀態、來源、啟用、淘汰。",
    },
    "badge status capability label tag pill fellow source deprecated",
  ),
  pat(
    "page-state",
    { en: "Page State", "zh-CN": "页面状态", "zh-TW": "頁面狀態" },
    {
      en: "Centered loading, error, and empty placeholders for page lifecycles.",
      "zh-CN": "用于页面生命周期的居中加载、错误和空状态占位。",
      "zh-TW": "用於頁面生命週期的置中載入、錯誤與空狀態佔位。",
    },
    "loading error empty state placeholder page lifecycle",
  ),
  pat(
    "account-locked-card",
    { en: "Account Locked Card", "zh-CN": "账户锁定卡片", "zh-TW": "帳戶鎖定卡片" },
    {
      en: "A full-screen card for terminal account-locked auth screens (banned or suspended).",
      "zh-CN": "用于账户锁定终态认证页面（封禁或停用）的全屏卡片。",
      "zh-TW": "用於帳戶鎖定終態認證頁面（封禁或停用）的全螢幕卡片。",
    },
    "account locked suspended banned auth terminal screen logout",
  ),
  pat(
    "media-page-header",
    { en: "Media Page Header", "zh-CN": "媒体页头", "zh-TW": "媒體頁首" },
    {
      en: "Page-level building blocks for media library screens: header, empty, loading and error states.",
      "zh-CN": "媒体库页面的页面级构件：页头、空状态、加载状态和错误状态。",
      "zh-TW": "媒體庫頁面的頁面級元件：頁首、空狀態、載入狀態和錯誤狀態。",
    },
    "media library page header sync empty state loading state error state",
  ),
  pat(
    "background-effects",
    { en: "Background Effects", "zh-CN": "背景效果", "zh-TW": "背景效果" },
    {
      en: "A decorative full-bleed dotted-grid background layer masked to a soft radial vignette.",
      "zh-CN": "装饰性的全幅细点网格背景层，带柔和径向渐隐遮罩。",
      "zh-TW": "裝飾性的全幅細點網格背景層，帶柔和徑向漸隱遮罩。",
    },
    "background decorative dotted grid vignette hero visual effect",
  ),
  pat(
    "blog-card",
    { en: "Blog Card", "zh-CN": "博客卡片", "zh-TW": "部落格卡片" },
    {
      en: "A blog post preview card with cover image, category, meta row, and tags.",
      "zh-CN": "带封面图、分类、元信息行和标签的博客文章预览卡片。",
      "zh-TW": "帶封面圖、分類、中繼資訊列和標籤的部落格文章預覽卡片。",
    },
    "blog post card preview cover image tags featured",
  ),
  pat(
    "blog-post-header",
    { en: "Blog Post Header", "zh-CN": "博客文章页头", "zh-TW": "部落格文章頁首" },
    {
      en: "The header block for a single blog post: category, title, description, meta, cover, and tags.",
      "zh-CN": "单篇博客文章的页头区块：分类、标题、描述、元信息、封面和标签。",
      "zh-TW": "單篇部落格文章的頁首區塊：分類、標題、描述、中繼資訊、封面和標籤。",
    },
    "blog post header article header cover image author tags",
  ),
  pat(
    "blog-pagination",
    { en: "Blog Pagination", "zh-CN": "博客分页", "zh-TW": "部落格分頁" },
    {
      en: "A compact controlled page navigator with prev/next and windowed numbered pages.",
      "zh-CN": "紧凑的受控分页器，含上一页/下一页和滑动页码区间。",
      "zh-TW": "精簡的受控分頁器，含上一頁/下一頁和滑動頁碼區間。",
    },
    "pagination blog page navigator prev next controlled",
  ),
  pat(
    "simple-pagination",
    { en: "Simple Pagination", "zh-CN": "简单分页", "zh-TW": "簡單分頁" },
    {
      en: "A prev / page-indicator / next pager for cursor- or has-more lists where the total page count isn't known.",
      "zh-CN": "用于游标式或 has-more 列表（总页数未知）的上一页 / 页码指示 / 下一页分页器。",
      "zh-TW": "用於游標式或 has-more 清單（總頁數未知）的上一頁 / 頁碼指示 / 下一頁分頁器。",
    },
    "pagination simple cursor has-more page navigator prev next controlled no total",
  ),
  pat(
    "session-item",
    { en: "Session Item", "zh-CN": "会话项", "zh-TW": "工作階段項" },
    {
      en: "A row in an active-sessions / signed-in-devices list — device glyph, name with current/inactive badges, browser·OS, IP + last-seen, and a revoke button.",
      "zh-CN": "活跃会话 / 已登录设备列表中的一行——设备图标、带当前/失效徽章的名称、浏览器·系统、IP + 最后活动，以及吊销按钮。",
      "zh-TW": "活躍工作階段 / 已登入裝置清單中的一列——裝置圖示、帶目前/失效徽章的名稱、瀏覽器·系統、IP + 最後活動，以及撤銷按鈕。",
    },
    "session device sign-in active revoke security browser os ip current inactive",
  ),
  pat(
    "metric-bar",
    { en: "Metric Bar", "zh-CN": "指标条", "zh-TW": "指標條" },
    {
      en: "A labelled row with a thin proportion bar for 'top N' breakdowns — spend by provider, usage by category, storage by bucket. Icon/dot, label, value, colored bar.",
      "zh-CN": "带细比例条的标签行，用于「Top N」分解——按供应商花费、按分类用量、按存储桶容量。图标/色点、标签、数值、彩色条。",
      "zh-TW": "帶細比例條的標籤列，用於「Top N」分解——按供應商花費、按分類用量、按儲存桶容量。圖示/色點、標籤、數值、彩色條。",
    },
    "metric bar usage breakdown proportion progress spend provider category top analytics",
  ),
  pat(
    "status-pill",
    { en: "Status Pill", "zh-CN": "状态胶囊", "zh-TW": "狀態膠囊" },
    {
      en: "Capsule status chips with dot, label, mono value and tooltip help, in a wrapping bottom band.",
      "zh-CN": "带圆点、标签、等宽数值和提示的胶囊状态标签，位于可换行的底部条带。",
      "zh-TW": "帶圓點、標籤、等寬數值和提示的膠囊狀態標籤，位於可換行的底部條帶。",
    },
    "status pill chip capsule band live readings tone dot",
  ),
  pat(
    "status-island",
    { en: "Status Island", "zh-CN": "状态岛", "zh-TW": "狀態島" },
    {
      en: "A floating card that opens in place from a status pill: grouped cards, a clear header and chevron rows, content-sized, never a full-height sheet.",
      "zh-CN": "从状态胶囊原位展开的浮动卡片：分组卡片、清晰的标题行与带箭头的导航行，高度随内容，绝不是整页高的抽屉。",
      "zh-TW": "從狀態膠囊原位展開的浮動卡片：分組卡片、清晰的標題列與帶箭頭的導覽列，高度隨內容，絕不是整頁高的抽屜。",
    },
    "status island floating panel popover pill expand dynamic island menu bar anchored",
  ),
  pat(
    "token-confidence",
    { en: "Token Confidence", "zh-CN": "词元置信度", "zh-TW": "詞元信心度" },
    {
      en: "A reply shaded token by token by the probability the model gave each chosen token (logprobs).",
      "zh-CN": "按模型给每个所选词元的概率逐词着色的回复（logprobs）。",
      "zh-TW": "依模型給每個所選詞元的機率逐詞著色的回覆（logprobs）。",
    },
    "token confidence logprobs probability uncertainty",
  ),
  pat(
    "media-inspector",
    { en: "Media Inspector", "zh-CN": "媒体检视器", "zh-TW": "媒體檢視器" },
    {
      en: "An input image beside what the model read from it, with optional boxes that link the two.",
      "zh-CN": "输入图片与模型读到的内容并排，可选的方框把两者连起来。",
      "zh-TW": "輸入圖片與模型讀到的內容並排，可選的方框把兩者連起來。",
    },
    "media inspector image ocr vlm preview boxes",
  ),
  pat(
    "image-preview",
    { en: "Image Preview", "zh-CN": "图片预览框", "zh-TW": "圖片預覽框" },
    {
      en: "One picture in a box of its own, to open or take away, with loading and failed states of the same size.",
      "zh-CN": "独立框中的一张图片，可打开或移除，加载与失败状态尺寸一致。",
      "zh-TW": "獨立框中的一張圖片，可開啟或移除，載入與失敗狀態尺寸一致。",
    },
    "image preview picture thumbnail attachment remove checkered transparent upload",
  ),
  pat(
    "stream-health",
    { en: "Stream Health", "zh-CN": "串流健康度", "zh-TW": "串流健康度" },
    {
      en: "The state of one live stream and the few numbers that say whether it is healthy, each with its source.",
      "zh-CN": "一条实时串流的状态与几个判断健康的数字，每个都标明来源。",
      "zh-TW": "一條即時串流的狀態與幾個判斷健康的數字，每個都標明來源。",
    },
    "stream health realtime websocket latency buffer",
  ),
  pat(
    "disclosure-card",
    { en: "Disclosure Card", "zh-CN": "折叠卡片", "zh-TW": "摺疊卡片" },
    {
      en: "Collapsible card whose summary is shown only while collapsed, so a closed section still answers its question.",
      "zh-CN": "可折叠卡片，摘要只在收起时显示，收起的区块仍能回答它的问题。",
      "zh-TW": "可摺疊卡片，摘要只在收合時顯示，收起的區塊仍能回答它的問題。",
    },
    "disclosure collapsible accordion summary card section collapsed",
  ),
  pat(
    "detail-row",
    { en: "Detail Row", "zh-CN": "详情行", "zh-TW": "詳情列" },
    {
      en: "Caption and mono value rows bounded to a few lines with the full text in a tooltip, plus captioned figures.",
      "zh-CN": "说明与等宽数值行，数值限制行数并以提示显示完整文本，另有带说明的数字。",
      "zh-TW": "說明與等寬數值列，數值限制行數並以提示顯示完整文字，另有帶說明的數字。",
    },
    "detail row list key value figure definition list diagnostics mono",
  ),
  pat(
    "workspace-layout",
    { en: "Workspace Layout", "zh-CN": "工作区布局", "zh-TW": "工作區版型" },
    {
      en: "Master-detail layout with a fixed inspector column and no rules between columns, plus GroupLabel headings above cards.",
      "zh-CN": "主从布局：固定宽度检视栏、栏间无分隔线，另有卡片上方的 GroupLabel 标题。",
      "zh-TW": "主從版型：固定寬度檢視欄、欄間無分隔線，另有卡片上方的 GroupLabel 標題。",
    },
    "workspace layout master detail inspector column group label section heading",
  ),
  pat(
    "bounded-message",
    { en: "Bounded Text", "zh-CN": "受限文本", "zh-TW": "受限文字" },
    {
      en: "Collapse an exactly repeated sentence, clamp lines, and keep the full text in the tooltip.",
      "zh-CN": "收合完全重复的句子、限制行数，并把完整文本保留在提示中。",
      "zh-TW": "收合完全重複的句子、限制行數，並把完整文字保留在提示中。",
    },
    "bounded message text clamp line repeated sentence error truncate tooltip",
  ),
  pat(
    "hover-row",
    { en: "Hover Row", "zh-CN": "悬停行", "zh-TW": "懸停列" },
    {
      en: "A list row with a hover fill and focus ring; a real button when clickable.",
      "zh-CN": "带悬停底色与焦点环的列表行；可点击时为真正的按钮。",
      "zh-TW": "帶懸停底色與焦點環的清單列；可點擊時為真正的按鈕。",
    },
    "hover row list item clickable highlight accent subtle",
  ),
  pat(
    "trace-timeline",
    { en: "Trace Timeline", "zh-CN": "追踪时间线", "zh-TW": "追蹤時間線" },
    {
      en: "Time-proportional parallel tracks with labelled spans (queue / prefill / decode / verify), markers, expandable rows, keyboard navigation and a table fallback.",
      "zh-CN": "按时间比例排列的并行轨道，含带标签的区段（排队／预填充／解码／验证）、标记、可展开行、键盘导航与表格后备视图。",
      "zh-TW": "依時間比例排列的並行軌道，含帶標籤的區段（排隊／預填充／解碼／驗證）、標記、可展開列、鍵盤導覽與表格後備檢視。",
    },
    "trace timeline waterfall request spans tracks queue prefill decode verify latency profile time proportional gantt",
  ),
  pat(
    "audio-player",
    { en: "Audio Player", "zh-CN": "音频播放器", "zh-TW": "音訊播放器" },
    {
      en: "Compact controls bar around an HTML5 audio element — play/pause, seek, time, and download.",
      "zh-CN": "围绕 HTML5 音频元素的紧凑控制条——播放/暂停、拖动、时长与下载。",
      "zh-TW": "圍繞 HTML5 音訊元素的緊湊控制列——播放/暫停、拖動、時長與下載。",
    },
    "audio player sound playback play pause seek waveform download tts asr media",
  ),
  pat(
    "video-player",
    { en: "Video Player", "zh-CN": "视频播放器", "zh-TW": "影片播放器" },
    {
      en: "A video with the library's own controls: seeking, volume, speed, captions, picture in picture, full screen and keys.",
      "zh-CN": "带本库控件的视频：进度、音量、倍速、字幕、画中画、全屏与快捷键。",
      "zh-TW": "帶本庫控制項的影片：進度、音量、倍速、字幕、子母畫面、全螢幕與快速鍵。",
    },
    "video player playback controls captions subtitles picture in picture fullscreen speed seek poster media",
  ),
  pat(
    "result-stage",
    { en: "ResultStage", "zh-CN": "ResultStage", "zh-TW": "ResultStage" },
    { en: "Where a generated result appears, through every state.", "zh-CN": "生成结果出现的地方，涵盖每一种状态。", "zh-TW": "生成結果出現的地方，涵蓋每一種狀態。" },
    "result stage generation progress running waiting failed cancelled retry cancel preview",
  ),
  pat(
    "generation-workspace",
    "GenerationWorkspace",
    { en: "Controls, result and history of a generation job.", "zh-CN": "生成任务的设置、结果与历史。", "zh-TW": "生成任務的設定、結果與歷史。" },
    "generation workspace studio controls stage history image video speech transcription",
  ),
  pat(
    "page-turn",
    "PageTurn",
    { en: "Previous and next links for documents.", "zh-CN": "文档的上一页与下一页链接。", "zh-TW": "文件的上一頁與下一頁連結。" },
    "page turn previous next docs pager links",
  ),
  pat(
    "figure-grid",
    "FigureGrid",
    { en: "Figures in an even grid with aligned values.", "zh-CN": "数值整齐对齐的数据网格。", "zh-TW": "數值整齊對齊的數據網格。" },
    "figure grid stats numbers metrics columns",
  ),
  pat(
    "media-gallery",
    { en: "Media Gallery", "zh-CN": "媒体画廊", "zh-TW": "媒體畫廊" },
    {
      en: "A unified grid/list of generated media results (image · video · audio) with status, progress, expiry handling, and download/delete/preview controls.",
      "zh-CN": "统一展示生成媒体结果（图像·视频·音频）的网格/列表，含状态、进度、过期处理与下载/删除/预览操作。",
      "zh-TW": "統一展示生成媒體結果（圖像·影片·音訊）的網格/列表，含狀態、進度、過期處理與下載/刪除/預覽操作。",
    },
    "media gallery grid list image video audio results status progress download delete preview generation",
  ),
  pat(
    "feature-locked-state",
    { en: "Feature Locked State", "zh-CN": "功能锁定状态", "zh-TW": "功能鎖定狀態" },
    {
      en: "The centered 'feature unavailable' screen — an icon medallion, title, description, and an optional dashed restricted-note card. Render as a feature-flag fallback.",
      "zh-CN": "居中的「功能不可用」界面——图标徽章、标题、描述与可选的虚线受限提示卡。作为功能开关的回退渲染。",
      "zh-TW": "置中的「功能不可用」畫面——圖示徽章、標題、描述與可選的虛線受限提示卡。作為功能開關的後備渲染。",
    },
    "feature locked restricted gate flag unavailable upgrade empty state access",
  ),
  pat(
    "banner",
    { en: "Banner", "zh-CN": "横幅", "zh-TW": "橫幅" },
    {
      en: "A tinted horizontal banner row (info / warning / critical / success) with an icon, title, inline description, meta, actions and an optional dismiss — for announcements, releases and verification prompts.",
      "zh-CN": "彩色横幅条（info / warning / critical / success），含图标、标题、内联描述、元信息、操作与可选关闭——用于公告、版本发布与验证提示。",
      "zh-TW": "彩色橫幅條（info / warning / critical / success），含圖示、標題、內聯描述、中繼資訊、操作與可選關閉——用於公告、版本發布與驗證提示。",
    },
    "banner announcement release notice alert tone dismissible info warning critical success",
  ),
  pat(
    "notification",
    { en: "Notification", "zh-CN": "通知", "zh-TW": "通知" },
    {
      en: "Presentational notification center pieces — a bell with an unread badge, a notification row, and the dropdown panel chrome. The host owns data.",
      "zh-CN": "通知中心的展示型部件——带未读徽章的铃铛、通知行，以及下拉面板外壳。数据由宿主负责。",
      "zh-TW": "通知中心的展示型部件——帶未讀徽章的鈴鐺、通知列,以及下拉面板外殼。資料由宿主負責。",
    },
    "notification bell badge unread dropdown panel item toast alert center",
  ),
  pat(
    "setting-row",
    { en: "Setting Row", "zh-CN": "设置行", "zh-TW": "設定列" },
    {
      en: "One labelled row in a settings / preferences list — a title, optional description, and a trailing control slot (Switch, Select, button). Stack several; a divider separates them.",
      "zh-CN": "设置 / 偏好列表中的一行——标题、可选描述与尾部控件槽（Switch、Select、按钮）。可堆叠多行,分隔线自动区隔。",
      "zh-TW": "設定 / 偏好清單中的一列——標題、可選描述與尾端控制項槽（Switch、Select、按鈕）。可堆疊多列,分隔線自動區隔。",
    },
    "setting preference row toggle switch control option list divider profile",
  ),
  pat(
    "link-row",
    { en: "Link Row", "zh-CN": "链接行", "zh-TW": "連結列" },
    {
      en: "A tappable row that links somewhere — leading icon, title + description, trailing chevron. For support links, settings navigation, 'manage X' entries. External links open a new tab; internal use the adapter Link.",
      "zh-CN": "可点击的导航行——前置图标、标题 + 描述、尾部箭头。用于支持链接、设置导航、「管理 X」入口。外链新开标签页,内链走适配器 Link。",
      "zh-TW": "可點擊的導覽列——前置圖示、標題 + 描述、尾端箭頭。用於支援連結、設定導覽、「管理 X」入口。外連新開分頁,內連走轉接器 Link。",
    },
    "link row navigation chevron support settings external anchor list profile",
  ),
  pat(
    "connected-account-row",
    { en: "Connected Account Row", "zh-CN": "已连接账户行", "zh-TW": "已連結帳戶列" },
    {
      en: "A row in a connected-accounts / integrations list — a provider avatar (image or glyph in a ring) with a badge overlay, name + sub-name, detail line, connected-time footer, and an unlink button.",
      "zh-CN": "已连接账户 / 集成列表中的一行——供应商头像（图片或环中图标）带徽章叠加、名称 + 副名、详情行、连接时间页脚与解绑按钮。",
      "zh-TW": "已連結帳戶 / 整合清單中的一列——供應商頭像（圖片或環中圖示）帶徽章疊加、名稱 + 副名、詳情列、連結時間頁尾與解除綁定按鈕。",
    },
    "connected account oauth integration provider unlink avatar badge social github google profile",
  ),
  pat(
    "avatar-uploader",
    { en: "Avatar Uploader", "zh-CN": "头像上传", "zh-TW": "頭像上傳" },
    {
      en: "A clickable avatar that opens a file picker — shows the image or an initials fallback, a camera overlay on hover, and a spinner while uploading. The host owns the upload.",
      "zh-CN": "可点击的头像,点击打开文件选择器——显示图片或首字母回退、悬停时相机叠层、上传时加载转圈。上传由宿主负责。",
      "zh-TW": "可點擊的頭像,點擊開啟檔案選擇器——顯示圖片或首字母後備、懸停時相機疊層、上傳時載入轉圈。上傳由主端負責。",
    },
    "avatar uploader image upload file picker camera profile picture initials fallback",
  ),
  pat(
    "category-filter",
    { en: "Category Filter", "zh-CN": "分类筛选", "zh-TW": "分類篩選" },
    {
      en: "A row of pill buttons for filtering a list by category, with an all-posts button.",
      "zh-CN": "用于按分类筛选列表的胶囊按钮组，含全部文章按钮。",
      "zh-TW": "用於按分類篩選列表的膠囊按鈕組，含全部文章按鈕。",
    },
    "category filter blog pills tabs controlled filter",
  ),
  pat(
    "code-demo",
    { en: "Code Demo", "zh-CN": "代码示例", "zh-TW": "程式碼範例" },
    {
      en: "A ready-made tabbed code sample for calling an OpenAI-compatible API (Python, Node.js, cURL).",
      "zh-CN": "开箱即用的多标签代码示例，演示调用兼容 OpenAI 的 API（Python、Node.js、cURL）。",
      "zh-TW": "開箱即用的多標籤程式碼範例，示範呼叫相容 OpenAI 的 API（Python、Node.js、cURL）。",
    },
    "code demo code block tabs api example quickstart snippet",
  ),
  pat(
    "docs-actions",
    { en: "Docs Actions", "zh-CN": "文档操作", "zh-TW": "文件操作" },
    {
      en: "Documentation page header controls: copy-as-Markdown and view/edit links.",
      "zh-CN": "文档页面头部控件：复制为 Markdown 以及查看/编辑链接。",
      "zh-TW": "文件頁面標頭控制項：複製為 Markdown 以及檢視/編輯連結。",
    },
    "docs actions copy markdown llm view options github edit page header",
  ),
  pat(
    "reading-progress",
    { en: "Reading Progress", "zh-CN": "阅读进度", "zh-TW": "閱讀進度" },
    {
      en: "A circular scroll-progress ring wrapped around a back-to-top button, fixed to the corner of long pages.",
      "zh-CN": "环绕回到顶部按钮的圆形滚动进度环，固定在长页面的角落。",
      "zh-TW": "環繞回到頂部按鈕的圓形捲動進度環，固定在長頁面的角落。",
    },
    "reading progress scroll bar back to top long page ring circular indicator",
  ),
  pat(
    "settings-shell",
    { en: "Settings Shell", "zh-CN": "设置外壳", "zh-TW": "設定外殼" },
    {
      en: "The canonical settings layout — grouped desktop sidebar navigation, a compact mobile picker, and one scroll-safe content lane.",
      "zh-CN": "标准的设置布局——桌面版分组侧边栏导航、紧凑的移动版选择器，以及一条可安全滚动的内容轨道。",
      "zh-TW": "標準的設定版面——桌面版分組側邊欄導覽、緊湊的行動版選擇器，以及一條可安全捲動的內容軌道。",
    },
    "settings shell layout navigation sidebar groups dialog preferences panel responsive",
  ),
  pat("unsaved-bar", { en: "UnsavedBar", "zh-CN": "未保存工具条", "zh-TW": "未儲存工具列" }, { en: "A bar at the foot of a form that says what is unsaved, with Save and Discard.", "zh-CN": "停在表单底部、说明未保存内容的工具条，带保存和放弃。", "zh-TW": "停在表單底部、說明未儲存內容的工具列，帶儲存和捨棄。" }, "unsaved changes save discard bar action bar sticky form settings leave guard"),
  pat(
    "nav-state-indicator",
    { en: "Nav State Indicator", "zh-CN": "导航状态指示器", "zh-TW": "導覽狀態指示器" },
    {
      en: "The shared active/running marker that sits beside a selected navigation item in a Sidebar or SettingsShell.",
      "zh-CN": "共用的活动/运行标记，出现在 Sidebar 或 SettingsShell 中所选导航项目旁。",
      "zh-TW": "共用的作用中/執行中標記，出現在 Sidebar 或 SettingsShell 中所選導覽項目旁。",
    },
    "nav state indicator active running sidebar marker selected navigation item",
  ),

  // ---- Marketing kit (extracted from Yunxin) ------------------------------
  pat(
    "section-heading",
    { en: "Section Heading", "zh-CN": "区块标题", "zh-TW": "區塊標題" },
    {
      en: "The eyebrow pill → title → subcopy rhythm above every marketing band, with the house entrance stagger.",
      "zh-CN": "每个营销区块上方的「小胶囊 → 标题 → 副标」节奏，带统一的进场交错。",
      "zh-TW": "每個行銷區塊上方的「小膠囊 → 標題 → 副標」節奏，帶統一的進場交錯。",
    },
    "section heading eyebrow badge pill title subtitle marketing band stagger",
  ),
  pat(
    "membership-card",
    { en: "Membership Card", "zh-CN": "会员卡", "zh-TW": "會員卡" },
    {
      en: "A physical-feeling membership card — inverted lit surface, ambient glows, corner watermark, hover sweep and a row of figures.",
      "zh-CN": "有实体感的会员卡——反相受光表面、环境辉光、角落浮水印、悬停光扫与一列数字。",
      "zh-TW": "有實體感的會員卡——反相受光表面、環境輝光、角落浮水印、懸停光掃與一列數字。",
    },
    "membership card fellow tier plan credit-card badge perks benefits stats glow",
  ),
  pat(
    "feature-card",
    { en: "Feature Card", "zh-CN": "功能卡片", "zh-TW": "功能卡片" },
    {
      en: "The marketing feature tile whose hover glows rather than moves — top hairline, corner bloom, one-pixel lift.",
      "zh-CN": "hover 时发亮而非移动的营销功能砖——上缘发丝光、角落光晕、微抬一像素。",
      "zh-TW": "hover 時發亮而非移動的行銷功能磚——上緣髮絲光、角落光暈、微抬一像素。",
    },
    "feature card marketing tile glow hover icon grid landing",
  ),
  pat(
    "marketing-hero",
    { en: "Marketing Hero", "zh-CN": "营销首屏", "zh-TW": "行銷首屏" },
    {
      en: "The full-bleed landing hero — radial wash, pill badge, two-tone headline, actions, fact chips and a scroll chevron.",
      "zh-CN": "满版的 landing 首屏——放射光晕、胶囊徽章、双色标题、行动按钮、小标签与向下箭头。",
      "zh-TW": "滿版的 landing 首屏——放射光暈、膠囊徽章、雙色標題、行動按鈕、小標籤與向下箭頭。",
    },
    "hero landing marketing headline gradient badge cta scroll chevron full bleed",
  ),
  pat(
    "cta-section",
    { en: "CTA Section", "zh-CN": "行动号召区块", "zh-TW": "行動呼籲區塊" },
    {
      en: "The closing call-to-action panel with a radial wash blooming from its top edge.",
      "zh-CN": "收尾的行动号召面板，上缘晕开柔和放射光。",
      "zh-TW": "收尾的行動呼籲面板，上緣暈開柔和放射光。",
    },
    "cta call to action section panel closing band conversion",
  ),
  pat(
    "pull-quote",
    { en: "Pull Quote", "zh-CN": "引言", "zh-TW": "引言" },
    {
      en: "A centered manifesto quote in large gradient display text, with a soft quote glyph.",
      "zh-CN": "居中的宣言引言，大型渐变展示文字搭配柔和引号符号。",
      "zh-TW": "置中的宣言引言，大型漸層展示文字搭配柔和引號符號。",
    },
    "pull quote manifesto blockquote testimonial gradient display cite",
  ),
  pat(
    "prose-article",
    { en: "Prose Article", "zh-CN": "长文阅读栏", "zh-TW": "長文閱讀欄" },
    {
      en: "The centered reading column for long-form pages, plus the muted BackLink that sits above a detail page.",
      "zh-CN": "长文页面的居中阅读栏，以及详情页上方低调的 BackLink 返回链接。",
      "zh-TW": "長文頁面的置中閱讀欄，以及詳細頁上方低調的 BackLink 返回連結。",
    },
    "prose article reading column measure long form blog about back link",
  ),

  // ---- App shells (extracted from Yunxin) ---------------------------------
  pat(
    "section-nav",
    { en: "Section Nav", "zh-CN": "章节导航", "zh-TW": "章節導覽" },
    {
      en: "An in-page scroll-spy rail for long pages — jump straight to a section instead of scrolling past everything.",
      "zh-CN": "长页面的页内滚动监视导航轨——直接跳到某个章节，不必滚过前面所有内容。",
      "zh-TW": "長頁面的頁內捲動監看導覽軌——直接跳到某個章節，不必捲過前面所有內容。",
    },
    "section nav scroll spy in page anchor toc rail intersection observer long page",
  ),
  pat(
    "archive-calendar",
    { en: "Archive Calendar", "zh-CN": "归档日历", "zh-TW": "彙整月曆" },
    {
      en: "Every day of an archive as month grids — answers \"was there one on the day I remember\" at a glance.",
      "zh-CN": "把归档的每一天画成月历格——一眼回答「我记得的那天有没有出刊」。",
      "zh-TW": "把彙整的每一天畫成月曆格——一眼回答「我記得的那天有沒有出刊」。",
    },
    "archive calendar month grid dates daily publication issues heatmap contribution",
  ),
  pat(
    "auth-shell",
    { en: "Auth Shell", "zh-CN": "认证外壳", "zh-TW": "驗證外殼" },
    {
      en: "The centered single-column screen every auth flow uses — sign in, sign up, reset password, verify email.",
      "zh-CN": "所有认证流程共用的居中单栏画面——登录、注册、重设密码、邮箱验证。",
      "zh-TW": "所有驗證流程共用的置中單欄畫面——登入、註冊、重設密碼、信箱驗證。",
    },
    "auth shell login signup sign in reset password verify email centered card screen",
  ),
  pat(
    "data-states",
    { en: "Dashboard States", "zh-CN": "仪表板构件", "zh-TW": "儀表板構件" },
    {
      en: "TableState, StatGrid, SectionRow and DashboardPage — the small dashboard blocks repeated dozens of times.",
      "zh-CN": "TableState、StatGrid、SectionRow 与 DashboardPage——重复数十次的小型仪表板构件。",
      "zh-TW": "TableState、StatGrid、SectionRow 與 DashboardPage——重複數十次的小型儀表板構件。",
    },
    "table empty loading state stat grid section row dashboard page admin shell column",
  ),

  // ---- AI -----------------------------------------------------------------
  aiDoc(
    "model-card",
    { en: "Model Card", "zh-CN": "模型卡片", "zh-TW": "模型卡片" },
    {
      en: "A card summarizing an AI model — icon, capabilities, ids, and a developer/context/price footer.",
      "zh-CN": "概览 AI 模型的卡片——图标、能力、id 以及开发者/上下文/价格页脚。",
      "zh-TW": "概覽 AI 模型的卡片——圖示、能力、id 以及開發者/上下文/價格頁尾。",
    },
    "model card ai model capabilities provider llm",
  ),
  aiDoc(
    "model-select",
    { en: "Model Select", "zh-CN": "模型选择器", "zh-TW": "模型選擇器" },
    {
      en: "A searchable, groupable model picker with capability filters and controlled pinning.",
      "zh-CN": "可搜索、可分组的模型选择器，支持能力筛选与受控固定。",
      "zh-TW": "可搜尋、可分組的模型選擇器，支援能力篩選與受控釘選。",
    },
    "model select picker dropdown search filter pin ai llm provider",
  ),
  aiDoc(
    "model-manager-card",
    { en: "Model Manager Card", "zh-CN": "模型管理卡片", "zh-TW": "模型管理卡片" },
    {
      en: "A dense admin model row rendered as a card — select, icon, name + ids, a 2-column spec grid, capabilities, and row actions; every admin-table column, top-to-bottom.",
      "zh-CN": "将一行密集的管理后台模型行渲染成卡片——选择、图标、名称 + id、两列规格网格、能力与行操作；后台表格的每一列，自上而下。",
      "zh-TW": "將一列密集的管理後台模型列渲染成卡片——選擇、圖示、名稱 + id、兩欄規格網格、能力與列操作；後台表格的每一欄，自上而下。",
    },
    "model manager card admin table row spec grid capabilities actions select slots",
  ),
  aiDoc(
    "provider-icon",
    { en: "Provider Icon", "zh-CN": "提供商图标", "zh-TW": "提供商圖示" },
    {
      en: "Icons for AI providers and models, resolved by id — ProviderIcon, ModelIcon, avatars, and type icons.",
      "zh-CN": "按 id 解析的 AI 提供商与模型图标——ProviderIcon、ModelIcon、头像与类型图标。",
      "zh-TW": "按 id 解析的 AI 提供商與模型圖示——ProviderIcon、ModelIcon、頭像與類型圖示。",
    },
    "provider icon model icon avatar logo openai anthropic google getModelIconPath getDeveloperIdFromBaseModel base_model developer",
  ),
  aiDoc(
    "capability-selector",
    { en: "Capability Selector", "zh-CN": "能力选择器", "zh-TW": "能力選擇器" },
    {
      en: "A controlled multi-select grid of toggleable model capabilities that adapts to the model type.",
      "zh-CN": "受控的模型能力多选网格，随模型类型自适应。",
      "zh-TW": "受控的模型能力多選網格，隨模型類型自適應。",
    },
    "capability selector capabilities multi-select model type toggle",
  ),
  aiDoc(
    "capability-badge",
    { en: "Capability Badge", "zh-CN": "能力徽章", "zh-TW": "能力徽章" },
    {
      en: "Stateless renderers for a model capability — CapabilityIcon (glyph) and CapabilityBadge (tinted pill + label).",
      "zh-CN": "呈现模型能力的无状态组件——CapabilityIcon（图示）与 CapabilityBadge（带色调胶囊 + 标签）。",
      "zh-TW": "呈現模型能力的無狀態元件——CapabilityIcon（符號）與 CapabilityBadge（帶色調膠囊 + 標籤）。",
    },
    "capability badge icon glyph pill model vision thinking streaming function calling",
  ),
  aiDoc(
    "thinking-block",
    { en: "Thinking Block", "zh-CN": "思考块", "zh-TW": "思考區塊" },
    {
      en: "A host-fed, collapsible reasoning panel with optional task steps and pending/running/completed/failed/cancelled statuses.",
      "zh-CN": "由 host 提供内容的可折叠推理面板，可包含任务步骤及 pending/running/completed/failed/cancelled 状态。",
      "zh-TW": "由 host 提供內容的可摺疊推理面板，可包含任務步驟及 pending/running/completed/failed/cancelled 狀態。",
    },
    "thinking block reasoning trace steps pending running done failed cancelled selected step controlled disclosure",
  ),
  aiDoc(
    "agent-timeline",
    { en: "Agent Timeline", "zh-CN": "代理时间轴", "zh-TW": "代理時間軸" },
    {
      en: "Host-fed reasoning, tool, task and approval rows with terminal statuses, expandable output and file-diff details.",
      "zh-CN": "由 host 提供的 reasoning、tool、task 与 approval 行，支持终态、可展开输出和文件 diff 详情。",
      "zh-TW": "由 host 提供的 reasoning、tool、task 與 approval 列，支援終態、可展開輸出和檔案 diff 詳情。",
    },
    "agent timeline entry task cancelled tool status pending running done failed approval output file diff controlled disclosure",
  ),
  aiDoc(
    "approval-question",
    { en: "Approval Question", "zh-CN": "审批问答", "zh-TW": "核准問答" },
    {
      en: "A host-controlled single- or multiple-choice question flow with stable answer ids, explicit navigation, skip, and submit callbacks.",
      "zh-CN": "由 host 控制的单选／多选问答流程，使用稳定答案 id，并显式处理前进、跳过与提交回调。",
      "zh-TW": "由 host 控制的單選／多選問答流程，使用穩定答案 id，並明確處理前進、略過與提交回呼。",
    },
    "approval question survey prompt choice single multiple stable ids controlled answers progress skip submit questionnaire human input",
  ),
  aiDoc(
    "agent-loading",
    { en: "Agent Loading", "zh-CN": "代理等待", "zh-TW": "代理等待" },
    {
      en: "A pixel-grid loader with a shimmering label and an elapsed clock for the wait before a first token or a long tool call.",
      "zh-CN": "像素格加载指示，搭配闪光标签与已用时间，用于等待首个 token 或较久的工具调用。",
      "zh-TW": "像素格等待指示，搭配閃光標籤與經過時間，用於等第一個 token 或較久的工具呼叫。",
    },
    "agent loading pixel grid loader elapsed timer first token waiting drive dots orbit shimmer",
  ),
  aiDoc(
    "agent-run-status",
    { en: "Agent Run Status", "zh-CN": "代理运行状态", "zh-TW": "代理執行狀態" },
    {
      en: "An accessible host-fed status summary for the current agent phase or completed/failed/cancelled terminal state.",
      "zh-CN": "无障碍的 host 状态摘要，可呈现 agent 当前阶段以及 completed/failed/cancelled 终态。",
      "zh-TW": "無障礙的 host 狀態摘要，可呈現 agent 目前階段以及 completed/failed/cancelled 終態。",
    },
    "agent run status phase thinking acting observing responding waiting completed failed cancelled aria-live",
  ),
  aiDoc(
    "tool-call",
    { en: "Tool Call", "zh-CN": "工具调用", "zh-TW": "工具呼叫" },
    {
      en: "A tool call row for agent transcripts with a live state, input and output on demand, inline approval and retry, plus a group that folds itself once every call has finished.",
      "zh-CN": "用于 agent 记录的工具调用行：运行状态、按需展开的输入与输出、行内批准与重试，并带有在全部完成后自动收合的分组。",
      "zh-TW": "用於 agent 紀錄的工具呼叫列：執行狀態、按需展開的輸入與輸出、列內核准與重試，並附有全部完成後自動收合的群組。",
    },
    "tool call tool use function call agent transcript approval allow deny retry input output group using used tools shimmer",
  ),
  aiDoc(
    "account-menu",
    { en: "Account Menu", "zh-CN": "账号菜单", "zh-TW": "帳號選單" },
    {
      en: "The navbar account control — sign-in glyph, avatar once signed in, and a menu with identity, links and sign out.",
      "zh-CN": "导航栏账号控件——未登录显示图标、登录后显示头像，并带出身份、链接与登出菜单。",
      "zh-TW": "導覽列帳號控制項——未登入顯示符號、登入後顯示頭像，並帶出身分、連結與登出選單。",
    },
    "account menu avatar signed in user session navbar sign out profile dropdown",
  ),
  aiDoc(
    "model-multi-select",
    { en: "Model Multi Select", "zh-CN": "模型多选器", "zh-TW": "模型多選器" },
    {
      en: "A searchable, groupable multi-model picker with removable chips, an optional selection cap and group select-all.",
      "zh-CN": "可搜索、可分组的多模型选择器，带可移除的标签、可选的数量上限与分组全选。",
      "zh-TW": "可搜尋、可分組的多模型選擇器，附可移除的標籤、可選的數量上限與分組全選。",
    },
    "model multi select picker chips multiple compare max search filter ai llm",
  ),
  aiDoc(
    "model-entity",
    { en: "Model Entity", "zh-CN": "模型实体", "zh-TW": "模型實體" },
    {
      en: "The canonical model name + id + icon block for rows, cards and page headers.",
      "zh-CN": "模型名称 + id + 图标的标准区块，用于行、卡片与页面标题。",
      "zh-TW": "模型名稱 + id + 圖示的標準區塊，用於列、卡片與頁面標題。",
    },
    "model entity name id icon avatar header row identity badge",
  ),
  aiDoc(
    "id-badge",
    { en: "ID Badge", "zh-CN": "ID 徽章", "zh-TW": "ID 徽章" },
    {
      en: "A compact monospace, click-to-copy badge for ids, keys, and tokens.",
      "zh-CN": "用于 id、密钥与令牌的紧凑等宽、点击复制徽章。",
      "zh-TW": "用於 id、金鑰與權杖的緊湊等寬、點擊複製徽章。",
    },
    "id badge copy clipboard monospace token",
  ),
  aiDoc(
    "navbar",
    { en: "Navbar", "zh-CN": "导航栏", "zh-TW": "導覽列" },
    {
      en: "A floating top navigation bar with scroll-spy links, control slots, auth buttons, and a mobile menu.",
      "zh-CN": "悬浮顶部导航栏，含滚动监听链接、控件插槽、认证按钮与移动端菜单。",
      "zh-TW": "懸浮頂部導覽列，含捲動監聽連結、控制項插槽、驗證按鈕與行動端選單。",
    },
    "navbar navigation header scroll spy mobile menu",
  ),
  aiDoc(
    "footer",
    { en: "Footer", "zh-CN": "页脚", "zh-TW": "頁尾" },
    {
      en: "A site footer with a brand block, link columns, copyright, and social icon links.",
      "zh-CN": "站点页脚，含品牌区块、链接栏、版权与社交图标链接。",
      "zh-TW": "網站頁尾，含品牌區塊、連結欄、版權與社群圖示連結。",
    },
    "footer site footer links social copyright",
  ),
  aiDoc(
    "language-switcher",
    { en: "Language Switcher", "zh-CN": "语言切换器", "zh-TW": "語言切換器" },
    {
      en: "A controlled locale picker dropdown in icon and pill variants; the host owns the locale change.",
      "zh-CN": "受控的语言选择下拉菜单，提供 icon 与 pill 变体；语言切换由宿主负责。",
      "zh-TW": "受控的語言選擇下拉選單，提供 icon 與 pill 變體；語言切換由宿主負責。",
    },
    "language switcher locale i18n dropdown translation",
  ),

  // ---- Content ------------------------------------------------------------
  {
    slugs: ["content"],
    title: { en: "Content", "zh-CN": "内容渲染", "zh-TW": "內容渲染" },
    description: {
      en: "The content-rendering stack — markdown, code, math, diagrams, callouts and images for LLM/chat/doc output.",
      "zh-CN": "内容渲染栈——用于 LLM/聊天/文档输出的 markdown、代码、数学、图表、提示框与图片。",
      "zh-TW": "內容渲染堆疊——用於 LLM/聊天/文件輸出的 markdown、程式碼、數學、圖表、提示框與圖片。",
    },
    load: {
      en: () => import("@/content/docs/content/index.mdx"),
      "zh-CN": () => import("@/content/docs/content/index.zh-CN.mdx"),
      "zh-TW": () => import("@/content/docs/content/index.zh-TW.mdx"),
    },
    keywords: "content markdown code math mermaid callout image subpath peer dependencies install",
  },
  contentDoc(
    "markdown-renderer",
    { en: "Markdown Renderer", "zh-CN": "Markdown 渲染器", "zh-TW": "Markdown 渲染器" },
    {
      en: "Full GFM markdown with math, Shiki code, Mermaid diagrams, GitHub callouts and lazy zoomable images.",
      "zh-CN": "完整的 GFM markdown，含数学公式、Shiki 代码、Mermaid 图表、GitHub 提示框与惰性可缩放图片。",
      "zh-TW": "完整的 GFM markdown，含數學公式、Shiki 程式碼、Mermaid 圖表、GitHub 提示框與惰性可縮放圖片。",
    },
    "markdown renderer gfm tables task list math katex shiki code mermaid callout image llm chat",
  ),
  contentDoc(
    "code-block",
    { en: "Code Block", "zh-CN": "代码块", "zh-TW": "程式碼區塊" },
    {
      en: "Shiki-highlighted code block with a filename header, line numbers, line highlighting, copy and an optional edit action.",
      "zh-CN": "由 Shiki 高亮的代码块，含文件名标头、行号、行高亮、复制与可选的编辑操作。",
      "zh-TW": "由 Shiki 高亮的程式碼區塊，含檔名標頭、行號、行高亮、複製與可選的編輯操作。",
    },
    "code block shiki syntax highlight line numbers filename copy edit inline code content",
  ),
  contentDoc(
    "callout-block",
    { en: "Callout Block", "zh-CN": "提示框", "zh-TW": "提示框" },
    {
      en: "Alert-style callout panels — note, tip, important, warning, caution and success — a full soft-tint box with a leading semantic icon.",
      "zh-CN": "Alert 风格的提示框——note、tip、important、warning、caution 与 success——整块柔和色底、前置语义图标。",
      "zh-TW": "Alert 風格的提示框——note、tip、important、warning、caution 與 success——整塊柔和色底、前置語義圖示。",
    },
    "callout block admonition note tip important warning caution success github blockquote alert",
  ),
  contentDoc(
    "math-renderer",
    { en: "Math Renderer", "zh-CN": "数学渲染器", "zh-TW": "數學渲染器" },
    {
      en: "Render LaTeX with KaTeX, inline or as a centered block; requires the KaTeX stylesheet.",
      "zh-CN": "使用 KaTeX 渲染 LaTeX，支持行内或居中块级；需引入 KaTeX 样式表。",
      "zh-TW": "使用 KaTeX 渲染 LaTeX，支援行內或置中區塊；需引入 KaTeX 樣式表。",
    },
    "math renderer latex katex inline block equation formula tex",
  ),
  contentDoc(
    "mermaid-diagram",
    { en: "Mermaid Diagram", "zh-CN": "Mermaid 图表", "zh-TW": "Mermaid 圖表" },
    {
      en: "Render Mermaid diagrams (flowchart, sequence, gantt…); the engine loads on demand and re-themes for light/dark.",
      "zh-CN": "渲染 Mermaid 图表（流程图、时序图、甘特图……）；引擎按需加载并随浅色/深色重新配色。",
      "zh-TW": "渲染 Mermaid 圖表（流程圖、時序圖、甘特圖……）；引擎按需載入並隨淺色/深色重新配色。",
    },
    "mermaid diagram flowchart sequence gantt graph chart on demand lazy theme dark",
  ),
  contentDoc(
    "content-image",
    { en: "Content Image", "zh-CN": "内容图片", "zh-TW": "內容圖片" },
    {
      en: "A lazy, fade-in image that defers loading until near the viewport and opens a zoomable lightbox on click.",
      "zh-CN": "惰性、淡入的图片，接近视口前不加载，点击可打开可缩放的灯箱。",
      "zh-TW": "惰性、淡入的圖片，接近視口前不載入，點擊可開啟可縮放的燈箱。",
    },
    "content image lazy intersection observer fade lightbox zoom placeholder img",
  ),
  contentDoc(
    "image-lightbox",
    { en: "Image Lightbox", "zh-CN": "图片灯箱", "zh-TW": "圖片燈箱" },
    {
      en: "A full-screen image viewer with zoom, rotate, download and keyboard shortcuts, rendered into a portal.",
      "zh-CN": "全屏图片查看器，支持缩放、旋转、下载与键盘快捷键，通过 portal 渲染。",
      "zh-TW": "全螢幕圖片檢視器，支援縮放、旋轉、下載與鍵盤快捷鍵，透過 portal 渲染。",
    },
    "image lightbox viewer zoom rotate download fullscreen portal keyboard esc modal",
  ),
  contentDoc(
    "inline-citation",
    { en: "Inline Citation", "zh-CN": "内联引用", "zh-TW": "內聯引用" },
    {
      en: "A claim-adjacent evidence marker for grounded AI content — a compact pill that previews its source on hover and delegates opening to the host.",
      "zh-CN": "用于有依据 AI 内容、紧贴主张的证据标记——悬停预览来源、开启动作委派给宿主的紧凑胶囊。",
      "zh-TW": "用於有根據 AI 內容、緊貼主張的證據標記——懸停預覽來源、開啟動作委派給宿主的緊湊膠囊。",
    },
    "inline citation source reference footnote evidence grounding rag tooltip llm content",
  ),

  // ---- Chat ---------------------------------------------------------------
  {
    slugs: ["chat"],
    title: { en: "Chat", "zh-CN": "聊天", "zh-TW": "聊天" },
    description: {
      en: "Host-driven chat surfaces — message row, smart-scroll list, responsive header and composer with optional source, command and model menus.",
      "zh-CN": "由 host 驱动的聊天界面——消息行、智能滚动列表、响应式头部，以及可选来源/命令/模型菜单的输入框。",
      "zh-TW": "由 host 驅動的聊天介面——訊息列、智慧捲動清單、響應式標頭，以及可選來源/命令/模型選單的輸入框。",
    },
    load: {
      en: () => import("@/content/docs/chat/index.mdx"),
      "zh-CN": () => import("@/content/docs/chat/index.zh-CN.mdx"),
      "zh-TW": () => import("@/content/docs/chat/index.zh-TW.mdx"),
    },
    keywords: "chat message composer header list ai llm subpath slots presentational conversation source command model menu",
  },
  chatDoc(
    "chat-message",
    { en: "Chat Message", "zh-CN": "聊天消息", "zh-TW": "聊天訊息" },
    {
      en: "A message row with avatar, header, body, footer slot and persistent actions in normal document flow.",
      "zh-CN": "带头像、标头、主体、页脚插槽和常驻操作的消息行。",
      "zh-TW": "帶頭像、標頭、主體、頁尾插槽和常駐操作的訊息列。",
    },
    "chat message row avatar role user assistant system badges actions footer timestamp markdown bubble",
  ),
  chatDoc(
    "chat-message-list",
    { en: "Chat Message List", "zh-CN": "聊天消息列表", "zh-TW": "聊天訊息清單" },
    {
      en: "A scroll container with smart stick-to-bottom and an empty-state slot; the IntersectionObserver root for lazy content images.",
      "zh-CN": "带智能贴底与空状态插槽的滚动容器；惰性内容图片的 IntersectionObserver 根。",
      "zh-TW": "帶智慧貼底與空狀態插槽的捲動容器；惰性內容圖片的 IntersectionObserver 根。",
    },
    "chat message list scroll container stick to bottom auto scroll empty state conversation feed",
  ),
  chatDoc(
    "conversation-list",
    { en: "Conversation List", "zh-CN": "对话列表", "zh-TW": "對話清單" },
    {
      en: "Past conversations grouped by day, searched, renamed in place, pinned, archived and deleted with undo.",
      "zh-CN": "按日期分组的历史对话：搜索、原地改名、置顶、归档，删除后可撤销。",
      "zh-TW": "依日期分組的歷史對話：搜尋、原地改名、釘選、封存，刪除後可復原。",
    },
    "conversation list history thread sidebar search rename pin archive delete undo",
  ),
  chatDoc(
    "chat-composer",
    { en: "Chat Composer", "zh-CN": "聊天输入框", "zh-TW": "聊天輸入框" },
    {
      en: "A controlled, auto-growing input with Enter-to-send, attachment/toolbar slots and optional host-fed source, command and model menus.",
      "zh-CN": "受控、自动增高的输入框，支持 Enter 发送、附件/工具栏插槽及可选的 host 来源、命令和模型菜单。",
      "zh-TW": "受控、自動增高的輸入框，支援 Enter 送出、附件/工具列插槽及選用的 host 來源、命令和模型選單。",
    },
    "chat composer input textarea send enter shift stop loading attachments toolbar controlled prompt source command model menu mention",
  ),
  chatDoc(
    "chat-header",
    { en: "Chat Header", "zh-CN": "聊天头部", "zh-TW": "聊天標頭" },
    {
      en: "A responsive, wrapping header shell with left / status / actions slots.",
      "zh-CN": "支持响应式换行的头部外壳，含 left / status / actions 插槽。",
      "zh-TW": "支援響應式換行的標頭外殼，含 left / status / actions 插槽。",
    },
    "chat header bar responsive wrap slots left status actions model selector title toggle",
  ),
  chatDoc(
    "generation-stats",
    { en: "Generation Stats", "zh-CN": "生成统计", "zh-TW": "生成統計" },
    {
      en: "Metric pills for an assistant turn — token count, throughput (tok/s) and latency, data-driven with i18n unit labels.",
      "zh-CN": "助手回复的指标胶囊 —— token 数、吞吐量(tok/s)与延迟，由数据驱动、单位文字可本地化。",
      "zh-TW": "助手回覆的指標膠囊 —— token 數、吞吐量(tok/s)與延遲，由資料驅動、單位文字可本地化。",
    },
    "generation stats tokens per second throughput latency metrics pills usage completion assistant thinking",
  ),
  chatDoc(
    "chat-attachment",
    { en: "Chat Attachment", "zh-CN": "聊天附件", "zh-TW": "聊天附件" },
    {
      en: "A compact attachment surface for the composer and sent messages — name, meta, preview, upload progress and status.",
      "zh-CN": "用于输入框与已发送消息的紧凑附件面——名称、元信息、预览、上传进度与状态。",
      "zh-TW": "用於輸入框與已送出訊息的緊湊附件面——名稱、中繼資訊、預覽、上傳進度與狀態。",
    },
    "chat attachment file upload progress preview status composer message document image",
  ),
  chatDoc("streaming-text", { en: "StreamingText", "zh-CN": "回答、引用与追问", "zh-TW": "回答、引用與追問" }, { en: "Provide exact text tokens, stable source IDs and stream state from the host. One public component renders citations, source disclosure, message actions and follow-ups; it never calls a model or simulates streaming.", "zh-CN": "由 host 提供精确文字 token、稳定来源 ID 和串流状态。引用、来源列表、消息动作与追问由同一个公开组件呈现；不内置模型请求或假串流计时。", "zh-TW": "由 host 提供精確文字 token、穩定來源 ID 和串流狀態。引用、來源清單、訊息動作與追問由同一個公開元件呈現；不內建模型請求或假串流計時。" }, "streaming-text conversation agent beautiful source host controlled"),
  chatDoc("context-cards", { en: "ContextCards", "zh-CN": "会话上下文卡片", "zh-TW": "會話上下文卡片" }, { en: "Render retrieved conversation chunks supplied by the host. Stable IDs identify sources and selection; source-open and inclusion callbacks never perform retrieval or read files.", "zh-CN": "呈现 host 检索返回的多个内容片段。用稳定 ID 传递来源与选取状态；来源打开和纳入回调不会启动检索或读取文件。", "zh-TW": "呈現 host 檢索回傳的多個內容片段。用穩定 ID 傳遞來源與選取狀態；來源開啟和納入回呼不會啟動檢索或讀取檔案。" }, "context-cards conversation agent beautiful source host controlled"),
  chatDoc("chat-sources", { en: "ChatSources", "zh-CN": "来源列表", "zh-TW": "來源清單" }, { en: "The answer row's collapsed \"N sources\" control with a compact favicon, title and domain list, for any answer body; the host's actions share its row.", "zh-CN": "回答行里折叠的「N 个来源」控制项与精简来源列表，适用于任何回答内容；host 的动作与它同一行。", "zh-TW": "回答列中收合的「N 個來源」控制項與精簡來源清單，適用於任何回答內容；host 的動作與它同一列。" }, "chat-sources sources favicon citation disclosure answer row"),
  chatDoc("message-edit", { en: "Edit, versions and files", "zh-CN": "编辑、版本与文件", "zh-TW": "編輯、版本與檔案" }, { en: "Edit a sent message and resend it, switch between regenerated replies, and attach files by paste or drop. The host keeps the versions; the components draw them.", "zh-CN": "编辑已发送的消息并重新发送，在重新生成的回复间切换，并通过粘贴或拖放附加文件。版本由 host 保存，组件只负责呈现。", "zh-TW": "編輯已送出的訊息並重新送出，在重新產生的回覆間切換，並以貼上或拖放附加檔案。版本由 host 保存，元件只負責呈現。" }, "message edit resend regenerate versions switcher paste drop files attachments keyboard shortcut up arrow"),
  chatDoc("message-actions", { en: "Message actions", "zh-CN": "消息操作", "zh-TW": "訊息操作" }, { en: "Copy, try again, rate, read aloud and share, under a message. Your app does the work.", "zh-CN": "消息下方的复制、重试、评分、朗读与分享，实际工作由应用完成。", "zh-TW": "訊息下方的複製、重試、評分、朗讀與分享，實際工作由應用完成。" }, "message actions copy retry regenerate branch thumbs rating feedback read aloud share more"),
  chatDoc("reply-notice", { en: "Reply notice", "zh-CN": "回复提示", "zh-TW": "回覆提示" }, { en: "A rate limit with its countdown, a lost connection, a refusal or a reply stopped part way, and what can be done.", "zh-CN": "限流倒计时、连接中断、拒答或中途停止，以及可以做什么。", "zh-TW": "限流倒數、連線中斷、拒答或中途停止，以及可以做什麼。" }, "notice rate limit countdown retry reconnecting offline unavailable refusal stopped continue error"),
  chatDoc("chat-marker", { en: "Chat marker", "zh-CN": "对话分隔行", "zh-TW": "對話分隔列" }, { en: "A line between messages: a day, another model, context compacted, a checkpoint, unread.", "zh-CN": "消息之间的一行：日期、换了模型、上下文压缩、检查点、未读。", "zh-TW": "訊息之間的一行：日期、換了模型、脈絡壓縮、檢查點、未讀。" }, "marker date divider model changed compacted summary checkpoint restore unread"),
  chatDoc("agent-reply", { en: "AgentReply, JsonView, AgentCompare", "zh-CN": "回答、JSON 视图与并排比较", "zh-TW": "回答、JSON 檢視與並排比較" }, { en: "One assistant reply on its own (reasoning, tools, answer, sources, token confidence, a structured JSON view) and N replies side by side.", "zh-CN": "单独的一则助手回答（推理、工具、答案、来源、逐 token 信心、结构化 JSON 视图），以及 N 则并排比较。", "zh-TW": "單獨的一則助理回答（推理、工具、答案、來源、逐 token 信心、結構化 JSON 檢視），以及 N 則並排比較。" }, "agent-reply json view compare logprobs token confidence structured output"),
  aiDoc("selection-actions", { en: "SelectionActions", "zh-CN": "选取文字操作", "zh-TW": "選取文字操作" }, { en: "The host supplies the selected passage, edit state and result. The toolbar anchors to that passage; actions and custom instructions only request work. Keep/Discard callbacks leave persistence to the host. Busy, error and cancelled states never rewrite the original.", "zh-CN": "host 提供所选段落、状态和改写结果。工具栏锚定到这段文字；动作与自定义指令只发出请求。Keep／Discard 回调交由 host 决定是否更新原文，busy／error／cancelled 都不会自动改写。", "zh-TW": "host 提供所選段落、狀態和改寫結果。工具列會錨定到這段文字；動作與自訂指令只發出請求。Keep／Discard 回呼交由 host 決定是否更新原文，busy／error／cancelled 都不會自動改寫。" }, "selection-actions conversation agent beautiful source host controlled"),
  aiDoc("diff-table", { en: "DiffTable", "zh-CN": "变更对照与应用", "zh-TW": "變更對照與套用" }, { en: "Control proposed additions/removals with stable row IDs and selectedIds. Apply/Reject only return selected IDs; success appears only after the host supplies applied. Busy/disabled lock actions; error/cancelled retain data and the host decides how to retry.", "zh-CN": "用稳定 row ID 和 selectedIds 控制要纳入的新增／删除。Apply／Reject 仅返回选取 ID；host 返回 applied 前不显示成功。busy／disabled 锁定操作；error／cancelled 保留数据，由 host 决定重试。", "zh-TW": "用穩定 row ID 和 selectedIds 控制要納入的新增／刪除。Apply／Reject 僅傳回選取 ID；host 回傳 applied 前不顯示成功。busy／disabled 鎖定操作；error／cancelled 保留資料，由 host 決定重試。" }, "diff-table conversation agent beautiful source host controlled"),
  comp("step-slider", { en: "StepSlider", "zh-CN": "分级滑块", "zh-TW": "分級滑桿" }, { en: "A few named steps along one scale, chosen by sliding.", "zh-CN": "在一条刻度上滑动选择几个有名称的级别。", "zh-TW": "在一條刻度上滑動，選擇幾個有名稱的級別。" }, "step slider effort quality level scale named steps drag"),
  comp("hold-button", { en: "HoldButton", "zh-CN": "长按按钮", "zh-TW": "長按按鈕" }, { en: "A button that acts only after being held, for steps that should not happen by a slip.", "zh-CN": "按住一段时间才会执行的按钮，用于不该误触的操作。", "zh-TW": "按住一段時間才會執行的按鈕，用於不該誤觸的操作。" }, "hold button long press confirm destructive accidental"),
  comp("pressable", { en: "Pressable", "zh-CN": "无样式按钮", "zh-TW": "無樣式按鈕" }, { en: "An unstyled button for controls the app draws itself.", "zh-CN": "供应用自行绘制外观的无样式按钮。", "zh-TW": "供應用自行繪製外觀的無樣式按鈕。" }, "pressable unstyled button headless custom control"),
  comp("copy", { en: "CopyButton and CopyField", "zh-CN": "复制按钮与复制字段", "zh-TW": "複製按鈕與複製欄位" }, { en: "Copy a value, a key or a secret, and say that it happened.", "zh-CN": "复制一个值、密钥或机密，并告知已完成。", "zh-TW": "複製一個值、金鑰或機密，並告知已完成。" }, "copy clipboard button field secret api key show once reveal useCopy"),
  comp("field", { en: "Field", "zh-CN": "表单字段", "zh-TW": "表單欄位" }, { en: "Label, hint, error and character count tied to one control.", "zh-CN": "标签、提示、错误与字数，绑定到一个控件。", "zh-TW": "標籤、提示、錯誤與字數，綁定到一個控制項。" }, "field form label hint error required optional character count aria describedby validation"),
  comp("sortable-list", { en: "SortableList", "zh-CN": "可排序列表", "zh-TW": "可排序清單" }, { en: "Drag rows into order, by pointer, touch or keyboard.", "zh-CN": "用指针、触摸或键盘拖动排序。", "zh-TW": "用指標、觸控或鍵盤拖曳排序。" }, "sortable list reorder drag drop handle order useReorder dnd"),
  comp("tree", { en: "Tree", "zh-CN": "树", "zh-TW": "樹" }, { en: "Files and folders, chosen, renamed and moved.", "zh-CN": "文件与文件夹：选择、改名和移动。", "zh-TW": "檔案與資料夾：選取、改名與移動。" }, "tree treeview files folders categories hierarchy nested expand rename drag"),
  pat("inspector", { en: "Inspector", "zh-CN": "属性面板", "zh-TW": "屬性面板" }, { en: "A small card of properties to adjust.", "zh-CN": "调整属性的小卡片。", "zh-TW": "調整屬性的小卡片。" }, "inspector properties panel scrub number fine tune settings"),
  comp("relative-time", { en: "RelativeTime", "zh-CN": "相对时间", "zh-TW": "相對時間" }, { en: "A time that says how long ago, kept current, with the full date on hover.", "zh-CN": "显示距今多久并保持更新的时间，悬停查看完整日期。", "zh-TW": "顯示距今多久並保持更新的時間，懸停查看完整日期。" }, "relative time ago date timestamp format formatDate formatRelativeTime live"),
  comp("json-input", { en: "JsonInput", "zh-CN": "JSON 输入框", "zh-TW": "JSON 輸入框" }, { en: "A JSON field with checking, the line of the error, format, and your schema errors.", "zh-CN": "带检查、错误行号、格式化和自定义校验的 JSON 字段。", "zh-TW": "帶檢查、錯誤行號、格式化和自訂校驗的 JSON 欄位。" }, "json input textarea validate format schema error line"),
  comp("date-picker", { en: "DatePicker and Calendar", "zh-CN": "日期选择器与日历", "zh-TW": "日期選擇器與日曆" }, { en: "A date field with a pop-up calendar, and the calendar on its own.", "zh-CN": "带弹出日历的日期字段，以及可单独使用的日历。", "zh-TW": "帶彈出日曆的日期欄位，以及可單獨使用的日曆。" }, "date picker calendar day month week schedule due date"),
  comp("skip-link", { en: "Skip Link", "zh-CN": "跳到内容链接", "zh-TW": "跳至內容連結" }, { en: "A link for the keyboard past the header to the main content.", "zh-CN": "供键盘用户越过页头直达主要内容的链接。", "zh-TW": "供鍵盤使用者越過標頭直達主要內容的連結。" }, "skiplink skip link keyboard accessibility main content"),
  comp("toolbar", { en: "Toolbar", "zh-CN": "工具栏", "zh-TW": "工具列" }, { en: "A group of controls with one Tab stop and arrow keys between the items.", "zh-CN": "一组控件，只占一个 Tab 停靠点，用方向键在项目间移动。", "zh-TW": "一組控制項，只佔一個 Tab 停駐點，用方向鍵在項目間移動。" }, "toolbar toolbaritem controls media player floating actions"),
  comp("choice-card", { en: "ChoiceCard", "zh-CN": "选项卡片", "zh-TW": "選項卡片" }, { en: "An option shown as a preview with a name.", "zh-CN": "以预览图加名称呈现的选项。", "zh-TW": "以預覽圖加名稱呈現的選項。" }, "choice card option preview template scene select"),
  comp("palette-swatches", { en: "PaletteSwatches", "zh-CN": "配色选择", "zh-TW": "配色選擇" }, { en: "A row of YunUI's palettes to pick one from.", "zh-CN": "从 YunUI 配色中选择一种。", "zh-TW": "從 YunUI 配色中選擇一種。" }, "palette swatches color accent brand theme picker"),
  comp("floating-panel", { en: "FloatingPanel", "zh-CN": "浮动面板", "zh-TW": "浮動面板" }, { en: "The layer under YunUI's own dropdowns, for a dropdown you build yourself.", "zh-CN": "YunUI 下拉菜单底层的浮层，供自制下拉菜单使用。", "zh-TW": "YunUI 下拉選單底層的浮層，供自製下拉選單使用。" }, "floating panel dropdown portal anchor position popover menu"),
  comp("motion-number", { en: "MotionNumber", "zh-CN": "滚动数字", "zh-TW": "滾動數字" }, { en: "A number whose digits roll when it changes.", "zh-CN": "数值改变时，数字逐位滚动。", "zh-TW": "數值改變時，數字逐位滾動。" }, "motion number rolling digits animated counter odometer"),
  pat("oauth-buttons", { en: "OAuthButtons", "zh-CN": "第三方登录按钮", "zh-TW": "第三方登入按鈕" }, { en: "A row of sign-in buttons, one per provider.", "zh-CN": "一排登录按钮，每个提供方一个。", "zh-TW": "一排登入按鈕，每個供應商一個。" }, "oauth buttons sign in login google github discord provider sso"),
  pat("quota-row", { en: "QuotaRow", "zh-CN": "配额行", "zh-TW": "配額列" }, { en: "One person's limits and a pause switch, for an admin list.", "zh-CN": "一个人的上限与暂停开关，用于管理列表。", "zh-TW": "一個人的上限與暫停開關，用於管理清單。" }, "quota row limit admin user pause usage"),
  pat("ranked-list", { en: "RankedList", "zh-CN": "排名列表", "zh-TW": "排名清單" }, { en: "A numbered list of items with a figure on the right.", "zh-CN": "带序号、右侧显示数值的列表。", "zh-TW": "帶序號、右側顯示數值的清單。" }, "ranked list top leaderboard order usage"),
  aiDoc("agent-job-card", { en: "AgentJobCard", "zh-CN": "后台任务卡", "zh-TW": "背景工作卡" }, { en: "A long job an assistant runs in the background, with its steps and a stop.", "zh-CN": "助手在后台执行的长任务，带步骤与停止按钮。", "zh-TW": "助理在背景執行的長工作，帶步驟與停止按鈕。" }, "agent job card background task progress steps cancel"),
  aiDoc("artifact-card", { en: "ArtifactCard", "zh-CN": "产出卡片", "zh-TW": "產出卡片" }, { en: "Something an assistant made: a note, a guide, a quiz, a source.", "zh-CN": "助手产出的内容：笔记、讲义、测验或来源。", "zh-TW": "助理產出的內容：筆記、講義、測驗或來源。" }, "artifact card note guide quiz source output document kind"),
  aiDoc("artifact-panel", { en: "ArtifactPanel", "zh-CN": "产出面板", "zh-TW": "產出面板" }, { en: "What an assistant made, beside the thread: versions, preview or source, copy, download.", "zh-CN": "助手产出的内容，在对话旁打开：版本、预览或源码、复制、下载。", "zh-TW": "助理產出的內容，在對話旁開啟：版本、預覽或原始碼、複製、下載。" }, "artifact panel canvas side versions preview source download sheet"),
  aiDoc("command-output", { en: "CommandOutput", "zh-CN": "命令输出", "zh-TW": "指令輸出" }, { en: "A command's output with its colours, following the end, and how it ended.", "zh-CN": "命令输出：保留颜色、跟随末尾，并显示结束状态。", "zh-TW": "指令輸出：保留顏色、跟隨末尾，並顯示結束狀態。" }, "command output terminal log ansi exit code tail console shell"),
  aiDoc("quiz-card", { en: "QuizCard", "zh-CN": "测验卡", "zh-TW": "測驗卡" }, { en: "An interactive quiz: single and multiple choice, true or false, short answer.", "zh-CN": "可互动的测验：单选、多选、是非与简答。", "zh-TW": "可互動的測驗：單選、複選、是非與簡答。" }, "quiz card questions multiple choice true false short answer grade"),
  aiDoc("mistake-card", { en: "MistakeCard", "zh-CN": "错题卡", "zh-TW": "錯題卡" }, { en: "One question answered wrong, with the right answer and why.", "zh-CN": "一道答错的题目，附正确答案与原因。", "zh-TW": "一道答錯的題目，附正確答案與原因。" }, "mistake card wrong answer review study quiz"),
  aiDoc("memory-list", { en: "MemoryList", "zh-CN": "记忆列表", "zh-TW": "記憶清單" }, { en: "What an assistant remembers, each item removable.", "zh-CN": "助手记住的内容，每一项都可以移除。", "zh-TW": "助理記住的內容，每一項都可以移除。" }, "memory list item group remember forget personalization"),
  aiDoc("model-usage-row", { en: "ModelUsageRow", "zh-CN": "模型用量行", "zh-TW": "模型用量列" }, { en: "Calls, tokens and cost of one model, with its share of the whole.", "zh-CN": "单个模型的调用次数、token 与费用，以及占比。", "zh-TW": "單一模型的呼叫次數、token 與費用，以及佔比。" }, "model usage row tokens cost calls share billing"),
  aiDoc("token-usage", { en: "Token usage", "zh-CN": "Token 用量", "zh-TW": "Token 用量" }, { en: "A context meter, its breakdown and a usage window.", "zh-CN": "上下文指示器、明细面板与用量窗口。", "zh-TW": "上下文指示器、明細面板與用量視窗。" }, "token usage context window meter breakdown limits cost cache ContextMeter ContextBreakdown UsageDialog"),
  chatDoc("chat-empty-state", { en: "ChatEmptyState", "zh-CN": "聊天空白页", "zh-TW": "聊天空白頁" }, { en: "The first screen of a conversation: a greeting and a few ways to start.", "zh-CN": "对话的第一个画面：问候语与几种开始方式。", "zh-TW": "對話的第一個畫面：問候語與幾種開始方式。" }, "chat empty state greeting suggestions starter prompts welcome"),
  chatDoc("chat-nudge-bubble", { en: "ChatNudgeBubble", "zh-CN": "主动提醒气泡", "zh-TW": "主動提醒泡泡" }, { en: "The assistant speaking up on its own, beside a control or inside the thread.", "zh-CN": "助手主动开口：显示在控件旁，或在对话中。", "zh-TW": "助理主動開口：顯示在控制項旁，或在對話中。" }, "chat nudge bubble proactive reminder notification assistant"),
  aiDoc("agent-screen", { en: "AgentScreen", "zh-CN": "助手画面", "zh-TW": "助理畫面" }, { en: "What an agent that uses a computer or a browser sees, resting as a card and opening into a viewer.", "zh-CN": "操作电脑或浏览器的助手所见画面，卡片可点开成大画面。", "zh-TW": "操作電腦或瀏覽器的助理所見畫面，卡片可點開成大畫面。" }, "agent screen computer use browsing live viewer take over record pointer"),
  pat("workflow-canvas", { en: "WorkflowCanvas", "zh-CN": "流程画布", "zh-TW": "流程畫布" }, { en: "Steps as cards on a dotted canvas, joined by lines, with branches, pan, zoom and run states.", "zh-CN": "点阵画布上的步骤卡片，连线、分支、平移缩放与执行状态。", "zh-TW": "點陣畫布上的步驟卡片，連線、分支、平移縮放與執行狀態。" }, "workflow canvas flowchart flow steps nodes editor graph"),
  pat("insight-cards", { en: "InsightCards", "zh-CN": "洞察卡片", "zh-TW": "洞察卡片" }, { en: "Findings one at a time, each a sentence with the chart that shows it.", "zh-CN": "一次一条发现，每条一句话配一张图表。", "zh-TW": "一次一則發現，每則一句話配一張圖表。" }, "insight cards carousel findings chart"),
  comp("pager", { en: "Pager", "zh-CN": "翻页轮播", "zh-TW": "翻頁輪播" }, { en: "One page at a time with previous, next and a count.", "zh-CN": "一次一页，带上一个、下一个与页数。", "zh-TW": "一次一頁，帶上一個、下一個與頁數。" }, "pager carousel slider swipe slides"),
];

/** Sidebar grouping, in display order. Slugs reference the manifest by key. */
export const groups: DocGroup[] = [
  {
    title: { en: "Getting Started", "zh-CN": "快速开始", "zh-TW": "快速開始" },
    pages: ["", "components", "theming", "design-language", "hooks", "utilities"],
  },
  {
    title: { en: "Buttons & Actions", "zh-CN": "按钮与操作", "zh-TW": "按鈕與操作" },
    pages: [
      "components/button",
      "components/icon-button",
      "components/hold-button",
      "components/pressable",
      "components/toolbar",
      "components/skip-link",
      "components/shiny-button",
      "components/theme-toggle",
    ],
  },
  {
    title: { en: "Forms & Inputs", "zh-CN": "表单与输入", "zh-TW": "表單與輸入" },
    pages: [
      "components/field",
      "components/input",
      "components/textarea",
      "components/json-input",
      "components/label",
      "components/checkbox",
      "components/switch",
      "components/radio-group",
      "components/slider",
      "components/step-slider",
      "components/picker",
      "components/segmented",
      "components/select",
      "components/combobox",
      "components/custom-select",
      "components/segmented-select",
      "components/segmented-tray",
      "components/choice-card",
      "components/palette-swatches",
      "components/file-dropzone",
      "components/number-input",
      "components/date-picker",
      "components/sortable-list",
      "components/tree",
      "components/password-input",
      "components/search-input",
      "components/copy",
    ],
  },
  {
    title: { en: "Layout", "zh-CN": "布局", "zh-TW": "佈局" },
    pages: [
      "components/flex",
      "components/grid",
      "components/bento-grid",
      "components/scroll-area",
      "components/scroll-fade",
      "components/split-panes",
      "components/separator",
      "components/motion",
    ],
  },
  {
    title: { en: "Data Display", "zh-CN": "数据展示", "zh-TW": "資料展示" },
    pages: [
      "components/card",
      "components/badge",
      "components/empty-value",
      "components/unit-value",
      "components/live-bar",
      "components/live-number",
      "components/live-sparkline",
      "components/hug-width",
      "components/held-text",
      "components/stable-height",
      "components/presence",
      "components/skeleton-swap",
      "components/icon-tile",
      "components/avatar",
      "components/table",
      "components/data-table",
      "components/animated-number",
      "components/motion-number",
      "components/marquee",
      "components/area-chart",
      "components/analytics-charts",
      "components/stacked-progress",
      "components/sparkline",
      "components/metric-hero",
      "components/gauge",
      "components/pager",
      "components/segmented-bar",
      "components/avatar-group",
      "components/kbd",
      "components/relative-time",
    ],
  },
  {
    title: { en: "Navigation", "zh-CN": "导航", "zh-TW": "導覽" },
    pages: [
      "components/tabs",
      "components/nav-tabs",
      "components/breadcrumb",
      "components/pagination",
      "components/dropdown-menu",
      "components/context-menu",
    ],
  },
  {
    title: { en: "Overlays", "zh-CN": "浮层", "zh-TW": "浮層" },
    pages: [
      "components/dialog",
      "components/modal",
      "components/sheet",
      "components/popover",
      "components/hover-card",
      "components/floating-panel",
      "components/tooltip",
      "components/confirm-modal",
      "components/toast",
    ],
  },
  {
    title: { en: "Feedback", "zh-CN": "反馈", "zh-TW": "回饋" },
    pages: [
      "components/progress",
      "components/spinner",
      "components/skeleton",
      "components/page-loader",
      "components/state-message",
      "components/empty-state",
      "components/segment-meter",
      "components/inline-status",
      "components/alert",
      "components/status-indicator",
      "components/text-shimmer",
      "components/command-palette",
      "components/steps",
    ],
  },
  {
    title: { en: "Disclosure", "zh-CN": "折叠展示", "zh-TW": "摺疊展示" },
    pages: ["components/accordion", "components/collapsible"],
  },
  {
    title: { en: "Patterns", "zh-CN": "模式", "zh-TW": "模式" },
    pages: [
      "patterns",
      "patterns/insight-cards",
      "patterns/workflow-canvas",
      "patterns/stat-card",
      "patterns/shortcut-sheet",
      "patterns/faq",
      "patterns/fellows-banner",
      "patterns/page-header",
      "patterns/page-layout",
      "patterns/navbar",
      "patterns/sidebar",
      "patterns/app-shell",
      "patterns/notice-stack",
      "patterns/code-block",
      "patterns/error-boundary",
      "patterns/badges",
      "patterns/page-state",
      "patterns/account-locked-card",
      "patterns/media-page-header",
      "patterns/background-effects",
      "patterns/blog-card",
      "patterns/blog-post-header",
      "patterns/blog-pagination",
      "patterns/simple-pagination",
      "patterns/banner",
      "patterns/feature-locked-state",
      "patterns/session-item",
      "patterns/metric-bar",
      "patterns/status-pill",
      "patterns/status-island",
      "patterns/token-confidence",
      "patterns/media-inspector",
      "patterns/image-preview",
      "patterns/inspector",
      "patterns/stream-health",
      "patterns/disclosure-card",
      "patterns/detail-row",
      "patterns/workspace-layout",
      "patterns/bounded-message",
      "patterns/hover-row",
      "patterns/trace-timeline",
      "patterns/audio-player",
      "patterns/video-player",
      "patterns/media-gallery",
      "patterns/result-stage",
      "patterns/generation-workspace",
      "patterns/page-turn",
      "patterns/figure-grid",
      "patterns/notification",
      "patterns/setting-row",
      "patterns/quota-row",
      "patterns/ranked-list",
      "patterns/row-list",
      "patterns/section-card",
      "patterns/record-list",
      "patterns/log-viewer",
      "patterns/trace-inspector",
      "patterns/link-row",
      "patterns/connected-account-row",
      "patterns/avatar-uploader",
      "patterns/category-filter",
      "patterns/code-demo",
      "patterns/docs-actions",
      "patterns/reading-progress",
      "patterns/settings-shell",
      "patterns/nav-state-indicator",
      "patterns/unsaved-bar",
      "patterns/section-heading",
      "patterns/feature-card",
      "patterns/membership-card",
      "patterns/marketing-hero",
      "patterns/cta-section",
      "patterns/pull-quote",
      "patterns/prose-article",
      "patterns/auth-shell",
      "patterns/oauth-buttons",
      "patterns/data-states",
      "patterns/section-nav",
      "patterns/archive-calendar",
    ],
  },
  {
    title: { en: "AI", "zh-CN": "AI", "zh-TW": "AI" },
    pages: [
      "ai/model-card",
      "ai/model-select",
      "ai/model-multi-select",
      "ai/model-entity",
      "ai/model-manager-card",
      "ai/provider-icon",
      "ai/capability-selector",
      "ai/capability-badge",
      "ai/thinking-block",
      "ai/agent-timeline",
      "ai/approval-question",
      "ai/selection-actions",
      "ai/diff-table",
      "ai/agent-screen",
      "ai/agent-run-status",
      "ai/agent-plan",
      "ai/recommendation-card",
      "ai/connect-request",
      "ai/agent-avatar",
      "ai/agent-orb",
      "ai/live-call",
      "ai/automation-sentence",
      "ai/credential-setup",
      "ai/agent-loading",
      "ai/tool-call",
      "ai/agent-job-card",
      "ai/artifact-card",
      "ai/artifact-panel",
      "ai/command-output",
      "ai/memory-list",
      "ai/model-usage-row",
      "ai/token-usage",
      "ai/account-menu",
      "ai/id-badge",
      "ai/navbar",
      "ai/footer",
      "ai/language-switcher",
    ],
  },
  {
    title: { en: "Content", "zh-CN": "内容渲染", "zh-TW": "內容渲染" },
    pages: [
      "content",
      "content/markdown-renderer",
      "content/code-block",
      "content/callout-block",
      "content/math-renderer",
      "content/mermaid-diagram",
      "content/content-image",
      "content/image-lightbox",
      "content/inline-citation",
    ],
  },
  {
    title: { en: "Chat", "zh-CN": "聊天", "zh-TW": "聊天" },
    pages: [
      "chat",
      "chat/chat-message",
      "chat/chat-message-list",
      "chat/chat-empty-state",
      "chat/chat-nudge-bubble",
      "chat/chat-composer",
      "chat/conversation-list",
      "chat/chat-header",
      "chat/generation-stats",
      "chat/chat-attachment",
      "chat/streaming-text",
      "chat/chat-sources",
      "chat/message-edit",
      "chat/message-actions",
      "chat/reply-notice",
      "chat/chat-marker",
      "chat/agent-reply",
      "chat/context-cards",
    ],
  },
  {
    title: { en: "Learning products", "zh-CN": "学习类产品", "zh-TW": "學習類產品" },
    pages: ["ai/quiz-card", "ai/mistake-card"],
  },
];

export function getDoc(slugs: string[] | undefined): DocEntry | undefined {
  const key = slugKey(slugs ?? []);
  return docs.find((d) => slugKey(d.slugs) === key);
}
