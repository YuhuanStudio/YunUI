// yunui/patterns — mid-coupling page-level components.
// Framework deps (routing / i18n / images) are injected via yunui/adapters;
// app data is passed in as props.

// Landing
export { BackgroundEffects } from "./background-effects";
export { CodeDemo } from "./code-demo";
export { FAQ, type FAQItem, type FAQProps } from "./faq";

// Code
export { CodeBlock } from "./code-block";

// Docs
export { LLMCopyButton, ViewOptions } from "./docs-page-actions";

// Blog
export { BlogCard } from "./blog-card";
export { BlogPostHeader } from "./blog-post-header";
export { BlogPagination } from "./blog-pagination";
export { ReadingProgress } from "./reading-progress";
export { SimplePagination } from "./simple-pagination";
export { CategoryFilter } from "./category-filter";

// Layout / app chrome
// Same generic navbar implementation; /ai remains a compatible import.
export { Navbar, type NavLink } from "../ai/navbar";
export {
  Sidebar,
  type SidebarProps,
  type SidebarNavItem,
} from "./sidebar";
// The component, and by the same name the type of a group of `sections`.
export { SidebarSection, SidebarSelectBar, type SidebarSectionProps, type SidebarSelectBarProps } from "./sidebar-section";
export { PageHeader, type PageHeaderAction } from "./page-header";
export { PageLayout, type PageLayoutProps } from "./page-layout";
// Footer also lives in yunui/ai, but it's a page-level chrome pattern consumers
// reasonably reach for here too — re-export so both import paths resolve.
export { Footer, type FooterProps, type FooterSection, type FooterLink, type FooterSocial } from "../ai/footer";
export { PageLoadingState, PageErrorState, PageEmptyState } from "./page-state";
export { StatCard } from "./stat-card";
export { ShortcutSheet, type ShortcutSheetProps, type ShortcutGroup, type ShortcutItem } from "./shortcut-sheet";
export { FellowsBanner, type FellowsBannerProps } from "./fellows-banner";
export { ErrorBoundary, type ErrorBoundaryLabels } from "./error-boundary";
export { AccountLockedCard, type AccountLockedCardProps } from "./account-locked-card";
export {
  MediaPageHeader,
  MediaEmptyState,
  MediaLoadingState,
  MediaErrorState,
} from "./media-page-header";

// Badges
export {
  FellowBadge,
  CapabilityBadge,
  StatusBadge,
  SourceBadge,
  ActiveBadge,
  DeprecatedBadge,
} from "./badges";

// Feature-locked state — the centered "feature unavailable" screen.
export { FeatureLockedState, type FeatureLockedStateProps } from "./feature-locked-state";

// Session item — a row in an active-sessions / signed-in-devices list.
export { SessionItem, type SessionItemProps } from "./session-item";
export { NavStateIndicator, type NavStateIndicatorProps } from "./nav-state-indicator";

// Metric bar — a labelled row with a proportion bar (spend/usage breakdowns).
export { MetricBar, type MetricBarProps } from "./metric-bar";
export { AudioPlayer, type AudioPlayerProps, type AudioPlayerHandle } from "./audio-player";
export { VideoPlayer, type VideoPlayerProps, type VideoPlayerLabels, type VideoPlayerHandle, type VideoTrack } from "./video-player";
export type { MediaAction } from "../lib/media-action";
export { ImagePreview, type ImagePreviewProps } from "./image-preview";
export {
  MediaGallery,
  type MediaGalleryProps,
  type MediaResult,
  type MediaStatus,
  type MediaGalleryLabels,
} from "./media-gallery";

// Banner — tinted horizontal banner row (announcements / releases / verification).
export { Banner, type BannerProps, type BannerTone } from "./banner";

// Notifications — presentational bell + row + dropdown panel (host owns data).
export {
  NotificationBell,
  type NotificationBellProps,
  NotificationItem,
  type NotificationItemProps,
  NotificationPanel,
  type NotificationPanelProps,
} from "./notification";

// Settings / profile rows.
export { SettingRow, SettingsGroup, type SettingRowProps, type SettingsGroupProps } from "./setting-row";
export {
  SettingsShell,
  type SettingsShellProps,
  type SettingsNavGroup,
  type SettingsNavItem,
} from "./settings-shell";
export { LinkRow, type LinkRowProps } from "./link-row";
export { RowList, useInRowList, type RowListProps } from "./row-list";
export { ConnectedAccountRow, type ConnectedAccountRowProps } from "./connected-account-row";

// Avatar uploader — clickable avatar with file picker + upload spinner.
export { AvatarUploader, type AvatarUploaderProps } from "./avatar-uploader";

// Marketing section rhythm — eyebrow pill + title + subcopy.
export {
  SectionHeading,
  Eyebrow,
  type SectionHeadingProps,
  type EyebrowProps,
} from "./section-heading";

// Marketing kit — extracted from Yunxin's landing and Fellows pages.
export { FeatureCard, type FeatureCardProps } from "./feature-card";
export {
  MembershipCard,
  type MembershipCardProps,
  type MembershipCardStat,
} from "./membership-card";
export { CTASection, type CTASectionProps } from "./cta-section";
export { PullQuote, type PullQuoteProps } from "./pull-quote";
export { MarketingHero, HeroAccent, type MarketingHeroProps } from "./marketing-hero";
export {
  ProseArticle,
  BackLink,
  type ProseArticleProps,
  type BackLinkProps,
} from "./prose-article";

// App shells — extracted from Yunxin's auth flows and dashboard pages.
export { AuthShell, type AuthShellProps } from "./auth-shell";
export { OAuthButtons, OAUTH_ICONS, type OAuthButtonsProps, type OAuthProvider } from "./oauth-buttons";
export { BRAND_ICONS, BrandTile, IconTile, type BrandIcon, type BrandId, type IconTileProps } from "./brand-icons";
export {
  TableState,
  StatGrid,
  DashboardPage,
  SectionRow,
  type TableStateProps,
  type StatGridProps,
  type DashboardPageProps,
  type SectionRowProps,
} from "./data-states";

// In-page scroll-spy navigator (upstreamed from YunNEWS).
export { SectionNav, type SectionNavProps, type SectionNavItem } from "./section-nav";

// Archive calendar — month grid of days that have content (upstreamed from YunNEWS).
export { ArchiveCalendar, type ArchiveCalendarProps } from "./archive-calendar";

// Capsule status chips and their wrapping bottom band (after YunDesign's YunStatusPill).
export {
    StatusPill,
    StatusPillBar,
    type StatusPillProps,
    type StatusPillBarProps,
    type StatusPillTone,
} from "./status-pill";

// Floating status card that opens in place from a status pill (after YunAudio's menu-bar panel).
export {
    StatusIsland,
    StatusIslandHeader,
    StatusIslandCard,
    StatusIslandMetric,
    StatusIslandNavRow,
    StatusIslandNavGroup,
    type StatusIslandProps,
    type StatusIslandHeaderProps,
    type StatusIslandCardProps,
    type StatusIslandMetricProps,
    type StatusIslandNavRowProps,
} from "./status-island";

// Ports from YunDesign (YunAudio): collapsible card with a collapsed-only summary,
// caption/value rows, master-detail layout, bounded messages and responsive list rows.
export { DisclosureCard, type DisclosureCardProps } from "./disclosure-card";
export {
    DetailRow,
    DetailList,
    Figure,
    type DetailRowProps,
    type DetailListProps,
    type FigureProps,
    type DetailTone,
} from "./detail-row";
export {
    WorkspaceLayout,
    GroupLabel,
    type WorkspaceLayoutProps,
    type GroupLabelProps,
} from "./workspace-layout";
export {
    BoundedText,
    boundedMessage,
    collapseRepeatedMessage,
    type BoundedTextProps,
    type BoundedMessage,
} from "./bounded-message";
export { HoverRow, type HoverRowProps } from "./hover-row";
export {
  TraceTimeline,
  type TraceTimelineProps,
  type TraceTimelineLabels,
  type TraceTrack,
  type TraceSpan,
  type TraceMarker,
} from "./trace-timeline";

// A reply shaded token by token by the probability the model gave each chosen token (logprobs).
export {
    TokenConfidence,
    confidenceBand,
    probability,
    summarizeConfidence,
    type TokenProb,
    type TokenAlternative,
    type ConfidenceBand,
    type ConfidenceSummary,
    type TokenConfidenceProps,
    type TokenConfidenceLabels,
} from "./token-confidence";

// An input image beside what the model read from it; optional boxes link the two.
export { MediaInspector, type MediaInspectorProps, type MediaBox } from "./media-inspector";

// One live stream's state and the few numbers that say whether it is healthy.
export { StreamHealth, type StreamHealthProps, type StreamHealthRow, type StreamState } from "./stream-health";
export { RankedList, type RankedListProps, type RankedListItem } from "./ranked-list";
export { QuotaRow, type QuotaRowProps, type QuotaLimit } from "./quota-row";
export type { CodeLine } from "./code-block";

// A card with a titled head, records with their own buttons and detail, a log, and one request in full.
export { SectionCard, type SectionCardProps } from "./section-card";
export { RecordList, RecordRow, type RecordListProps, type RecordRowProps, type RecordRowLabels } from "./record-list";
export { LogViewer, type LogViewerProps, type LogViewerLabels, type LogLine } from "./log-viewer";
export {
  TraceInspector,
  type TraceInspectorProps,
  type TraceInspectorLabels,
  type TraceSection,
  type TraceStatus,
} from "./trace-inspector";

// Data table
export {
  DataTable,
  nextSort,
  sortRows,
  type DataTableProps,
  type DataTableColumn,
  type DataTableAction,
  type DataTableRowHeight,
  type DataTableEdit,
  type DataTableFilter,
  type DataTableSort,
  type DataTableCellState,
  type DataTableLabels,
} from "./data-table";
export { TagList, type TagListProps } from "../primitives/tag-list";
export { InsightCards, type InsightCardsProps, type InsightCardsLabels, type Insight } from "./insight-cards";

// Properties to adjust
export { SplitHandle, type SplitHandleProps } from "../lib/split-handle";
export { SplitPanes, SplitPane, type SplitPanesProps, type SplitPaneProps } from "./split-panes";
export { Inspector, InspectorSection, InspectorRow, type InspectorProps, type InspectorSectionProps, type InspectorRowProps } from "./inspector";
export { ActionBar, UnsavedBar, type ActionBarProps, type ActionBarSelection, type ActionBarTone, type UnsavedBarProps, type UnsavedBarLabels } from "./action-bar";
export { Waveform, type WaveformProps } from "./waveform";
export { audioPeaks, peaksOf } from "../lib/audio-peaks";

// States that are still so, stacked above the status bar.
export { NoticeStack, type NoticeStackProps, type Notice, type NoticeTone, type NoticeStackLabels } from "./notice-stack";

// The shell of an app: sidebar, floating top bar, one scroller, notices and a status bar.
export { AppShell, type AppShellProps, type AppShellDrawer } from "./app-shell";
// Making things
export { ResultStage, type ResultStageProps, type ResultStageState, type ResultStageProgress, type ResultStageLabels } from "./result-stage";
export { GenerationWorkspace, type GenerationWorkspaceProps } from "./generation-workspace";

// Reading things
export { PageTurn, type PageTurnProps, type PageTurnLink } from "./page-turn";
export { FigureGrid, type FigureGridProps } from "./figure-grid";
