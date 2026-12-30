// =====================================================
// YunUI — chat pattern
// =====================================================
// Presentational, slot-based building blocks for AI chat UIs. Choice schemas
// describe host-owned UI data; no SDK/runtime binding or i18n library. Feed content as children (pair with
// `@yuhuanowo/yunui/content` for markdown) and inject app specifics via slots.

export type { ChatMention } from "./mention-inner";

export {
  ChatMessage,
  type ChatMessageProps,
  type ChatRole,
} from "./chat-message";

export {
  ChatMessageList,
  type ChatMessageListProps,
  type ChatMessageListHandle,
  type ChatMessageListLabels,
  JumpToLatest,
  type JumpToLatestProps,
} from "./chat-message-list";
export { ChatQuote, type ChatQuoteProps } from "./chat-quote";
export type { ChatSelection, ChatSelectionAction } from "./quote-toolbar";
export type { ChatComposerQueue, ChatComposerQueueItem, ChatComposerQueueLabels } from "./composer-extras";

export {
  ChatComposer,
  type ChatComposerProps,
  type ChatComposerLabels,
  type ChatComposerMenuLabels,
  type ChatComposerMenuItem,
  type ChatComposerCommand,
  type ChatComposerModel,
  type ChatComposerTool,
    type ChatComposerAddItem,
  type ChatComposerEffort,
  type ChatComposerModes,
  type ChatComposerPaste,
  type ChatComposerLongPaste,
  type ChatComposerQuote,
} from "./chat-composer";

export {
  ChatHeader,
  type ChatHeaderProps,
} from "./chat-header";

export {
  GenerationStats,
  formatTokenCount,
  formatCostUsd,
  LIVE_READING_INTERVAL_MS,
  type GenerationStatsDetail,
  type GenerationStatsProps,
  type GenerationStatsLabels,
} from "./generation-stats";

export {
  ChatAttachment,
  ChatAttachmentList,
  type ChatAttachmentListProps,
  type ChatAttachmentProps,
  type ChatAttachmentStatus,
} from "./chat-attachment";

export {
  StreamingText,
  citationHref,
  parseCitationHref,
  type StreamingTextProps,
  type StreamingTextLabels,
  type StreamingTextState,
  type StreamingToken,
  type StreamingSource,
  type StreamingAction,
} from "./chat-streaming-text";

export {
  ContextCards,
  type ContextCardsProps,
  type ContextCardsLabels,
  type ContextChunk,
} from "./chat-context-cards";

export {
  ChatEmptyState,
  type ChatEmptyStateProps,
} from "./chat-empty-state";

export {
  ChatNudgeBubble,
  type ChatNudgeBubbleProps,
  type ChatNudgeAction,
  type ChatNudgeAnchor,
} from "./chat-nudge-bubble";

export {
  MessageVersions,
  MessageEditor,
  MessageEditButton,
  type MessageVersionsProps,
  type MessageVersionsLabels,
  type MessageEditorProps,
  type MessageEditorLabels,
} from "./message-edit";

export {
  ChatSources,
  SourceFavicon,
  type SourceFaviconProps,
  type ChatSourcesProps,
  type ChatSourcesLabels,
} from "./chat-sources";

export {
  useStreamReveal,
  nextRevealEnd,
  type StreamRevealOptions,
} from "./use-stream-reveal";
export type { ChatComposerConnector, ChatComposerConnectors, ChatComposerConnectorLabels } from "./composer-connectors";

export { MessageActions, type MessageActionsProps, type MessageActionsLabels, type MessageActionsItem, type MessageRating } from "./message-actions";
export { ReplyNotice, type ReplyNoticeProps, type ReplyNoticeReason, type ReplyNoticeLabels } from "./reply-notice";
export { ChatMarker, type ChatMarkerProps, type ChatMarkerKind, type ChatMarkerLabels } from "./chat-marker";
