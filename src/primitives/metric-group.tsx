"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

// A group of charts that read the same moment: one crosshair time and one zoom window. Kept in its own
// tiny module (exported from the main entry) so a host can wrap its page in a group without loading the
// chart implementation, which it can lazy-load behind it.


interface GroupState {
  hoverX: number | null;
  setHoverX: (x: number | null) => void;
  zoom: readonly [number, number] | null;
  setZoom: (z: readonly [number, number] | null) => void;
}
const GroupContext = createContext<GroupState | null>(null);

/** Read the group a chart belongs to (null outside a group). */
export function useMetricGroup(): GroupState | null {
  return useContext(GroupContext);
}

export interface MetricChartGroupProps {
  children: ReactNode;
  /** Controlled hover time and zoom window; each is uncontrolled unless its callback is given. */
  hoverX?: number | null;
  onHoverXChange?: (x: number | null) => void;
  zoom?: readonly [number, number] | null;
  onZoomChange?: (z: readonly [number, number] | null) => void;
}

/** Charts inside share one crosshair time and one zoom window. */
export function MetricChartGroup({ children, hoverX, onHoverXChange, zoom, onZoomChange }: MetricChartGroupProps) {
  const [ownHover, setOwnHover] = useState<number | null>(null);
  const [ownZoom, setOwnZoom] = useState<readonly [number, number] | null>(null);
  const value = useMemo<GroupState>(
    () => ({
      hoverX: onHoverXChange ? (hoverX ?? null) : ownHover,
      setHoverX: onHoverXChange ?? setOwnHover,
      zoom: onZoomChange ? (zoom ?? null) : ownZoom,
      setZoom: onZoomChange ?? setOwnZoom,
    }),
    [hoverX, onHoverXChange, ownHover, zoom, onZoomChange, ownZoom],
  );
  return <GroupContext.Provider value={value}>{children}</GroupContext.Provider>;
}

