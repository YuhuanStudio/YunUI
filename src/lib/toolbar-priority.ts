"use client";

import { createContext } from "react";

/** The priority of items that set none: a shell that must fold its tools gives them one. Not exported from the package. */
export const ToolbarPriority = createContext<number | undefined>(undefined);
