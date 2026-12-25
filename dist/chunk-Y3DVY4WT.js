"use client";
import { ProviderIcon } from './chunk-VQIFMWFN.js';
import { cloneElement } from 'react';
import { Bot, Radio, Box, Shield, Shuffle, Music, Video, Mic, Volume2, Headphones, Palette, Hash, FileText, MessageSquare } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

function ProviderIconImg({ provider, size = 16 }) {
  return /* @__PURE__ */ jsx(ProviderIcon, { provider, size, rounded: true });
}
var MODEL_TYPE_ICONS = {
  chat: /* @__PURE__ */ jsx(MessageSquare, { size: 16, className: "text-blue-600" }),
  completion: /* @__PURE__ */ jsx(FileText, { size: 16, className: "text-gray-600" }),
  embedding: /* @__PURE__ */ jsx(Hash, { size: 16, className: "text-purple-600" }),
  image_generation: /* @__PURE__ */ jsx(Palette, { size: 16, className: "text-pink-600" }),
  audio: /* @__PURE__ */ jsx(Headphones, { size: 16, className: "text-orange-600" }),
  tts: /* @__PURE__ */ jsx(Volume2, { size: 16, className: "text-green-600" }),
  stt: /* @__PURE__ */ jsx(Mic, { size: 16, className: "text-red-600" }),
  video: /* @__PURE__ */ jsx(Video, { size: 16, className: "text-cyan-600" }),
  video_generation: /* @__PURE__ */ jsx(Video, { size: 16, className: "text-cyan-600" }),
  music_generation: /* @__PURE__ */ jsx(Music, { size: 16, className: "text-orange-600" }),
  rerank: /* @__PURE__ */ jsx(Shuffle, { size: 16, className: "text-indigo-600" }),
  moderation: /* @__PURE__ */ jsx(Shield, { size: 16, className: "text-yellow-600" }),
  "3d": /* @__PURE__ */ jsx(Box, { size: 16, className: "text-amber-600" }),
  realtime: /* @__PURE__ */ jsx(Radio, { size: 16, className: "text-yellow-600" })
};
function ModelTypeIcon({ type, size = 16 }) {
  const icon = MODEL_TYPE_ICONS[type.toLowerCase()];
  if (icon) {
    return /* @__PURE__ */ jsx("span", { className: "inline-flex shrink-0", children: cloneElement(icon, { size }) });
  }
  return /* @__PURE__ */ jsx(Bot, { size, className: "text-muted-foreground" });
}

export { ModelTypeIcon, ProviderIconImg };
//# sourceMappingURL=chunk-Y3DVY4WT.js.map
//# sourceMappingURL=chunk-Y3DVY4WT.js.map