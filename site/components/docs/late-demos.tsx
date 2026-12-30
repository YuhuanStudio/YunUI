"use client";

import dynamic from "next/dynamic";

// Every docs page takes the whole list of demos. These come as parts of their own, so that a page that does not show
// one does not load it. The server still draws them. New demos belong here.

export const AgentOrbDemo = dynamic(() => import("./voice-demos").then((all) => all.AgentOrbDemo));
export const AgentOrbMovesDemo = dynamic(() => import("./voice-demos").then((all) => all.AgentOrbMovesDemo));
export const AgentOrbSeedsDemo = dynamic(() => import("./voice-demos").then((all) => all.AgentOrbSeedsDemo));
export const AgentOrbSizesDemo = dynamic(() => import("./voice-demos").then((all) => all.AgentOrbSizesDemo));
export const AgentOrbPixelsDemo = dynamic(() => import("./voice-demos").then((all) => all.AgentOrbPixelsDemo));
export const AgentOrbCustomDemo = dynamic(() => import("./voice-demos").then((all) => all.AgentOrbCustomDemo));
export const LiveCallDemo = dynamic(() => import("./voice-demos").then((all) => all.LiveCallDemo));
export const LivePillDemo = dynamic(() => import("./voice-demos").then((all) => all.LivePillDemo));
export const AgentOrbMicrophoneDemo = dynamic(() => import("./voice-demos").then((all) => all.AgentOrbMicrophoneDemo));
export const ComposerCallDemo = dynamic(() => import("./voice-demos").then((all) => all.ComposerCallDemo));

export const ToolbarFitDemo = dynamic(() => import("./shell-demos").then((all) => all.ToolbarFitDemo));
export const SidebarContentDemo = dynamic(() => import("./shell-demos").then((all) => all.SidebarContentDemo));
export const NoticeStackDemo = dynamic(() => import("./shell-demos").then((all) => all.NoticeStackDemo));
export const AppShellDemo = dynamic(() => import("./shell-demos").then((all) => all.AppShellDemo));

export const ResultStageDemo = dynamic(() => import("./making-demos").then((all) => all.ResultStageDemo));
export const GenerationWorkspaceDemo = dynamic(() => import("./making-demos").then((all) => all.GenerationWorkspaceDemo));
export const GalleryTextDemo = dynamic(() => import("./making-demos").then((all) => all.GalleryTextDemo));
