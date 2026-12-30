"use client";

import { AgentPlanProposalDemo, AgentWorkspaceDemo, ArtifactPanelDemo, ArtifactReviewDemo, AutomationWritingDemo, ChatFlowDemo, CommandOutputDemo, ConversationListDemo, LapsedRequestsDemo, RecommendationCardDemo, ReplyTableDemo } from "@/components/docs/late-demos";
import { useTranslations } from "next-intl";
import { Demo, Section } from "./parts";


export function ChatSection() {
  const t = useTranslations("showcase");
  return (
      <Section
        id="chat"
        title={t("chat.title")}
        description={t("chat.description")}
      >
        {/* Unframed: a whole screen needs the width a preview card would take from it on a phone. */}
        <Demo id="chat-agent" bleed title={t("demos.chatDemo.title")} description={t("demos.chatDemo.description")} height="min(780px, max(600px, 85vh))"><AgentWorkspaceDemo /></Demo>
        <Demo id="around-the-messages" title="Around the messages" description="The new turn comes to the top, a queue while it replies, long pastes, quoting and earlier messages."><ChatFlowDemo /></Demo>
        <Demo id="conversationlist" title="ConversationList" description="By day, searched, pinned, renamed and taken back."><ConversationListDemo /></Demo>
        <Demo id="agentplan" title="AgentPlan" description="Proposed, edited, then run."><AgentPlanProposalDemo /></Demo>
        <Demo id="automationsentence" title="AutomationSentence" description="Written, with the ending offered."><AutomationWritingDemo /></Demo>
        <Demo id="recommendationcard" title="RecommendationCard"><RecommendationCardDemo /></Demo>
        <Demo id="artifactpanel" bleed title="ArtifactPanel" description="What was made, beside the thread: versions, source, download."><ArtifactPanelDemo /></Demo>
        <Demo id="reviewing-changes" title="Reviewing changes" description="Each change accepted, rejected or left; A, R and the arrows."><ArtifactReviewDemo /></Demo>
        <Demo id="commandoutput" title="CommandOutput" description="Follows the end, keeps the colours, folds the middle."><CommandOutputDemo /></Demo>
        <Demo id="tables-in-replies" title="Tables in replies" description="One copy for cells or Markdown, and a CSV download."><ReplyTableDemo /></Demo>
        <Demo id="lapsed-requests" title="Lapsed requests" description="Expired, timed out and failed."><LapsedRequestsDemo /></Demo>
      </Section>
  );
}
