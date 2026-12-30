"use client";
import { CallSize } from './chunk-XJF3AGXC.js';
import { cn } from './chunk-QPQLRDFA.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function LiveCallShell({ orb, status, captions, picture, controls, header, notice, variant = "panel", label = "Live conversation", className }) {
  const small = variant === "pill" || picture != null;
  const agent = typeof orb === "function" ? orb(small) : orb;
  if (variant === "pill") {
    return /* @__PURE__ */ jsxs("section", { "aria-label": label, "data-yunui": "live-call", "data-variant": "pill", className: cn("inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card p-1 ps-2 shadow-raised", className), children: [
      agent,
      (header != null || status != null) && /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 truncate text-xs", children: [
        header,
        header != null && status != null && /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: " \xB7 " }),
        status != null && /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: status })
      ] }),
      /* @__PURE__ */ jsx(CallSize.Provider, { value: "sm", children: controls })
    ] });
  }
  return /* @__PURE__ */ jsxs(
    "section",
    {
      "aria-label": label,
      "data-yunui": "live-call",
      "data-variant": variant,
      className: cn(
        "yunui-live-call flex min-h-0 min-w-0 flex-col bg-background text-foreground",
        variant === "screen" ? "fixed inset-0 z-50 h-dvh pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)]" : "size-full",
        className
      ),
      children: [
        header != null && /* @__PURE__ */ jsx("div", { className: "flex min-h-12 shrink-0 items-center justify-center gap-2 px-4 pt-2 text-center text-xs text-muted-foreground", children: header }),
        /* @__PURE__ */ jsxs("div", { className: "yunui-live-stage flex min-h-0 flex-1 px-5", "data-picture": picture != null || void 0, children: [
          picture != null && /* @__PURE__ */ jsx("div", { className: "yunui-live-picture min-h-0 min-w-0", children: picture }),
          /* @__PURE__ */ jsxs("div", { className: "yunui-live-agent flex min-w-0", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 flex-col items-center gap-3", children: [
              agent,
              status != null && /* @__PURE__ */ jsx("div", { role: "status", className: cn("text-xs text-muted-foreground", picture != null && "sr-only"), children: status })
            ] }),
            captions != null && /* @__PURE__ */ jsx("div", { className: "yunui-live-words min-w-0", children: captions })
          ] })
        ] }),
        notice != null && /* @__PURE__ */ jsx("div", { className: "mx-auto w-full max-w-md shrink-0 px-5 pt-3", children: notice }),
        controls != null && /* @__PURE__ */ jsx("div", { className: "shrink-0 px-4 py-4", children: /* @__PURE__ */ jsx(CallSize.Provider, { value: variant === "screen" ? "lg" : "md", children: controls }) })
      ]
    }
  );
}

export { LiveCallShell };
//# sourceMappingURL=chunk-VJBBSAIX.js.map
//# sourceMappingURL=chunk-VJBBSAIX.js.map