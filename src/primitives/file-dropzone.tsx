"use client";

import { useEffect, useRef, useState, type ReactNode, type DragEvent } from "react";
import { X } from "lucide-react";
import { cn } from "../lib/cn";
import { formatBytes } from "../lib/format";
import { mergeLabels } from "../lib/merge-labels";
import { FileMark, FileName, FileRow, type FileListLabels, type UploadItem } from "./file-list";
import { IconAction } from "./parts";

// =====================================================
// FILE DROPZONE
// A drag-and-drop (and click-to-browse) upload target. Wraps a hidden
// <input type="file">, adds drag-over affordance, and reports selected files via
// `onFiles`. Presentation + interaction only — the host does the uploading, and
// hands back `items` to have them listed with their progress. Files over a limit
// are turned away here, each with its reason. Pass `children` to fully customize
// the inner content.
// =====================================================

export type FileRefusal = "type" | "size" | "count";

export interface RefusedFile {
  file: File;
  code: FileRefusal;
  reason: string;
}

export interface FileDropzoneLabels extends Partial<FileListLabels> {
  /** Why a file was turned away. */
  wrongType?: string;
  tooLarge?: (limit: string) => string;
  tooMany?: (max: number) => string;
  dismiss?: (name: string) => string;
}

const LABELS: Required<FileDropzoneLabels> = {
  queued: "Waiting",
  uploading: "Uploading",
  done: "Uploaded",
  failed: "Upload failed",
  remove: (name) => `Remove ${name}`,
  retry: (name) => `Retry ${name}`,
  list: "Files",
  wrongType: "This kind of file is not accepted",
  tooLarge: (limit) => `Larger than ${limit}`,
  tooMany: (max) => `No more than ${max} ${max === 1 ? "file" : "files"}`,
  dismiss: (name) => `Dismiss ${name}`,
};

/** Whether `accept` (".pdf,image/*,text/plain") takes the file, as the file picker would read it. */
function accepted(file: File, accept: string): boolean {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.split(",").some((part) => {
    const rule = part.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith(".")) return name.endsWith(rule);
    return rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule;
  });
}

export interface FileDropzoneProps {
  /** Called with the selected/dropped files (already filtered to a File[]). */
  onFiles: (files: File[]) => void;
  /** `accept` attribute forwarded to the input (e.g. "image/*,.wav"). */
  accept?: string;
  /** Allow selecting more than one file. */
  multiple?: boolean;
  /** Disable interaction and dim the zone. */
  disabled?: boolean;
  /** Leading icon shown above the label (ignored when `children` is set). */
  icon?: ReactNode;
  /** Primary call-to-action text (ignored when `children` is set). */
  label?: ReactNode;
  /** Secondary hint under the label (e.g. "PNG, JPG up to 10MB"). */
  hint?: ReactNode;
  /** Replace the entire inner content. */
  children?: ReactNode;
  className?: string;
  /** Largest file taken, in bytes. */
  maxSize?: number;
  /** Most files held: the ones in `items` count. */
  maxFiles?: number;
  /** The files turned away, with why. They are also listed under the zone. */
  onReject?: (files: RefusedFile[]) => void;
  /** Take files pasted anywhere on the page, except into a text field. */
  paste?: boolean;
  /** The files the host holds, listed under the zone. */
  items?: UploadItem[];
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** For sizes. @defaultValue the page's `lang` */
  locale?: string;
  labels?: FileDropzoneLabels;
}

/**
 * A dashed drop target that accepts files by drag-and-drop or click. Reports
 * selections through `onFiles`; style it via `className` or replace its body
 * with `children`.
 */
export function FileDropzone({
  onFiles,
  accept,
  multiple = false,
  disabled = false,
  icon,
  label = "Drop a file here, or click to browse",
  hint,
  children,
  className,
  maxSize,
  maxFiles,
  onReject,
  paste = false,
  items,
  onRemove,
  onRetry,
  locale,
  labels,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const L = mergeLabels(LABELS, labels);
  const [refused, setRefused] = useState<RefusedFile[]>([]);
  // the page's language, known once in the browser
  const [lang, setLang] = useState(locale);
  useEffect(() => setLang(locale ?? (document.documentElement.lang || undefined)), [locale]);

  const emit = (list: FileList | File[] | null) => {
    if (!list || list.length === 0) return;
    const taken: File[] = [];
    const turned: RefusedFile[] = [];
    const room = maxFiles === undefined ? Infinity : maxFiles - (items?.length ?? 0);
    for (const file of Array.from(list)) {
      const code: FileRefusal | undefined =
        accept && !accepted(file, accept) ? "type"
        : maxSize !== undefined && file.size > maxSize ? "size"
        : taken.length >= room ? "count"
        : undefined;
      if (!code) taken.push(file);
      else turned.push({ file, code, reason: code === "type" ? L.wrongType : code === "size" ? L.tooLarge(formatBytes(maxSize!, lang)) : L.tooMany(maxFiles!) });
    }
    setRefused(turned);
    if (turned.length) onReject?.(turned);
    if (taken.length) onFiles(taken);
  };

  const latest = useRef(emit);
  latest.current = emit;
  useEffect(() => {
    if (!paste || disabled) return;
    const onPaste = (event: ClipboardEvent) => {
      const files = event.clipboardData?.files;
      const at = event.target as HTMLElement | null;
      if (event.defaultPrevented || !files?.length || at?.closest?.("input,textarea,[contenteditable]:not([contenteditable=false])")) return;
      event.preventDefault();
      latest.current(files);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [paste, disabled]);

  // one identity each, so a row is drawn again only when its own item changes
  const hands = useRef({ onRemove, onRetry, L });
  hands.current = { onRemove, onRetry, L };
  const [stable] = useState(() => ({
    remove: (id: string) => hands.current.onRemove?.(id),
    retry: (id: string) => hands.current.onRetry?.(id),
    remove_: (name: string) => hands.current.L.remove(name),
    retry_: (name: string) => hands.current.L.retry(name),
  }));
  const words = `${L.queued}|${L.uploading}|${L.done}|${L.failed}`;
  const [rowLabels, setRowLabels] = useState(() => ({ words, value: { ...L, remove: stable.remove_, retry: stable.retry_ } }));
  if (rowLabels.words !== words) setRowLabels({ words, value: { ...L, remove: stable.remove_, retry: stable.retry_ } });

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    emit(e.dataTransfer.files);
  };

  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
    if (!disabled) setDragging(true);
  };

  const failures = items?.filter((item) => item.status === "error").length ?? 0;
  const zone = (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDrop={onDrop}
      onDragOver={onDragOver}
      // moving over a child is not leaving the zone
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setDragging(false)}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      onKeyDown={(e) => {
        // keys on a control the host put inside are its own
        if (disabled || e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={cn(
        "flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-edge px-4 py-5 text-center transition-colors focus-ring",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-foreground hover:bg-hover",
        dragging && !disabled && "border-foreground bg-selected",
        className,
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="hidden"
        onChange={(e) => {
          emit(e.target.files);
          e.target.value = "";
        }}
      />
      {children ?? (
        <>
          {icon && <div aria-hidden className="text-muted-foreground [&_svg]:size-5">{icon}</div>}
          <div className="text-ui font-medium text-balance">{label}</div>
          {hint && <div className="text-xs text-muted-foreground text-balance">{hint}</div>}
        </>
      )}
    </div>
  );

  return (
    <>
      {zone}
      {refused.length > 0 && (
        <ul className="m-0 mt-2 flex list-none flex-col gap-1 p-0">
          {refused.map(({ file, reason }, at) => (
            <li key={`${at}-${file.name}`} className="flex items-center gap-2 py-1 pl-1 pr-0.5">
              <FileMark />
              <div className="min-w-0 flex-1">
                <FileName name={file.name} />
                <div className="flex min-h-4 items-center gap-1.5 text-2xs">
                  <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-(--error)" />
                  <span>{reason}</span>
                </div>
              </div>
              <IconAction label={L.dismiss(file.name)} onClick={() => setRefused((all) => all.filter((_, i) => i !== at))}><X aria-hidden /></IconAction>
            </li>
          ))}
        </ul>
      )}
      {items !== undefined && items.length > 0 && (
        <ul aria-label={L.list} className="m-0 mt-2 flex list-none flex-col gap-1 p-0">
          {items.map((item) => (
            <FileRow key={item.id} item={item} locale={lang} labels={rowLabels.value} onRemove={onRemove && stable.remove} onRetry={onRetry && stable.retry} />
          ))}
        </ul>
      )}
      {/* there from the start, so that what goes wrong is read out when it does */}
      <span role="status" className="sr-only">
        {[...refused.map((r) => `${r.file.name}: ${r.reason}`), failures ? `${L.failed} (${failures})` : ""].filter(Boolean).join(". ")}
      </span>
    </>
  );
}
