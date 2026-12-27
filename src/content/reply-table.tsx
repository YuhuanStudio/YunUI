"use client";

// A table in a reply, with what takes it elsewhere under it. Not exported from the package.
import { useContext, useEffect, useRef, type ReactNode } from "react";
import { Download } from "lucide-react";
import { cn } from "../lib/cn";
import { downloadText, fileName } from "../lib/download";
import { onDemand } from "../lib/on-demand";
import { useScrollableTabStop } from "../lib/hooks";
import { TableActions } from "../lib/table-actions";
import { CopyButton } from "../primitives/copy-button";
import { IconAction } from "../primitives/parts";
import { useContentT } from "./use-content-t";

// with the first table, not with its first press: Safari lets the clipboard be written only while the press lasts
const load = onDemand(() => import("./table-text"));
type Module = typeof import("./table-text");

export function ReplyTable({ children }: { children?: ReactNode }) {
  const actions = useContext(TableActions);
  return (
    <div data-yunui="reply-table" className={cn("group/table mt-4", actions ? "mb-1" : "mb-4")}>
      <Frame actions={actions}>{children}</Frame>
    </div>
  );
}

function Frame({ actions, children }: { actions: boolean; children?: ReactNode }) {
  const t = useContentT();
  const table = useRef<HTMLTableElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // a stop for Tab only while there is something to scroll to
  const stop = useScrollableTabStop(scroller);
  const text = useRef<Module | undefined>(undefined);
  useEffect(() => {
    if (actions) void load().then((module) => (text.current = module));
  }, [actions]);
  const get = async () => text.current ?? (await load());
  const copy = () => {
    const done = async (module: Module | undefined) => {
      if (!module || !table.current || !(await module.copyTable(table.current))) throw new Error("copy");
    };
    return text.current ? done(text.current) : get().then(done);
  };
  return (
    <>
      <div ref={scroller} className="overflow-x-auto rounded-2xl border border-border bg-card focus-ring-inset" tabIndex={stop}>
        <table ref={table} className="min-w-full">{children}</table>
      </div>
      {actions && (
        // its room is always there, so nothing moves when it comes with the pointer
        <div data-yunui="reply-table-actions" className="mt-0.5 flex min-h-6 items-center justify-end gap-0.5 transition-opacity duration-(--dur-fast) group-focus-within/table:opacity-100 motion-reduce:transition-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/table:opacity-100">
          <CopyButton iconOnly value={copy} labels={{ copy: t("copyTable", "Copy table"), copied: t("copied", "Copied"), failed: t("copyFailed", "Copy failed") }} />
          <IconAction
            label={t("downloadTableCsv", "Download table as CSV")}
            onClick={() => void get().then((m) => {
              // the mark at the start tells a spreadsheet that the words are UTF-8
              if (m && table.current) downloadText(`\ufeff${m.tableCsv(table.current)}`, fileName(t("tableFileName", "table"), "csv"), "text/csv");
            })}
          >
            <Download aria-hidden />
          </IconAction>
        </div>
      )}
    </>
  );
}
