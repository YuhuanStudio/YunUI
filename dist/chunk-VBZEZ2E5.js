"use client";
import { StateMessage } from './chunk-GA6GKSEF.js';
import { IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useState, useEffect } from 'react';
import { SwitchCamera, Maximize2, Minimize2 } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function CameraPreview({ stream, mirrored = false, fit = "cover", onSwitch, minimized = false, onMinimizedChange, error, label = "Camera", labels, className }) {
  const video = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = video.current;
    if (!node) return;
    setSeen(false);
    node.srcObject = stream;
    if (stream) void Promise.resolve(node.play?.()).catch(() => {
    });
    return () => {
      node.srcObject = null;
    };
  }, [stream]);
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "camera-preview", "data-minimized": minimized || void 0, "aria-label": label, className: cn("group relative min-h-0 min-w-0 overflow-hidden bg-muted", minimized ? "h-28 w-40 rounded-2xl shadow-raised" : "size-full rounded-2xl", className), children: [
    /* @__PURE__ */ jsx("video", { ref: video, muted: true, playsInline: true, "aria-label": label, onLoadedData: () => setSeen(true), className: cn("size-full transition-opacity duration-(--dur-base) motion-reduce:transition-none", fit === "cover" ? "object-cover" : "object-contain", mirrored && "-scale-x-100", seen && !error ? "opacity-100" : "opacity-0") }),
    (error || !seen) && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 flex items-center justify-center p-3", children: /* @__PURE__ */ jsx(StateMessage, { status: error ? "error" : "loading", size: minimized ? "line" : "panel", title: error ?? labels?.opening ?? "Opening the camera" }) }),
    (onSwitch || onMinimizedChange) && /* @__PURE__ */ jsxs("div", { className: "absolute end-2 top-2 flex gap-1 rounded-full bg-black/55 p-0.5", children: [
      onSwitch && !minimized && /* @__PURE__ */ jsx(IconAction, { size: "md", tone: "onDark", label: labels?.switchCamera ?? "Switch camera", onClick: onSwitch, className: "pointer-coarse:size-10", children: /* @__PURE__ */ jsx(SwitchCamera, { "aria-hidden": true }) }),
      onMinimizedChange && /* @__PURE__ */ jsx(IconAction, { size: "md", tone: "onDark", label: minimized ? labels?.restore ?? "Make it large" : labels?.minimize ?? "Make it small", onClick: () => onMinimizedChange(!minimized), className: "pointer-coarse:size-10", children: minimized ? /* @__PURE__ */ jsx(Maximize2, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Minimize2, { "aria-hidden": true }) })
    ] })
  ] });
}

export { CameraPreview };
//# sourceMappingURL=chunk-VBZEZ2E5.js.map
//# sourceMappingURL=chunk-VBZEZ2E5.js.map