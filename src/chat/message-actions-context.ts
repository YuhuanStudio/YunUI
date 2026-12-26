import * as React from "react";

/** What `AgentChat` says about the row a bar stands in. */
export const MessageActionsContext = React.createContext<{ quiet?: boolean; hidden?: boolean }>({});
