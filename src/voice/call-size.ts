import { createContext } from "react";

/** The size the shell of a call gives the buttons in it. */
export const CallSize = createContext<"sm" | "md" | "lg">("md");
