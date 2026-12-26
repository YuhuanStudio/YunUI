"use client";

import { memo, useEffect, useState } from "react";
import { File as FileIcon, RotateCw, X } from "lucide-react";
import { formatBytes } from "../lib/format";
import { MiddleCut } from "./middle-cut";
import { IconAction } from "./parts";
import { Progress } from "./progress";

// The files under a `FileDropzone`: what the host is uploading, and what was turned away. One piece, no lines.

export interface UploadItem {
    id: string;
    /** @defaultValue the name of `file` */
    name?: string;
    /** Bytes. @defaultValue the size of `file` */
    size?: number;
    /** The file itself: an image gets a picture of it. */
    file?: File;
    /** A picture that is already somewhere. */
    previewUrl?: string;
    /** @defaultValue "uploading" while `progress` is given, else "done" */
    status?: "queued" | "uploading" | "done" | "error";
    /** 0 to 100. Without it an upload shows a bar that only says it is moving. */
    progress?: number;
    /** Why it failed. */
    error?: string;
}

export interface FileListLabels {
    queued: string;
    uploading: string;
    done: string;
    failed: string;
    remove: (name: string) => string;
    retry: (name: string) => string;
    list: string;
}

function Preview({ file, url }: { file?: File; url?: string }) {
    const [made, setMade] = useState<string>();
    const picture = !url && !!file?.type.startsWith("image/");
    useEffect(() => {
        if (!picture || !file || typeof URL.createObjectURL !== "function") return;
        const next = URL.createObjectURL(file);
        setMade(next);
        return () => URL.revokeObjectURL(next);
    }, [picture, file]);
    const src = url ?? (picture ? made : undefined);
    // a picture has a ground of its own; a glyph stands bare
    return src
        ? <img src={src} alt="" className="size-7 shrink-0 rounded-lg object-cover" />
        : <FileMark />;
}

export interface FileRowProps {
    item: UploadItem;
    locale?: string;
    labels: FileListLabels;
    onRemove?: (id: string) => void;
    onRetry?: (id: string) => void;
}

/** A file's name, cut in the middle: its end and its type stay. */
export function FileName({ name }: { name: string }) {
    const dot = name.lastIndexOf(".");
    return <MiddleCut text={name} tail={(dot > 0 && name.length - dot <= 8 ? name.length - dot : 0) + 6} className="text-ui font-medium" />;
}

/** The file's glyph, bare, in the column the pictures stand in. */
export function FileMark() {
    return <span aria-hidden className="flex size-7 shrink-0 items-center justify-center text-muted-foreground"><FileIcon className="size-3.5" /></span>;
}

/** One file. Redrawn only when its own item changes, so one bar moving draws one row. */
export const FileRow = memo(function FileRow({ item, locale, labels, onRemove, onRetry }: FileRowProps) {
    const name = item.name ?? item.file?.name ?? "";
    const size = item.size ?? item.file?.size;
    const status = item.status ?? (item.progress !== undefined && item.progress < 100 ? "uploading" : "done");
    const failed = status === "error";
    const state = failed ? item.error ?? labels.failed : labels[status];
    return (
        <li data-status={status} className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-0.5">
            <Preview file={item.file} url={item.previewUrl} />
            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-baseline gap-2">
                    <FileName name={name} />
                    {size !== undefined && <span className="shrink-0 text-2xs tabular-nums text-muted-foreground">{formatBytes(size, locale)}</span>}
                </div>
                <div className="flex min-h-4 items-center gap-1.5 text-2xs text-muted-foreground">
                    {(failed || status === "done") && <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${failed ? "bg-(--error)" : "bg-(--success)"}`} />}
                    {status === "uploading" ? (
                        // a short capsule in the row's own room, not a line across the card
                        <Progress value={item.progress} indeterminate={item.progress === undefined} label={`${labels.uploading} ${name}`} className="h-1 max-w-48" />
                    ) : (
                        <span className={failed ? "text-foreground" : undefined}>{state}</span>
                    )}
                    {status === "uploading" && item.progress !== undefined && <span className="shrink-0 tabular-nums">{Math.round(item.progress)}%</span>}
                </div>
            </div>
            {failed && onRetry && (
                <IconAction label={labels.retry(name)} onClick={() => onRetry(item.id)}><RotateCw aria-hidden /></IconAction>
            )}
            {onRemove && (
                <IconAction label={labels.remove(name)} onClick={() => onRemove(item.id)}><X aria-hidden /></IconAction>
            )}
        </li>
    );
});
