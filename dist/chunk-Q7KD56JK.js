"use client";
import { CallSize } from './chunk-XJF3AGXC.js';
import { IconButton } from './chunk-DJ4VUHXV.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useContext } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff, MonitorUp, Captions, CaptionsOff } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ROW = { sm: "gap-1", md: "gap-2", lg: "gap-3 max-[22rem]:gap-1.5" };
function CallControls({ microphone, camera, screen, captions, onHangUp, extra, labels, size: given, className }) {
  const around = useContext(CallSize);
  const size = given ?? around;
  const round = cn(size === "sm" ? "hit-area" : "pointer-coarse:size-11", size === "lg" && "[&_svg]:size-[1.125rem]");
  const toggle = (one, words, glyphs, held = one?.on) => one && // the name says what a press does, so there is no pressed state to read as well
  /* @__PURE__ */ jsx(IconButton, { size, label: one.on ? words[0] : words[1], icon: one.on ? glyphs[0] : glyphs[1], disabled: one.disabled, disabledReason: one.disabledReason, onClick: () => one.onChange(!one.on), className: cn(round, held && "bg-selected text-foreground") });
  return /* @__PURE__ */ jsxs("div", { role: "group", "aria-label": labels?.group ?? "Call", "data-yunui": "call-controls", className: cn("flex items-center justify-center", ROW[size], className), children: [
    toggle(microphone, [labels?.mute ?? "Mute", labels?.unmute ?? "Unmute"], [/* @__PURE__ */ jsx(Mic, {}, "on"), /* @__PURE__ */ jsx(MicOff, {}, "off")], microphone && !microphone.on),
    toggle(camera, [labels?.cameraOff ?? "Turn the camera off", labels?.cameraOn ?? "Turn the camera on"], [/* @__PURE__ */ jsx(Video, {}, "on"), /* @__PURE__ */ jsx(VideoOff, {}, "off")]),
    toggle(screen, [labels?.stopSharing ?? "Stop sharing", labels?.share ?? "Share the screen"], [/* @__PURE__ */ jsx(MonitorUp, {}, "on"), /* @__PURE__ */ jsx(MonitorUp, {}, "off")]),
    toggle(captions, [labels?.hideCaptions ?? "Hide captions", labels?.showCaptions ?? "Show captions"], [/* @__PURE__ */ jsx(Captions, {}, "on"), /* @__PURE__ */ jsx(CaptionsOff, {}, "off")]),
    extra?.map((one) => /* @__PURE__ */ jsx(IconButton, { size, label: one.label, icon: one.icon, pressed: one.pressed, disabled: one.disabled, disabledReason: one.disabledReason, onClick: one.onSelect, className: round }, one.key)),
    onHangUp && /* @__PURE__ */ jsx(IconButton, { size, label: labels?.hangUp ?? "End the call", icon: /* @__PURE__ */ jsx(PhoneOff, {}), onClick: onHangUp, tone: "destructive-solid", className: round })
  ] });
}

export { CallControls };
//# sourceMappingURL=chunk-Q7KD56JK.js.map
//# sourceMappingURL=chunk-Q7KD56JK.js.map