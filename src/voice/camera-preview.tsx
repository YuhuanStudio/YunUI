"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, SwitchCamera } from "lucide-react";
import { cn } from "../lib/cn";
import { IconAction } from "../primitives/parts";
import { StateMessage } from "../primitives/state-message";

export interface CameraPreviewProps {
    /** The camera or the shared screen. The host opens and stops it. `null` while it is being opened. */
    stream: MediaStream | null;
    /** As in a mirror: for a camera that faces the user, not for a screen or the camera at the back. @defaultValue false */
    mirrored?: boolean;
    /** `contain` shows all of a screen; `cover` fills the box with a camera. @defaultValue "cover" */
    fit?: "cover" | "contain";
    /** Another camera. The button is there with it. */
    onSwitch?: () => void;
    /** As a small window in a corner. */
    minimized?: boolean;
    onMinimizedChange?: (minimized: boolean) => void;
    /** It could not be opened: said in place of the picture. */
    error?: string;
    label?: string;
    labels?: { switchCamera?: string; minimize?: string; restore?: string; opening?: string };
    className?: string;
}

/** What the agent is being shown: the picture of a camera or a screen, with its few buttons on it. Without sound. */
export function CameraPreview({ stream, mirrored = false, fit = "cover", onSwitch, minimized = false, onMinimizedChange, error, label = "Camera", labels, className }: CameraPreviewProps) {
    const video = useRef<HTMLVideoElement>(null);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const node = video.current;
        if (!node) return;
        setSeen(false);
        node.srcObject = stream;
        // refused while a page is in the background; it plays when it comes back
        if (stream) void Promise.resolve(node.play?.()).catch(() => {});
        return () => { node.srcObject = null; };
    }, [stream]);
    return (
        <section data-yunui="camera-preview" data-minimized={minimized || undefined} aria-label={label} className={cn("group relative min-h-0 min-w-0 overflow-hidden bg-muted", minimized ? "h-28 w-40 rounded-2xl shadow-raised" : "size-full rounded-2xl", className)}>
            <video ref={video} muted playsInline aria-label={label} onLoadedData={() => setSeen(true)} className={cn("size-full transition-opacity duration-(--dur-base) motion-reduce:transition-none", fit === "cover" ? "object-cover" : "object-contain", mirrored && "-scale-x-100", seen && !error ? "opacity-100" : "opacity-0")} />
            {(error || !seen) && <div className="absolute inset-0 flex items-center justify-center p-3"><StateMessage status={error ? "error" : "loading"} size={minimized ? "line" : "panel"} title={error ?? labels?.opening ?? "Opening the camera"} /></div>}
            {(onSwitch || onMinimizedChange) && (
                <div className="absolute end-2 top-2 flex gap-1 rounded-full bg-black/55 p-0.5">
                    {onSwitch && !minimized && <IconAction size="md" tone="onDark" label={labels?.switchCamera ?? "Switch camera"} onClick={onSwitch} className="pointer-coarse:size-10"><SwitchCamera aria-hidden /></IconAction>}
                    {onMinimizedChange && <IconAction size="md" tone="onDark" label={minimized ? (labels?.restore ?? "Make it large") : (labels?.minimize ?? "Make it small")} onClick={() => onMinimizedChange(!minimized)} className="pointer-coarse:size-10">{minimized ? <Maximize2 aria-hidden /> : <Minimize2 aria-hidden />}</IconAction>}
                </div>
            )}
        </section>
    );
}
