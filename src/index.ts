// =====================================================
// YunUI — atomic primitives
// =====================================================

// Core barrel (Button, Input, Card, Badge, Dialog, Select, Slider, Progress,
// Tabs, Avatar, Tooltip, Skeleton, Spinner, PageLoader, EmptyState, Motion,
// IconButton, Label, DropdownMenu, plus re-exports of Modal/Sheet/Checkbox/
// ConfirmModal/Combobox).
export * from "./primitives/index";

// Standalone primitives (imported directly in apps, not via the barrel).
export { Picker, type PickerProps, type PickerSingleProps, type PickerMultipleProps, type PickerOption, type PickerFilter, type PickerLabels, type PickerChange } from "./primitives/picker";
export { CustomSelect, type SelectOption } from "./primitives/custom-select";
export { SegmentedSelect, SegmentedMultiSelect, type SegmentedOption } from "./primitives/segmented-select";
export { Toolbar, type ToolbarProps } from "./primitives/toolbar";
export { ToolbarItem, type ToolbarItemProps } from "./primitives/toolbar-item";
export { ChoiceCard, type ChoiceCardProps } from "./primitives/choice-card";
export { PaletteSwatches, type PaletteSwatchesProps } from "./primitives/palette-swatches";
export { Segmented, type SegmentedProps, type SegmentedSingleProps, type SegmentedMultipleProps, type SegmentedItem } from "./primitives/segmented";
export { StateMessage, type StateMessageProps } from "./primitives/state-message";
export { SegmentedTray, type SegmentedTrayProps, type SegmentedTrayOption } from "./primitives/segmented-tray";
export * from "./live";
export { IconTile, type IconTileProps } from "./primitives/icon-tile";
export { UnitValue, type UnitValueProps } from "./primitives/unit-value";
export { NavTabs, type NavTab } from "./primitives/nav-tabs";
export { NavItem, type NavItemProps } from "./primitives/nav-item";
export { ListItem, type ListItemProps } from "./primitives/list-item";
export { EmptyValue, type EmptyValueProps } from "./primitives/empty-value";
export { ShinyButton } from "./primitives/shiny-button";
export { HoldButton, type HoldButtonProps } from "./primitives/hold-button";
export { StepSlider, type StepSliderProps, type StepSliderStep } from "./primitives/step-slider";
export { TextShimmer, type TextShimmerProps } from "./primitives/text-shimmer";
export { Marquee } from "./primitives/marquee";
export { BentoGrid, BentoCard } from "./primitives/bento-grid";
export {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  type CollapsibleProps,
  type CollapsibleContentProps,
  type CollapsibleTriggerProps,
} from "./primitives/collapsible";
export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverClose,
  PopoverAnchor,
} from "./primitives/popover";
export { ThemeToggle } from "./primitives/theme-toggle";
export { ScrollArea, ScrollBar } from "./primitives/scroll-area";
export { Switch, type SwitchProps } from "./primitives/switch";
export { AnimatedNumber, type AnimatedNumberProps } from "./primitives/animated-number";
export { MotionNumber, type MotionNumberProps } from "./primitives/motion-number";
export { useViewTransition, runViewTransition, type ViewTransitionKind } from "./lib/view-transition";
export { useSlidingPill } from "./lib/use-sliding-pill";
export { MetricHero, type MetricHeroProps, type MetricHeroState } from "./primitives/metric-hero";
export { StackedProgress, stackedFractions, type StackedProgressProps, type StackedProgressSegment, type StackedProgressTone } from "./primitives/stacked-progress";
export { Sparkline, type SparklineProps, type SparklineTone } from "./primitives/sparkline";
export { Gauge, type GaugeProps, type GaugeTone } from "./primitives/gauge";
export {
  SegmentedBar,
  type SegmentedBarProps,
  type BarSegment,
  type BarMark,
  type SegmentTone,
} from "./primitives/segmented-bar";
export {
  SegmentMeter,
  meterPosition,
  segmentBand,
  type SegmentMeterProps,
  type SegmentMeterTone,
  type SegmentMeterCurve,
  type SegmentBand,
} from "./primitives/segment-meter";
export { ScrollFade, SCROLL_FADE_DEPTH, hasMoreBelow, type ScrollFadeProps } from "./primitives/scroll-fade";
export { balancedBreaks } from "./lib/balanced-breaks";
export { FileDropzone, type FileDropzoneProps, type FileDropzoneLabels, type FileRefusal, type RefusedFile } from "./primitives/file-dropzone";
export { type UploadItem } from "./primitives/file-list";
export { formatBytes, formatDuration } from "./lib/format";
export {
  AreaChart,
  type AreaChartProps,
  type AreaChartPoint,
  type AreaChartTone,
} from "./primitives/area-chart";
export {
  TimeSeriesChart,
  type TimeSeriesChartProps,
  type TimeSeriesPoint,
  type TimeSeriesDefinition,
  type TimeSeriesTone,
} from "./primitives/time-series-chart";
export {
  BarChart,
  DonutChart,
  Heatmap,
  type ChartDatum,
  type ChartTone,
  type BarChartProps,
  type DonutChartProps,
  type HeatmapProps,
} from "./primitives/distribution-charts";
export { MetricChartGroup, useMetricGroup, type MetricChartGroupProps } from "./primitives/metric-group";
export { Toaster, toast, type ToastAction, type ToastOptions } from "./primitives/toast";

export { Pager, type PagerProps, type PagerLabels } from "./primitives/pager";

// Utilities
export { cn } from "./lib/cn";
export {
  useEscapeKey,
  useDismissOnOutside,
  useBodyScrollLock,
  useModalBehavior,
  usePresence,
  useFocusTrap,
  useScrollableTabStop,
} from "./lib/hooks";
export { useSkipOffscreen } from "./lib/skip-offscreen";
// Floating-panel placement. Exported because hand-rolled dropdowns in consumer
// apps hit the same viewport-collision problem this solves, and were otherwise
// left to re-derive it (or ship panels that run off the bottom of a phone).
export { useAnchoredPosition } from "./lib/use-anchored-position";
// A dropdown layer that floats: portaled to body, fixed to the anchor, flips and shifts inside the window.
export { FloatingPanel, useFloatingPosition, type FloatingPanelProps, type FloatingPosition, type FloatingOptions } from "./lib/floating-panel";

// Runtime theming (drives the design-token system via data-* attributes)
export {
  applyTheme,
  holdTransitions,
  readTheme,
  useYunUITheme,
  YUNUI_PALETTES,
  YUNUI_THEME_PRESETS,
  type YunUITheme,
  type YunUIPalette,
  type YunUISolid,
  type YunUISurface,
  type YunUIColorScheme,
  type YunUIAccentSource,
  type YunUIThemePreset,
  type YunUIThemePresetName,
} from "./lib/theme";
export {
  CommandPalette,
  useCommandPaletteShortcut,
  type CommandPaletteProps,
  type CommandPaletteItem,
} from "./primitives/command-palette";
export { SortableList, type SortableListProps, type SortableListLabels } from "./primitives/sortable-list";
export { useReorder, type UseReorder, type UseReorderOptions, type ReorderMove, type ReorderLabels, type ReorderItemProps, type ReorderHandleProps } from "./lib/use-reorder";
// Also in `/content`; from here a page that only shows a callout does not reach the markdown renderer.
export { CalloutBlock, parseCalloutType, type CalloutBlockProps, type CalloutType } from "./content/callout-block";
