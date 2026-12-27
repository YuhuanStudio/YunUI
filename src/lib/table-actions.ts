"use client";

// Whether a table in rendered Markdown offers to copy and download itself. A place with those actions of its own
// (an artifact panel) says no. Not exported from the package.
import { createContext } from "react";

export const TableActions = createContext(true);
