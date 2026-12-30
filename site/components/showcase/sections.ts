/**
 * The groups of the showcase, in order. `parts` are the examples written for it (components/showcase/<part>.tsx);
 * `more` are demos the docs have too, by name. A demo the docs do not show by name says its page after an "@".
 */
export interface ShowcaseSection { slug: string; parts: readonly string[]; more: readonly string[] }

export const SECTIONS = [
  { slug: "foundations", parts: ["foundations", "design"], more: [] },
  { slug: "buttons", parts: ["buttons"], more: ["HoldButtonDemo", "PressableDemo", "SolidRedDemo", "ToolbarFitDemo", "ChoiceCardActionDemo"] },
  { slug: "forms", parts: ["forms"], more: ["CalendarDemo", "PickerMultipleDemo", "SegmentedMultiSelectDemo", "StepSliderDemo", "PaletteSwatchesDemo", "ModelMultiSelectDemo"] },
  { slug: "overlays", parts: ["overlays"], more: ["CommandPaletteDemo", "SearchableMenuDemo", "FloatingPanelDemo", "ShortcutSheetDemo"] },
  { slug: "navigation", parts: ["navigation"], more: ["SectionNavLevelsDemo", "AccountMenuDemo", "ArchiveCalendarDemo", "PagerDemo", "PageTurnDemo@patterns/page-turn", "BackLinkDemo@patterns/prose-article", "SkipLinkDemo"] },
  { slug: "layout", parts: ["layout", "dashboard"], more: ["AppShellDemo", "NoticeStackDemo", "SidebarContentDemo", "StatusIslandDemo", "DashboardPageDemo@patterns/data-states", "AuthShellDemo@patterns/auth-shell", "OAuthButtonsDemo", "SettingsGroupDemo"] },
  { slug: "data-display", parts: ["data-display"], more: ["CardPartsDemo@components/card", "SectionCardDemo@patterns/section-card", "SectionRowDemo@patterns/data-states", "RecordListDemo@patterns/record-list", "RowListDemo", "ListSelectedDemo", "FigureGridDemo@patterns/figure-grid", "StatGridDemo", "UnitValueDemo@components/unit-value", "RankedListDemo", "QuotaRowDemo", "LogViewerDemo@patterns/log-viewer", "TraceInspectorDemo@patterns/trace-inspector", "TableStateDemo@patterns/data-states", "TagListDemo@components/data-table", "ActionBarSelectionDemo", "IconTileDemo@components/icon-tile", "BrandTileDemo", "MembershipCardDemo@patterns/membership-card", "ScrollAreaDemo@components/scroll-area"] },
  { slug: "charts", parts: ["charts"], more: ["MetricHeroDemo@components/metric-hero", "DonutChartDemo@components/analytics-charts", "HeatmapDemo@components/analytics-charts", "MetricChartGroupDemo@components/analytics-charts", "SegmentedBarLegendDemo", "SegmentedBarMarksDemo", "StackedProgressDemo@components/stacked-progress", "TraceTimelineDemo", "StreamHealthDemo", "TokenConfidenceDemo"] },
  { slug: "motion", parts: [], more: ["LiveNumberDemo", "LiveBarDemo", "LiveSparklineDemo", "MotionNumberDemo", "HugWidthDemo", "HeldTextDemo", "StableHeightDemo", "PresenceDemo", "SkeletonSwapDemo", "ReadyLinesDemo"] },
  { slug: "feedback", parts: ["feedback"], more: ["StateLoadingDemo", "StateEmptyDemo", "StateErrorDemo", "StateSizesDemo"] },
  { slug: "media", parts: ["media"], more: ["VideoPlayerDemo", "GenerationWorkspaceDemo", "ResultStageDemo", "ImagePreviewDemo", "ImageLightboxGalleryDemo", "LightboxCaptionDemo", "MediaInspectorDemo", "GalleryTextDemo", "AudioActionsDemo", "WaveformHeightDemo"] },
  { slug: "patterns", parts: ["patterns"], more: ["YunUIProviderDemo@utilities"] },
  { slug: "content", parts: ["content"], more: ["ProseArticleDemo@patterns/prose-article"] },
  { slug: "chat", parts: ["chat"], more: ["ChatMentionsDemo", "ChatComposerDemo", "MessageActionsDemo", "MessageEditDemo", "MessageVersionsDemo@chat/message-edit", "ChatQuoteDemo@chat/chat-message", "ChatSourcesDemo", "ContextCardsDemo", "StreamingTextDemo", "GenerationStatsDemo", "ChatMarkerDemo", "ChatEmptyStateDemo", "ChatNudgeBubbleDemo"] },
  { slug: "agents", parts: ["watch"], more: ["AgentTimelineHostDemo", "ToolCallGroupDemo", "ToolCallApprovalDemo", "ApprovalQuestionDemo", "ThinkingBlockDemo", "AgentRunStatusDemo@ai/agent-run-status", "AgentJobCardDemo", "AgentSquaresDemo", "AgentAvatarDemo", "AgentAvatarGroupDemo", "AgentReplyExtrasDemo", "SelectionActionsDemo", "DiffTableDemo", "ArtifactCardDemo", "ConnectRequestDemo", "CredentialSetupDemo", "ContextBreakdownDemo", "ModelUsageRowDemo", "MemoryListDemo", "QuizCardDemo", "MistakeCardDemo", "AgentLoadingClockDemo"] },
  { slug: "voice", parts: [], more: ["AgentOrbDemo", "LiveCallDemo", "LivePillDemo", "AgentOrbSeedsDemo", "AgentOrbPixelsDemo", "AgentOrbSizesDemo", "ComposerCallDemo", "AgentOrbMicrophoneDemo"] },
] as const satisfies readonly ShowcaseSection[];

export type SectionSlug = (typeof SECTIONS)[number]["slug"];

/** Demos with a frame and a ground of their own. */
export const BLEED = new Set(["AppShellDemo", "GenerationWorkspaceDemo", "LiveCallDemo", "DashboardPageDemo"]);
