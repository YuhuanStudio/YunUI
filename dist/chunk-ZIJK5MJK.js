"use client";
import { PROVIDER_ICON_SLUGS } from './chunk-XNAIK6ZY.js';
import { useYunUI } from './chunk-R6A664MJ.js';
import { useState } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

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
var word = (names) => new RegExp(`(?<![a-z0-9])(?:${names})(?![a-z])`);
var modelDeveloperPatterns = [
  [/nemotron/, "nvidia", "inside"],
  [/* @__PURE__ */ word("hermes|nous-?hermes"), "nousresearch", "inside"],
  [/* @__PURE__ */ word("bge"), "baai", "inside"],
  [/text-embedding-(?:0|gecko)|embeddinggemma/, "gemini", "inside"],
  [/claude|anthropic/, "claude"],
  [/* @__PURE__ */ word("(?:opus|sonnet|haiku|fable)-?\\d"), "claude"],
  [/gemini|nano-?banana/, "gemini"],
  [/* @__PURE__ */ word("veo|imagen|lyria"), "gemini"],
  [/gemma/, "gemma"],
  [/palmyra/, "writer"],
  [/* @__PURE__ */ word("palm|chat-?bison|text-?bison"), "palm"],
  [/gpt|openai|davinci|text-embedding|dall-?e|whisper|codex/, "openai"],
  [/* @__PURE__ */ word("o[134]"), "openai"],
  [/glm|zhipu|z\.?ai(?![a-z])/, "zai"],
  [/minimax|hailuo|abab/, "minimax"],
  [/qwen|qwq|qvq|dashscope|alibaba|tongyi|z-?image/, "qwen"],
  [/* @__PURE__ */ word("wan(?:x|-?\\d)?"), "qwen"],
  [/bytedance|byte-dance|depth-anything|seedream|seedance|seed-/, "bytedance"],
  [/* @__PURE__ */ word("lance"), "bytedance"],
  [/deepseek/, "deepseek"],
  [/* @__PURE__ */ word("muse"), "muse"],
  [/llama|meta-/, "meta"],
  [/mistral|mixtral|codestral|pixtral|magistral|ministral|devstral|voxtral|leanstral/, "mistral"],
  [/grok|(?<![a-z])x-?ai(?![a-z])/, "xai"],
  [/moonshot|kimi/, "moonshot"],
  [/* @__PURE__ */ word("k[23]"), "moonshot"],
  [/doubao/, "doubao"],
  [/hunyuan/, "hunyuan"],
  [/* @__PURE__ */ word("hy-?(?:\\d|mt|image|video|flash)"), "hunyuan"],
  [/ernie|wenxin|baidu/, "wenxin"],
  [/step-|stepfun/, "stepfun"],
  [/(?<![a-z])yi-|zero-one|01-ai/, "yi"],
  [/cohere/, "cohere"],
  [/* @__PURE__ */ word("command"), "cohere"],
  [/microsoft/, "microsoft"],
  [/* @__PURE__ */ word("phi-?\\d"), "microsoft"],
  [/nvidia/, "nvidia"],
  [/internlm|internvl/, "internlm"],
  [/flux/, "flux"],
  [/granite/, "ibm"],
  [/pangu/, "pangu"],
  [/amazon|(?<![a-z])nova-(?:\d|lite|pro|micro|premier|sonic|canvas|reel|omni|act)/, "nova"],
  [/inkling|thinking-?machines/, "thinkingmachines"],
  [/* @__PURE__ */ word("sonar"), "perplexity"],
  [/* @__PURE__ */ word("solar"), "upstage"],
  [/* @__PURE__ */ word("reka"), "reka"],
  [/* @__PURE__ */ word("lfm-?\\d*"), "liquid"],
  [/* @__PURE__ */ word("mercury"), "inception"],
  [/* @__PURE__ */ word("kling"), "kling"],
  [/sakana/, "sakana"],
  [/* @__PURE__ */ word("fugu"), "sakana"],
  [/* @__PURE__ */ word("aion"), "aionlabs"],
  [/molmo|olmo/, "ai2"],
  [/mythomax/, "gryphe"],
  [/* @__PURE__ */ word("intellect"), "primeintellect"]
];
function firstDeveloper(text) {
  let found = null;
  for (const [pattern, id, where] of modelDeveloperPatterns) {
    const at = pattern.exec(text)?.index;
    if (at === void 0) continue;
    if (where) return id;
    if (!found || at < found.at) found = { at, id };
  }
  return found?.id ?? null;
}
function getModelDeveloperId(...identifiers) {
  const given = identifiers.filter((value) => Boolean(value));
  for (const value of given) {
    const id2 = firstDeveloper((value.split("/").filter(Boolean).at(-1) ?? value).toLowerCase());
    if (id2) return id2;
  }
  const id = firstDeveloper(given.join(" ").toLowerCase());
  if (id) return id;
  const first = given[0];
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
function matchKeyByTokens(input, keys) {
  const runs = [];
  const tokens = input.toLowerCase().match(/[a-z]+|[0-9]+/g) ?? [];
  for (let i = 0; i < tokens.length; i++) {
    let run = "";
    for (let j = i; j < tokens.length && j < i + 4; j++) {
      run += tokens[j];
      runs.push(run);
    }
  }
  let best = null;
  for (const key of keys) {
    const bare = key.replace(/[^a-z0-9]/g, "");
    if (bare.length >= 3 && runs.some((run) => run.startsWith(bare)) && (!best || bare.length > best.length)) best = { key, length: bare.length };
  }
  return best?.key ?? null;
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
  const key = matchKeyByTokens(developer, Object.keys(developerIconMap));
  if (key) return developerIconMap[key];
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
  aionly: "aiOnly.webp",
  // Drawn from the brand's own mark; not in the lobe set.
  modal: "modal.webp",
  ovh: "ovhcloud.webp",
  ovhcloud: "ovhcloud.webp",
  neon: "neon.webp",
  hostinger: "hostinger.webp",
  helicone: "helicone.webp",
  requesty: "requesty.webp",
  thinkingmachines: "thinkingmachines.webp",
  kilo: "kilocode.webp",
  databricks: "dbrx.webp"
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
  const parts = (providerId ?? "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  for (let n = parts.length - 1; n > 0; n--) {
    const brand = parts.slice(0, n).join("");
    if (brand.length < 4) break;
    if (providerIconMap[brand]) return `/icons/providers/${providerIconMap[brand]}`;
    if (PROVIDER_ICON_SLUGS.has(brand)) return `/icons/providers/${brand}.webp`;
  }
  const key = matchKeyByTokens(providerId ?? "", Object.keys(providerIconMap));
  if (key) return `/icons/providers/${providerIconMap[key]}`;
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
        children: /* @__PURE__ */ jsx("span", { className: "font-semibold text-soft", style: { fontSize: Math.max(9, Math.round(size * 0.45)) }, children: (provider || "?").charAt(0).toUpperCase() })
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className: `shrink-0 ${className}`,
      role: provider ? "img" : void 0,
      "aria-label": provider || void 0,
      "aria-hidden": provider ? void 0 : true,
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
function getProviderIcon(providerId) {
  const Component = () => /* @__PURE__ */ jsx(ProviderIcon, { provider: providerId });
  Component.displayName = `ProviderIcon(${providerId})`;
  return Component;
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

export { ModelAvatar, ModelIcon, ProviderAvatar, ProviderIcon, ProviderNames, getDeveloperIconPath, getDeveloperIdFromBaseModel, getIconPath, getModelDeveloperId, getModelIconPath, getProviderIcon, getProviderIconOptions, getProviderName, normalizeProviderId };
//# sourceMappingURL=chunk-ZIJK5MJK.js.map
//# sourceMappingURL=chunk-ZIJK5MJK.js.map