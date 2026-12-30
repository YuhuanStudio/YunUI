"use client";
import { useContentT } from './chunk-VIVUFUSZ.js';
import { TableActions } from './chunk-ZPERTE7L.js';
import { downloadText, fileName } from './chunk-3MZKRVED.js';
import { CopyButton } from './chunk-TS22IFHV.js';
import { onDemand } from './chunk-ZKCJNDIN.js';
import { useScrollableTabStop } from './chunk-5NWAOVJR.js';
import { IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useContext, useRef, useEffect } from 'react';
import { Download } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var load = /* @__PURE__ */ onDemand(() => import('./parts/content/table-text.js'));
function ReplyTable({ children }) {
  const actions = useContext(TableActions);
  return /* @__PURE__ */ jsx("div", { "data-yunui": "reply-table", className: cn("group/table mt-4", actions ? "mb-1" : "mb-4"), children: /* @__PURE__ */ jsx(Frame, { actions, children }) });
}
function Frame({ actions, children }) {
  const t = useContentT();
  const table = useRef(null);
  const scroller = useRef(null);
  const stop = useScrollableTabStop(scroller);
  const text = useRef(void 0);
  useEffect(() => {
    if (actions) void load().then((module) => text.current = module);
  }, [actions]);
  const get = async () => text.current ?? await load();
  const copy = () => {
    const done = async (module) => {
      if (!module || !table.current || !await module.copyTable(table.current)) throw new Error("copy");
    };
    return text.current ? done(text.current) : get().then(done);
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("div", { ref: scroller, className: "overflow-x-auto rounded-2xl border border-border bg-card focus-ring-inset", tabIndex: stop, children: /* @__PURE__ */ jsx("table", { ref: table, className: "min-w-full", children }) }),
    actions && // its room is always there, so nothing moves when it comes with the pointer
    /* @__PURE__ */ jsxs("div", { "data-yunui": "reply-table-actions", className: "mt-0.5 flex min-h-6 items-center justify-end gap-0.5 transition-opacity duration-(--dur-fast) group-focus-within/table:opacity-100 motion-reduce:transition-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/table:opacity-100", children: [
      /* @__PURE__ */ jsx(CopyButton, { iconOnly: true, value: copy, labels: { copy: t("copyTable", "Copy table"), copied: t("copied", "Copied"), failed: t("copyFailed", "Copy failed") } }),
      /* @__PURE__ */ jsx(
        IconAction,
        {
          label: t("downloadTableCsv", "Download table as CSV"),
          onClick: () => void get().then((m) => {
            if (m && table.current) downloadText(`\uFEFF${m.tableCsv(table.current)}`, fileName(t("tableFileName", "table"), "csv"), "text/csv");
          }),
          children: /* @__PURE__ */ jsx(Download, { "aria-hidden": true })
        }
      )
    ] })
  ] });
}

export { ReplyTable };
//# sourceMappingURL=chunk-2EKIQ6AN.js.map
//# sourceMappingURL=chunk-2EKIQ6AN.js.map