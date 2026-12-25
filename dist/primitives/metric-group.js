"use client";
import { jsx } from 'react/jsx-runtime';
import { createContext, useContext, useState, useMemo } from 'react';

const GroupContext = createContext(null);
function useMetricGroup() {
  return useContext(GroupContext);
}
function MetricChartGroup({ children, hoverX, onHoverXChange, zoom, onZoomChange }) {
  const [ownHover, setOwnHover] = useState(null);
  const [ownZoom, setOwnZoom] = useState(null);
  const value = useMemo(
    () => ({
      hoverX: onHoverXChange ? hoverX ?? null : ownHover,
      setHoverX: onHoverXChange ?? setOwnHover,
      zoom: onZoomChange ? zoom ?? null : ownZoom,
      setZoom: onZoomChange ?? setOwnZoom
    }),
    [hoverX, onHoverXChange, ownHover, zoom, onZoomChange, ownZoom]
  );
  return /* @__PURE__ */ jsx(GroupContext.Provider, { value, children });
}

export { MetricChartGroup, useMetricGroup };
//# sourceMappingURL=metric-group.js.map
//# sourceMappingURL=metric-group.js.map