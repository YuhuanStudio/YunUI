"use client";
import { useYunUI } from './chunk-GWD5W5F5.js';
import { Mic, MessageSquare, Waves, Pencil, Ban, Fingerprint, Layers, SlidersHorizontal, Code, Eye, Brain, Music, Radio, Box, Video } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';
import { useState } from 'react';

var llmCapabilityConfig = [
  { value: "chat", icon: MessageSquare, iconColor: "text-blue-500", color: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20 hover:bg-blue-500/20" },
  { value: "streaming", icon: Waves, iconColor: "text-cyan-500", color: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20" },
  { value: "function_calling", icon: Code, iconColor: "text-purple-500", color: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20 hover:bg-purple-500/20" },
  { value: "vision", icon: Eye, iconColor: "text-amber-500", color: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20" },
  { value: "thinking", icon: Brain, iconColor: "text-pink-500", color: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/20 hover:bg-pink-500/20" }
];
var imageCapabilityConfig = [
  { value: "image_edit", icon: Pencil, iconColor: "text-orange-500", color: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20 hover:bg-orange-500/20" },
  { value: "negative_prompt", icon: Ban, iconColor: "text-red-500", color: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20 hover:bg-red-500/20" },
  { value: "seed_control", icon: Fingerprint, iconColor: "text-indigo-500", color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20" },
  { value: "lora", icon: Layers, iconColor: "text-teal-500", color: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20 hover:bg-teal-500/20" },
  { value: "guidance_scale", icon: SlidersHorizontal, iconColor: "text-yellow-500", color: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20 hover:bg-yellow-500/20" },
  { value: "strength", icon: SlidersHorizontal, iconColor: "text-orange-500", color: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20 hover:bg-orange-500/20" },
  { value: "batch", icon: Waves, iconColor: "text-cyan-500", color: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20" }
];
var audioCapabilityConfig = [
  { value: "tts", icon: Mic, iconColor: "text-green-500", color: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20 hover:bg-green-500/20" },
  { value: "stt", icon: MessageSquare, iconColor: "text-blue-500", color: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20 hover:bg-blue-500/20" },
  { value: "audio_translation", icon: Waves, iconColor: "text-purple-500", color: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20 hover:bg-purple-500/20" }
];
var videoCapabilityConfig = [
  { value: "video_generation", icon: Video, iconColor: "text-red-500", color: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20 hover:bg-red-500/20" }
];
var musicCapabilityConfig = [
  { value: "music_generation", icon: Music, iconColor: "text-pink-500", color: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/20 hover:bg-pink-500/20" }
];
var threedCapabilityConfig = [
  { value: "threed_generation", icon: Box, iconColor: "text-indigo-500", color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20" }
];
var realtimeCapabilityConfig = [
  { value: "realtime_voice", icon: Radio, iconColor: "text-yellow-500", color: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20 hover:bg-yellow-500/20" }
];
function CapabilitySelector({ selected, onChange, disabled = false, size = "md", columns = 4, modelType }) {
  const t = useYunUI().useT("capabilities");
  const toggleCapability = (cap) => {
    if (disabled) return;
    onChange(
      selected.includes(cap) ? selected.filter((c) => c !== cap) : [...selected, cap]
    );
  };
  const buildCapabilities = (config) => {
    return config.map((cap) => ({
      ...cap,
      label: t(cap.value)
    }));
  };
  const getCapabilities = () => {
    switch (modelType) {
      case "image_generation":
        return buildCapabilities(imageCapabilityConfig);
      case "audio":
      case "tts":
      case "stt":
        return buildCapabilities(audioCapabilityConfig);
      case "video":
      case "video_generation":
        return buildCapabilities(videoCapabilityConfig);
      case "music":
      case "music_generation":
        return buildCapabilities(musicCapabilityConfig);
      case "3d":
      case "threed":
      case "threed_generation":
        return buildCapabilities(threedCapabilityConfig);
      case "realtime":
      case "realtime_voice":
        return buildCapabilities(realtimeCapabilityConfig);
      default:
        return buildCapabilities(llmCapabilityConfig);
    }
  };
  const capabilityOptions = getCapabilities();
  const sizeClasses = size === "sm" ? "p-2.5 text-xs gap-1.5" : "p-3 text-sm gap-2";
  const iconSize = size === "sm" ? 14 : 16;
  const gridColsClass = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-2 sm:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-4",
    5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
    6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
  }[columns] || "grid-cols-2 sm:grid-cols-3";
  return /* @__PURE__ */ jsx("div", { className: `grid ${gridColsClass} gap-2`, children: capabilityOptions.map((cap) => {
    const isSelected = selected.includes(cap.value);
    const Icon = cap.icon;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: () => toggleCapability(cap.value),
        disabled,
        "aria-pressed": isSelected,
        className: `rounded-lg border text-left transition-colors flex items-center outline-none focus-visible:ring-2 focus-visible:ring-ring ${sizeClasses} ${isSelected ? cap.color : "bg-background border-border hover:bg-muted/50"} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`,
        children: [
          /* @__PURE__ */ jsx(Icon, { size: iconSize, className: `${isSelected ? "" : cap.iconColor} shrink-0` }),
          /* @__PURE__ */ jsx("span", { className: "font-medium", children: cap.label })
        ]
      },
      cap.value
    );
  }) });
}

// src/ai/icon-slugs.generated.ts
var PROVIDER_ICON_SLUGS = /* @__PURE__ */ new Set([
  "ace",
  "adobe",
  "adobefirefly",
  "agentvoice",
  "agnesai",
  "agui",
  "ai2",
  "ai21",
  "ai302",
  "ai360",
  "aihubmix",
  "aimass",
  "aimlapi",
  "aionlabs",
  "airjelly",
  "aistudio",
  "akashchat",
  "alephalpha",
  "alibaba",
  "alibabacloud",
  "amdradeoncloud",
  "amp",
  "anspire",
  "antgroup",
  "anthropic",
  "antigravity",
  "anyscale",
  "apertis",
  "apple",
  "appwrite",
  "arcee",
  "askverdict",
  "assemblyai",
  "atlascloud",
  "automatic",
  "aws",
  "aya",
  "azure",
  "azureai",
  "baai",
  "baichuan",
  "baidu",
  "baiducloud",
  "bailian",
  "baseten",
  "bedrock",
  "bfl",
  "bilibili",
  "bilibiliindex",
  "bing",
  "bocha",
  "brave",
  "briaai",
  "browserless",
  "burncloud",
  "bytedance",
  "capcut",
  "celestoai",
  "centml",
  "cerebras",
  "chatglm",
  "cheaperinference",
  "cherrystudio",
  "chutes",
  "civitai",
  "claude",
  "claudecode",
  "cline",
  "clipdrop",
  "cloudflare",
  "codebuddy",
  "codeflicker",
  "codegeex",
  "codex",
  "cogvideo",
  "cogview",
  "cohere",
  "colab",
  "cometapi",
  "comfyui",
  "commanda",
  "commandcode",
  "copilot",
  "copilotkit",
  "coqui",
  "coze",
  "crewai",
  "crusoe",
  "cursor",
  "cybercut",
  "dalle",
  "dbrx",
  "decart",
  "deepai",
  "deepcogito",
  "deepinfra",
  "deepl",
  "deepmind",
  "deepseek",
  "devin",
  "dify",
  "digitalocean",
  "doc2x",
  "docsearch",
  "dolphin",
  "dothoosh",
  "dotsstudio",
  "doubao",
  "dreammachine",
  "elevenlabs",
  "elevenx",
  "empiriolabs",
  "essentialai",
  "exa",
  "fal",
  "fastgpt",
  "featherless",
  "figma",
  "firecrawl",
  "fireworks",
  "fishaudio",
  "flexai",
  "flora",
  "flowith",
  "flux",
  "friendli",
  "gemini",
  "geminicli",
  "gemma",
  "giteeai",
  "github",
  "githubcopilot",
  "glama",
  "glif",
  "glmv",
  "gmicloud",
  "google",
  "googlecloud",
  "goose",
  "gradio",
  "greenpt",
  "greptile",
  "grok",
  "grokbot",
  "groq",
  "hailuo",
  "haiper",
  "happyhorse",
  "hedra",
  "hermesagent",
  "higress",
  "huawei",
  "huaweicloud",
  "huggingface",
  "hunyuan",
  "hyperbolic",
  "ibm",
  "ideogram",
  "iflytekcloud",
  "inception",
  "inceptron",
  "inference",
  "infermatic",
  "infinigence",
  "inflection",
  "internlm",
  "ionet",
  "jimeng",
  "jina",
  "junie",
  "kagi",
  "kilocode",
  "kimi",
  "kiro",
  "kling",
  "kluster",
  "kolors",
  "krea",
  "kwaikat",
  "kwaipilot",
  "lambda",
  "langchain",
  "langfuse",
  "langgraph",
  "langsmith",
  "leptonai",
  "lg",
  "lightricks",
  "ling",
  "liquid",
  "livekit",
  "llamaindex",
  "llava",
  "llmapi",
  "llmgateway",
  "lmstudio",
  "lobehub",
  "lobot",
  "longcat",
  "lovable",
  "lovart",
  "luma",
  "magic",
  "magpie",
  "make",
  "manus",
  "mastra",
  "mcp",
  "mcpso",
  "menlo",
  "meshy",
  "meta",
  "metaai",
  "metagpt",
  "microsoft",
  "midjourney",
  "minimax",
  "mistral",
  "modelscope",
  "monica",
  "moonshot",
  "morph",
  "moxt",
  "muse",
  "myshell",
  "n8n",
  "nanobanana",
  "nebius",
  "newapi",
  "nextbit",
  "notebooklm",
  "notion",
  "nousresearch",
  "nova",
  "novelai",
  "novita",
  "nplcloud",
  "nvidia",
  "obsidian",
  "ollama",
  "omlx",
  "openai",
  "openchat",
  "openclaw",
  "opencode",
  "openhands",
  "openhuman",
  "openrouter",
  "openwebui",
  "palm",
  "parasail",
  "perceptron",
  "perplexity",
  "phala",
  "phidata",
  "phind",
  "pi",
  "pika",
  "pixverse",
  "player2",
  "poe",
  "pollinations",
  "poolside",
  "ppio",
  "prunaai",
  "pydanticai",
  "qingyan",
  "qiniu",
  "qoder",
  "qwen",
  "railway",
  "recraft",
  "reflection",
  "reka",
  "relace",
  "replicate",
  "replit",
  "reve",
  "roocode",
  "rsshub",
  "runway",
  "rwkv",
  "sakana",
  "sambanova",
  "search1api",
  "searchapi",
  "searxng",
  "sensenova",
  "siliconcloud",
  "sillytavern",
  "skywork",
  "slock",
  "smithery",
  "snowflake",
  "sophnet",
  "sora",
  "spark",
  "speedai",
  "stability",
  "statecloud",
  "stepfun",
  "straico",
  "streamlake",
  "sub2api",
  "submodel",
  "suno",
  "sync",
  "tabbit",
  "targon",
  "tavily",
  "tencent",
  "tencentcloud",
  "tiangong",
  "tii",
  "together",
  "topazlabs",
  "trae",
  "tripo",
  "turix",
  "typesafeai",
  "udio",
  "unionalpha",
  "unsloth",
  "unstructured",
  "upstage",
  "v0",
  "vectorizerai",
  "venice",
  "vercel",
  "vertexai",
  "vidu",
  "viggle",
  "vllm",
  "volcengine",
  "voyage",
  "wafer",
  "wandb",
  "wavespeed",
  "wenxin",
  "windsurf",
  "workbuddy",
  "workersai",
  "worldrouter",
  "xai",
  "xiaomimimo",
  "xinference",
  "xpay",
  "xuanyuan",
  "yandex",
  "yi",
  "youmind",
  "yuanbao",
  "zai",
  "zapier",
  "zeabur",
  "zencoder",
  "zenmux",
  "zeroone",
  "zhipu"
]);
var developerIconMap = {
  // Major AI companies
  openai: "openai.webp",
  anthropic: "anthropic.webp",
  google: "google.webp",
  gemini: "gemini.webp",
  gemma: "gemma.webp",
  "deepseek": "deepseek.webp",
  qwen: "qwen.webp",
  mistral: "mistral.webp",
  "01.ai": "zero-one.webp",
  "zero-one": "zero-one.webp",
  xai: "grok.webp",
  // Chinese companies
  zhipu: "zhipu.webp",
  moonshot: "moonshot.webp",
  baichuan: "baichuan.webp",
  alibaba: "dashscope.png",
  minimax: "minimax.webp",
  volcengine: "volcengine.webp",
  bytedance: "byte_dance.webp",
  baidu: "wenxin.webp",
  // baidu-cloud.svg only exists under /icons/providers/; ERNIE/Wenxin icon lives in /icons/models/
  tencent: "dianxin.png",
  doubao: "doubao.webp",
  hunyuan: "hunyuan.webp",
  sparkdesk: "sparkdesk.webp",
  wenxin: "wenxin.webp",
  stepfun: "step.webp",
  // Research organizations
  ai21: "ai21.webp",
  adept: "adept.png",
  aisingapore: "aisingapore.png",
  bigcode: "bigcode.webp",
  codegeex: "codegeex.webp",
  cohere: "cohere.webp",
  dbrx: "dbrx.webp",
  gryphe: "gryphe.png",
  hailuo: "hailuo.webp",
  internlm: "internlm.webp",
  jina: "jina.webp",
  nvidia: "nvidia.webp",
  rakutenai: "rakutenai.png",
  upstage: "upstage.webp",
  voyageai: "voyageai.webp",
  xirang: "xirang.png",
  yi: "zero-one.webp",
  zai: "zai.webp",
  // Image/Audio/Video models
  chatgpt: "chatgpt.jpeg",
  dalle: "dalle.webp",
  flux: "flux.webp",
  ideogram: "ideogram.webp",
  keling: "keling.png",
  luma: "luma.webp",
  midjourney: "midjourney.webp",
  stability: "stability.webp",
  suno: "suno.webp",
  vidu: "vidu.webp",
  tokenflux: "tokenflux.png",
  // Other
  huggingface: "huggingface.webp",
  meta: "llama.png",
  facebook: "llama.png",
  // no meta.png under /icons/models/; Meta/Facebook family uses the Llama icon
  microsoft: "microsoft.webp",
  ibm: "ibm.webp",
  github: "copilot.webp",
  tele: "tele.png",
  ling: "ling.webp",
  mimo: "mimo.svg",
  pangu: "pangu.svg",
  xiaomi: "xiaomi.png",
  // Model-family icons with dedicated art under /icons/models/
  claude: "claude.webp",
  codestral: "codestral.png",
  mixtral: "mixtral.png",
  pixtral: "pixtral.png",
  llava: "llava.webp",
  palm: "palm.webp",
  chatglm: "chatglm.webp",
  internvl: "internvl.png",
  minicpm: "minicpm.webp",
  nousresearch: "nousresearch.webp"
};
var modelDeveloperPatterns = [
  [/claude|anthropic/, "claude"],
  [/gemini/, "gemini"],
  [/gemma/, "gemma"],
  [/palm|bison/, "palm"],
  [/gpt|openai|davinci|chatgpt|text-embedding|dall-?e|whisper|codex|o[134]-/, "openai"],
  [/glm|chatglm|zhipu|z\.?ai/, "zai"],
  [/minimax|hailuo|abab/, "minimax"],
  [/qwen|qwq|dashscope|alibaba|tongyi|z-?image/, "qwen"],
  [/bytedance|byte-dance|lance|depth-anything|seedream|seed-/, "bytedance"],
  [/deepseek/, "deepseek"],
  [/llama|meta-/, "meta"],
  [/mistral|mixtral|codestral|pixtral|magistral|ministral/, "mistral"],
  [/grok|x-?ai/, "xai"],
  [/moonshot|kimi/, "moonshot"],
  [/doubao/, "doubao"],
  [/hunyuan/, "hunyuan"],
  [/ernie|wenxin|baidu/, "wenxin"],
  [/step-|stepfun/, "stepfun"],
  [/yi-|zero-one|01-ai/, "yi"],
  [/command|cohere/, "cohere"],
  [/phi-\d|microsoft/, "microsoft"],
  [/nemotron|nvidia/, "nvidia"],
  [/internlm|internvl/, "internlm"],
  [/flux/, "flux"]
];
function getModelDeveloperId(...identifiers) {
  const haystack = identifiers.filter(Boolean).join(" ").toLowerCase();
  for (const [pattern, developer] of modelDeveloperPatterns) {
    if (pattern.test(haystack)) return developer;
  }
  const first = identifiers.find((value) => Boolean(value));
  if (!first) return "";
  const parts = first.split("/").filter(Boolean);
  return parts.at(-1) || first;
}
function getDeveloperIdFromBaseModel(baseModel) {
  const items = Array.isArray(baseModel) ? baseModel : baseModel ? [baseModel] : [];
  for (const item of items) {
    const org = item.split("/")[0]?.trim();
    if (!org || /^(mlx-community|unsloth|collections|spaces|datasets)$/i.test(org)) continue;
    const id = getModelDeveloperId(org, item);
    if (getDeveloperIconPath(id) || getIconPath(id)) return id;
  }
  return "";
}
function getModelIconPath(developer, ...ids) {
  const dev = getModelDeveloperId(developer, ...ids);
  return getDeveloperIconPath(dev) ?? getIconPath(dev) ?? getIconPath(developer) ?? null;
}
function getDeveloperIconPath(developer) {
  if (!developer) return null;
  const file = getDeveloperIconFile(developer);
  return file ? `/icons/models/${file}` : null;
}
function getDeveloperIconFile(developer) {
  if (!developer) return null;
  const normalized = developer.toLowerCase().replace(/[-_\s]/g, "");
  if (developerIconMap[normalized]) {
    return developerIconMap[normalized];
  }
  const runs = [];
  const tokens = developer.toLowerCase().match(/[a-z]+|[0-9]+/g) ?? [];
  for (let i = 0; i < tokens.length; i++) {
    let run = "";
    for (let j = i; j < tokens.length && j < i + 4; j++) {
      run += tokens[j];
      runs.push(run);
    }
  }
  let best = null;
  for (const [key, file] of Object.entries(developerIconMap)) {
    const bare = key.replace(/[^a-z0-9]/g, "");
    if (bare.length >= 3 && runs.some((r) => r.startsWith(bare)) && (!best || bare.length > best.key.length)) {
      best = { key: bare, file };
    }
  }
  if (best) return best.file;
  return null;
}
var providerIconMap = {
  // Major providers
  openai: "openai.webp",
  anthropic: "anthropic.webp",
  google: "google.webp",
  gemini: "gemini.webp",
  deepseek: "deepseek.webp",
  liquidai: "liquid.webp",
  mistral: "mistral.webp",
  groq: "groq.webp",
  grok: "grok.webp",
  xai: "grok.webp",
  // Cloud providers
  azure: "azure.webp",
  "azure-openai": "azure.webp",
  aws: "aws.webp",
  bedrock: "bedrock.webp",
  // Chinese providers
  zhipu: "zhipu.webp",
  moonshot: "moonshot.webp",
  baichuan: "baichuan.webp",
  alibaba: "dashscope.png",
  qwen: "dashscope.png",
  dashscope: "dashscope.png",
  minimax: "minimax.webp",
  volcengine: "volcengine.webp",
  doubao: "doubao.webp",
  bytedance: "bytedance.webp",
  baidu: "baidu-cloud.webp",
  // Other providers
  nvidia: "nvidia.webp",
  huggingface: "huggingface.webp",
  ollama: "ollama.webp",
  lmstudio: "lmstudio.webp",
  openrouter: "openrouter.webp",
  tokenrouter: "tokenrouter.png",
  together: "together.webp",
  cohere: "cohere.webp",
  perplexity: "perplexity.webp",
  fireworks: "fireworks.webp",
  github: "github.webp",
  jina: "jina.webp",
  modelscope: "modelscope.webp",
  siliconflow: "silicon.webp",
  silicon: "silicon.webp",
  cerebras: "cerebras.webp",
  hyperbolic: "hyperbolic.webp",
  lepton: "lepton.png",
  cloudflare: "cloudflare.webp",
  vllm: "vllm.webp",
  zai: "zai.webp",
  // Image/special
  step: "step.webp",
  "zero-one": "zero-one.webp",
  yi: "zero-one.webp",
  infini: "infini.webp",
  // Additional providers / gateways with icons under /icons/providers/.
  // Keys are normalized (lowercase, separators stripped) to match getIconPath().
  xiaomi: "Xiaomi.png",
  intel: "intel.png",
  nomic: "nomic.png",
  mixedbread: "mixedbread.png",
  lanyun: "lanyun.png",
  newapi: "newapi.webp",
  ocoolai: "ocoolai.png",
  ph8: "ph8.png",
  ppio: "ppio.webp",
  vertexai: "vertexai.webp",
  gcp: "vertexai.webp",
  gmi: "gmi.svg",
  "302ai": "302ai.webp",
  aihubmix: "aihubmix.webp",
  dmxapi: "DMXAPI.png",
  bailian: "bailian.webp",
  bigmodel: "bigModel.webp",
  burncloud: "burncloud.webp",
  cherryin: "cherryin.png",
  giteeai: "gitee-ai.webp",
  qiniu: "qiniu.webp",
  sophnet: "sophnet.webp",
  longcat: "longcat.webp",
  alayanew: "alayanew.webp",
  cephalon: "cephalon.jpeg",
  mcprouter: "mcprouter.webp",
  gpustack: "gpustack.svg",
  kwaipilot: "Kwaipilot.webp",
  tencentcloudti: "tencent-cloud-ti.webp",
  neteaseyoudao: "netease-youdao.svg",
  aionly: "aiOnly.webp"
};
function getProviderIconOptions() {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const [key, file] of Object.entries(providerIconMap)) {
    if (seen.has(file)) continue;
    seen.add(file);
    out.push({ value: `/icons/providers/${file}`, label: key });
  }
  return out.sort((a, b) => a.label.localeCompare(b.label));
}
function normalizeProviderId(id) {
  return (id ?? "").toLowerCase().replace(/[-_\s]/g, "");
}
function getIconPath(providerId) {
  const normalized = normalizeProviderId(providerId);
  if (!normalized) return null;
  if (providerIconMap[normalized]) {
    return `/icons/providers/${providerIconMap[normalized]}`;
  }
  if (PROVIDER_ICON_SLUGS.has(normalized)) {
    return `/icons/providers/${normalized}.webp`;
  }
  let best = null;
  for (const [key, file] of Object.entries(providerIconMap)) {
    if (key.length >= 3 && normalized.includes(key) && (!best || key.length > best.key.length)) {
      best = { key, file };
    }
  }
  if (best) return `/icons/providers/${best.file}`;
  return null;
}
function applyIconBase(path, base) {
  if (!path || base === "/icons") return path;
  return path.startsWith("/icons/") ? base + path.slice(6) : path;
}
function ProviderIcon({
  provider,
  className = "",
  size = 20,
  rounded = false,
  iconUrl
}) {
  const { iconBasePath } = useYunUI();
  const sourceKey = JSON.stringify([provider ?? "", iconUrl ?? null, iconBasePath]);
  return /* @__PURE__ */ jsx(
    ProviderIconStateful,
    {
      provider,
      className,
      size,
      rounded,
      iconUrl,
      iconBasePath
    },
    sourceKey
  );
}
function ProviderIconStateful({
  provider,
  className = "",
  size = 20,
  rounded = false,
  iconUrl,
  iconBasePath
}) {
  const { Image } = useYunUI();
  const [customError, setCustomError] = useState(false);
  const [pathError, setPathError] = useState(false);
  const effectiveIconUrl = iconUrl;
  if (effectiveIconUrl && !customError) {
    if (rounded) {
      const getRadius = () => size <= 14 ? "rounded-sm" : size <= 20 ? "rounded-md" : "rounded-lg";
      return /* @__PURE__ */ jsx(
        "div",
        {
          className: `${getRadius()} overflow-hidden bg-white ring-1 ring-inset ring-black/5 flex shrink-0 items-center justify-center ${className}`,
          style: { width: size, height: size },
          children: /* @__PURE__ */ jsx("img", { src: effectiveIconUrl, alt: provider, width: size, height: size, className: "object-cover", onError: () => setCustomError(true) })
        }
      );
    }
    return /* @__PURE__ */ jsx("img", { src: effectiveIconUrl, alt: provider, width: size, height: size, className: `shrink-0 object-contain ${className}`, onError: () => setCustomError(true) });
  }
  const iconPath = applyIconBase(getIconPath(provider), iconBasePath);
  const getRadiusClass = () => {
    if (size <= 14) return "rounded-sm";
    if (size <= 20) return "rounded-md";
    return "rounded-lg";
  };
  if (iconPath && !pathError) {
    if (rounded) {
      return /* @__PURE__ */ jsx(
        "div",
        {
          className: `${getRadiusClass()} overflow-hidden bg-white ring-1 ring-inset ring-black/5 flex shrink-0 items-center justify-center ${className}`,
          style: { width: size, height: size },
          children: /* @__PURE__ */ jsx(
            Image,
            {
              src: iconPath,
              alt: provider,
              width: size,
              height: size,
              className: "object-cover",
              unoptimized: true,
              onError: () => setPathError(true)
            }
          )
        }
      );
    }
    return /* @__PURE__ */ jsx(
      Image,
      {
        src: iconPath,
        alt: provider,
        width: size,
        height: size,
        className: `shrink-0 object-contain ${className}`,
        unoptimized: true,
        onError: () => setPathError(true)
      }
    );
  }
  if (rounded) {
    return /* @__PURE__ */ jsx(
      "div",
      {
        className: `${getRadiusClass()} bg-tile flex shrink-0 items-center justify-center ${className}`,
        style: { width: size, height: size },
        children: /* @__PURE__ */ jsx("span", { className: "font-semibold text-foreground/70", style: { fontSize: Math.max(9, Math.round(size * 0.45)) }, children: (provider || "?").charAt(0).toUpperCase() })
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className,
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      children: [
        /* @__PURE__ */ jsx("rect", { x: "3", y: "3", width: "18", height: "18", rx: "3" }),
        /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "3" })
      ]
    }
  );
}
function ProviderAvatar({
  provider,
  size = 32,
  className = ""
}) {
  return /* @__PURE__ */ jsx(ProviderIcon, { provider, size, rounded: true, className });
}
var ProviderNames = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  gemini: "Gemini",
  deepseek: "DeepSeek",
  mistral: "Mistral",
  xai: "xAI",
  grok: "Grok",
  groq: "Groq",
  azure: "Azure",
  "azure-openai": "Azure OpenAI",
  aws: "AWS",
  bedrock: "Bedrock",
  nvidia: "NVIDIA",
  zhipu: "Zhipu",
  moonshot: "Moonshot",
  alibaba: "Alibaba",
  qwen: "Qwen",
  dashscope: "DashScope",
  minimax: "MiniMax",
  volcengine: "Volcengine",
  doubao: "Doubao",
  bytedance: "ByteDance",
  baidu: "Baidu",
  baichuan: "Baichuan",
  yi: "Yi",
  openrouter: "OpenRouter",
  tokenrouter: "TokenRouter",
  huggingface: "HuggingFace",
  ollama: "Ollama",
  lmstudio: "LM Studio",
  together: "Together",
  cohere: "Cohere",
  perplexity: "Perplexity",
  fireworks: "Fireworks",
  github: "GitHub Models",
  jina: "Jina",
  modelscope: "ModelScope",
  siliconflow: "SiliconFlow",
  silicon: "SiliconFlow",
  cerebras: "Cerebras",
  hyperbolic: "Hyperbolic",
  lepton: "Lepton",
  step: "Step",
  infini: "Infini",
  cloudflare: "Cloudflare",
  vllm: "vLLM",
  zai: "Z.ai",
  // Additional providers / gateways
  xiaomi: "Xiaomi",
  intel: "Intel",
  nomic: "Nomic",
  mixedbread: "Mixedbread",
  lanyun: "Lanyun",
  newapi: "New API",
  ocoolai: "OCoolAI",
  ph8: "PH8",
  ppio: "PPIO",
  vertexai: "Vertex AI",
  gcp: "Vertex AI",
  gmi: "GMI Cloud",
  "302ai": "302.AI",
  aihubmix: "AiHubMix",
  dmxapi: "DMXAPI",
  bailian: "Bailian",
  bigmodel: "BigModel",
  burncloud: "BurnCloud",
  cherryin: "CherryIN",
  giteeai: "Gitee AI",
  qiniu: "Qiniu",
  sophnet: "SophNet",
  longcat: "LongCat",
  alayanew: "AlayaNew",
  cephalon: "Cephalon",
  mcprouter: "MCP Router",
  gpustack: "GPUStack",
  kwaipilot: "Kwaipilot",
  tencentcloudti: "Tencent Cloud TI",
  neteaseyoudao: "NetEase Youdao",
  aionly: "AiOnly"
};
function getProviderName(providerId) {
  if (!providerId) return "";
  const normalized = providerId.toLowerCase().replace(/[-_\s]/g, "");
  if (ProviderNames[normalized]) return ProviderNames[normalized];
  let best = null;
  for (const [key, name] of Object.entries(ProviderNames)) {
    if (key.length >= 3 && normalized.includes(key) && (!best || key.length > best.key.length)) {
      best = { key, name };
    }
  }
  if (best) return best.name;
  return providerId.charAt(0).toUpperCase() + providerId.slice(1);
}
function getProxiedImageUrl(url) {
  return url;
}
function ModelIcon({
  iconUrl,
  developer,
  provider,
  className = "",
  size = 20,
  rounded = false
}) {
  const { iconBasePath } = useYunUI();
  const sourceKey = JSON.stringify([iconUrl ?? null, developer ?? null, provider ?? "", iconBasePath]);
  return /* @__PURE__ */ jsx(
    ModelIconStateful,
    {
      iconUrl,
      developer,
      provider,
      className,
      size,
      rounded,
      iconBasePath
    },
    sourceKey
  );
}
function ModelIconStateful({
  iconUrl,
  developer,
  provider,
  className = "",
  size = 20,
  rounded = false,
  iconBasePath
}) {
  const { Image } = useYunUI();
  const [failedPriority, setFailedPriority] = useState(0);
  const getRadiusClass = () => {
    if (size <= 14) return "rounded-sm";
    if (size <= 20) return "rounded-md";
    return "rounded-lg";
  };
  if (failedPriority < 1 && iconUrl && iconUrl.trim()) {
    const src = iconUrl.startsWith("http") ? getProxiedImageUrl(iconUrl) : iconUrl.startsWith("/") || iconUrl.startsWith("blob:") || iconUrl.startsWith("data:") ? iconUrl : `${iconBasePath}/models/${iconUrl}`;
    const handleError = () => setFailedPriority(1);
    if (rounded) {
      return /* @__PURE__ */ jsx(
        "div",
        {
          className: `${getRadiusClass()} overflow-hidden bg-white ring-1 ring-inset ring-black/5 flex shrink-0 items-center justify-center ${className}`,
          style: { width: size, height: size },
          children: /* @__PURE__ */ jsx(
            Image,
            {
              src,
              alt: provider,
              width: size,
              height: size,
              className: "object-cover",
              unoptimized: true,
              onError: handleError
            }
          )
        }
      );
    }
    return /* @__PURE__ */ jsx(
      Image,
      {
        src,
        alt: provider,
        width: size,
        height: size,
        className: `shrink-0 object-contain ${className}`,
        unoptimized: true,
        onError: handleError
      }
    );
  }
  if (failedPriority < 2 && developer) {
    const developerIconFile = getDeveloperIconFile(developer);
    if (developerIconFile) {
      const src = `${iconBasePath}/models/${developerIconFile}`;
      const handleError = () => setFailedPriority(2);
      if (rounded) {
        return /* @__PURE__ */ jsx(
          "div",
          {
            className: `${getRadiusClass()} overflow-hidden bg-white ring-1 ring-inset ring-black/5 flex shrink-0 items-center justify-center ${className}`,
            style: { width: size, height: size },
            children: /* @__PURE__ */ jsx(
              Image,
              {
                src,
                alt: developer,
                width: size,
                height: size,
                className: "object-cover",
                unoptimized: true,
                onError: handleError
              }
            )
          }
        );
      }
      return /* @__PURE__ */ jsx(
        Image,
        {
          src,
          alt: developer,
          width: size,
          height: size,
          className: `shrink-0 object-contain ${className}`,
          unoptimized: true,
          onError: handleError
        }
      );
    }
  }
  return /* @__PURE__ */ jsx(ProviderIcon, { provider, size, rounded, className });
}
function ModelAvatar({
  iconUrl,
  developer,
  provider,
  size = 32,
  className = ""
}) {
  return /* @__PURE__ */ jsx(ModelIcon, { iconUrl, developer, provider, size, rounded: true, className });
}

export { CapabilitySelector, ModelAvatar, ModelIcon, PROVIDER_ICON_SLUGS, ProviderAvatar, ProviderIcon, ProviderNames, audioCapabilityConfig, getDeveloperIconPath, getDeveloperIdFromBaseModel, getIconPath, getModelDeveloperId, getModelIconPath, getProviderIconOptions, getProviderName, imageCapabilityConfig, llmCapabilityConfig, musicCapabilityConfig, normalizeProviderId, realtimeCapabilityConfig, threedCapabilityConfig, videoCapabilityConfig };
//# sourceMappingURL=chunk-ENCONHCA.js.map
//# sourceMappingURL=chunk-ENCONHCA.js.map