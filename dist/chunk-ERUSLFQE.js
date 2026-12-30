"use client";
import { Progress } from './chunk-4HPVM5N7.js';
import { TextAction, IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var DOT = { neutral: "bg-(--text-tertiary)", info: "bg-(--info)", success: "bg-(--success)", warning: "bg-(--warning)", error: "bg-(--error)" };
var rank = (tone) => tone === "error" ? 2 : tone === "warning" ? 1 : 0;
var LEAVE = 160;
function NoticeStack({ notices, open: asked, defaultOpen = false, onOpenChange, labels, className }) {
  const [own, setOwn] = React.useState(defaultOpen);
  const many = notices.length > 1;
  const open = many && (asked ?? own);
  const setOpen = (next) => {
    setOwn(next);
    onOpenChange?.(next);
  };
  const root = React.useRef(null);
  const toggle = React.useRef(null);
  const [seen, setSeen] = React.useState(notices);
  const [leaving, setLeaving] = React.useState([]);
  const [first] = React.useState(() => new Set(notices.map((notice) => notice.id)));
  if (seen !== notices) {
    const here = new Set(notices.map((notice) => notice.id));
    const gone = seen.filter((notice) => !here.has(notice.id));
    setSeen(notices);
    if (gone.length || leaving.some((notice) => here.has(notice.id))) setLeaving([...leaving.filter((notice) => !here.has(notice.id)), ...gone]);
  }
  React.useEffect(() => {
    if (!leaving.length) return;
    const timer = setTimeout(() => {
      const lost = root.current?.querySelector("[data-leaving]")?.contains(document.activeElement);
      setLeaving([]);
      if (lost) root.current?.focus({ preventScroll: true });
    }, LEAVE);
    return () => clearTimeout(timer);
  }, [leaving]);
  const [said, setSaid] = React.useState({ status: "", alert: "" });
  const told = React.useRef(/* @__PURE__ */ new Map());
  React.useEffect(() => {
    const fresh = notices.filter((notice) => told.current.get(notice.id)?.tone !== (notice.tone ?? "neutral"));
    const gone = [...told.current].filter(([id]) => !notices.some((notice) => notice.id === id));
    gone.forEach(([id]) => told.current.delete(id));
    fresh.forEach((notice) => told.current.set(notice.id, { tone: notice.tone ?? "neutral", title: notice.title }));
    if (!fresh.length && !gone.length) return;
    const next = (error, was) => {
      const words = fresh.filter((notice) => notice.tone === "error" === error).map((notice) => notice.title).join(". ");
      return words || (gone.some(([, each]) => each.title === was) ? "" : was);
    };
    setSaid((was) => ({ status: next(false, was.status), alert: next(true, was.alert) }));
  }, [notices]);
  const all = [...notices, ...leaving.filter((old) => !notices.some((notice) => notice.id === old.id))];
  const order = all.map((notice, at) => ({ notice, at })).sort((a, b) => rank(b.notice.tone) - rank(a.notice.tone) || b.at - a.at).map((each) => each.notice);
  const shown = open ? order : order.slice(0, 1);
  const under = open ? 0 : Math.max(0, notices.length - 1);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: root,
      role: "group",
      "aria-label": labels?.region ?? "Notices",
      tabIndex: -1,
      "data-yunui": "notice-stack",
      "data-open": open || void 0,
      onKeyDown: (event) => {
        if (event.key !== "Escape" || !open || event.defaultPrevented) return;
        event.preventDefault();
        setOpen(false);
        requestAnimationFrame(() => toggle.current?.focus());
      },
      className: cn("@container mx-auto flex w-full max-w-md flex-col outline-none", !order.length && "hidden", className),
      children: [
        /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: said.status }),
        /* @__PURE__ */ jsx("span", { role: "alert", className: "sr-only", children: said.alert }),
        open && /* @__PURE__ */ jsx(TextAction, { size: "md", "aria-expanded": true, className: "mb-1 self-center border border-border bg-popover shadow-raised", ref: toggle, onClick: () => setOpen(false), children: labels?.less ?? "Show less" }),
        under > 1 && /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "mx-6 -mb-2.5 h-4 rounded-2xl border border-border bg-popover" }),
        under > 0 && /* @__PURE__ */ jsx("div", { "aria-hidden": true, onClick: () => setOpen(true), className: "relative mx-3 -mb-2.5 h-4 rounded-2xl border border-border bg-popover" }),
        /* @__PURE__ */ jsx("ul", { className: cn("relative m-0 flex list-none flex-col gap-1.5 p-0", open && "max-h-[50dvh] overflow-y-auto overscroll-contain"), children: shown.map((notice) => {
          const gone = !notices.some((each) => each.id === notice.id);
          const tone = notice.tone ?? "neutral";
          return /* @__PURE__ */ jsxs(
            "li",
            {
              "data-tone": tone,
              "data-leaving": gone || void 0,
              inert: gone || void 0,
              className: cn(
                "flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-2xl border border-border bg-popover py-2 pe-2 ps-3.5 text-foreground shadow-raised",
                gone ? "motion-exit" : !first.has(notice.id) && "motion-enter"
              ),
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-[1_1_12rem] items-start gap-2", children: [
                  /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("mt-[0.4375rem] size-1.5 shrink-0 rounded-full", DOT[tone]) }),
                  /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
                    /* @__PURE__ */ jsx("p", { className: "m-0 break-words text-ui font-medium", children: notice.title }),
                    notice.detail != null && /* @__PURE__ */ jsx("p", { className: "m-0 break-words text-2xs text-muted-foreground", children: notice.detail }),
                    notice.progress !== void 0 && /* @__PURE__ */ jsx(Progress, { value: notice.progress, label: notice.title, className: "mt-1.5" })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "ms-auto flex shrink-0 items-center gap-1 empty:hidden", children: [
                  notice.action,
                  !open && under > 0 && /* @__PURE__ */ jsx(TextAction, { size: "md", "aria-expanded": false, ref: toggle, onClick: () => setOpen(true), children: labels?.more?.(under) ?? `${under} more` }),
                  notice.onDismiss && /* @__PURE__ */ jsx(IconAction, { size: "md", label: labels?.dismiss ?? "Dismiss", onClick: notice.onDismiss, children: /* @__PURE__ */ jsx(X, {}) })
                ] })
              ]
            },
            notice.id
          );
        }) })
      ]
    }
  );
}

export { NoticeStack };
//# sourceMappingURL=chunk-ERUSLFQE.js.map
//# sourceMappingURL=chunk-ERUSLFQE.js.map