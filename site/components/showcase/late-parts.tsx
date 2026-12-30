"use client";

import { lazy } from "react";

// Each written part of the showcase is a file of its own, asked for when the reader comes near it.
export const PARTS = {
  foundations: lazy(() => import("./foundations").then((all) => ({ default: all.FoundationsSection }))),
  design: lazy(() => import("./design").then((all) => ({ default: all.DesignSection }))),
  buttons: lazy(() => import("./buttons").then((all) => ({ default: all.ButtonsSection }))),
  forms: lazy(() => import("./forms").then((all) => ({ default: all.FormsSection }))),
  overlays: lazy(() => import("./overlays").then((all) => ({ default: all.OverlaysSection }))),
  navigation: lazy(() => import("./navigation").then((all) => ({ default: all.NavigationSection }))),
  layout: lazy(() => import("./layout").then((all) => ({ default: all.LayoutSection }))),
  dashboard: lazy(() => import("./dashboard").then((all) => ({ default: all.DashboardSection }))),
  "data-display": lazy(() => import("./data-display").then((all) => ({ default: all.DataDisplaySection }))),
  charts: lazy(() => import("./charts").then((all) => ({ default: all.ChartsSection }))),
  feedback: lazy(() => import("./feedback").then((all) => ({ default: all.FeedbackSection }))),
  media: lazy(() => import("./media").then((all) => ({ default: all.MediaSection }))),
  patterns: lazy(() => import("./patterns").then((all) => ({ default: all.PatternsSection }))),
  content: lazy(() => import("./content").then((all) => ({ default: all.ContentSection }))),
  chat: lazy(() => import("./chat").then((all) => ({ default: all.ChatSection }))),
  watch: lazy(() => import("./watch").then((all) => ({ default: all.WatchSection }))),
};
