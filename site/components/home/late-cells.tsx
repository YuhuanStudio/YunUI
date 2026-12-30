"use client";

import { late } from "../docs/late";

const cells = () => import("./data-cells");

export const AgentCell = late(() => import("./agent-cell").then((all) => all.AgentCell));
export const OrbCell = late(() => import("./orb-cell").then((all) => all.OrbCell));
export const ChartCell = late(() => cells().then((all) => all.ChartCell));
export const DateCell = late(() => cells().then((all) => all.DateCell));
export const RankCell = late(() => cells().then((all) => all.RankCell));
export const Conversation = late(() => import("../docs/agent-workspace").then((all) => all.AgentWorkspaceDemo));
