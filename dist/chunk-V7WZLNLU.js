"use client";
// src/adapters/default-messages.ts
var ENGLISH = {
  "common.select": {
    placeholder: "Select\u2026",
    search: "Search\u2026",
    clearSearch: "Clear",
    noOptions: "No options"
  },
  "common.combobox": {
    placeholder: "Select or type\u2026",
    creatableText: "Use \u201C{value}\u201D",
    noResults: "No results"
  },
  "common.theme": {
    toggle: "Toggle theme",
    light: "Light",
    zincDark: "Dark",
    trueBlack: "Black",
    system: "System"
  },
  "common.badge": {
    clickToCopy: "Click to copy {text}",
    copied: "Copied",
    yaml: "YAML",
    api: "API"
  },
  "common.status": {
    info: "Information",
    success: "Success",
    warning: "Warning",
    error: "Error",
    accent: "Important",
    neutral: "Note",
    loading: "Loading\u2026",
    dismiss: "Dismiss"
  },
  "common.fileDropzone": {
    label: "Drop a file here, or click to browse",
    choose: "Choose file",
    chooseMany: "Choose files",
    queued: "Waiting",
    uploading: "Uploading",
    done: "Uploaded",
    failed: "Upload failed",
    remove: "Remove {name}",
    retry: "Retry {name}",
    list: "Files",
    wrongType: "This kind of file is not accepted",
    tooLarge: "Larger than {limit}",
    tooMany: "No more than {max} files",
    tooManyOne: "No more than {max} file",
    dismiss: "Dismiss {name}"
  },
  "common.skipLink": {
    label: "Skip to main content"
  },
  "common.thinking": {
    label: "Thinking",
    active: "Live",
    inProgress: "Thinking\u2026"
  },
  capabilities: {
    chat: "Chat",
    streaming: "Streaming",
    function_calling: "Function Calling",
    vision: "Vision",
    thinking: "Thinking",
    image_edit: "Image Edit",
    negative_prompt: "Negative Prompt",
    seed_control: "Seed Control",
    lora: "LoRA Support",
    guidance_scale: "Guidance Scale",
    strength: "Strength",
    batch: "Batch Generation",
    tts: "Text-to-Speech",
    stt: "Speech-to-Text",
    audio_translation: "Audio Translation",
    video_generation: "Video Generation",
    music_generation: "Music Generation",
    threed_generation: "3D Generation",
    realtime_voice: "Realtime Voice"
  },
  "components.badges": {
    chat: "Chat",
    streaming: "Streaming",
    functionCalling: "Function Calling",
    vision: "Vision",
    thinking: "Thinking",
    imageEdit: "Image Edit",
    promptCaching: "Prompt Caching",
    contextCaching: "Context Caching",
    negativePrompt: "Negative Prompt",
    seedControl: "Seed Control",
    loraSupport: "LoRA Support",
    guidanceScale: "Guidance Scale",
    strength: "Strength",
    batchGeneration: "Batch Generation",
    tts: "Text-to-Speech",
    stt: "Speech-to-Text",
    audioTranslation: "Audio Translation",
    videoGeneration: "Video Generation",
    musicGeneration: "Music Generation",
    threedGeneration: "3D Generation",
    realtimeVoice: "Realtime Voice",
    pending: "Pending",
    approved: "Approved",
    autoApproved: "Auto Approved",
    rejected: "Rejected",
    active: "Active",
    inactive: "Inactive",
    deprecated: "Deprecated",
    api: "API",
    yaml: "YAML",
    fellow: "Fellow"
  },
  "components.mediaPageHeader": {
    sync: "Sync",
    syncing: "Syncing\u2026",
    loading: "Loading\u2026",
    error: "Error",
    retry: "Retry"
  },
  "components.confirmModal": {
    confirm: "Confirm",
    cancel: "Cancel",
    processing: "Processing\u2026",
    delete: "Delete",
    deleteQuestion: "Delete?",
    deleteMessage: 'Are you sure you want to delete "{item}"? This action cannot be undone.',
    regenerate: "Regenerate",
    regenerateQuestion: "Regenerate?",
    regenerateMessage: 'Are you sure you want to regenerate "{item}"? The old value will be immediately invalidated.',
    actionCannotBeUndone: "This action cannot be undone",
    confirmTitle: "Are you sure?",
    failed: "Something went wrong. Try again."
  },
  "components.modal": {
    close: "Close",
    unsaved: "Unsaved"
  },
  common: {
    copy: "Copy",
    copied: "Copied"
  }
};
var translators = /* @__PURE__ */ new Map();
var englishUseT = (namespace = "") => {
  let translate = translators.get(namespace);
  if (!translate) {
    const messages = ENGLISH[namespace] ?? {};
    translate = (key, vars) => {
      const text = messages[key];
      if (text === void 0) return key;
      return vars ? text.replace(/\{(\w+)\}/g, (whole, name) => vars[name] ? String(vars[name]) : whole) : text;
    };
    translators.set(namespace, translate);
  }
  return translate;
};
function missingMessages(messages) {
  const has = /* @__PURE__ */ new Set();
  const walk = (node, path) => {
    for (const [key, value] of Object.entries(node)) {
      const at = path ? `${path}.${key}` : key;
      if (typeof value === "string") has.add(at);
      else if (value && typeof value === "object") walk(value, at);
    }
  };
  walk(messages, "");
  return Object.entries(ENGLISH).flatMap(([namespace, words]) => Object.keys(words).map((key) => `${namespace}.${key}`)).filter((key) => !has.has(key));
}
function withEnglish(translate, namespace) {
  return (key, vars) => {
    const text = translate(key, vars);
    return text === key || text === `${namespace}.${key}` ? englishUseT(namespace)(key, vars) : text;
  };
}

export { ENGLISH, englishUseT, missingMessages, withEnglish };
//# sourceMappingURL=chunk-V7WZLNLU.js.map
//# sourceMappingURL=chunk-V7WZLNLU.js.map