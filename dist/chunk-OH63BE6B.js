"use client";
import { createContext, useContext, useState, useMemo } from 'react';
import { jsx } from 'react/jsx-runtime';

// src/primitives/metric-group.tsx
var GroupContext = /* @__PURE__ */ createContext(null);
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
//# sourceMappingURL=chunk-OH63BE6B.js.map
//# sourceMappingURL=chunk-OH63BE6B.js.map