"use client";

import * as React from "react";
import { TextShimmer } from "../primitives/text-shimmer";
import { rowHeadingClass, TextAction } from "../primitives/parts";
import { Switch } from "../primitives/switch";

/** An outside service (an MCP server) whose tools the assistant may use. */
export interface ChatComposerConnector {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** A few words under the name: "12 tools", the account, why it failed. */
  description?: React.ReactNode;
  /** @defaultValue "connected" */
  status?: "connected" | "connecting" | "disconnected" | "failed";
  /** On for this conversation. Only a connected one can be. */
  enabled?: boolean;
}

export interface ChatComposerConnectors {
  items: readonly ChatComposerConnector[];
  onToggle: (id: string, enabled: boolean) => void;
  /** Starts the sign-in of one that is not connected, or failed. */
  onConnect?: (id: string) => void;
  /** Adds a row at the foot that leads to the host's own settings. */
  onManage?: () => void;
}

export interface ChatComposerConnectorLabels {
  /** The button and the heading of its panel. @defaultValue "Connectors" */
  connectors?: string;
  /** Added to the button's name. @defaultValue "3 on" */
  connectorsOn?: (count: number) => string;
  /** @defaultValue "Connect" */
  connect?: string;
  /** For one whose sign-in failed or ran out. @defaultValue "Sign in again" */
  reconnect?: string;
  /** @defaultValue "Connecting…" */
  connecting?: string;
  /** @defaultValue "Manage connectors" */
  manageConnectors?: string;
}

export const isConnectorOn = (item: ChatComposerConnector) => (item.status ?? "connected") === "connected" && !!item.enabled;

/** The panel's rows: a switch for what is connected, a button for what is not. */
export function ComposerConnectorList({ connectors, labels }: { connectors: ChatComposerConnectors; labels?: ChatComposerConnectorLabels }) {
  const connectLabel = labels?.connect ?? "Connect";
  return (
    <>
      <div aria-hidden className={rowHeadingClass}>{labels?.connectors ?? "Connectors"}</div>
      <ul className="m-0 list-none p-0">
        {connectors.items.map((item) => {
          const status = item.status ?? "connected";
          // One that failed was set up before: it is not offered as something new.
          const action = status === "failed" ? labels?.reconnect ?? "Sign in again" : connectLabel;
          return (
            <li key={item.id} data-status={status} className="flex min-h-10 items-center gap-2.5 py-1 pl-(--row-x) pr-(--row-x)">
              <span aria-hidden className="flex size-5 shrink-0 items-center justify-center text-soft [&_svg]:size-4">{item.icon}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span title={item.label} className="truncate text-ui font-medium text-foreground">{item.label}</span>
                {item.description != null && <span className="truncate text-2xs text-muted-foreground">{item.description}</span>}
              </span>
              {status === "connected"
                ? <Switch label={item.label} checked={!!item.enabled} onCheckedChange={(on) => connectors.onToggle(item.id, on)} />
                : status === "connecting"
                  ? <span role="status" className="shrink-0 text-xs"><TextShimmer text={labels?.connecting ?? "Connecting…"} /></span>
                  : <TextAction disabled={!connectors.onConnect} aria-label={`${action}: ${item.label}`} onClick={() => connectors.onConnect?.(item.id)} className="bg-selected text-foreground hover:bg-hover">{action}</TextAction>}
            </li>
          );
        })}
      </ul>
      {connectors.onManage && (
        <div className="mt-1 border-t border-hairline pt-1">
          <button type="button" onClick={connectors.onManage} className="dropdown-item min-h-8 w-full text-left focus-ring-inset">{labels?.manageConnectors ?? "Manage connectors"}</button>
        </div>
      )}
    </>
  );
}
