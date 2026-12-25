"use client";

import { Eye, EyeOff, Clock, CheckCircle, XCircle, Zap, FileText, FileCode, MessageSquare, Waves, Code, Brain, Ban, Fingerprint, Layers, SlidersHorizontal, Image as ImageIcon, Award, DatabaseZap } from "lucide-react";
import { useYunUI } from "../adapters/context";
import { withEnglish } from "../adapters/default-messages";
import { cn } from "../lib/cn";
import { Badge } from "../primitives/badge";
import { capabilityIconColor } from "../ai/capability-colors";
import { CapabilityIcon, isKnownCapability } from "../ai/capability-badge";

/*
 * Six named badges, one drawing: `Badge`. Capabilities keep their colour in the glyph only; coloured text on a
 * tint of its own hue was both hard to read and, eight in a row, a rainbow.
 */
// Fellow recognition badge — the standing mark of an approved Fellows-tier member.
export function FellowBadge({ variant = "inline", className = "" }: { variant?: "inline" | "pill"; className?: string }) {
    const t = useYunUI().useT("components.badges");
    return (
        <Badge icon={<Award className="text-warning" />} className={cn(variant === "inline" && "bg-transparent px-0", className)}>
            {t("fellow")}
        </Badge>
    );
}

const MEDIA_LABEL_KEYS: Record<string, string> = {
    tts: "tts",
    stt: "stt",
    audio_translation: "audioTranslation",
    video_generation: "videoGeneration",
    music_generation: "musicGeneration",
    threed_generation: "threedGeneration",
    realtime_voice: "realtimeVoice",
};

// Capability badge with color and icon
export function CapabilityBadge({ capability, short = false }: { capability: string; short?: boolean }) {
    void short;
    // Hosts that wrote their messages before the media capabilities existed lack those keys.
    const t = withEnglish(useYunUI().useT("components.badges"), "components.badges");

    const configs: Record<string, { icon: React.ComponentType<{ size?: number; className?: string }>; iconColor: string; labelKey: string }> = {
        chat: { icon: MessageSquare, iconColor: capabilityIconColor("chat"), labelKey: "chat" },
        streaming: { icon: Waves, iconColor: capabilityIconColor("streaming"), labelKey: "streaming" },
        function_calling: { icon: Code, iconColor: capabilityIconColor("function_calling"), labelKey: "functionCalling" },
        vision: { icon: Eye, iconColor: capabilityIconColor("vision"), labelKey: "vision" },
        thinking: { icon: Brain, iconColor: capabilityIconColor("thinking"), labelKey: "thinking" },
        image_edit: { icon: ImageIcon, iconColor: capabilityIconColor("image_edit"), labelKey: "imageEdit" },
        // Whether the model CAN reuse a cached prompt — a separate question from what caching
        // costs. An unquoted or zero cache price says nothing about the capability.
        prompt_caching: { icon: DatabaseZap, iconColor: capabilityIconColor("prompt_caching"), labelKey: "promptCaching" },
        context_caching: { icon: DatabaseZap, iconColor: capabilityIconColor("context_caching"), labelKey: "contextCaching" },
        negative_prompt: { icon: Ban, iconColor: capabilityIconColor("negative_prompt"), labelKey: "negativePrompt" },
        seed_control: { icon: Fingerprint, iconColor: capabilityIconColor("seed_control"), labelKey: "seedControl" },
        lora: { icon: Layers, iconColor: capabilityIconColor("lora"), labelKey: "loraSupport" },
        guidance_scale: { icon: SlidersHorizontal, iconColor: capabilityIconColor("guidance_scale"), labelKey: "guidanceScale" },
        strength: { icon: SlidersHorizontal, iconColor: capabilityIconColor("strength"), labelKey: "strength" },
        batch: { icon: Waves, iconColor: capabilityIconColor("batch"), labelKey: "batchGeneration" },
    };

    const config = Object.hasOwn(configs, capability) ? configs[capability] : undefined;
    if (config) {
        const Icon = config.icon;
        return <Badge icon={<Icon className={config.iconColor} />}>{t(config.labelKey)}</Badge>;
    }
    // Every other capability `CapabilityIcon` knows (audio, video, music, 3D, realtime) is drawn with its glyph.
    if (!isKnownCapability(capability) || !Object.hasOwn(MEDIA_LABEL_KEYS, capability)) return null;

    return <Badge icon={<CapabilityIcon capability={capability} />}>{t(MEDIA_LABEL_KEYS[capability])}</Badge>;
}

// Status badge for approval status
export function StatusBadge({ status, size = "sm" }: { status: string; size?: "sm" | "md" }) {
    const t = useYunUI().useT("components.badges");

    const configs: Record<string, { icon: React.ComponentType<{ size?: number; className?: string }>; variant: "warning" | "success" | "info" | "error"; labelKey: string }> = {
        pending: { icon: Clock, variant: "warning", labelKey: "pending" },
        approved: { icon: CheckCircle, variant: "success", labelKey: "approved" },
        auto_approved: { icon: Zap, variant: "info", labelKey: "autoApproved" },
        rejected: { icon: XCircle, variant: "error", labelKey: "rejected" },
    };

    const config = configs[status];
    if (!config) return null;

    const Icon = config.icon;

    return (
        <Badge variant={config.variant} icon={<Icon />} className={cn(size === "md" && "h-6 text-xs")}>{t(config.labelKey)}</Badge>
    );
}

// Source badge (YAML, API, etc.)
export function SourceBadge({ source, showIcon = true }: { source: string; showIcon?: boolean }) {
    const t = useYunUI().useT("common.badge");

    const configs: Record<string, { icon: React.ComponentType<{ size?: number }>; label: string }> = {
        yaml: { icon: FileCode, label: t("yaml") },
        api: { icon: FileText, label: t("api") },
    };

    const config = configs[source.toLowerCase()];
    if (!config) return null;

    const Icon = config.icon;

    return (
        <Badge icon={showIcon && <Icon />}>{config.label}</Badge>
    );
}

// Active status badge
export function ActiveBadge({ isActive }: { isActive: boolean }) {
    const t = useYunUI().useT("components.badges");

    return (
        <Badge variant={isActive ? "success" : "default"} icon={isActive ? <Eye /> : <EyeOff />}>{isActive ? t("active") : t("inactive")}</Badge>
    );
}

// Deprecated badge
export function DeprecatedBadge({ isDeprecated }: { isDeprecated: boolean }) {
    const t = useYunUI().useT("components.badges");

    if (!isDeprecated) return null;

    return <Badge>{t("deprecated")}</Badge>;
}
