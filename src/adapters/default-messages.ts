import type { TranslateFactory, TranslateFn } from "./context";

/**
 * English for the strings components read through `useT`, by namespace, so a host without translations never shows a key.
 * Exported as `yunuiMessages`: what a host has to translate, to copy from and to test its own messages against.
 */
export const ENGLISH: Readonly<Record<string, Readonly<Record<string, string>>>> = {
    "common.select": {
        placeholder: "Select…",
        search: "Search…",
        clearSearch: "Clear",
        noOptions: "No options"
    },
    "common.combobox": {
        placeholder: "Select or type…",
        creatableText: "Use “{value}”",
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
        loading: "Loading…",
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
        inProgress: "Thinking…"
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
        syncing: "Syncing…",
        loading: "Loading…",
        error: "Error",
        retry: "Retry"
    },
    "components.confirmModal": {
        confirm: "Confirm",
        cancel: "Cancel",
        processing: "Processing…",
        delete: "Delete",
        deleteQuestion: "Delete?",
        deleteMessage: "Are you sure you want to delete \"{item}\"? This action cannot be undone.",
        regenerate: "Regenerate",
        regenerateQuestion: "Regenerate?",
        regenerateMessage: "Are you sure you want to regenerate \"{item}\"? The old value will be immediately invalidated.",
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

// One function per namespace, kept: a fresh one per render would be an unstable effect dependency and can loop.
const translators = new Map<string, TranslateFn>();

/** The default `useT`. An unknown key comes back as itself, as before. */
export const englishUseT: TranslateFactory = (namespace = "") => {
    let translate = translators.get(namespace);
    if (!translate) {
        const messages = ENGLISH[namespace] ?? {};
        translate = (key, vars) => {
            const text = messages[key];
            if (text === undefined) return key;
            // A placeholder with no value stays, for a component that fills it in itself.
            return vars ? text.replace(/\{(\w+)\}/g, (whole, name) => (vars[name] ? String(vars[name]) : whole)) : text;
        };
        translators.set(namespace, translate);
    }
    return translate;
};

/**
 * The keys of `yunuiMessages` a host's messages do not have, as `namespace.key`; empty when all are there. `messages` may
 * be nested (`{ common: { select: { search } } }`), flat (`{ "common.select.search": … }`) or a mix. A key that is
 * missing shows in English without a word, so call this in a test: `expect(missingMessages(zhTW)).toEqual([])`.
 */
export function missingMessages(messages: object): string[] {
    const has = new Set<string>();
    const walk = (node: object, path: string) => {
        for (const [key, value] of Object.entries(node)) {
            const at = path ? `${path}.${key}` : key;
            if (typeof value === "string") has.add(at);
            else if (value && typeof value === "object") walk(value, at);
        }
    };
    walk(messages, "");
    return Object.entries(ENGLISH).flatMap(([namespace, words]) => Object.keys(words).map((key) => `${namespace}.${key}`)).filter((key) => !has.has(key));
}

/**
 * A host's translator that lacks a key hands the key back (i18next) or `namespace.key` (next-intl). Its users
 * would read that, so the built-in English stands in. For the strings added since a host wrote its messages.
 */
export function withEnglish(translate: TranslateFn, namespace: string): TranslateFn {
    return (key, vars) => {
        const text = translate(key, vars);
        return text === key || text === `${namespace}.${key}` ? englishUseT(namespace)(key, vars) : text;
    };
}
