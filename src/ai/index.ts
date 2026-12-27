// yunui/ai — APP-DOMAIN layer (AI-gateway product components), NOT general-purpose
// primitives. This is the deliberate split that keeps the core a clean design
// system instead of "one app in a box":
//   • core primitives  -> "@yuhuanowo/yunui"          (Button, Input, Dialog, …)
//   • page patterns     -> "@yuhuanowo/yunui/patterns" (StatCard, PageHeader, …)
//   • app domain (here) -> "@yuhuanowo/yunui/ai"       (ThinkingBlock, ProviderIcon, …)
// Import these only if you're building an LLM/AI-gateway-shaped product; a
// generic app should stay on the core + patterns entries.
// Generic Navbar/Footer are also available from /patterns; their legacy /ai
// exports remain compatible and do not imply AI-specific runtime behavior.
//
// All are prop-driven with framework deps injected via yunui/adapters; none
// import app contexts, the API client, or localStorage directly.
//
// NOTE: only `./_deferred/ai-search` stays un-exported — it is a full docs
// AI-search FEATURE bound to @ai-sdk/react + the chat stack (not a reusable UI
// primitive), so shipping it would force ai-sdk peer deps onto the library.
// Intentionally kept out of the package.

export {
    ThinkingBlock,
    type ThinkingBlockProps,
    type ThinkingBlockLabels,
    type ThinkingBlockStep,
    type ThinkingStepStatus,
} from "./thinking-block";
export { AgentJobCard, type AgentJobCardProps, type AgentJobCardLabels, type AgentJobStatus, type AgentSubJob } from "./agent-job-card";
export {
    AgentTimeline,
    type AgentTimelineProps,
    type AgentTimelineBlock,
    type AgentTimelineEntry,
    type AgentTimelineTaskBlock,
    type AgentTimelineCancelledToolBlock,
    type AgentTimelineIconName,
    type AgentTimelineEntryIconName,
    type AgentTimelineToolStatus,
    type AgentTimelineToolEntryStatus,
    type AgentAnswerAttributes,
    type AgentExtraAnswer,
    type AgentKeyHints,
    type AgentTimelineToolEntryBlock,
    type AgentTimelineToolApproval,
    type AgentTimelineTaskStatus,
    type AgentTimelineToolDetail,
    type AgentTimelineTaskDetail,
    type AgentTimelineFileChange,
    type AgentTimelineDiffLine,
    type AgentTimelineDiffTone,
    type AgentTimelineLabels,
    type AgentTimelineSummary,
} from "./agent-timeline";
export type { AgentAnswer } from "./agent-row";
export {
    ApprovalQuestion,
    type ApprovalQuestionProps,
    type ApprovalQuestionData,
    type ApprovalQuestionOption,
    type ApprovalQuestionOtherOption,
    type ApprovalQuestionAnswer,
    type ApprovalQuestionAnswers,
    type ApprovalQuestionLabels,
} from "./approval-question";
export {
    AgentChat,
    AgentReply,
    type AgentChatProps,
    type AgentChatMessage,
    type AgentChatMarker,
    type AgentChatEntry,
    type AgentChatStatus,
    type AgentChatReasoning,
    type AgentChatEmptyState,
    type AgentChatEdit,
    type AgentReplyProps,
    type AgentReplyPart,
} from "./agent-chat";
export { AgentCompare, type AgentCompareProps, type AgentCompareColumn } from "./agent-compare";
export { JsonView, type JsonViewProps, type JsonViewLabels } from "./json-view";
export {
    AgentRunStatus,
    type AgentRunStatusProps,
    type AgentRunPhase,
    type AgentRunTerminalPhase,
    type AgentRunState,
} from "./agent-run-status";
export {
    AgentLoading,
    type AgentLoadingProps,
    type AgentLoadingVariant,
} from "./agent-loading";
export {
    DiffTable,
    type DiffTableProps,
    type DiffTableRow,
    type DiffTableChange,
    type DiffTableState,
    type DiffTableCategoryTone,
    type DiffTableLabels,
} from "./diff-table";
export {
    SelectionActions,
    type SelectionActionsProps,
    type SelectionActionsState,
    type SelectionActionsLabels,
    type SelectionAction,
} from "./selection-actions";
export { ModelManagerCard, type ModelManagerCardProps, type ModelManagerField } from "./model-manager-card";
export { CapabilitySelector } from "./capability-selector";
export { ModelTypeIcon, ProviderIconImg } from "./model-icons";
export { buttonVariants, type ButtonProps, type FumadocsButtonSize, type FumadocsButtonVariant } from "./fumadocs-button";
export {
  ProviderIcon,
  ProviderAvatar,
  getIconPath,
  getDeveloperIconPath,
  getProviderIconOptions,
  normalizeProviderId,
  ProviderNames,
} from "./provider-icons";
// The full set of brand slugs with a bundled icon (lobe avatar set) — map over it
// to render a complete icon gallery.
export { PROVIDER_ICON_SLUGS } from "./icon-slugs.generated";
export { LanguageSwitcher, type LanguageOption } from "./language-switcher";
export { Navbar, type NavLink } from "./navbar";
export {
  Footer,
  GithubIcon,
  InstagramIcon,
  DiscordIcon,
  type FooterLink,
  type FooterSection,
  type FooterSocial,
  type FooterProps,
} from "./footer";

// Navbar account control — avatar + menu when signed in (upstreamed from YunNEWS).
export {
    AccountMenu,
    type AccountMenuProps,
    type AccountMenuUser,
    type AccountMenuItem,
} from "./account-menu";
export { ArtifactCard, ArtifactKindIcon, ArtifactKindTile, type ArtifactCardProps, type ArtifactChange, type ArtifactKind, type ArtifactHunk, type ArtifactDecision, type ArtifactReview, type ArtifactReviewLabels } from "./artifact-card";
export { ArtifactPanel, type ArtifactPanelProps, type ArtifactVersion, type ArtifactView, type ArtifactPanelLabels } from "./artifact-panel";
export { CommandOutput, type CommandOutputProps, type CommandOutputLabels } from "./command-output";
export { AgentPlan, type AgentPlanProps, type AgentPlanItem, type AgentPlanStatus, type AgentPlanRunStatus, type AgentPlanLabels } from "./agent-plan";
export { AgentAvatar, AgentAvatarGroup, type AgentAvatarGroupProps, type AgentAvatarProps, type AgentAvatarSize, type AgentAvatarState, type AgentAvatarGroupMember } from "./agent-avatar";
export { AgentHandoff, AgentActivity, type AgentHandoffProps, type AgentActivityProps } from "./agent-squares";
export { ConnectRequest, type ConnectRequestProps, type ConnectRequestItem, type ConnectRequestState, type ConnectRequestLabels } from "./connect-request";
export { AutomationSentence, type AutomationSentenceProps, type AutomationPart, type AutomationSentenceLabels, type AutomationRule, type AutomationSuggestion } from "./automation-sentence";
export { RecommendationCard, type RecommendationCardProps, type Recommendation, type RecommendationConfidence, type RecommendationCardLabels } from "./recommendation-card";
export { CredentialSetup, type CredentialSetupProps, type CredentialField, type CredentialSetupStatus, type CredentialSetupLabels } from "./credential-setup";
// Learning components: for hosts that teach. Nothing general depends on them.
export { MistakeCard, QuizCard, type MistakeCardProps, type MistakeCardLabels, type QuizAnswer, type QuizCardLabels, type QuizCardProps, type QuizQuestionView, type QuizResultItem } from "./quiz-card";

export { ModelUsageRow, type ModelUsageRowProps, type ModelUsageRowLabels } from "./model-usage-row";
export { MemoryGroup, MemoryItem, MemoryList, type MemoryGroupProps, type MemoryItemProps, type MemoryListProps } from "./memory-list";

export {
    ToolCall,
    ToolCallGroup,
    type ToolCallProps,
    type ToolCallStatus,
    type ToolCallLabels,
    type ToolCallGroupProps,
    type ToolCallGroupLabels,
} from "./tool-call";

export { ContextBreakdown, ContextMeter, UsageDialog, type ContextBreakdownProps, type ContextMeterProps, type ContextSegment, type UsageDay, type UsageDialogProps, type UsageFormatters, type UsageLabels, type UsageModel, type UsagePlanLimit, type UsageTotals } from "./token-usage";
export { AgentScreen, type AgentScreenProps, type AgentScreenStatus, type AgentScreenLabels } from "./agent-screen";
