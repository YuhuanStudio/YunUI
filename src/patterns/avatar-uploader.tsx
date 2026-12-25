"use client";

import { type ReactNode, useRef } from "react";
import { Camera } from "lucide-react";
import { SpinnerGlyph } from "../primitives/spinner";
import { cn } from "../lib/cn";

// =====================================================
// AVATAR UPLOADER
// A clickable avatar that opens a file picker: shows the image (or an initials
// fallback), a camera scrim on hover (a corner badge on touch), and a spinner while uploading. The host
// owns the upload — `onSelectFile` hands back the chosen File.
// =====================================================

export interface AvatarUploaderProps {
    /** Current avatar image URL; when absent, `fallback` is shown. */
    src?: string;
    /** Fallback content (e.g. the user's initials). */
    fallback?: ReactNode;
    /** Diameter in px. */
    size?: number;
    /** True while an upload is in flight — shows a spinner. */
    uploading?: boolean;
    /** Called with the picked file. */
    onSelectFile?: (file: File) => void;
    /** Accessible label for the control. @defaultValue "Change avatar" */
    label?: string;
    className?: string;
}

export function AvatarUploader({
    src,
    fallback,
    size = 48,
    uploading,
    onSelectFile,
    label,
    className,
}: AvatarUploaderProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    // Initials take a step of the type scale, not a fraction of the diameter.
    const initials = size < 36 ? "text-2xs" : size < 48 ? "text-xs" : size < 64 ? "text-sm" : size < 80 ? "text-base" : "text-2xl";
    const glyph = size < 48 ? 14 : size < 80 ? 16 : 20;

    return (
        <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            aria-busy={uploading || undefined}
            aria-label={label ?? "Change avatar"}
            className={cn("hit-area group shrink-0 cursor-pointer rounded-full disabled:cursor-default focus-ring", className)}
            style={{ width: size, height: size }}
        >
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onSelectFile?.(file);
                    e.target.value = "";
                }}
            />
            {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt="" className="size-full rounded-full object-cover ring-1 ring-border transition-shadow duration-(--dur-fast) group-hover:ring-edge" />
            ) : (
                <span className={cn("flex size-full items-center justify-center rounded-full bg-tile font-semibold text-foreground", initials, uploading && "text-transparent")}>
                    {fallback}
                </span>
            )}
            <span
                className={cn(
                    "absolute inset-0 flex items-center justify-center rounded-full bg-black/50 transition-opacity duration-(--dur-fast)",
                    uploading ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                )}
            >
                {uploading ? <SpinnerGlyph size={glyph} className="text-pure-white" /> : <Camera size={glyph} className="text-pure-white" />}
            </span>
            {/* Touch has no hover: a corner mark says the picture can be changed without covering it. */}
            {!uploading && (
                <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full border border-border bg-popover text-muted-foreground [@media(hover:hover)]:hidden">
                    <Camera size={12} />
                </span>
            )}
        </button>
    );
}
